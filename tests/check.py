"""Check the Pages artifact and an independent Hugo Modules consumer."""

from html.parser import HTMLParser
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urljoin, urlsplit


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.styles = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a" and "href" in attrs:
            self.links.append(attrs["href"])
        if tag == "link" and attrs.get("rel") == "stylesheet":
            self.styles.append(attrs["href"])


def resolve_inside(root, relative):
    path = (root / relative).resolve()
    if not path.is_relative_to(root):
        raise SystemExit(f"Path outside {root}: {relative}")
    return path


def check(root, base, expected, *, allow_extra=False):
    root = root.resolve()
    base_url = urlsplit(base)
    pages = {str(p.relative_to(root)) for p in root.rglob("*.html")}
    if missing := expected - pages:
        raise SystemExit(f"Missing pages: {missing}")
    if not allow_extra and pages != expected:
        raise SystemExit(f"Unexpected pages: {pages - expected}")
    for name in pages:
        html = resolve_inside(root, name).read_text()
        parser = Links()
        parser.feed(html)
        if not parser.styles:
            raise SystemExit(f"{name}: missing stylesheet")
        for href in parser.links + parser.styles:
            url = urlsplit(urljoin(base + name, href))
            if href not in parser.styles and url.netloc != base_url.netloc:
                continue
            if not url.geturl().startswith(base):
                raise SystemExit(f"{name}: link outside {base}: {href}")
            path = resolve_inside(root, unquote(url.path.removeprefix(base_url.path)))
            if path.is_dir():
                path = resolve_inside(root, path / "index.html")
            if not path.is_file() or not path.stat().st_size:
                raise SystemExit(f"{name}: broken link: {href}")


demo = {"index.html"} | {
    f"{p}/index.html" for p in ("about", "services", "news", "news/preview", "contact", "privacy")
}
check(Path("exampleSite/public"), "https://gkzz.github.io/corp/", demo, allow_extra=True)

with TemporaryDirectory() as temp:
    site = Path(temp)
    base = "https://example.org/client/"
    (site / "go.mod").write_text(f"""module example.org/client

go 1.22

require github.com/gkzz/corp v0.0.0
replace github.com/gkzz/corp => "{Path.cwd()}"
""")
    (site / "hugo.toml").write_text(f"""baseURL = "{base}"
title = "Acme"
[[module.imports]]
path = "github.com/gkzz/corp"
""")
    (site / "content").mkdir()
    (site / "content/post.md").write_text('+++\ntitle = "Post"\ntags = ["test"]\n+++\n')
    run(["hugo", "--panicOnWarning"], cwd=site, check=True)
    output = site / "public"
    check(output, base, {"index.html", "post/index.html", "categories/index.html",
                         "tags/index.html", "tags/test/index.html"})
    if "<h1>Acme</h1>" not in (output / "index.html").read_text():
        raise SystemExit("Missing site title fallback")
    for page in output.rglob("*.html"):
        html = page.read_text()
        if any(s in html for s in ("noindex", "試験公開", "Software &amp; Engineering")):
            raise SystemExit(f"Demo settings leaked into {page}")
