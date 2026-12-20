import csv
import datetime as dt
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from export_ai_pack import write_projects_csv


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
