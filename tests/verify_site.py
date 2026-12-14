#!/usr/bin/env python3
"""Automated verification harness for Yunxuan personal site redesign & privacy gate."""

from __future__ import annotations

import argparse
import os
from pathlib import Path
import re
import subprocess
import sys
import unittest

REPO_ROOT = Path(__file__).resolve().parents[1]
EXPECTED_IDENTITY = "云轩 <noreply@users.noreply.github.com>"

BANNED_PATH_PATTERNS = [
    r"^preview\.command$",
    r"^progress\.md$",
    r".*\.conf$",
    r".*\.conf\.example$",
    r"^upload(?:/|$)",
    r"^cursor-build-demo(?:/|$)",
    r"^_bmad(?:/|$)",
    r"^_bmad-output(?:/|$)",
    r"^\.agents(?:/|$)",
    r"^skills-lock\.json$",
    r"^index\.html$",
    r"^rainy-store/tv(?:/|$)",
    r"^rainy-store/studio/combine-demo\.html$",
    r"^rainy-store/studio/media/.*\.webp\.json$",
    r"^\.superpowers(?:/|$)",
    r"^\.impeccable/(?:mocks|reference|review|build|questions)(?:/|$)",
    r"^\.impeccable/(?:brief-draft\.md|config\.local\.json)$",
    r"(?:^|/)__pycache__(?:/|$)",
    r".*\.pyc$",
]

TEXT_EXTENSIONS = {
    ".md",
    ".html",
    ".css",
    ".js",
    ".mjs",
    ".cjs",
    ".json",
    ".py",
    ".sh",
    ".txt",
    ".yml",
    ".yaml",
    ".xml",
    ".svg",
    ".gitignore",
}


def run_git(*args: str) -> str:
    proc = subprocess.run(
        ["git", *args],
        cwd=REPO_ROOT,
        check=True,
        capture_output=True,
        text=True,
    )
    return proc.stdout


def build_sensitive_patterns() -> list[tuple[str, re.Pattern[str]]]:
    """Build sensitive patterns dynamically without embedding PII literals in repo source."""
    raw: list[tuple[str, str]] = [
        ("server-web-root", re.escape("/".join(["", "var", "www"]))),
        ("server-backup-dir", re.escape("/".join(["", "var", "backups"]))),
        ("server-nginx-dir", re.escape("/".join(["", "etc", "nginx"]))),
        ("local-users-path", re.escape("/".join(["", "Users", ""]))),
        ("personal-mail-domain", r"(?i)\b[\w.+-]+@" + "gmail" + r"\.com\b"),
        ("preview-ssh-user", re.escape("portfolio-preview" + "@")),
        ("private-key-header", r"BEGIN (?:OPENSSH|RSA|EC) PRIVATE KEY"),
    ]

    dynamic_tokens: set[str] = set()
    home_name = Path.home().name.strip()
    if home_name and len(home_name) >= 3:
        dynamic_tokens.add(home_name)
    env_user = os.environ.get("USER", "").strip()
    if env_user and len(env_user) >= 3:
        dynamic_tokens.add(env_user)

    for cfg_key in ("user.name", "user.email"):
        proc = subprocess.run(
            ["git", "config", "--global", cfg_key],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
        )
        val = proc.stdout.strip()
        if val and val not in ("云轩", "noreply@users.noreply.github.com"):
            dynamic_tokens.add(val)
            if "@" in val:
                local_part = val.split("@", 1)[0].strip()
                if len(local_part) >= 4:
                    dynamic_tokens.add(local_part)

    for tok in sorted(dynamic_tokens):
        raw.append((f"host-pii:{tok[:2]}***", rf"(?i){re.escape(tok)}"))

    preview_cmd = REPO_ROOT / "preview.command"
    if preview_cmd.is_file():
        text = preview_cmd.read_text(encoding="utf-8", errors="ignore")
        for ip in set(re.findall(r"\b(?:\d{1,3}\.){3}\d{1,3}\b", text)):
            if not ip.startswith(("127.", "0.")):
                octets = ip.split(".")
                subnet_prefix = rf"\b{re.escape(octets[0])}\.{re.escape(octets[1])}\.\d+\.\d+\b"
                raw.append(("server-ip-subnet", subnet_prefix))

    return [(label, re.compile(pat)) for label, pat in raw]


