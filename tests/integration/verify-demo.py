"""Verify generated demo pages before replacing dist/."""

import fcntl
import os
import signal
from html.parser import HTMLParser
from pathlib import Path
from shutil import rmtree
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urlsplit


class Homepage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = []
        self.styles = []
        self.robots = set()

    def handle_starttag(self, tag, attrs):
        values = {key: value or "" for key, value in attrs}
        if tag == "link":
            rel = values.get("rel", "").lower().split()
            if "canonical" in rel:
                self.canonical.append(values.get("href"))
            if "stylesheet" in rel:
                self.styles.append(values.get("href", ""))
        if tag == "meta" and values.get("name", "").lower() == "robots":
            self.robots.update(values.get("content", "").lower().replace(",", " ").split())


def require_file(path):
    if not path.is_file() or not path.stat().st_size:
        raise SystemExit(f"Missing or empty file: {path}")


def verify(root, url):
    base = urlsplit(url)
    if base.scheme not in ("http", "https") or not base.hostname or not url.endswith("/") or base.query or base.fragment:
        raise SystemExit("Expected an absolute HTTP(S) base URL ending in /")
    if root.is_symlink() or not root.is_dir():
        raise SystemExit(f"Invalid site directory: {root}")
    root = root.resolve()
    for path in root.rglob("*"):
        if path.is_symlink():
            raise SystemExit(f"Unexpected symlink: {path}")
        if path.suffix.lower() == ".html" and path.is_file():
            if b"localhost" in path.read_bytes().lower():
                raise SystemExit(f"Local preview URL in {path}")

    home = root / "index.html"
    require_file(home)
    require_file(root / "contact/index.html")
    page = Homepage()
    page.feed(home.read_text(encoding="utf-8"))
    page.close()
    if page.canonical != [url]:
        raise SystemExit(f"Expected one homepage canonical URL matching {url}")
    if "noindex" not in page.robots:
        raise SystemExit("Missing homepage noindex")
    if not page.styles:
        raise SystemExit("Missing homepage stylesheet")

    for href in page.styles:
        ref = urlsplit(href)
        if ref.scheme or ref.netloc or not href.startswith("/") or href.startswith("//"):
            raise SystemExit(f"Expected root-relative CSS: {href}")
        if not ref.path.startswith(base.path):
            raise SystemExit(f"Stylesheet outside base URL: {href}")
        path = (root / unquote(ref.path.removeprefix(base.path))).resolve()
        if not path.is_relative_to(root) or path.suffix != ".css" or "\\" in href:
            raise SystemExit(f"Invalid stylesheet path: {href}")
        require_file(path)


def interrupted(signum, frame):
    raise SystemExit(128 + signum)


def install(stage, output, backup):
    try:
        if output.exists():
            output.rename(backup)
        stage.rename(output)
    finally:
        if backup.exists() and not output.exists():
            backup.rename(output)


def main():
    base = os.environ.get("HUGO_BASEURL")
    if not base:
        raise SystemExit("Set HUGO_BASEURL to the public site URL")
    root = Path.cwd()
    signal.signal(signal.SIGTERM, interrupted)
    lock = os.open(root, os.O_RDONLY)
    try:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise SystemExit("Another demo build is running")
        output = root / "dist"
        backup = root / ".dist.previous"
        if any(p.is_symlink() or (p.exists() and not p.is_dir()) for p in (output, backup)):
            raise SystemExit("Expected plain directories for dist and .dist.previous")
        if backup.exists():
            if output.exists():
                raise SystemExit("Inspect dist and .dist.previous before rebuilding")
            backup.rename(output)
        with TemporaryDirectory(dir=root, prefix=".demo.") as temp:
            stage = Path(temp)
            run(["hugo", "--source", "examples/demo-1", "--destination", temp,
                 "--minify", "--panicOnWarning"], check=True)
            verify(stage, base)
            stage.chmod(0o755)
            install(stage, output, backup)
            if backup.exists():
                rmtree(backup)
    finally:
        os.close(lock)


if __name__ == "__main__":
    main()
