"""Shared helpers for scripts/add-project.py and scripts/fetch-daily-trending.py."""

from __future__ import annotations

import json
import math
import re
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_JS_PATH = ROOT_DIR / "src" / "data" / "projects.js"
DIGEST_PATH = ROOT_DIR / "src" / "data" / "ai_digest.md"

VALID_CATEGORIES = ["熱門 Top 3", "竄紅黑馬", "高熱延續"]
VALID_DOMAINS = [
    "Agent Skills",
    "本地推論",
    "資安紅隊",
    "影音視覺",
    "上下文與記憶",
    "開發工具",
]

DOMAIN_DEFAULT_DIMS: dict[str, dict[str, int]] = {
    "Agent Skills": {
        "frontendUi": 4,
        "docsReport": 5,
        "videoMarketing": 2,
        "securityCompliance": 5,
        "localInference": 3,
        "multiAgent": 10,
        "contextToken": 7,
    },
    "本地推論": {
        "frontendUi": 2,
        "docsReport": 3,
        "videoMarketing": 1,
        "securityCompliance": 7,
        "localInference": 10,
        "multiAgent": 5,
        "contextToken": 5,
    },
    "資安紅隊": {
        "frontendUi": 3,
        "docsReport": 5,
        "videoMarketing": 1,
        "securityCompliance": 10,
        "localInference": 3,
        "multiAgent": 7,
        "contextToken": 4,
    },
    "影音視覺": {
        "frontendUi": 8,
        "docsReport": 6,
        "videoMarketing": 10,
        "securityCompliance": 1,
        "localInference": 2,
        "multiAgent": 6,
        "contextToken": 2,
    },
    "上下文與記憶": {
        "frontendUi": 3,
        "docsReport": 8,
        "videoMarketing": 2,
        "securityCompliance": 4,
        "localInference": 4,
        "multiAgent": 8,
        "contextToken": 10,
    },
    "開發工具": {
        "frontendUi": 5,
        "docsReport": 6,
        "videoMarketing": 2,
        "securityCompliance": 5,
        "localInference": 5,
        "multiAgent": 7,
        "contextToken": 5,
    },
}


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def format_stars(stars: int | None) -> str:
    if stars is None:
        return "高頻更新"
    if stars >= 100000:
        return f"{stars / 10000:.1f} 萬+"
    return f"{stars:,}"


def compute_heat_score(stars: int | None, daily_stars: int | None) -> int:
    base = 78 if stars is None else min(95, int(42 + math.log10(max(stars, 100)) * 10.5))
    boost = 0 if not daily_stars else min(12, int(daily_stars / 80))
    return max(50, min(100, base + boost))


def load_dataset() -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]]]:
    raw = DATA_JS_PATH.read_text(encoding="utf-8")

    def extract_json(var_name: str) -> Any:
        pattern = rf"window\.{var_name}\s*=\s*(\{{[\s\S]*?\}}|\[[\s\S]*?\]);"
        match = re.search(pattern, raw)
        if not match:
            raise ValueError(f"無法在 {DATA_JS_PATH} 中解析 window.{var_name}")
        return json.loads(match.group(1))

    meta = extract_json("RADAR_META")
    dimensions = extract_json("RADAR_DIMENSIONS")
    projects = extract_json("RADAR_PROJECTS")
    return meta, dimensions, projects


def save_dataset(
    meta: dict[str, Any],
    dimensions: list[dict[str, Any]],
    projects: list[dict[str, Any]],
) -> None:
    content = (
        "/**\n"
        " * GitHub Trending AI Radar — Project Dataset\n"
        " *\n"
        " * 格式說明：\n"
        " * - 每日由 GitHub Actions 執行 `python3 scripts/fetch-daily-trending.py` 自動更新\n"
        " * - 亦可手動執行 `python3 scripts/add-project.py` 追加專案\n"
        " */\n\n"
        f"window.RADAR_META = {json.dumps(meta, ensure_ascii=False, indent=2)};\n\n"
        f"window.RADAR_DIMENSIONS = {json.dumps(dimensions, ensure_ascii=False, indent=2)};\n\n"
        f"window.RADAR_PROJECTS = {json.dumps(projects, ensure_ascii=False, indent=2)};\n\n"
        'if (typeof module !== "undefined" && module.exports) {\n'
        "  module.exports = {\n"
        "    RADAR_META: window.RADAR_META,\n"
        "    RADAR_DIMENSIONS: window.RADAR_DIMENSIONS,\n"
        "    RADAR_PROJECTS: window.RADAR_PROJECTS\n"
        "  };\n"
        "}\n"
    )
    DATA_JS_PATH.write_text(content, encoding="utf-8")


def rebuild_digest(meta: dict[str, Any], projects: list[dict[str, Any]]) -> None:
    cat_counts: dict[str, int] = {c: 0 for c in VALID_CATEGORIES}
    dom_counts: dict[str, int] = {d: 0 for d in VALID_DOMAINS}
    total_stars = 0

    for p in projects:
        cat_counts[p["category"]] = cat_counts.get(p["category"], 0) + 1
        dom_counts[p["domain"]] = dom_counts.get(p["domain"], 0) + 1
        if isinstance(p.get("stars"), int):
            total_stars += p["stars"]

    lines = [
        "# GitHub Trending AI Radar — AI Digest",
        "",
        f"- **Last Updated**: {meta.get('lastUpdated')}",
        f"- **Total Projects**: {len(projects)}",
        f"- **Tracked Stars Sum**: {total_stars:,}",
        "- **Data Source**: `src/data/projects.js`",
        "",
        "## Category Breakdown",
        *[f"- {k}: {v}" for k, v in cat_counts.items()],
        "",
        "## Domain Breakdown",
        *[f"- {k}: {v}" for k, v in dom_counts.items()],
        "",
        "## Project Index",
        "| Repo | Category | Domain | Language | Heat | Added |",
        "| :--- | :--- | :--- | :--- | :--- | :--- |",
    ]

    for p in projects:
        lines.append(
            f"| [{p['name']}]({p['url']}) | {p['category']} | {p['domain']} | "
            f"{p['language']} | {p['heatLabel']} | {p.get('addedDate', '')} |"
        )

    DIGEST_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
