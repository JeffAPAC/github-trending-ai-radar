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
import json
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))

from add_project_lib import (
    DATA_JS_PATH,
    DIGEST_PATH,
    ROOT_DIR,
    VALID_CATEGORIES,
    VALID_DOMAINS,
    load_dataset,
    normalize_project,
    rebuild_digest,
    save_dataset,
    taipei_today,
    upsert_projects,
)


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
    parser.add_argument(
        "--date", default=taipei_today().isoformat(), help="Date YYYY-MM-DD (default: today in Asia/Taipei)"
    )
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
