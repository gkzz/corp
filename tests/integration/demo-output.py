"""Check output replacement without touching the repository's dist directory."""

import fcntl
import os
import runpy
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

demo = runpy.run_path(str(Path(__file__).with_name("verify-demo.py")))


class OutputTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.output = self.root / "dist"
        self.backup = self.root / ".dist.previous"
        self.output.mkdir()
        (self.output / "old").touch()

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
