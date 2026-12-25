"""Tests for the shared dataset helpers (no network, no writes to src/data)."""

import json
import tempfile
import unittest
from pathlib import Path
from typing import ClassVar

import add_project_lib as lib

META = {"lastUpdated": "2026-12-20", "categories": lib.VALID_CATEGORIES, "domains": lib.VALID_DOMAINS}
DIMS = [{"key": "frontendUi", "label": "前端", "shortLabel": "前端", "keywords": ["ui"]}]


def make_project(**overrides):
    project = {
        "id": "example-repo",
        "name": "example/repo",
        "category": "熱門 Top 3",
        "domain": "開發工具",
        "language": "Python",
        "url": "https://github.com/example/repo",
        "stars": 1200,
        "heatLabel": "總星數 1,200",
        "addedDate": "2026-12-20",
    }
    project.update(overrides)
    return project


class FormatAndScoreTests(unittest.TestCase):
    def test_slugify(self):
        self.assertEqual(lib.slugify("Owner/Repo.Name_v2"), "owner-repo-name-v2")
        self.assertEqual(lib.slugify("--A--"), "a")

    def test_format_stars(self):
        self.assertEqual(lib.format_stars(None), "高頻更新")
        self.assertEqual(lib.format_stars(99999), "99,999")
        self.assertEqual(lib.format_stars(100000), "10.0 萬+")
        self.assertEqual(lib.format_stars(235730), "23.6 萬+")

    def test_heat_score_bounds_and_growth_boost(self):
        self.assertEqual(lib.compute_heat_score(None, None), 78)
        self.assertEqual(lib.compute_heat_score(0, None), 63)  # floors at 100 stars
        self.assertEqual(lib.compute_heat_score(10**9, None), 95)  # base caps at 95
        self.assertEqual(lib.compute_heat_score(10**9, 10**6), 100)  # boost caps at +12, total at 100
        quiet = lib.compute_heat_score(5000, 0)
        busy = lib.compute_heat_score(5000, 800)
        self.assertEqual(busy - quiet, 10)
        self.assertEqual(lib.compute_heat_score(5000, -500), quiet - 6)

    def test_taipei_today_is_a_date(self):
        self.assertEqual(lib.TAIPEI_TZ.utcoffset(None).total_seconds(), 8 * 3600)
        self.assertEqual(len(lib.taipei_today().isoformat()), 10)


