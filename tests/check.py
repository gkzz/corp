"""Check the local demo and an independent Hugo Modules consumer."""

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

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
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
    f"{p}/index.html" for p in ("about", "services", "access", "contact", "privacy")
}
check(Path("dist"), "http://localhost:1313/office/", demo,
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
        if "<iframe" in html or "www.google.com/maps" in html:
            raise SystemExit(f"Unexpected map without areaMap settings in {page}")
        if any(s in html for s in ("noindex", "試験公開", "福来る行政書士事務所（サンプル）")):
            raise SystemExit(f"Demo settings leaked into {page}")

    # Exercise the optional map in a consumer without loading Google Maps.
    access = site / "content/access.md"
    for fields, error in [
        ('center = "0,0"\ntitle = "Map"', None),
        ('center = "-90, 180"\ntitle = "Map"', None),
        ('center = "90,-180"\ntitle = "Map"', None),
        ("", "areaMap.title is required"),
        ('title = "Map"', "areaMap.center must be"),
        ('center = "0,0"', "areaMap.title is required"),
        ('center = "0,0"\ntitle = "   "', "areaMap.title is required"),
        ('center = "invalid"\ntitle = "Map"', "areaMap.center must be"),
        ('center = "-90.1,0"\ntitle = "Map"', "areaMap.center is out of range"),
        ('center = "0,180.1"\ntitle = "Map"', "areaMap.center is out of range"),
    ]:
        access.write_text(f'+++\ntitle = "Access"\n[params.areaMap]\n{fields}\n+++\n')
        result = run(["hugo", "--panicOnWarning"], cwd=site, capture_output=True, text=True)
        log = result.stdout + result.stderr
        if error:
            if not result.returncode or error not in log:
                raise SystemExit(f"Expected {error} for {fields}\n{log}")
        elif result.returncode or '<iframe' not in (output / "access/index.html").read_text():
            raise SystemExit(f"Expected a map for {fields}\n{log}")
