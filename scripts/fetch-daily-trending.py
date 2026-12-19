#!/usr/bin/env python3
"""
GitHub Trending AI Radar — Dual-Mode Daily Auto-Fetcher (v3 with Health Telemetry)

運作模式：
1. 預設模式（純 GitHub API，零外部 API Key）：
   - 同步既有專案的真實健康度指標：Stars、Forks、Fork/Star 比（防刷星體檢）、Open Issues、
     License（授權合規標記）與 Last Pushed（維護活躍度）
   - 透過 GitHub Search API 探索近期竄紅 AI / Agent / LLM / 本地推論 / 資安 / 影音開源專案，
     並套用反刷星過濾（高星但 Fork/Star 異常偏低者降權）
   - 自動分類（熱門 Top 3 / 竄紅黑馬 / 高熱延續）、歸屬六大領域並產生繁體中文結構化卡片資料
2. 強化模式（偵測到環境變數 GEMINI_API_KEY）：
   - 讀取候選專案 README 摘要，呼叫 Gemini API (gemini-2.5-flash) 產出深度繁中三段式解析、
     7 維度適配權重、推薦理由、建議第一步與導入檢查點
   - 若 API 失敗或額度受限，自動無縫降級為規則引擎，確保每日排程零中斷

使用方式：
  python3 scripts/fetch-daily-trending.py --dry-run
  python3 scripts/fetch-daily-trending.py --max-new 0     # 僅同步既有專案健康度與星數
  python3 scripts/fetch-daily-trending.py --max-new 3     # 每日完整更新
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))

from add_project_lib import (  # noqa: E402
    DOMAIN_DEFAULT_DIMS,
    VALID_CATEGORIES,
    VALID_DOMAINS,
    compute_heat_score,
    format_stars,
    load_dataset,
    rebuild_digest,
    save_dataset,
    slugify,
)

GITHUB_API_BASE = "https://api.github.com"
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
TAIPEI_TZ = dt.timezone(dt.timedelta(hours=8))

PERMISSIVE_LICENSES = {"MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "Unlicense", "0BSD", "CC0-1.0"}
COPYLEFT_OR_RESTRICTED = {"AGPL-3.0", "GPL-3.0", "GPL-2.0", "LGPL-3.0", "BUSL-1.1", "SSPL-1.0", "NOASSERTION"}

DOMAIN_KEYWORDS: dict[str, list[str]] = {
    "資安紅隊": [
        "security", "audit", "secret", "vault", "redteam", "pentest", "vuln",
        "vulnerability", "auth", "compliance", "firewall", "infisical", "sandbox",
    ],
    "本地推論": [
        "inference", "gguf", "moe", "vllm", "llama", "mlx", "cuda", "quantiz",
        "local-llm", "ollama", "onnx", "tensorrt", "gpu", "physics", "surrogate",
    ],
    "影音視覺": [
        "video", "motion", "animation", "diagram", "svg", "render", "mp4",
        "ffmpeg", "remotion", "canvas", "visual", "image", "audio", "tts", "design",
    ],
    "上下文與記憶": [
        "context", "memory", "rag", "crawl", "scrape", "retrieval", "fts5",
        "knowledge", "embedding", "vector", "research", "index", "search",
    ],
    "Agent Skills": [
        "agent", "skill", "mcp", "codex", "claude-code", "plugin", "harness",
        "multi-agent", "workflow", "tool-use", "cli-anything", "autonomous",
    ],
    "開發工具": [
        "cli", "ide", "editor", "diff", "review", "meeting", "notes", "terminal",
        "devtool", "debugger", "sdk", "framework", "git", "rust", "robot",
    ],
}

DOMAIN_CN_HINTS: dict[str, tuple[str, str]] = {
    "Agent Skills": (
        "提供可標準化接入主流編碼代理的工作流擴充或技能規範。",
        "適合正在建構 AI Agent 自動化管線、希望提升代理工具整合穩定度的研發團隊。",
    ),
    "本地推論": (
        "針對地端硬體最佳化模型推論與資源調度，減少雲端呼叫依賴。",
        "適合注重資料隱私、離線可用性或希望降低雲端推論 Token 費用的工程團隊。",
    ),
    "資安紅隊": (
        "提供自動化安全檢核、機密治理或風險盤點機制。",
        "適合 B2B SaaS、企業級應用與涉及敏感憑證／個資處理的上線前資安強化。",
    ),
    "影音視覺": (
        "以程式化方式驅動視覺圖表、動態設計或影音內容生成。",
        "適合產品發表短片、技術架構視覺化與自動化行銷素材製作場景。",
    ),
    "上下文與記憶": (
        "結構化擷取、壓縮或索引外部資料與專案記憶，減少無效上下文負擔。",
        "適合重度編碼代理工作流、RAG 知識庫建置與跨來源情報研究場景。",
    ),
    "開發工具": (
        "強化開發者日常工作流、審閱體驗或本機工程效率。",
        "適合追求高生產力、低延遲本機體驗與人在迴路把關的軟體工程團隊。",
    ),
}


def github_request(path: str, token: str | None = None) -> Any:
    url = path if path.startswith("http") else f"{GITHUB_API_BASE}{path}"
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "github-trending-ai-radar-bot",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def compute_health_telemetry(repo_info: dict[str, Any], today_dt: dt.date) -> dict[str, Any]:
    stars = int(repo_info.get("stargazers_count") or 0)
    forks = int(repo_info.get("forks_count") or 0)
    open_issues = int(repo_info.get("open_issues_count") or 0)
    pushed_at = (repo_info.get("pushed_at") or "")[:10]
    lic_obj = repo_info.get("license") or {}
    license_spdx = lic_obj.get("spdx_id") or "未標註"
    if license_spdx == "NOASSERTION":
        license_spdx = "Custom"

    fork_ratio = round((forks / stars) * 100, 1) if stars > 0 else 0.0

    days_since_push: int | None = None
    if pushed_at:
        try:
            days_since_push = max(0, (today_dt - dt.date.fromisoformat(pushed_at)).days)
        except Exception:
            days_since_push = None

    # Anti-hype & production readiness classification (informed by ICSE 2026 fake-star studies)
    if fork_ratio >= 8.0 and (days_since_push is None or days_since_push <= 30):
        health_signal = "實戰活躍"
        health_level = "strong"
    elif stars >= 5000 and fork_ratio < 3.5:
        health_signal = "高星低Fork・宜核查"
        health_level = "caution"
    elif days_since_push is not None and days_since_push <= 14:
        health_signal = "高頻迭代"
        health_level = "active"
    else:
        health_signal = "社群觀察"
        health_level = "normal"

    if license_spdx in PERMISSIVE_LICENSES:
        license_tier = "permissive"
    elif license_spdx in COPYLEFT_OR_RESTRICTED or license_spdx == "Custom":
        license_tier = "review"
    else:
        license_tier = "unknown"

    return {
        "forks": forks,
        "forkRatio": fork_ratio,
        "openIssues": open_issues,
        "license": license_spdx,
        "licenseTier": license_tier,
        "lastPushed": pushed_at or None,
        "healthSignal": health_signal,
        "healthLevel": health_level,
    }


def fetch_readme_excerpt(full_name: str, token: str | None = None, limit: int = 2400) -> str:
    try:
        data = github_request(f"/repos/{full_name}/readme", token=token)
        encoded = data.get("content", "")
        if not encoded:
            return ""
        raw = base64.b64decode(encoded).decode("utf-8", errors="ignore")
        cleaned = " ".join(raw.split())
        return cleaned[:limit]
    except Exception:
        return ""


def classify_domain(repo: dict[str, Any]) -> str:
    text = " ".join(
        [
            repo.get("full_name", ""),
            repo.get("description") or "",
            " ".join(repo.get("topics") or []),
            repo.get("language") or "",
        ]
    ).lower()

    best_domain = "開發工具"
    best_hits = 0
    for domain, kws in DOMAIN_KEYWORDS.items():
        hits = sum(1 for kw in kws if kw in text)
        if hits > best_hits:
            best_hits = hits
            best_domain = domain
    return best_domain


def classify_category(repo: dict[str, Any], today_dt: dt.date) -> str:
    created_str = (repo.get("created_at") or "")[:10]
    stars = int(repo.get("stargazers_count") or 0)
    try:
        created_dt = dt.date.fromisoformat(created_str)
        age_days = max(1, (today_dt - created_dt).days)
    except Exception:
        age_days = 180

    if age_days <= 45 and stars >= 250:
        return "竄紅黑馬"
    if stars >= 10000:
        return "高熱延續"
    return "熱門 Top 3"


def heuristic_enrich(
    repo: dict[str, Any], domain: str, category: str, today: str, today_dt: dt.date
) -> dict[str, Any]:
    full_name = repo["full_name"]
    desc = (repo.get("description") or "開源 AI 專案與開發者基礎設施。").strip()
    language = repo.get("language") or "Multi-language"
    stars = int(repo.get("stargazers_count") or 0)
    topics = list(repo.get("topics") or [])[:5]
    created_str = (repo.get("created_at") or "")[:10]

    arch_hint, value_hint = DOMAIN_CN_HINTS.get(domain, DOMAIN_CN_HINTS["開發工具"])
    telemetry = compute_health_telemetry(repo, today_dt)

    try:
        age_days = max(1, (today_dt - dt.date.fromisoformat(created_str)).days)
    except Exception:
        age_days = 30
    est_daily = max(15, int(stars / age_days)) if age_days <= 30 else None

    heat_label = (
        f"近 {age_days} 日均增約 +{est_daily:,} Stars（總星數約 {stars:,}）"
        if est_daily and est_daily >= 40
        else f"總星數約 {stars:,}（GitHub Actions 每日自動收錄）"
    )

    tags = [t for t in topics if len(t) <= 24][:4]
    if domain not in tags:
        tags.insert(0, domain)
    if language not in tags:
        tags.append(language)

    fit_keywords = list(
        dict.fromkeys(
            [domain.lower(), language.lower(), full_name.split("/")[-1].lower()]
            + [t.lower() for t in topics[:6]]
        )
    )

    entry = {
        "id": slugify(full_name),
        "name": full_name,
        "category": category,
        "language": language,
        "domain": domain,
        "url": repo.get("html_url") or f"https://github.com/{full_name}",
        "avatarUrl": (repo.get("owner") or {}).get("avatar_url"),
        "stars": stars,
        "starsDisplay": format_stars(stars),
        "dailyStars": est_daily if (est_daily and est_daily >= 40) else None,
        "heatLabel": heat_label,
        "heatScore": compute_heat_score(stars, est_daily if (est_daily and est_daily >= 40) else None),
        "addedDate": today,
        "sourceBadge": f"{today} 自動追蹤",
        "coreFunction": f"{desc}（定位為「{domain}」領域之開源專案）。",
        "architecture": f"主要以 {language} 實作；{arch_hint}",
        "valueAndUseCase": value_hint,
        "tags": tags[:5],
        "fitDimensions": DOMAIN_DEFAULT_DIMS[domain].copy(),
        "fitKeywords": fit_keywords,
        "whyFitSummary": f"屬於「{domain}」高動能開源專案：{desc}",
        "firstStep": f"檢視 {full_name} 的 README 與範例設定，於獨立測試分支驗證與現有工作流的整合效果。",
        "adoptionCheckpoints": [
            f"確認 {full_name} 的授權（{telemetry['license']}）與 {language} 執行環境依賴",
            "以官方最小範例在沙箱環境跑通核心流程並量測延遲/成本",
            "檢查憑證權限、資料隱私與團隊資安合規邊界",
            "評估長期維護活躍度（最近推送日與 Issue 回應速度）再納入核心依賴",
        ],
    }
    entry.update(telemetry)
    return entry


def gemini_enrich(
    repo: dict[str, Any],
    readme_excerpt: str,
    fallback_entry: dict[str, Any],
    api_key: str,
) -> dict[str, Any]:
    prompt = f"""你是資深 AI 工程架構師。請根據以下 GitHub 專案資訊，輸出嚴格合法的 JSON（繁體中文、台灣技術用語），用於「GitHub Trending AI Radar」儀表板。

