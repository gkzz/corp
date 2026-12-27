"""Check output replacement without touching the repository's dist directory."""

import fcntl
import os
import runpy
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch

demo = runpy.run_path(str(Path(__file__).resolve().parents[2] / "scripts/build-demo.py"))
verifier = runpy.run_path(str(Path(__file__).with_name("verify-demo.py")))


class VerificationTests(unittest.TestCase):
    base = "https://example.org/demo/"

    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        (self.root / "contact").mkdir()
        (self.root / "contact/index.html").write_text("<p>Contact</p>")
        (self.root / "assets").mkdir()
        (self.root / "assets/site.css").write_text("body {}")
        self.home = self.root / "index.html"
        self.home.write_text(self.valid_home())

    def valid_home(self):
        return (
            f'<link rel="canonical" href="{self.base}">\n'
            '<meta name="robots" content="noindex, nofollow">\n'
            '<link rel="stylesheet" href="/demo/assets/site.css">\n'
            '<p>localhost</p><a href="https://example.org/localhost">Docs</a>'
        )

    def verify(self):
        verifier["verify"](self.root, self.base)

    def test_accepts_valid_site_and_localhost_in_text(self):
        self.verify()

    def test_rejects_credentials_even_when_canonical_matches(self):
        url = "https://reviewer@example.org/demo/"
        self.home.write_text(self.valid_home().replace(self.base, url))
        with self.assertRaisesRegex(SystemExit, "credentials") as error:
            verifier["verify"](self.root, url)
        self.assertNotIn("reviewer", str(error.exception))

    def test_rejects_localhost_in_child_url_attributes(self):
        for html in (
            '<a href="http://localhost:1313/">link</a>',
            '<img src="//LOCALHOST./image.png">',
            '<img srcset="/image.png 1x, https://localhost/a.png 2x">',
        ):
            with self.subTest(html=html):
                (self.root / "contact/index.html").write_text(html)
                with self.assertRaisesRegex(SystemExit, "Local preview URL"):
                    self.verify()

    def test_rejects_wrong_or_duplicate_canonical(self):
        for canonical in (
            '<link rel="canonical" href="https://wrong.example/">',
            f'<link rel="canonical" href="{self.base}"><link rel="canonical" href="{self.base}">',
        ):
            with self.subTest(canonical=canonical):
                self.home.write_text(canonical + '<meta name="robots" content="noindex">'
                                     + '<link rel="stylesheet" href="/demo/assets/site.css">')
                with self.assertRaisesRegex(SystemExit, "canonical"):
                    self.verify()

    def test_rejects_missing_noindex(self):
        self.home.write_text(
            f'<link rel="canonical" href="{self.base}">'
            '<meta name="robots" content="index, follow">'
            '<link rel="stylesheet" href="/demo/assets/site.css">'
        )
        with self.assertRaisesRegex(SystemExit, "noindex"):
            self.verify()

    def test_rejects_missing_or_external_stylesheet(self):
        for stylesheet in ("/demo/missing.css", "https://cdn.example/site.css"):
            with self.subTest(stylesheet=stylesheet):
                self.home.write_text(
                    f'<link rel="canonical" href="{self.base}">'
                    '<meta name="robots" content="noindex">'
                    f'<link rel="stylesheet" href="{stylesheet}">'
                )
                with self.assertRaises(SystemExit):
                    self.verify()

    def test_rejects_missing_stylesheet_link(self):
        self.home.write_text(self.valid_home().replace("stylesheet", "alternate"))
        with self.assertRaisesRegex(SystemExit, "Missing homepage stylesheet"):
            self.verify()

    def test_rejects_missing_contact_page(self):
        (self.root / "contact/index.html").unlink()
        with self.assertRaisesRegex(SystemExit, "contact/index.html"):
            self.verify()


class OutputTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.output = self.root / "dist"
        self.backup = self.root / ".dist.previous"
        self.output.mkdir()
        (self.output / "old").touch()

    @patch.object(Path, "cwd", side_effect=AssertionError("Accessed workspace before validation"))
    def test_rejects_userinfo_before_building(self, _cwd):
        run = Mock()
        for userinfo in ("user", "user:example", ":example", "user%40name", ""):
            url = f"https://{userinfo}@example.org/"
            with self.subTest(userinfo=userinfo), patch.dict(os.environ, HUGO_BASEURL=url):
                with patch.dict(demo["main"].__globals__, run=run):
                    with self.assertRaises(SystemExit) as error:
                        demo["main"]()
                run.assert_not_called()
                self.assertEqual(str(error.exception), "HUGO_BASEURL must not contain credentials")

    def test_failed_rename_restores_output(self):
        with self.assertRaises(FileNotFoundError):
            demo["install"](self.root / "missing", self.output, self.backup)
        self.assertTrue((self.output / "old").is_file())
        self.assertFalse(self.backup.exists())

    @patch.dict(os.environ, HUGO_BASEURL="https://example.org/")
    def test_concurrent_build_is_rejected(self):
        lock = os.open(self.root, os.O_RDONLY)
        self.addCleanup(os.close, lock)
        fcntl.flock(lock, fcntl.LOCK_EX)
        with patch.object(Path, "cwd", return_value=self.root):
            with self.assertRaisesRegex(SystemExit, "Another demo build"):
                demo["main"]()
        self.assertTrue((self.output / "old").is_file())


if __name__ == "__main__":
    unittest.main()
