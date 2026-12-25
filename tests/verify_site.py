#!/usr/bin/env python3
"""Automated verification harness for Yunxuan personal site redesign & privacy gate."""

from __future__ import annotations

import argparse
import os
from pathlib import Path
import re
import struct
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


class PerfTestSuite(unittest.TestCase):
    def test_minified_three_build_present_and_sized(self) -> None:
        build_dir = REPO_ROOT / "rainy-store" / "vendor" / "three" / "build"
        core_min = build_dir / "three.core.min.js"
        mod_min = build_dir / "three.module.min.js"
        self.assertTrue(core_min.is_file(), "three.core.min.js missing")
        self.assertTrue(mod_min.is_file(), "three.module.min.js missing")
        total_bytes = core_min.stat().st_size + mod_min.stat().st_size
        self.assertLess(total_bytes, 760_000, f"Minified Three.js bundle too large: {total_bytes} bytes")
        self.assertIn("SPDX-License-Identifier: MIT", core_min.read_text(encoding="utf-8")[:400])
        self.assertIn("SPDX-License-Identifier: MIT", mod_min.read_text(encoding="utf-8")[:400])

    def test_unminified_three_removed_and_zero_stale_references(self) -> None:
        build_dir = REPO_ROOT / "rainy-store" / "vendor" / "three" / "build"
        self.assertFalse((build_dir / "three.core.js").exists(), "Unminified three.core.js still present")
        self.assertFalse((build_dir / "three.module.js").exists(), "Unminified three.module.js still present")

        files_out = run_git("ls-files", "--cached", "--others", "--exclude-standard", "rainy-store")
        stale_refs: list[str] = []
        for rel in files_out.splitlines():
            rel = rel.strip()
            if not rel:
                continue
            p = REPO_ROOT / rel
            if not p.is_file() or p.suffix.lower() not in {".html", ".js", ".mjs"}:
                continue
            txt = p.read_text(encoding="utf-8", errors="ignore")
            if "three.module.js" in txt or "three.core.js" in txt:
                stale_refs.append(rel)
        self.assertEqual(stale_refs, [], f"Stale unminified Three.js references remain in: {stale_refs}")

        for sub in ("street/index.html", "noise/index.html"):
            html = (REPO_ROOT / "rainy-store" / sub).read_text(encoding="utf-8")
            self.assertIn("../vendor/three/build/three.module.min.js", html, f"{sub} importmap not updated")

    def test_street_defers_prefetch_until_after_first_frame(self) -> None:
        street_html = (REPO_ROOT / "rainy-store" / "street" / "index.html").read_text(encoding="utf-8")
        head_html = street_html.split("</head>", 1)[0]
        self.assertNotIn('rel="prefetch"', head_html, "street/index.html <head> still has eager prefetch")

        scene_js = (REPO_ROOT / "rainy-store" / "scene.js").read_text(encoding="utf-8")
        self.assertIn("saveData", scene_js, "scene.js idle prefetch must guard navigator.connection.saveData")
        self.assertIn("2g", scene_js, "scene.js idle prefetch must skip 2g/slow-2g networks")
        for route in ("../site/", "../studio/", "../noise/"):
            self.assertIn(route, scene_js, f"scene.js missing deferred floor prefetch for {route}")

    def test_vermilion_pavilion_glb_budget_and_self_contained(self) -> None:
        import json

        glb_path = REPO_ROOT / "rainy-store" / "assets" / "models" / "vermilion-pavilion.glb"
        self.assertTrue(glb_path.is_file(), "vermilion-pavilion.glb missing")
        data = glb_path.read_bytes()
        self.assertLess(len(data), 300_000, f"vermilion-pavilion.glb exceeds 300KB budget: {len(data)} bytes")
        magic, version, total_len = struct.unpack("<4sII", data[:12])
        self.assertEqual(magic, b"glTF")
        self.assertEqual(version, 2)
        self.assertEqual(total_len, len(data))
        chunk_len, chunk_type = struct.unpack("<I4s", data[12:20])
        self.assertEqual(chunk_type, b"JSON")
        gltf = json.loads(data[20 : 20 + chunk_len].decode("utf-8"))
        for section in ("buffers", "images"):
            for item in gltf.get(section, []):
                self.assertNotIn("uri", item, f"External URI forbidden in GLB {section}: {item}")
        accessors = gltf.get("accessors", [])
        triangles = 0
        for mesh in gltf.get("meshes", []):
            for prim in mesh.get("primitives", []):
                if prim.get("mode", 4) != 4:
                    continue
                if "indices" in prim:
                    triangles += accessors[prim["indices"]]["count"] // 3
                else:
                    pos_idx = prim["attributes"]["POSITION"]
                    triangles += accessors[pos_idx]["count"] // 3
        self.assertGreater(triangles, 1_500, f"GLB unexpectedly empty/over-decimated: {triangles} tris")
        self.assertLess(triangles, 25_000, f"GLB exceeds 25k triangle budget: {triangles} tris")
        has_window_mat = any(
            "窗纱" in mat.get("name", "") or mat.get("emissiveFactor", [0, 0, 0]) != [0, 0, 0]
            for mat in gltf.get("materials", [])
        )
        self.assertTrue(has_window_mat, "GLB missing identifiable warm-window emissive material")

    def test_pavilion_keeps_four_roofs_and_finial(self) -> None:
        import json

        data = (REPO_ROOT / "rainy-store/assets/models/vermilion-pavilion.glb").read_bytes()
        end = 20 + struct.unpack_from("<I", data, 12)[0]
        gltf = json.loads(data[20:end])

        def read(index):
            accessor = gltf["accessors"][index]
            view = gltf["bufferViews"][accessor["bufferView"]]
            start = end + 8 + view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
            fmt = struct.Struct({5123: "<H", 5125: "<I", 5126: "<3f"}[accessor["componentType"]])
            stride = view.get("byteStride", fmt.size)
            return [fmt.unpack_from(data, start + i * stride) for i in range(accessor["count"])]

        # 总面数合格也可能只剩零散屋瓦，逐层计算八角屋面在水平面上的覆盖面积。
        areas = [0.0] * 4
        height = 0
        for mesh in gltf["meshes"]:
            for part in mesh["primitives"]:
                points = read(part["attributes"]["POSITION"])
                height = max(height, max(p[1] for p in points))
                if "仰瓦" not in gltf["materials"][part["material"]]["name"]:
                    continue
                indices = read(part["indices"])
                for i in range(0, len(indices), 3):
                    (x, y, z), (u, _, v), (s, _, t) = [points[j] for j, in indices[i:i+3]]
                    level = sum(y > cut for cut in (10, 16, 21))
                    areas[level] += abs((u-x)*(t-z) - (s-x)*(v-z)) / 2

        for level, expected in enumerate((263, 252, 199, 217)):
            with self.subTest(floor=level + 1):
                self.assertAlmostEqual(areas[level], expected, delta=expected * .03)
        self.assertAlmostEqual(height, 33.14, delta=.05)

    def test_street_pavilion_loader_self_hosted_and_deferred(self) -> None:
        gltf_loader = REPO_ROOT / "rainy-store" / "vendor" / "three" / "examples" / "jsm" / "loaders" / "GLTFLoader.js"
        geom_utils = REPO_ROOT / "rainy-store" / "vendor" / "three" / "examples" / "jsm" / "utils" / "BufferGeometryUtils.js"
        self.assertTrue(gltf_loader.is_file(), "Self-hosted GLTFLoader.js missing")
        self.assertTrue(geom_utils.is_file(), "Self-hosted BufferGeometryUtils.js missing")
        for vendor_file in (gltf_loader, geom_utils):
            src = vendor_file.read_text(encoding="utf-8")
            self.assertNotRegex(
                src,
                r'(?m)^\s*import\b[^;\n]*\bfrom\s+["\']https?://|\bimport\s*\(\s*["\']https?://',
                f"External CDN import in {vendor_file.name}",
            )

        landmark_js = (REPO_ROOT / "rainy-store" / "pavilion-landmark.js").read_text(encoding="utf-8")
        self.assertIn("GLTFLoader", landmark_js)
        self.assertIn("vermilion-pavilion.glb", landmark_js)
        self.assertIn("castShadow = false", landmark_js)
        self.assertIn("catch", landmark_js, "pavilion-landmark.js must catch async load errors quietly")

        theme_js = (REPO_ROOT / "rainy-store" / "scene-theme.js").read_text(encoding="utf-8")
        self.assertIn("onDaylight", theme_js, "scene-theme.js must notify landmarks via onDaylight")

        scene_js = (REPO_ROOT / "rainy-store" / "scene.js").read_text(encoding="utf-8")
        self.assertIn("createPavilionLandmark", scene_js)
        animate_block = scene_js.split("function animate(", 1)[1]
        self.assertNotIn("if(!paused){updateWeather(dt);pavilionLandmark", animate_block)
        self.assertIn("pavilionLandmark.update(dt)", animate_block)
        first_frame_block = scene_js.split("if(firstFrame)", 1)[1]
        self.assertIn("pavilionLandmark.load()", first_frame_block, "Pavilion GLB must load only after firstFrame")

        portal_js = (REPO_ROOT / "rainy-store" / "portal.js").read_text(encoding="utf-8")
        self.assertNotIn("pavilion", portal_js.lower(), "Pavilion must not register interactive portal targets")