專案：{repo['full_name']}
語言：{repo.get('language') or 'Unknown'}
Stars：{repo.get('stargazers_count')} / Forks：{repo.get('forks_count')} / License：{(repo.get('license') or {}).get('spdx_id') or '未標註'}
Topics：{', '.join(repo.get('topics') or [])}
Description：{repo.get('description') or ''}
README 節錄：{readme_excerpt or '無'}

請回傳 JSON 物件，欄位必須包含：
- domain: 僅限以下六選一：{', '.join(VALID_DOMAINS)}
- coreFunction: 40-85 字繁體中文，精準描述核心功能
- architecture: 40-85 字繁體中文，說明實現原理與操作交互方式
- valueAndUseCase: 35-80 字繁體中文，說明核心價值與適用場景
- tags: 4-5 個精簡繁中或英文技術標籤陣列
- fitDimensions: 物件，包含 frontendUi, docsReport, videoMarketing, securityCompliance, localInference, multiAgent, contextToken（各為 1 到 10 整數）
- fitKeywords: 8-12 個中英文檢索關鍵字陣列
- whyFitSummary: 40-75 字繁體中文，說明為什麼適合導入
- firstStep: 35-75 字繁體中文，具體可執行的第一步 PoC 建議
- adoptionCheckpoints: 4 個繁體中文導入檢查點字串陣列"""

    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{GEMINI_MODEL}:generateContent?key={urllib.parse.quote(api_key)}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.25,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=35) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    text = data["candidates"][0]["content"]["parts"][0]["text"]
    parsed = json.loads(text)

    merged = dict(fallback_entry)
    if parsed.get("domain") in VALID_DOMAINS:
        merged["domain"] = parsed["domain"]
    for key in ("coreFunction", "architecture", "valueAndUseCase", "whyFitSummary", "firstStep"):
        if isinstance(parsed.get(key), str) and parsed[key].strip():
            merged[key] = parsed[key].strip()
    if isinstance(parsed.get("tags"), list) and parsed["tags"]:
        merged["tags"] = [str(x).strip() for x in parsed["tags"][:5] if str(x).strip()]
    if isinstance(parsed.get("fitKeywords"), list) and parsed["fitKeywords"]:
        merged["fitKeywords"] = [str(x).strip() for x in parsed["fitKeywords"][:12] if str(x).strip()]
    if isinstance(parsed.get("adoptionCheckpoints"), list) and len(parsed["adoptionCheckpoints"]) >= 3:
        merged["adoptionCheckpoints"] = [str(x).strip() for x in parsed["adoptionCheckpoints"][:4] if str(x).strip()]
    if isinstance(parsed.get("fitDimensions"), dict):
        dims = dict(merged["fitDimensions"])
        for dk in dims:
            val = parsed["fitDimensions"].get(dk)
            if isinstance(val, (int, float)):
                dims[dk] = max(1, min(10, int(round(val))))
        merged["fitDimensions"] = dims

    return merged


def refresh_existing_projects(
    projects: list[dict[str, Any]], token: str | None, today: str, today_dt: dt.date, preserve_curated_stars: bool = False
) -> int:
    refreshed = 0
    for proj in projects:
        repo_name = proj.get("name", "")
        if "/" not in repo_name:
            continue
        try:
            info = github_request(f"/repos/{repo_name}", token=token)
        except Exception:
            continue

        avatar_url = (info.get("owner") or {}).get("avatar_url")
        if avatar_url:
            proj["avatarUrl"] = avatar_url

        telemetry = compute_health_telemetry(info, today_dt)
        proj.update(telemetry)

        new_stars = info.get("stargazers_count")
        if isinstance(new_stars, int) and new_stars > 0 and not preserve_curated_stars:
            old_stars = proj.get("stars")
            delta = (new_stars - old_stars) if isinstance(old_stars, int) else None
            proj["stars"] = new_stars
            proj["starsDisplay"] = format_stars(new_stars)

            if delta is not None and delta >= 50:
                proj["dailyStars"] = delta
                proj["heatLabel"] = f"近期新增 +{delta:,} Stars（總星數約 {new_stars:,}）"
                if proj.get("addedDate") != today and proj.get("category") != "熱門 Top 3":
                    proj["category"] = "高熱延續"
            elif delta is not None and delta > 0 and proj.get("addedDate") != today:
                proj["heatLabel"] = f"總星數約 {new_stars:,}（{today} 同步）"

            proj["heatScore"] = compute_heat_score(new_stars, proj.get("dailyStars"))

        refreshed += 1
    return refreshed


def discover_trending_candidates(
    existing_names: set[str], token: str | None, today_dt: dt.date, max_new: int
) -> list[dict[str, Any]]:
    if max_new <= 0:
        return []
    week_ago = (today_dt - dt.timedelta(days=7)).isoformat()
    month_ago = (today_dt - dt.timedelta(days=30)).isoformat()

    queries = [
        f"(ai OR agent OR llm OR mcp OR skill OR inference) created:>={month_ago} stars:>=250",
        f"(ai-agent OR coding-agent OR mcp-server OR local-llm OR security-audit) pushed:>={week_ago} stars:>=1000",
    ]

    pool: dict[str, dict[str, Any]] = {}
    for q in queries:
        encoded_q = urllib.parse.quote(q)
        url = f"/search/repositories?q={encoded_q}&sort=stars&order=desc&per_page=15"
        try:
            res = github_request(url, token=token)
        except Exception as exc:
            print(f"[warn] GitHub search failed for query '{q}': {exc}", file=sys.stderr)
            continue

        for item in res.get("items") or []:
            full_name = item.get("full_name")
            if not full_name:
                continue
            if full_name.lower() in existing_names:
                continue
            if item.get("archived") or item.get("fork"):
                continue
            if not (item.get("description") or "").strip():
                continue
            # Anti-hype filter: skip massive-star repos with suspiciously tiny fork ratio (< 2.5%)
            stars = int(item.get("stargazers_count") or 0)
            forks = int(item.get("forks_count") or 0)
            if stars >= 8000 and (forks / max(1, stars)) < 0.025:
                continue
            pool[full_name.lower()] = item

    def rank_key(repo: dict[str, Any]) -> float:
        stars = float(repo.get("stargazers_count") or 0)
        forks = float(repo.get("forks_count") or 0)
        created_str = (repo.get("created_at") or "")[:10]
        try:
            age_days = max(1, (today_dt - dt.date.fromisoformat(created_str)).days)
        except Exception:
            age_days = 180
        velocity = stars / min(age_days, 120)
        fork_health = min(1.3, 0.8 + (forks / max(1.0, stars)) * 2.5)
        return (velocity * 0.75 + (stars ** 0.5) * 0.25) * fork_health

    ranked = sorted(pool.values(), key=rank_key, reverse=True)
    return ranked[:max_new]


def main() -> int:
    parser = argparse.ArgumentParser(description="Daily GitHub Trending AI Radar auto-updater (v3).")
    parser.add_argument("--max-new", type=int, default=3, help="Max new repos to add per run")
    parser.add_argument("--skip-refresh", action="store_true", help="Skip refreshing existing repo telemetry")
    parser.add_argument("--telemetry-only", action="store_true", help="Only sync forks/license/pushedAt while keeping curated star labels")
    parser.add_argument("--dry-run", action="store_true", help="Preview updates without writing files")
    parser.add_argument("--date", default=None, help="Override date YYYY-MM-DD (defaults to Asia/Taipei today)")
    args = parser.parse_args()

    today_dt = (
        dt.date.fromisoformat(args.date)
        if args.date
        else dt.datetime.now(TAIPEI_TZ).date()
    )
    today = today_dt.isoformat()

    gh_token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    gemini_key = os.environ.get("GEMINI_API_KEY")

    meta, dimensions, projects = load_dataset()
    existing_names = {p.get("name", "").lower() for p in projects}

    refreshed_count = 0
    if not args.skip_refresh:
        refreshed_count = refresh_existing_projects(
            projects,
            token=gh_token,
            today=today,
            today_dt=today_dt,
            preserve_curated_stars=args.telemetry_only,
        )
        print(f"[info] 已同步更新 {refreshed_count} 個既有專案的健康度（Fork 比、授權、最近推送與頭像）")

    candidates = discover_trending_candidates(
        existing_names=existing_names,
        token=gh_token,
        today_dt=today_dt,
        max_new=0 if args.telemetry_only else max(0, args.max_new),
    )

    new_entries: list[dict[str, Any]] = []
    for repo in candidates:
        domain = classify_domain(repo)
        category = classify_category(repo, today_dt)
        entry = heuristic_enrich(repo, domain=domain, category=category, today=today, today_dt=today_dt)

        if gemini_key:
            try:
                excerpt = fetch_readme_excerpt(repo["full_name"], token=gh_token)
                entry = gemini_enrich(repo, excerpt, entry, api_key=gemini_key)
                print(f"[gemini] 深度解析完成：{repo['full_name']} ({entry['category']} | {entry['domain']} | {entry['license']} | Fork比 {entry['forkRatio']}%)")
            except Exception as exc:
                print(f"[warn] Gemini 解析降級為規則模板（{repo['full_name']}）：{exc}", file=sys.stderr)
        else:
            print(f"[rule] 自動收錄：{repo['full_name']} ({entry['category']} | {entry['domain']} | ★ {entry['starsDisplay']} | {entry['license']} | Fork比 {entry['forkRatio']}%)")

        new_entries.append(entry)

    if args.dry_run:
        print(f"[dry-run] 本次將新增 {len(new_entries)} 筆專案、更新 {refreshed_count} 筆既有專案（未寫入磁碟）。")
        for e in new_entries:
            print(f"  + {e['name']} | {e['category']} | {e['domain']} | {e['license']} | Fork比 {e['forkRatio']}%")
        return 0

    for entry in reversed(new_entries):
        projects.insert(0, entry)

    if len(projects) > 60:
        projects = projects[:60]

    meta["lastUpdated"] = max(meta.get("lastUpdated", today), today)
    save_dataset(meta, dimensions, projects)
    rebuild_digest(meta, projects)

    print(
        f"[done] 更新完成：新增 {len(new_entries)} 筆、同步 {refreshed_count} 筆，"
        f"目前總收錄 {len(projects)} 筆（lastUpdated={meta['lastUpdated']}）。"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
