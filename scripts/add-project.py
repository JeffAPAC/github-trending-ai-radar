#!/usr/bin/env python3
"""
GitHub Trending AI Radar — Daily Project Append & Digest Generator

用法範例：
1. 互動模式新增單一專案：
   python3 scripts/add-project.py

2. 從 JSON 檔案批次追加（支援單一物件或陣列）：
   python3 scripts/add-project.py --from-json daily-2026-12-20.json

3. 透過 CLI 參數快速新增：
   python3 scripts/add-project.py \
     --name "owner/repo" \
     --category "高熱延續" \
     --language "TypeScript" \
     --domain "Agent Skills" \
     --stars 12500 \
     --daily-stars 420 \
     --core "一句話核心功能" \
     --arch "實現原理與交互方式" \
     --value "核心價值與適用場景"

4. 僅重新產生精簡摘要檔（src/data/ai_digest.md）：
   python3 scripts/add-project.py --rebuild-digest
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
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
    import math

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
        " * - 可直接執行 `python3 scripts/add-project.py` 追加每日 Trending 專案\n"
        " * - 同時相容瀏覽器直接開啟 (window.RADAR_DATA) 與 Node/打包工具匯入\n"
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
        f"# GitHub Trending AI Radar — AI Digest",
        "",
        f"- **Last Updated**: {meta.get('lastUpdated')}",
        f"- **Total Projects**: {len(projects)}",
        f"- **Tracked Stars Sum**: {total_stars:,}",
        f"- **Data Source**: `src/data/projects.js`",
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


def normalize_project(raw: dict[str, Any], today: str) -> dict[str, Any]:
    name = raw["name"].strip()
    category = raw.get("category", "高熱延續").strip()
    if category not in VALID_CATEGORIES:
        raise ValueError(f"無效分類 '{category}'，請使用：{', '.join(VALID_CATEGORIES)}")

    domain = raw.get("domain", "開發工具").strip()
    if domain not in VALID_DOMAINS:
        raise ValueError(f"無效領域 '{domain}'，請使用：{', '.join(VALID_DOMAINS)}")

    stars = raw.get("stars")
    if stars is not None and stars != "":
        stars = int(stars)
    else:
        stars = None

    daily_stars = raw.get("dailyStars")
    if daily_stars is not None and daily_stars != "":
        daily_stars = int(daily_stars)
    else:
        daily_stars = None

    default_heat_label = (
        f"日增約 +{daily_stars:,} Stars（總星數約 {stars:,}）"
        if daily_stars and stars
        else (f"總星數約 {stars:,}" if stars else f"{today[:7]} 持續高頻更新")
    )

    return {
        "id": raw.get("id") or slugify(name),
        "name": name,
        "category": category,
        "language": raw.get("language", "Unknown").strip(),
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
        "tags": raw.get("tags") or [domain, raw.get("language", "Open Source")],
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


def interactive_prompt(today: str) -> dict[str, Any]:
    print("=== GitHub Trending AI Radar：新增專案 ===")
    name = input("1. 專案名稱 (owner/repo): ").strip()
    if not name or "/" not in name:
        raise ValueError("專案名稱格式需為 owner/repo")

    print(f"   可選分類: {', '.join(VALID_CATEGORIES)}")
    category = input("2. 分類 [熱門 Top 3]: ").strip() or "熱門 Top 3"

    language = input("3. 主要語言 (例如 TypeScript / Python / Rust): ").strip() or "TypeScript"

    print(f"   可選領域: {', '.join(VALID_DOMAINS)}")
    domain = input("4. 領域標籤 [開發工具]: ").strip() or "開發工具"

    stars_raw = input("5. 總星數 (留空代表高頻更新): ").strip()
    daily_raw = input("6. 日增星數 (可留空): ").strip()
    core = input("7. 核心功能: ").strip()
    arch = input("8. 實現原理與操作交互方式: ").strip()
    value = input("9. 核心價值與適用場景: ").strip()
    tags_raw = input("10. 關鍵字標籤 (以逗號分隔，可留空): ").strip()

    return normalize_project(
        {
            "name": name,
            "category": category,
            "language": language,
            "domain": domain,
            "stars": int(stars_raw) if stars_raw else None,
            "dailyStars": int(daily_raw) if daily_raw else None,
            "coreFunction": core,
            "architecture": arch,
            "valueAndUseCase": value,
            "tags": [t.strip() for t in tags_raw.split(",") if t.strip()] if tags_raw else None,
            "addedDate": today,
        },
        today,
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Append daily GitHub Trending projects to Radar.")
    parser.add_argument("--from-json", type=Path, help="Import one project object or list from JSON file")
    parser.add_argument("--name", help="Repo name (owner/repo)")
    parser.add_argument("--category", default="熱門 Top 3", choices=VALID_CATEGORIES)
    parser.add_argument("--language", default="TypeScript")
    parser.add_argument("--domain", default="開發工具", choices=VALID_DOMAINS)
    parser.add_argument("--url", help="GitHub URL (defaults to https://github.com/<name>)")
    parser.add_argument("--stars", type=int, default=None)
    parser.add_argument("--daily-stars", type=int, default=None)
    parser.add_argument("--heat-label", default=None)
    parser.add_argument("--core", help="核心功能")
    parser.add_argument("--arch", help="實現原理與操作交互方式")
    parser.add_argument("--value", help="核心價值與適用場景")
    parser.add_argument("--tags", help="Comma-separated tags")
    parser.add_argument("--date", default=dt.date.today().isoformat(), help="Date YYYY-MM-DD")
    parser.add_argument("--append-end", action="store_true", help="Append to end instead of top")
    parser.add_argument("--rebuild-digest", action="store_true", help="Only rebuild src/data/ai_digest.md")

    args = parser.parse_args()
    meta, dimensions, projects = load_dataset()

    if args.rebuild_digest:
        rebuild_digest(meta, projects)
        print(f"已更新摘要檔：{DIGEST_PATH}（共 {len(projects)} 個專案）")
        return 0

    incoming: list[dict[str, Any]] = []

    if args.from_json:
        payload = json.loads(args.from_json.read_text(encoding="utf-8"))
        items = payload if isinstance(payload, list) else [payload]
        incoming = [normalize_project(item, args.date) for item in items]
    elif args.name:
        if not (args.core and args.arch and args.value):
            parser.error("使用 --name 時需一併提供 --core、--arch 與 --value")
        incoming = [
            normalize_project(
                {
                    "name": args.name,
                    "category": args.category,
                    "language": args.language,
                    "domain": args.domain,
                    "url": args.url,
                    "stars": args.stars,
                    "dailyStars": args.daily_stars,
                    "heatLabel": args.heat_label,
                    "coreFunction": args.core,
                    "architecture": args.arch,
                    "valueAndUseCase": args.value,
                    "tags": [t.strip() for t in args.tags.split(",") if t.strip()]
                    if args.tags
                    else None,
                    "addedDate": args.date,
                },
                args.date,
            )
        ]
    else:
        incoming = [interactive_prompt(args.date)]

    added, updated = upsert_projects(projects, incoming, prepend=not args.append_end)
    meta["lastUpdated"] = max(meta.get("lastUpdated", args.date), args.date)
    save_dataset(meta, dimensions, projects)
    rebuild_digest(meta, projects)

    print(
        f"完成！新增 {added} 筆、更新 {updated} 筆；目前總計 {len(projects)} 個專案 "
        f"（lastUpdated={meta['lastUpdated']}）。"
    )
    print(f"同步更新：{DATA_JS_PATH.relative_to(ROOT_DIR)} 與 {DIGEST_PATH.relative_to(ROOT_DIR)}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(f"錯誤：{exc}", file=sys.stderr)
        sys.exit(1)