def jpeg_dimensions(path: Path) -> tuple[int, int]:
    data = path.read_bytes()
    if len(data) < 4 or data[0:2] != b"\xff\xd8":
        raise ValueError(f"Not a valid JPEG file: {path}")
    idx = 2
    sof_markers = {
        0xC0, 0xC1, 0xC2, 0xC3,
        0xC5, 0xC6, 0xC7,
        0xC9, 0xCA, 0xCB,
        0xCD, 0xCE, 0xCF,
    }
    while idx < len(data) - 9:
        if data[idx] != 0xFF:
            idx += 1
            continue
        marker = data[idx + 1]
        while marker == 0xFF and idx + 2 < len(data):
            idx += 1
            marker = data[idx + 1]
        if marker in (0xD8, 0xD9):
            idx += 2
            continue
        if marker in sof_markers:
            height, width = struct.unpack(">HH", data[idx + 5 : idx + 9])
            return width, height
        seg_len = struct.unpack(">H", data[idx + 2 : idx + 4])[0]
        idx += 2 + seg_len
    raise ValueError(f"Could not parse JPEG SOF dimensions from {path}")


class HomeTestSuite(unittest.TestCase):
    def test_home_references_new_assets_and_purges_quarry_legacy(self) -> None:
        index_html = (REPO_ROOT / "rainy-store" / "index.html").read_text(encoding="utf-8")
        self.assertIn("./home.css", index_html)
        self.assertIn("./home.js", index_html)
        for legacy_ref in ("quarry.css", "quarry.js", "quarry-shader.js"):
            self.assertNotIn(legacy_ref, index_html)

        deleted_paths = [
            "rainy-store/quarry.css",
            "rainy-store/quarry.js",
            "rainy-store/quarry-shader.js",
            "rainy-store/assets/evidence/stone-grain.png",
            "rainy-store/assets/fonts/noto-sans-sc-900-headings.woff2",
            "rainy-store/assets/fonts/oswald-latin.woff2",
            "rainy-store/assets/fonts/oswald-latin-ext.woff2",
        ]
        for rel in deleted_paths:
            self.assertFalse((REPO_ROOT / rel).exists(), f"Legacy quarry file still exists: {rel}")

    def test_home_head_theme_default_dark_no_prefetch_and_valid_og_cover(self) -> None:
        index_html = (REPO_ROOT / "rainy-store" / "index.html").read_text(encoding="utf-8")
        head_html = index_html.split("</head>", 1)[0]
        self.assertNotIn('rel="prefetch"', head_html, "index.html <head> must not contain eager prefetch")
        self.assertIsNone(re.search(r'<img\b[^>]*\bsrc=["\']\s*["\']', index_html), "Empty <img src=\"\"> found")
        self.assertIn('data-theme="dark"', index_html.splitlines()[1])
        self.assertIn("yoru-store-theme", head_html)
        self.assertRegex(head_html, r"\?\s*saved\s*:\s*['\"]dark['\"]")

        for meta_key in ('property="og:title"', 'property="og:description"', 'property="og:image"', 'name="twitter:card"'):
            self.assertIn(meta_key, head_html, f"Missing social tag {meta_key} in index.html")
        self.assertIn("https://www.maxfreedooom.cn/assets/og-cover.jpg", head_html)

        og_cover = REPO_ROOT / "rainy-store" / "assets" / "og-cover.jpg"
        self.assertTrue(og_cover.is_file(), "rainy-store/assets/og-cover.jpg missing")
        self.assertEqual(jpeg_dimensions(og_cover), (1200, 630), "og-cover.jpg must be 1200x630")

    def test_home_two_screen_subtraction_and_honest_macos_schematic(self) -> None:
        index_html = (REPO_ROOT / "rainy-store" / "index.html").read_text(encoding="utf-8")
        for removed in ("cq-shelf", "ai-craft", "compare-stage", 'id="gallery"', "待云轩", "简历"):
            self.assertNotIn(removed, index_html, f"Homepage still contains removed bloat/placeholder: {removed}")

        for required in (
            "street-model.webp",
            "1F",
            "2F",
            "3F",
            'id="works"',
            'id="about"',
            'loading="lazy"',
            "macOS 界面示意",
            "ImageCaptureCore",
            "IMG_0001.HEIC",
            "./ai/",
            "./cases/",
            "https://github.com/mhqamx",
            "辽ICP备2026025697号-1",
        ):
            self.assertIn(required, index_html, f"Homepage missing required element/copy: {required}")

        for work_name in ("<h3>夜灯街区</h3>", "<h3>videoPick</h3>", "<h3>噪音乐园</h3>", "<h3>LocalPhotoBackup</h3>"):
            self.assertEqual(index_html.count(work_name), 1, f"Work {work_name} must appear exactly once as a card heading")

    def test_home_street_preview_has_high_resolution_day_and_night_views(self) -> None:
        site = REPO_ROOT / "rainy-store"
        html = (site / "index.html").read_text(encoding="utf-8")
        card = html.split('class="work-card work-lead"', 1)[1].split("</article>", 1)[0]
        self.assertNotIn("night-street.mp4", html)
        self.assertIn('href="./street/"', card.split("<picture>", 1)[0])
        self.assertIn('media="(max-width: 1040px)"', card)
        self.assertIn('loading="lazy"', card)
        # 按桌面 383×426 的三倍、横幅 690×431 的两倍检查实际像素，避免低清素材被放大。
        for view, attr, minimum in (("corner", "src", (383 * 3, 426 * 3)), ("panorama", "srcset", (690 * 2, 431 * 2))):
            for theme in ("dark", "light"):
                path = f"./assets/evidence/street-{view}-{theme}.webp"
                self.assertIn(f'data-img-{theme}="{path}"', card)
                if theme == "dark":
                    self.assertIn(f'{attr}="{path}"', card)
                header = (site / path).read_bytes()[:30]
                self.assertEqual(header[8:16], b"WEBPVP8 ", path)
                width, height = struct.unpack_from("<HH", header, 26)
                self.assertGreaterEqual(width, minimum[0], path)
                self.assertGreaterEqual(height, minimum[1], path)

    def test_home_js_two_stage_prefetch_guards_savedata_and_2g(self) -> None:
        home_js_path = REPO_ROOT / "rainy-store" / "home.js"
        self.assertTrue(home_js_path.is_file(), "rainy-store/home.js missing")
        home_js = home_js_path.read_text(encoding="utf-8")
        self.assertIn("saveData", home_js)
        self.assertIn("slow-2g", home_js)
        self.assertIn("three.module.min.js", home_js)
        self.assertIn("three.core.min.js", home_js)
        self.assertIn("yoru-store-theme", home_js)

    def test_impeccable_craft_floor_no_eyebrow_and_tracking_floor(self) -> None:
        index_html = (REPO_ROOT / "rainy-store" / "index.html").read_text(encoding="utf-8")
        self.assertNotRegex(
            index_html,
            r'class="[^"]*(?:eyebrow|kicker|model-place)[^"]*"\s*>[^<]*</p>\s*<h[12]\b',
            "Eyebrow/kicker element detected immediately before h1/h2",
        )
        home_css = (REPO_ROOT / "rainy-store" / "home.css").read_text(encoding="utf-8")
        for match in re.finditer(r"letter-spacing\s*:\s*(-?\d*\.?\d+)em", home_css):
            val = float(match.group(1))
            self.assertGreaterEqual(val, -0.04, f"letter-spacing {val}em violates -0.04em craft floor")


