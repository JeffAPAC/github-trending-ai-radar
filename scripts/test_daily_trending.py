import csv
import datetime as dt
import json
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from export_ai_pack import build_overview_doc_html, sheet_safe, write_projects_csv


class DailyTrendingTests(unittest.TestCase):
    def setUp(self):
        self.script = runpy.run_path(str(Path(__file__).with_name("fetch-daily-trending.py")))
        self.today = dt.date(2026, 12, 20)

    def test_low_ratio_does_not_exclude_or_penalize_a_candidate(self):
        low_ratio = {
            "full_name": "example/low-ratio", "description": "Example AI",
            "stargazers_count": 9000, "forks_count": 90, "created_at": "2026-12-01",
        }
        other = {**low_ratio, "full_name": "example/high-ratio", "forks_count": 3600}
        discover = self.script["discover_trending_candidates"]
        with patch.dict(discover.__globals__, {"github_request": lambda *_, **__: {"items": [low_ratio, other]}}):
            results = discover(set(), None, self.today, 2)
        self.assertEqual([repo["full_name"] for repo in results], ["example/low-ratio", "example/high-ratio"])
        self.assertEqual(self.script["compute_health_telemetry"](low_ratio, self.today)["healthLevel"], "caution")

    def test_missing_ratio_is_distinct_from_zero_forks(self):
        telemetry = self.script["compute_health_telemetry"]
        for item in ({"stargazers_count": 100}, {"stargazers_count": 0, "forks_count": 9}):
            with self.subTest(item=item):
                self.assertIsNone(telemetry(item, self.today)["forkRatio"])
        self.assertEqual(telemetry({"stargazers_count": 100, "forks_count": 0}, self.today)["forkRatio"], 0)

    def test_legacy_total_does_not_become_a_historical_sample(self):
        project = {"stars": 100, "dailyStars": 40}
        self.script["record_star_sample"](project, 250, self.today)
        self.assertEqual(project["starSamples"], {"2026-12-20": 250})
        self.assertIsNone(project["dailyStars"])
        self.assertIsNone(project["sevenDayStars"])

    def test_same_day_refresh_preserves_exact_daily_and_weekly_baselines(self):
        sample = self.script["record_star_sample"]
        project = {"starSamples": {"2026-12-12": 50, "2026-12-13": 100, "2026-12-19": 150}}
        sample(project, 180, self.today)
        sample(project, 200, self.today)
        sample(project, 50, self.today - dt.timedelta(days=1))
        self.assertEqual(project["starSamples"], {"2026-12-13": 100, "2026-12-19": 150, "2026-12-20": 200})
        self.assertEqual(project["dailyStars"], 50)
        self.assertEqual(project["sevenDayStars"], 100)

    def test_sheets_export_does_not_label_old_growth_as_current(self):
        projects = [
            {"name": "example/old", "dailyStars": 42, "starSampleDate": "2026-12-19"},
            {"name": "example/current", "dailyStars": 0, "starSampleDate": "2026-12-20"},
        ]
        with tempfile.TemporaryDirectory() as directory:
            dest = Path(directory) / "projects.csv"
            write_projects_csv(dest, projects, "2026-12-20")
            with dest.open(encoding="utf-8-sig", newline="") as file:
                rows = list(csv.DictReader(file))
        self.assertEqual([row["日增星數"] for row in rows], ["", "0"])


