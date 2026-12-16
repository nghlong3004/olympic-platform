"""Offline safety checks; no publish/merge operations are allowed in these fixtures."""
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

SCRIPT = Path(__file__).with_name("ship.sh").resolve()


class ShipGuards(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.env = dict(os.environ, GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1",
                        GIT_AUTHOR_NAME="Fixture", GIT_AUTHOR_EMAIL="fixture@example.invalid",
                        GIT_COMMITTER_NAME="Fixture", GIT_COMMITTER_EMAIL="fixture@example.invalid")
        # If a guard regresses, halt before the first GitHub request.
        tools = self.root / "tools"
        tools.mkdir()
        gh = tools / "gh"
        gh.write_text('#!/bin/sh\nprintf "Unexpected GitHub call\\n" >&2\nexit 99\n')
        gh.chmod(0o755)
        self.env["PATH"] = f"{tools}:{self.env['PATH']}"
        self.git("init", "--quiet", "--initial-branch=main")
        self.git("commit", "--quiet", "--allow-empty", "-m", "fixture")
        # tools are not part of the fixture's working tree.
        (self.root / ".git/info/exclude").write_text("tools/\n")
        self.initial = self.git("rev-parse", "HEAD")

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root, env=self.env,
                                       text=True, stderr=subprocess.STDOUT).strip()

    def reject(self, text, *args):
        process = subprocess.run(["bash", str(SCRIPT), *args], cwd=self.root,
                                 env=self.env, capture_output=True, text=True, timeout=10)
        self.assertNotEqual(process.returncode, 0)
        self.assertIn(text, process.stderr)
        self.assertNotIn("Unexpected GitHub call", process.stderr)
        self.assertEqual(self.git("rev-parse", "HEAD"), self.initial)

    def test_arguments(self):
        for args in ((), ("  ",), ("foo\nbar",), ("one", "two")):
            with self.subTest(args=args):
                self.reject("Usage:", *args)

    def test_clean_main(self):
        self.reject("Nothing staged on main", "chore: fixture")

    def test_untracked(self):
        (self.root / "untracked.txt").write_text("private work\n")
        self.reject("Stage the intended files", "chore: fixture")

    def test_unstaged(self):
        path = self.root / "task.txt"
        path.write_text("staged\n")
        self.git("add", "task.txt")
        path.write_text("unrelated changes\n")
        self.reject("Stage the intended files", "chore: fixture")

    def test_whitespace(self):
        (self.root / "task.txt").write_text("bad whitespace \n")
        self.git("add", "task.txt")
        process = subprocess.run(["bash", str(SCRIPT), "chore: fixture"], cwd=self.root,
                                 env=self.env, capture_output=True, text=True, timeout=10)
        self.assertNotEqual(process.returncode, 0)
        self.assertIn("trailing whitespace", process.stdout)
        self.assertEqual(self.git("rev-parse", "HEAD"), self.initial)

    def test_detached_head(self):
        self.git("switch", "--detach")
        self.reject("Detached HEAD", "chore: fixture")

    def test_non_github_origin(self):
        (self.root / "task.txt").write_text("staged\n")
        self.git("add", "task.txt")
        self.git("remote", "add", "origin", str(self.root / "remote.git"))
        self.reject("Expected a GitHub origin", "chore: fixture")


if __name__ == "__main__":
    unittest.main()