class SubpagesTestSuite(unittest.TestCase):
    def test_site_removes_fixed_return_pills_and_offers_dual_wayfinding(self) -> None:
        site_html = (REPO_ROOT / "rainy-store" / "site" / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("return-to-rain", site_html, "/site/ still has fixed .return-to-rain pill overlaying copy")
        self.assertIn('href="../street/"', site_html, "/site/ missing link back to ../street/")
        self.assertIn('href="../"', site_html, "/site/ missing link back to ../ homepage")

    def test_studio_and_noise_offer_dual_wayfinding_and_fixed_noscript(self) -> None:
        studio_html = (REPO_ROOT / "rainy-store" / "studio" / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="../street/"', studio_html, "/studio/ missing link to ../street/")
        self.assertIn('href="../"', studio_html, "/studio/ missing link to ../ homepage")

        noise_html = (REPO_ROOT / "rainy-store" / "noise" / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="../street/"', noise_html, "/noise/ missing link to ../street/")
        self.assertIn('href="../"', noise_html, "/noise/ missing link to ../ homepage")
        noscript_match = re.search(r"<noscript>(.*?)</noscript>", noise_html, re.DOTALL)
        self.assertIsNotNone(noscript_match, "/noise/ missing <noscript>")
        self.assertIn('href="../street/"', noscript_match.group(1), "/noise/ <noscript> must link to ../street/")

    def test_noise_specimen_has_translucent_backdrop_plate(self) -> None:
        noise_css = (REPO_ROOT / "rainy-store" / "noise" / "noise.css").read_text(encoding="utf-8")
        self.assertRegex(
            noise_css,
            r"\.specimen\s*\{[^}]*backdrop-filter\s*:",
            "/noise/ .specimen lacks backdrop-filter frosted plate against particle ring",
        )
        self.assertRegex(
            noise_css,
            r"\.specimen\s*\{[^}]*border-radius\s*:",
            "/noise/ .specimen lacks rounded capsule framing",
        )

    def test_ai_family_distilled_to_four_top_nav_items_with_subnav_and_three_floor_copy(self) -> None:
        ai_routes = ("ai", "cases", "ask", "stack", "lab", "status", "notes")
        for route in ai_routes:
            html = (REPO_ROOT / "rainy-store" / route / "index.html").read_text(encoding="utf-8")
            nav_match = re.search(r'<nav class="ai-nav"[^>]*>(.*?)</nav>', html, re.DOTALL)
            self.assertIsNotNone(nav_match, f"/{route}/ missing .ai-nav")
            links = re.findall(r"<a\b[^>]*>(.*?)</a>", nav_match.group(1), re.DOTALL)
            self.assertEqual(
                len(links),
                4,
                f"/{route}/ .ai-nav expected 4 links, got {len(links)}: {links}",
            )
            joined = " | ".join(re.sub(r"<[^>]+>", "", item).strip() for item in links)
            for label in ("档案总览", "实战案例", "问答与实验", "回到街区"):
                self.assertIn(label, joined, f"/{route}/ .ai-nav missing '{label}' in {joined}")

        ai_shell = (REPO_ROOT / "rainy-store" / "ai" / "ai-shell.js").read_text(encoding="utf-8")
        for sub_route in ("ask/", "lab/", "stack/", "status/", "notes/"):
            self.assertIn(sub_route, ai_shell, f"ai-shell.js subnav missing {sub_route}")
        self.assertIn('href="${rootPrefix}"', ai_shell, "ai-shell.js footer missing link to root homepage")

        ai_index = (REPO_ROOT / "rainy-store" / "ai" / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("四层夜灯商店", ai_index, "ai/index.html still contains legacy 四层夜灯商店 copy")

    def test_core_subpages_include_opengraph_and_twitter_cards(self) -> None:
        for route in ("street", "site", "studio", "noise", "ai", "cases", "ask", "stack", "lab", "status", "notes"):
            html = (REPO_ROOT / "rainy-store" / route / "index.html").read_text(encoding="utf-8")
            head = html.split("</head>", 1)[0]
            for tag in ('property="og:title"', 'property="og:description"', 'property="og:image"', 'name="twitter:card"'):
                self.assertIn(tag, head, f"/{route}/index.html missing {tag}")
            self.assertIn("https://www.maxfreedooom.cn/assets/og-cover.jpg", head)

    def test_all_public_routes_local_links_and_assets_resolve(self) -> None:
        site_root = REPO_ROOT / "rainy-store"
        routes = ["", "street", "site", "studio", "noise", "ai", "cases", "ask", "stack", "lab", "status", "notes"]
        missing: list[str] = []
        attr_rx = re.compile(r'\b(?:href|src|poster|data-src|data-poster-dark|data-poster-light|data-img-dark|data-img-light)=["\']([^"\']+)["\']')
        for route in routes:
            page = (site_root / route / "index.html") if route else (site_root / "index.html")
            self.assertTrue(page.is_file(), f"Missing route HTML: {page}")
            html = page.read_text(encoding="utf-8")
            for raw_target in attr_rx.findall(html):
                if raw_target.startswith(("http://", "https://", "data:", "mailto:", "#", "${")):
                    continue
                clean = raw_target.split("#", 1)[0].split("?", 1)[0]
                if not clean:
                    continue
                resolved = (page.parent / clean).resolve()
                if resolved.is_dir():
                    resolved = resolved / "index.html"
                if not resolved.exists():
                    missing.append(f"{page.relative_to(REPO_ROOT)} -> {raw_target}")
        self.assertEqual(missing, [], f"Broken local links/assets detected: {missing}")


SUITES: dict[str, type[unittest.TestCase]] = {
    "privacy": PrivacyTestSuite,
    "perf": PerfTestSuite,
    "home": HomeTestSuite,
    "subpages": SubpagesTestSuite,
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