class DatasetRoundTripTests(unittest.TestCase):
    def test_render_then_parse_round_trips(self):
        projects = [make_project(coreFunction="含有 ]; 與 }; 的描述不應截斷解析")]
        raw = lib.render_dataset_js(META, DIMS, projects)
        self.assertEqual(lib.parse_dataset(raw), (META, DIMS, projects))

    def test_parse_reports_missing_variable(self):
        with self.assertRaisesRegex(ValueError, "RADAR_PROJECTS"):
            lib.parse_dataset("window.RADAR_META = {};\nwindow.RADAR_DIMENSIONS = [];\n")

    def test_parse_reports_invalid_json(self):
        raw = "window.RADAR_META = {};\nwindow.RADAR_DIMENSIONS = [];\nwindow.RADAR_PROJECTS = [oops];"
        with self.assertRaisesRegex(ValueError, "不是合法 JSON"):
            lib.parse_dataset(raw)

    def test_save_and_load_use_given_path(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "projects.js"
            lib.save_dataset(META, DIMS, [make_project()], path=path)
            text = path.read_text(encoding="utf-8")
            self.assertTrue(text.startswith("/**"))
            self.assertIn("module.exports", text)
            self.assertEqual(lib.load_dataset(path)[2][0]["name"], "example/repo")

    def test_current_dataset_renders_byte_identical(self):
        meta, dims, projects = lib.load_dataset()
        self.assertEqual(lib.render_dataset_js(meta, dims, projects), lib.DATA_JS_PATH.read_text(encoding="utf-8"))


class DigestTests(unittest.TestCase):
    def test_counts_every_category_and_domain(self):
        projects = [
            make_project(),
            make_project(id="b", name="b/b", category="竄紅黑馬", domain="本地推論", stars=None),
        ]
        digest = lib.render_digest(META, projects)
        self.assertIn("- **Total Projects**: 2", digest)
        self.assertIn("- **Tracked Stars Sum**: 1,200", digest)
        self.assertIn("- 竄紅黑馬: 1", digest)
        self.assertIn("- 高熱延續: 0", digest)
        self.assertIn("- 資安紅隊: 0", digest)
        self.assertTrue(digest.endswith("|\n"))

    def test_table_cells_cannot_break_the_table(self):
        digest = lib.render_digest(META, [make_project(heatLabel="a | b\nc")])
        row = digest.strip().splitlines()[-1]
        self.assertIn("a \\| b c", row)
        self.assertEqual(row.count(" | "), 5)

    def test_rebuild_digest_writes_given_path(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "digest.md"
            lib.rebuild_digest(META, [make_project()], path=path)
            self.assertIn("[example/repo](https://github.com/example/repo)", path.read_text(encoding="utf-8"))


class NormalizeProjectTests(unittest.TestCase):
    BASE: ClassVar[dict] = {
        "name": " owner/tool ",
        "coreFunction": " 核心 ",
        "architecture": "原理",
        "valueAndUseCase": "價值",
    }

    def test_fills_defaults_app_js_needs(self):
        p = lib.normalize_project(dict(self.BASE), "2026-12-20")
        self.assertEqual(p["id"], "owner-tool")
        self.assertEqual(p["name"], "owner/tool")
        self.assertEqual(p["url"], "https://github.com/owner/tool")
        self.assertEqual(p["category"], "高熱延續")
        self.assertEqual(p["domain"], "開發工具")
        self.assertEqual(p["coreFunction"], "核心")
        self.assertEqual(p["fitDimensions"], lib.DOMAIN_DEFAULT_DIMS["開發工具"])
        self.assertIsNot(p["fitDimensions"], lib.DOMAIN_DEFAULT_DIMS["開發工具"])
        self.assertEqual(p["whyFitSummary"], "價值")
        self.assertEqual(p["heatLabel"], "2026-12 持續高頻更新")
        self.assertEqual(len(p["adoptionCheckpoints"]), 3)

    def test_parses_numbers_and_builds_heat_label(self):
        p = lib.normalize_project({**self.BASE, "stars": "15200", "dailyStars": 310}, "2026-12-20")
        self.assertEqual((p["stars"], p["dailyStars"]), (15200, 310))
        self.assertEqual(p["starsDisplay"], "15,200")
        self.assertEqual(p["heatLabel"], "日增約 +310 Stars（總星數約 15,200）")
        self.assertEqual(p["heatScore"], lib.compute_heat_score(15200, 310))
        self.assertIsNone(lib.normalize_project({**self.BASE, "stars": ""}, "2026-12-20")["stars"])

    def test_rejects_unknown_category_or_domain(self):
        with self.assertRaisesRegex(ValueError, "無效分類"):
            lib.normalize_project({**self.BASE, "category": "其他"}, "2026-12-20")
        with self.assertRaisesRegex(ValueError, "無效領域"):
            lib.normalize_project({**self.BASE, "domain": "其他"}, "2026-12-20")

    def test_null_language_does_not_crash(self):
        p = lib.normalize_project({**self.BASE, "language": None}, "2026-12-20")
        self.assertEqual(p["language"], "Unknown")

    def test_sample_file_is_valid(self):
        sample = json.loads((Path(__file__).with_name("sample-daily.json")).read_text(encoding="utf-8"))
        for raw in sample:
            self.assertEqual(lib.normalize_project(raw, "2026-12-20")["domain"], raw["domain"])


class UpsertProjectsTests(unittest.TestCase):
    def test_prepend_adds_new_in_order_and_updates_existing(self):
        projects = [{"id": "a", "v": 1}, {"id": "b", "v": 1}]
        added, updated = lib.upsert_projects(projects, [{"id": "b", "v": 2}, {"id": "c"}, {"id": "d"}], prepend=True)
        self.assertEqual((added, updated), (2, 1))
        self.assertEqual([p["id"] for p in projects], ["d", "c", "a", "b"])
        self.assertEqual(projects[-1]["v"], 2)

    def test_append_and_duplicate_ids_in_one_batch(self):
        projects = [{"id": "a"}]
        added, updated = lib.upsert_projects(projects, [{"id": "c", "v": 1}, {"id": "c", "v": 2}], prepend=False)
        self.assertEqual((added, updated), (1, 1))
        self.assertEqual(projects, [{"id": "a"}, {"id": "c", "v": 2}])


if __name__ == "__main__":
    unittest.main()
