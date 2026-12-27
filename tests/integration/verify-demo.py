"""Verify generated demo pages before replacing dist/."""

import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.canonical = []
        self.styles = []
        self.robots = set()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if not value:
                continue
            if key in {"srcset", "imagesrcset"}:
                urls = [part.split()[0] for part in value.split(",") if part.strip()]
            elif key in {"href", "src", "action", "formaction", "poster", "cite", "xlink:href"}:
                urls = [value]
            else:
                continue
            for url in urls:
                host = (urlsplit(url.strip()).hostname or "").rstrip(".")
                if host == "localhost" or host.endswith(".localhost"):
                    raise SystemExit(f"Local preview URL in {self.path} ({key})")
        values = {key: value or "" for key, value in attrs}
        if tag == "link":
            rel = values.get("rel", "").lower().split()
            if "canonical" in rel:
                self.canonical.append(values.get("href"))
            if "stylesheet" in rel:
                self.styles.append(values.get("href", ""))
        if tag == "meta" and values.get("name", "").lower() == "robots":
            self.robots.update(values.get("content", "").lower().replace(",", " ").split())

    def parse(self):
        self.feed(self.path.read_text(encoding="utf-8"))
        self.close()


def require_file(path):
    if not path.is_file() or not path.stat().st_size:
        raise SystemExit(f"Missing or empty file: {path}")


def verify(root, url):
    base = urlsplit(url)
    if base.username is not None or base.password is not None:
        raise SystemExit("Base URL must not contain credentials")
    if base.scheme not in ("http", "https") or not base.hostname or not url.endswith("/") or base.query or base.fragment:
        raise SystemExit("Expected an absolute HTTP(S) base URL ending in /")
    if root.is_symlink() or not root.is_dir():
        raise SystemExit(f"Invalid site directory: {root}")
    root = root.resolve()
    for path in root.rglob("*"):
        if path.is_symlink():
            raise SystemExit(f"Unexpected symlink: {path}")
        if path.suffix.lower() == ".html" and path.is_file():
            if path != root / "index.html":
                Page(path).parse()

    home = root / "index.html"
    require_file(home)
    require_file(root / "contact/index.html")
    page = Page(home)
    page.parse()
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


if __name__ == "__main__":
    verify(Path(sys.argv[1]), sys.argv[2])