class FetchHelpersTests(unittest.TestCase):
    """Pure helpers in fetch-daily-trending.py; network calls are stubbed."""

    def setUp(self):
        self.script = runpy.run_path(str(Path(__file__).with_name("fetch-daily-trending.py")))
        self.today = dt.date(2026, 12, 20)

    def repo(self, **overrides):
        repo = {
            "full_name": "acme/agent-kit",
            "description": "An MCP agent skill harness",
            "topics": ["mcp", "agent"],
            "language": "Python",
            "stargazers_count": 5000,
            "forks_count": 600,
            "open_issues_count": 12,
            "created_at": "2025-01-01T00:00:00Z",
            "pushed_at": "2026-12-18T10:00:00Z",
            "license": {"spdx_id": "MIT"},
            "html_url": "https://github.com/acme/agent-kit",
            "owner": {"avatar_url": "https://avatars.githubusercontent.com/u/1?v=4"},
        }
        repo.update(overrides)
        return repo

    def test_classify_domain_picks_most_keyword_hits(self):
        classify = self.script["classify_domain"]
        self.assertEqual(classify(self.repo()), "Agent Skills")
        local = self.repo(full_name="x/y", description="Run GGUF inference on GPU", topics=[])
        self.assertEqual(classify(local), "本地推論")
        self.assertEqual(classify({"full_name": "x/y"}), "開發工具")

    def test_classify_category_by_age_and_stars(self):
        classify = self.script["classify_category"]
        self.assertEqual(classify(self.repo(created_at="2026-12-01", stargazers_count=300), self.today), "竄紅黑馬")
        self.assertEqual(classify(self.repo(created_at="2026-12-01", stargazers_count=100), self.today), "熱門 Top 3")
        self.assertEqual(classify(self.repo(stargazers_count=10000), self.today), "高熱延續")
        self.assertEqual(classify(self.repo(created_at="", stargazers_count=500), self.today), "熱門 Top 3")

    def test_health_levels(self):
        telemetry = self.script["compute_health_telemetry"]
        cases = [
            ({"forks_count": 600}, "strong"),  # 12% and pushed 2 days ago
            ({"forks_count": 600, "pushed_at": "2026-10-01"}, "normal"),
            ({"forks_count": 300}, "active"),  # 6%, pushed recently
            ({"forks_count": 100}, "caution"),  # 2%
            ({"forks_count": None}, "normal"),
        ]
        for overrides, level in cases:
            with self.subTest(overrides=overrides):
                self.assertEqual(telemetry(self.repo(**overrides), self.today)["healthLevel"], level)

    def test_license_tiers(self):
        telemetry = self.script["compute_health_telemetry"]
        cases = [
            ({"spdx_id": "Apache-2.0"}, "Apache-2.0", "permissive"),
            ({"spdx_id": "AGPL-3.0"}, "AGPL-3.0", "review"),
            ({"spdx_id": "NOASSERTION"}, "Custom", "review"),
            ({"spdx_id": "WTFPL"}, "WTFPL", "unknown"),
            (None, "未標註", "unknown"),
        ]
        for lic, label, tier in cases:
            with self.subTest(lic=lic):
                result = telemetry(self.repo(license=lic), self.today)
                self.assertEqual((result["license"], result["licenseTier"]), (label, tier))

    def test_telemetry_survives_bad_push_date(self):
        result = self.script["compute_health_telemetry"](self.repo(pushed_at="not-a-date"), self.today)
        self.assertEqual(result["healthLevel"], "normal")
        self.assertEqual(result["lastPushed"], "not-a-date")

    def test_heuristic_entry_has_every_field_the_page_reads(self):
        entry = self.script["heuristic_enrich"](self.repo(), "Agent Skills", "高熱延續", "2026-12-20", self.today)
        for key in (
            "id", "name", "category", "language", "domain", "url", "stars", "starsDisplay", "heatLabel",
            "heatScore", "addedDate", "coreFunction", "architecture", "valueAndUseCase", "tags", "fitDimensions",
            "fitKeywords", "whyFitSummary", "firstStep", "adoptionCheckpoints", "forkRatio", "license",
            "licenseTier", "healthSignal", "healthLevel", "starSamples",
        ):
            self.assertIn(key, entry)
        self.assertEqual(entry["id"], "acme-agent-kit")
        self.assertEqual(entry["stars"], 5000)
        self.assertEqual(entry["starSamples"], {"2026-12-20": 5000})
        self.assertEqual(entry["tags"][0], "Agent Skills")
        self.assertIn("Python", entry["tags"])

    def test_merge_gemini_fields_keeps_only_valid_values(self):
        base = self.script["heuristic_enrich"](self.repo(), "Agent Skills", "高熱延續", "2026-12-20", self.today)
        merge = self.script["merge_gemini_fields"]
        merged = merge(base, {
            "domain": "不存在的領域",
            "coreFunction": "  新的核心功能  ",
            "architecture": "x" * 1000,
            "tags": ["  a  ", "", "b"],
            "fitKeywords": "not-a-list",
            "adoptionCheckpoints": ["1", "2"],
            "fitDimensions": {"frontendUi": 42, "docsReport": 0.4, "multiAgent": True, "unknown": 5},
        })
        self.assertEqual(merged["domain"], "Agent Skills")
        self.assertEqual(merged["coreFunction"], "新的核心功能")
        self.assertEqual(len(merged["architecture"]), self.script["MAX_TEXT_CHARS"])
        self.assertEqual(merged["tags"], ["a", "b"])
        self.assertEqual(merged["fitKeywords"], base["fitKeywords"])
        self.assertEqual(merged["adoptionCheckpoints"], base["adoptionCheckpoints"])
        self.assertEqual(merged["fitDimensions"]["frontendUi"], 10)
        self.assertEqual(merged["fitDimensions"]["docsReport"], 1)
        self.assertEqual(merged["fitDimensions"]["multiAgent"], base["fitDimensions"]["multiAgent"])
        self.assertNotIn("unknown", merged["fitDimensions"])
        self.assertEqual(merge(base, ["not", "a", "dict"]), base)

    def test_gemini_key_goes_in_header_not_url(self):
        gemini = self.script["gemini_enrich"]
        seen = {}

        class FakeResponse:
            def __enter__(self):
                return self

            def __exit__(self, *exc):
                return False

            def read(self):
                inner = json.dumps({"coreFunction": "ok"})
                return json.dumps({"candidates": [{"content": {"parts": [{"text": inner}]}}]}).encode()

        def fake_urlopen(req, timeout):
            seen["url"] = req.full_url
            seen["key"] = req.get_header("X-goog-api-key")
            return FakeResponse()

        base = self.script["heuristic_enrich"](self.repo(), "Agent Skills", "高熱延續", "2026-12-20", self.today)
        with patch("urllib.request.urlopen", fake_urlopen):
            merged = gemini(self.repo(), "", base, api_key="secret-key")
        self.assertEqual(merged["coreFunction"], "ok")
        self.assertEqual(seen["key"], "secret-key")
        self.assertNotIn("secret-key", seen["url"])

    def test_discover_skips_known_archived_forks_and_blank_descriptions(self):
        items = [
            self.repo(full_name="Known/Repo"),
            self.repo(full_name="a/archived", archived=True),
            self.repo(full_name="a/fork", fork=True),
            self.repo(full_name="a/blank", description="  "),
            self.repo(full_name="a/keep"),
        ]
        discover = self.script["discover_trending_candidates"]
        with patch.dict(discover.__globals__, {"github_request": lambda *_, **__: {"items": items}}):
            self.assertEqual([r["full_name"] for r in discover({"known/repo"}, None, self.today, 5)], ["a/keep"])
            self.assertEqual(discover(set(), None, self.today, 0), [])

    def test_refresh_updates_telemetry_and_skips_failures(self):
        refresh = self.script["refresh_existing_projects"]
        projects = [
            {"name": "acme/agent-kit", "category": "竄紅黑馬", "addedDate": "2026-12-01",
             "starSamples": {"2026-12-19": 4900}},
            {"name": "broken/repo"},
            {"name": "not-a-repo"},
        ]

        def fake_request(path, token=None):
            if "broken" in path:
                raise OSError("boom")
            return self.repo()

        with patch.dict(refresh.__globals__, {"github_request": fake_request}), \
                patch("sys.stderr"):
            count = refresh(projects, None, "2026-12-20", self.today)
        self.assertEqual(count, 1)
        first = projects[0]
        self.assertEqual(first["dailyStars"], 100)
        self.assertEqual(first["category"], "高熱延續")  # +100/day promotes a non-Top-3 project
        self.assertEqual(first["licenseTier"], "permissive")
        self.assertEqual(first["avatarUrl"], "https://avatars.githubusercontent.com/u/1?v=4")
        self.assertNotIn("forks", projects[1])

    def test_describe_entry(self):
        entry = {"category": "熱門 Top 3", "domain": "開發工具", "starsDisplay": "1,000",
                 "license": "MIT", "forkRatio": 12.5}
        self.assertEqual(self.script["describe_entry"](entry), "熱門 Top 3 | 開發工具 | MIT | Fork比 12.5%")
        self.assertIn("★ 1,000", self.script["describe_entry"](entry, with_stars=True))


