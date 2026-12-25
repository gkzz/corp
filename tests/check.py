"""Check the demo and an independent Hugo Modules consumer."""

from html.parser import HTMLParser
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urljoin, urlsplit


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ctas = []
        self.styles = []
        self.skip_text = None
        self.nav_label = None
        self.in_skip = False
        self.canonical = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href")
        if tag != "a" and any((attrs.get(key) or "").startswith("http://") for key in ("src", "href")):
            raise SystemExit(f"Insecure URL in {tag}: {attrs}")
        if tag == "nav":
            self.nav_label = attrs.get("aria-label")
        if tag == "a":
            self.in_skip = attrs.get("href") == "#main"
        if tag == "a" and "href" in attrs:
            self.links.append(attrs["href"])
            if "cta" in attrs.get("class", "").split():
                self.ctas.append(attrs["href"])
        if tag == "link" and attrs.get("rel") == "stylesheet":
            self.styles.append(attrs["href"])

    def handle_data(self, data):
        if self.in_skip:
            self.skip_text = data.strip()

    def handle_endtag(self, tag):
        if tag == "a":
            self.in_skip = False


def resolve_inside(root, relative):
    path = (root / relative).resolve()
    if not path.is_relative_to(root):
        raise SystemExit(f"Path outside {root}: {relative}")
    return path


def check(root, base, expected, *, labels, contact=None, allow_extra=False):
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
        expected_url = urljoin(base, name.removesuffix("index.html") if Path(name).name == "index.html" else name)
        if parser.canonical != expected_url:
            raise SystemExit(f"{name}: expected canonical {expected_url}, got {parser.canonical}")
        if [urljoin(base + name, href) for href in parser.ctas] != ([base + contact] if contact else []):
            raise SystemExit(f"{name}: unexpected contact links: {parser.ctas}")
        if (parser.skip_text, parser.nav_label) != labels:
            raise SystemExit(f"{name}: unexpected skip link or navigation label")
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
check(Path("exampleSite/public"), "https://corp.gkzz.dev/", demo,
      labels=("本文へ", "メイン"), contact="contact/", allow_extra=True)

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
    (site / "content/post.md").write_text('+++\ntitle = "Post"\nweight = 1\ntags = ["test"]\n+++\n')
    run(["hugo", "--panicOnWarning"], cwd=site, check=True)
    output = site / "public"
    check(output, base, {"index.html", "post/index.html", "categories/index.html",
                         "tags/index.html", "tags/test/index.html"},
          labels=("Skip to main content", "Main"))
    if "<h1>Acme</h1>" not in (output / "index.html").read_text():
        raise SystemExit("Missing site title fallback")
    for page in output.rglob("*.html"):
        html = page.read_text()
        if any(s in html for s in ("noindex", "試験公開", "Software &amp; Engineering")):
            raise SystemExit(f"Demo settings leaked into {page}")
