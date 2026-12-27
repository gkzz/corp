"""Build, verify and replace the static demo under a workspace lock."""

import fcntl
import os
import signal
import sys
from pathlib import Path
from shutil import rmtree
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit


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
    try:
        parsed = urlsplit(base)
    except ValueError:
        raise SystemExit("Invalid HUGO_BASEURL") from None
    if parsed.username is not None or parsed.password is not None:
        raise SystemExit("HUGO_BASEURL must not contain credentials")
    root = Path.cwd()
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
            run(["bash", "scripts/hugo-demo.sh", "--destination", temp], check=True)
            run([sys.executable, "-I", "tests/integration/verify-demo.py", temp, base], check=True)
            stage.chmod(0o755)
            install(stage, output, backup)
            if backup.exists():
                rmtree(backup)
    finally:
        os.close(lock)


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, interrupted)
    main()