class PrivacyTestSuite(unittest.TestCase):
    def test_no_banned_files_tracked_or_unignored(self) -> None:
        files_out = run_git("ls-files", "--cached", "--others", "--exclude-standard")
        candidates = [line.strip() for line in files_out.splitlines() if line.strip()]
        compiled = [re.compile(p) for p in BANNED_PATH_PATTERNS]
        offenders: list[str] = []
        for rel in candidates:
            if any(rx.search(rel) for rx in compiled):
                offenders.append(rel)
        self.assertEqual(
            offenders,
            [],
            f"Banned operational/draft files are tracked or unignored: {offenders}",
        )

    def test_candidate_files_free_of_sensitive_patterns(self) -> None:
        files_out = run_git("ls-files", "--cached", "--others", "--exclude-standard")
        candidates = [line.strip() for line in files_out.splitlines() if line.strip()]
        patterns = build_sensitive_patterns()
        hits: list[str] = []

        for rel in candidates:
            path = REPO_ROOT / rel
            if not path.is_file():
                continue
            if path.suffix.lower() not in TEXT_EXTENSIONS and path.name != ".gitignore":
                continue
            content = path.read_text(encoding="utf-8", errors="ignore")
            for label, rx in patterns:
                match = rx.search(content)
                if match:
                    hits.append(f"{rel} [{label}]")

        self.assertEqual(hits, [], f"Sensitive pattern matches found in files: {hits}")

    def test_product_md_excludes_draft_tv_route(self) -> None:
        product_md = (REPO_ROOT / "PRODUCT.md").read_text(encoding="utf-8")
        self.assertNotIn("/tv/", product_md, "PRODUCT.md still references unpublished /tv/ draft")
        self.assertNotIn("rainy-store/tv/", product_md, "PRODUCT.md still references rainy-store/tv/")

    def test_git_branch_history_clean_identity_and_patches(self) -> None:
        branches_out = run_git("for-each-ref", "--format=%(refname:short)", "refs/heads/")
        branches = [b.strip() for b in branches_out.splitlines() if b.strip()]
        self.assertIn("main", branches, "main branch must exist")
        self.assertNotIn("codex/studio-showcase", branches, "legacy tainted branch still present in refs/heads/")

        identities_out = run_git("log", "--branches", "--format=%h|%an <%ae>|%cn <%ce>")
        bad_identities: list[str] = []
        expected_pair = f"{EXPECTED_IDENTITY}|{EXPECTED_IDENTITY}"
        for line in identities_out.splitlines():
            if not line.strip():
                continue
            sha, rest = line.split("|", 1)
            if rest != expected_pair:
                bad_identities.append(f"{sha}:{rest}")
        self.assertEqual(
            bad_identities,
            [],
            f"Non-desensitized git author/committer in branch history: {bad_identities}",
        )

        patch_text = run_git("log", "--branches", "-p")
        patterns = build_sensitive_patterns()
        patch_hits = [label for label, rx in patterns if rx.search(patch_text)]
        self.assertEqual(
            patch_hits,
            [],
            f"Sensitive patterns detected in git branch commit history patches: {patch_hits}",
        )


SUITES: dict[str, type[unittest.TestCase]] = {
    "privacy": PrivacyTestSuite,
}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Verify Yunxuan personal site")
    parser.add_argument(
        "--suite",
        choices=["all", *SUITES.keys()],
        default="all",
        help="Verification suite to execute",
    )
    args = parser.parse_args(argv)

    loader = unittest.TestLoader()
    suite = unittest.TestSuite()
    selected = SUITES.values() if args.suite == "all" else [SUITES[args.suite]]
    for cls in selected:
        suite.addTests(loader.loadTestsFromTestCase(cls))

    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    return 0 if result.wasSuccessful() else 1


if __name__ == "__main__":
    sys.exit(main())
