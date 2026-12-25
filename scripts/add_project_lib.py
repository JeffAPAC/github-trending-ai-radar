"""Shared helpers for scripts/add-project.py and scripts/fetch-daily-trending.py."""

from __future__ import annotations

import datetime as dt
import json
import math
import re
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_JS_PATH = ROOT_DIR / "src" / "data" / "projects.js"
DIGEST_PATH = ROOT_DIR / "src" / "data" / "ai_digest.md"

# 網站與排程的日期一律以台灣時間為準
TAIPEI_TZ = dt.timezone(dt.timedelta(hours=8))
DATASET_VARS = ("RADAR_META", "RADAR_DIMENSIONS", "RADAR_PROJECTS")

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


def taipei_today() -> dt.date:
    return dt.datetime.now(TAIPEI_TZ).date()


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


def parse_dataset(raw: str, source: str = "projects.js") -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]]]:
    """Read the three `window.X = <JSON>;` assignments from the dataset file.

    The JSON decoder reads each value to its real end, so text such as `];`
    inside a project description cannot cut a value short.
    """
    decoder = json.JSONDecoder()
    values = []
    for var_name in DATASET_VARS:
        marker = re.search(rf"window\.{var_name}\s*=\s*", raw)
        if not marker:
            raise ValueError(f"無法在 {source} 中解析 window.{var_name}")
        try:
            value, _ = decoder.raw_decode(raw, marker.end())
        except json.JSONDecodeError as exc:
            raise ValueError(f"{source} 的 window.{var_name} 不是合法 JSON：{exc}") from exc
        values.append(value)
    meta, dimensions, projects = values
    return meta, dimensions, projects


def load_dataset(path: Path = DATA_JS_PATH) -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]]]:
    return parse_dataset(path.read_text(encoding="utf-8"), source=str(path))


def render_dataset_js(
    meta: dict[str, Any],
    dimensions: list[dict[str, Any]],
    projects: list[dict[str, Any]],
) -> str:
    return (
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


def save_dataset(
    meta: dict[str, Any],
    dimensions: list[dict[str, Any]],
    projects: list[dict[str, Any]],
    path: Path = DATA_JS_PATH,
) -> None:
    path.write_text(render_dataset_js(meta, dimensions, projects), encoding="utf-8")


def md_cell(value: Any) -> str:
    """Keep one value inside one Markdown table cell."""
    return " ".join(str(value).split()).replace("|", "\\|")


def render_digest(meta: dict[str, Any], projects: list[dict[str, Any]]) -> str:
    cat_counts: dict[str, int] = dict.fromkeys(VALID_CATEGORIES, 0)
    dom_counts: dict[str, int] = dict.fromkeys(VALID_DOMAINS, 0)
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
        cells = [
            f"[{md_cell(p['name'])}]({p['url']})",
            md_cell(p["category"]),
            md_cell(p["domain"]),
            md_cell(p["language"]),
            md_cell(p["heatLabel"]),
            md_cell(p.get("addedDate", "")),
        ]
        lines.append("| " + " | ".join(cells) + " |")

    return "\n".join(lines) + "\n"


def rebuild_digest(meta: dict[str, Any], projects: list[dict[str, Any]], path: Path = DIGEST_PATH) -> None:
    path.write_text(render_digest(meta, projects), encoding="utf-8")


def _optional_int(value: Any) -> int | None:
    if value is None or value == "":
        return None
    return int(value)


def _text(raw: dict[str, Any], key: str, default: str) -> str:
    value = raw.get(key)
    return str(value).strip() if value not in (None, "") else default


def normalize_project(raw: dict[str, Any], today: str) -> dict[str, Any]:
    """Turn one hand-written project record into the full shape app.js reads."""
    name = str(raw["name"]).strip()
    category = _text(raw, "category", "高熱延續")
    if category not in VALID_CATEGORIES:
        raise ValueError(f"無效分類 '{category}'，請使用：{', '.join(VALID_CATEGORIES)}")

    domain = _text(raw, "domain", "開發工具")
    if domain not in VALID_DOMAINS:
        raise ValueError(f"無效領域 '{domain}'，請使用：{', '.join(VALID_DOMAINS)}")

    stars = _optional_int(raw.get("stars"))
    daily_stars = _optional_int(raw.get("dailyStars"))

    if daily_stars and stars:
        default_heat_label = f"日增約 +{daily_stars:,} Stars（總星數約 {stars:,}）"
    elif stars:
        default_heat_label = f"總星數約 {stars:,}"
    else:
        default_heat_label = f"{today[:7]} 持續高頻更新"

    return {
        "id": raw.get("id") or slugify(name),
        "name": name,
        "category": category,
        "language": _text(raw, "language", "Unknown"),
        "domain": domain,
        "url": raw.get("url") or f"https://github.com/{name}",
        "stars": stars,
        "starsDisplay": raw.get("starsDisplay") or format_stars(stars),
        "dailyStars": daily_stars,
        "heatLabel": raw.get("heatLabel") or default_heat_label,
        "heatScore": int(raw.get("heatScore") or compute_heat_score(stars, daily_stars)),
        "addedDate": raw.get("addedDate") or today,
        "sourceBadge": raw.get("sourceBadge") or f"{today} 焦點",
        "coreFunction": raw["coreFunction"].strip(),
        "architecture": raw["architecture"].strip(),
        "valueAndUseCase": raw["valueAndUseCase"].strip(),
        "tags": raw.get("tags") or [domain, raw.get("language") or "Open Source"],
        "fitDimensions": raw.get("fitDimensions") or DOMAIN_DEFAULT_DIMS[domain].copy(),
        "fitKeywords": raw.get("fitKeywords") or [domain.lower(), name.split("/")[-1].lower()],
        "whyFitSummary": raw.get("whyFitSummary") or raw["valueAndUseCase"].strip(),
        "firstStep": raw.get("firstStep")
        or f"先檢視 {name} 的 README 與快速入門範例，於沙箱分支建立最小可行 PoC。",
        "adoptionCheckpoints": raw.get("adoptionCheckpoints")
        or [
            "確認授權條款、相依執行環境與團隊技術棧相容性",
            "於隔離環境驗證核心功能與邊界案例",
            "評估資料隱私、安全權限與維運成本",
        ],
    }


def upsert_projects(
    projects: list[dict[str, Any]], incoming: list[dict[str, Any]], prepend: bool
) -> tuple[int, int]:
    """Replace projects with the same id in place; add the rest. Returns (added, updated)."""
    added = 0
    updated = 0
    by_id = {p["id"]: idx for idx, p in enumerate(projects)}

    for item in incoming:
        pid = item["id"]
        if pid in by_id:
            projects[by_id[pid]] = item
            updated += 1
        else:
            if prepend:
                projects.insert(0, item)
                by_id = {p["id"]: idx for idx, p in enumerate(projects)}
            else:
                projects.append(item)
                by_id[pid] = len(projects) - 1
            added += 1
    return added, updated
