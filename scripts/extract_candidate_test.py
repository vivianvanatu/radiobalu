import os
import pathlib
import runpy
import stat
import sys
import tempfile
import unittest
import zipfile


class CandidateExtractionTests(unittest.TestCase):
    def extract(self, entries):
        self.temp = tempfile.TemporaryDirectory(prefix="radiobalu-zip-")
        self.addCleanup(self.temp.cleanup)
        root = pathlib.Path(self.temp.name)
        archive = root / "candidate.zip"
        with zipfile.ZipFile(archive, "w") as target:
            for name, value in entries:
                if isinstance(name, str):
                    original = name
                    name = zipfile.ZipInfo(name)
                    name.filename = original  # Preserve malicious Windows separators in fixture bytes.
                target.writestr(name, value)
        previous = sys.argv
        sys.argv = ["extract-candidate.py", str(archive), str(root / "output")]
        try:
            runpy.run_path(str(pathlib.Path(__file__).with_name("extract-candidate.py")), run_name="__main__")
        finally:
            sys.argv = previous
        return root / "output"

    def test_extracts_regular_nested_files(self):
        output = self.extract([("server/server.mjs", "export {}"), ("functions/.env.preview", "RADIO_ENV=preview")])
        self.assertEqual((output / "server/server.mjs").read_text(), "export {}")
        self.assertTrue((output / "functions/.env.preview").exists())

    def test_rejects_traversal_absolute_and_windows_paths(self):
        for name in ["../escape", "/absolute", "a/../../escape", "C:/escape", "a\\escape"]:
            with self.subTest(name=name):
                if name == "a\\escape" and os.sep == "\\":
                    # Windows zipfile normalizes backslashes on read, keeping this target inside output.
                    output = self.extract([(name, "bad")])
                    self.assertEqual((output / "a/escape").read_text(), "bad")
                else:
                    with self.assertRaises(ValueError):
                        self.extract([(name, "bad")])

    def test_rejects_symlink_before_writing_files(self):
        item = zipfile.ZipInfo("link")
        item.create_system = 3
        item.external_attr = (stat.S_IFLNK | 0o777) << 16
        with self.assertRaises(ValueError):
            self.extract([(item, "../outside")])

    def test_rejects_duplicate_destination(self):
        with self.assertRaises(ValueError):
            self.extract([("server/server.mjs", "first"), ("server/./server.mjs", "second")])


if __name__ == "__main__":
    unittest.main()