class ExportTests(unittest.TestCase):
    def test_sheet_safe_neutralises_formulas_only_in_text(self):
        for text in ("=IMPORTXML(1)", "+1", "-cmd", "@SUM(A1)", "\tx"):
            with self.subTest(text=text):
                self.assertEqual(sheet_safe(text), "'" + text)
        for value in ("normal text", "", -5, 3.5, None):
            with self.subTest(value=value):
                self.assertEqual(sheet_safe(value), value)

    def test_projects_csv_keeps_ai_formula_but_escapes_repo_text(self):
        projects = [{"name": "evil/repo", "coreFunction": "=HYPERLINK(\"x\")", "dailyStars": -3,
                     "starSampleDate": "2026-12-20", "fitDimensions": {"frontendUi": 7}}]
        with tempfile.TemporaryDirectory() as directory:
            dest = Path(directory) / "projects.csv"
            write_projects_csv(dest, projects, "2026-12-20")
            with dest.open(encoding="utf-8-sig", newline="") as file:
                row = next(csv.DictReader(file))
        self.assertEqual(row["核心功能"], "'=HYPERLINK(\"x\")")
        self.assertEqual(row["日增星數"], "-3")
        self.assertEqual(row["前端UI分"], "7")
        self.assertTrue(row["Gemini_AI_快速評估（Google Sheets =AI 公式範例）"].startswith("=AI("))

    def test_overview_html_escapes_repo_text(self):
        project = {
            "name": "x/<script>", "category": "熱門 Top 3", "domain": "開發工具", "language": "Go",
            "url": "https://github.com/x/y", "heatLabel": "h", "coreFunction": "<img src=x onerror=1>",
            "architecture": "a", "valueAndUseCase": "v", "addedDate": "2026-12-20",
        }
        html = build_overview_doc_html({"lastUpdated": "2026-12-20"}, [project])
        self.assertNotIn("<script>", html)
        self.assertNotIn("<img", html)
        self.assertIn("&lt;img src=x onerror=1&gt;", html)
