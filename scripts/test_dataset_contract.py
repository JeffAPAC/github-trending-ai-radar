"""Check that the committed src/data/projects.js still has the shape src/app.js reads.

The daily job rewrites this file, so these checks stay loose on values and
strict on structure: a missing field or a bad URL would break the page.
"""

import datetime as dt
import re
import unittest

import add_project_lib as lib

REQUIRED_TEXT = (
    "id", "name", "category", "domain", "language", "url", "starsDisplay", "heatLabel", "addedDate",
    "coreFunction", "architecture", "valueAndUseCase", "whyFitSummary", "firstStep",
)
REPO_NAME = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")


class DatasetContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.meta, cls.dimensions, cls.projects = lib.load_dataset()

    def test_meta(self):
        dt.date.fromisoformat(self.meta["lastUpdated"])
        self.assertEqual(self.meta["categories"], lib.VALID_CATEGORIES)
        self.assertEqual(self.meta["domains"], lib.VALID_DOMAINS)

    def test_dimensions(self):
        keys = [d["key"] for d in self.dimensions]
        self.assertEqual(sorted(keys), sorted(next(iter(lib.DOMAIN_DEFAULT_DIMS.values()))))
        for dim in self.dimensions:
            with self.subTest(dim=dim["key"]):
                self.assertTrue(dim["label"] and dim["shortLabel"])
                self.assertTrue(all(isinstance(k, str) and k for k in dim["keywords"]))

    def test_projects(self):
        self.assertGreater(len(self.projects), 0)
        dim_keys = {d["key"] for d in self.dimensions}
        ids = [p["id"] for p in self.projects]
        self.assertEqual(len(ids), len(set(ids)), "project ids must be unique")
        for p in self.projects:
            with self.subTest(project=p.get("name")):
                for key in REQUIRED_TEXT:
                    self.assertIsInstance(p.get(key), str, key)
                self.assertRegex(p["name"], REPO_NAME)
                self.assertTrue(p["url"].startswith("https://github.com/"), p["url"])
                if p.get("avatarUrl"):
                    self.assertTrue(p["avatarUrl"].startswith("https://"), p["avatarUrl"])
                self.assertIn(p["category"], lib.VALID_CATEGORIES)
                self.assertIn(p["domain"], lib.VALID_DOMAINS)
                self.assertIsInstance(p["heatScore"], int)
                self.assertTrue(0 <= p["heatScore"] <= 100)
                self.assertTrue(p["stars"] is None or isinstance(p["stars"], int))
                dt.date.fromisoformat(p["addedDate"])
                self.assertLessEqual(set(p["fitDimensions"]), dim_keys)
                for value in p["fitDimensions"].values():
                    self.assertTrue(isinstance(value, int) and 0 <= value <= 10, value)
                for key in ("tags", "fitKeywords", "adoptionCheckpoints"):
                    self.assertIsInstance(p[key], list, key)
                    self.assertTrue(all(isinstance(x, str) for x in p[key]), key)

    def test_digest_matches_dataset(self):
        self.assertEqual(lib.render_digest(self.meta, self.projects), lib.DIGEST_PATH.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
