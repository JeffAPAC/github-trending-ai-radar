import datetime as dt
import runpy
import unittest
from pathlib import Path
from unittest.mock import patch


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
