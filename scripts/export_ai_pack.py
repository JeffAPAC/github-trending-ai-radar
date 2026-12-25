#!/usr/bin/env python3
"""
GitHub Trending AI Radar — Google AI Pro 實戰包匯出與 Drive 原地同步腳本

功能：
1. 由 src/data/projects.js 自動產生：
   - 01_NotebookLM知識庫來源（原生GoogleDocs）：
     * 01_GitHub_AI_Radar_總覽與統計儀表板報告 (HTML → Native Google Docs)
     * 02_NotebookLM提問模板與專案適配評估指南 (HTML → Native Google Docs)
   - 02_GoogleSheets專案統計與適配分析表（支援Gemini與=AI公式）：
     * 01_GitHub_AI_Radar_專案總表與7維度評分 (UTF-8 BOM CSV → Native Google Sheets，內含 =AI() 欄位)
     * 02_AI領域與分類統計彙總表 (UTF-8 BOM CSV → Native Google Sheets)
   - 03_原始資料快照備份（5TB空間活化）：
     * projects_snapshot_<date>.json + ai_digest.md
2. 加上 `--sync-drive` 時：
   - 首次設定需加 `--init-drive`：建立 Google Drive 資料夾 `GitHub_AI_Radar_GoogleAI實戰包` 並記錄 ID 至本機的 `scripts/drive_manifest.json`（已列入 .gitignore，不進公開 repo）
   - 找不到 manifest 又沒加 `--init-drive` 時直接停止，避免重複建檔
   - 後續執行一律使用 `gdrive mutate update` 原地更新（保留網址與 NotebookLM 1-click Sync 連結，不重複建檔）

使用方式：
  python3 scripts/export_ai_pack.py
  python3 scripts/export_ai_pack.py --sync-drive
"""

from __future__ import annotations

import argparse
import csv
import html
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT_DIR = SCRIPT_DIR.parent
EXPORT_DIR = ROOT_DIR / "exports" / "ai_pack"
MANIFEST_PATH = SCRIPT_DIR / "drive_manifest.json"

sys.path.insert(0, str(SCRIPT_DIR))
from add_project_lib import (  # noqa: E402
    DIGEST_PATH,
    VALID_CATEGORIES,
    VALID_DOMAINS,
    load_dataset,
    rebuild_digest,
)

LIVE_URL = "https://jeffapac.github.io/github-trending-ai-radar/"
REPO_URL = "https://github.com/JeffAPAC/github-trending-ai-radar"


def run_gdrive_raw(args: list[str], as_json: bool = False) -> str:
    cmd = ["gdrive", *args]
    if as_json:
        cmd.append("--json")
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"gdrive 指令失敗 ({' '.join(cmd)}): {proc.stderr.strip() or proc.stdout.strip()}")
    return proc.stdout.strip()


def run_gdrive_json(args: list[str]) -> Any:
    out = run_gdrive_raw(args, as_json=True)
    return json.loads(out) if out else {}


def extract_id_from_output(text: str) -> str | None:
    if not text:
        return None
    if text.startswith("{"):
        try:
            obj = json.loads(text)
            return obj.get("id") or obj.get("Id")
        except Exception:
            pass
    for pattern in (
        r"\bID:\s*([A-Za-z0-9_-]{15,})",
        r"\bid[\"']?\s*[:=]\s*[\"']?([A-Za-z0-9_-]{15,})",
        r"/d/([A-Za-z0-9_-]{15,})",
        r"/folders/([A-Za-z0-9_-]{15,})",
    ):
        m = re.search(pattern, text, re.IGNORECASE)
        if m:
            return m.group(1)
    return None


def find_existing_item(name: str, parent_id: str | None = None, is_folder: bool = False) -> str | None:
    args = ["readonly", "search", "--name-exact", name]
    if parent_id:
        args.extend(["--parent-id", parent_id])
    if is_folder:
        args.extend(["--type", "folder"])
    items = run_gdrive_json(args)
    if isinstance(items, list) and items:
        return items[0].get("id")
    return None


def build_overview_doc_html(meta: dict[str, Any], projects: list[dict[str, Any]]) -> str:
    last_updated = meta.get("lastUpdated", "2026-12-19")
    total_projects = len(projects)
    total_stars = sum(p["stars"] for p in projects if isinstance(p.get("stars"), int))
    cat_counts = Counter(p.get("category", "未分類") for p in projects)
    dom_counts = Counter(p.get("domain", "未分類") for p in projects)
    lang_counts = Counter(p.get("language", "Unknown") for p in projects)
    today_picks = [p for p in projects if p.get("addedDate") == last_updated]

    cat_rows = "".join(
        f"<tr><td>{html.escape(c)}</td><td>{cat_counts.get(c, 0)}</td>"
        f"<td>{round(cat_counts.get(c, 0) / max(1, total_projects) * 100)}%</td></tr>"
        for c in VALID_CATEGORIES
    )
    dom_rows = "".join(
        f"<tr><td>{html.escape(d)}</td><td>{dom_counts.get(d, 0)}</td>"
        f"<td>{round(dom_counts.get(d, 0) / max(1, total_projects) * 100)}%</td></tr>"
        for d in sorted(VALID_DOMAINS, key=lambda x: dom_counts.get(x, 0), reverse=True)
    )
    lang_rows = "".join(
        f"<tr><td>{html.escape(lang)}</td><td>{cnt}</td></tr>"
        for lang, cnt in lang_counts.most_common(10)
    )

    project_sections = []
    for idx, p in enumerate(projects, 1):
        dims = p.get("fitDimensions") or {}
        top_dims = sorted(dims.items(), key=lambda kv: kv[1], reverse=True)[:3]
        top_dims_str = "、".join(f"{k}({v}/10)" for k, v in top_dims)
        checkpoints_li = "".join(f"<li>{html.escape(c)}</li>" for c in (p.get("adoptionCheckpoints") or []))
        project_sections.append(
            f"""
            <h3>{idx}. {html.escape(p['name'])}（{html.escape(p['category'])}｜{html.escape(p['domain'])}｜{html.escape(p['language'])}）</h3>
            <p><strong>GitHub 連結：</strong><a href="{html.escape(p['url'])}">{html.escape(p['url'])}</a><br/>
            <strong>熱度指標：</strong>{html.escape(p['heatLabel'])}（熱度指數 {p.get('heatScore', 0)}/100，收錄日 {html.escape(p.get('addedDate', ''))}）<br/>
            <strong>強項維度：</strong>{html.escape(top_dims_str)}</p>
            <ul>
              <li><strong>核心功能：</strong>{html.escape(p['coreFunction'])}</li>
              <li><strong>實現原理與操作交互：</strong>{html.escape(p['architecture'])}</li>
              <li><strong>核心價值與適用場景：</strong>{html.escape(p['valueAndUseCase'])}</li>
              <li><strong>建議的第一步（PoC）：</strong>{html.escape(p.get('firstStep', ''))}</li>
            </ul>
            <p><strong>導入評估檢查點：</strong></p>
            <ol>{checkpoints_li}</ol>
            """
        )

    return f"""<!DOCTYPE html>
<html lang="zh-Hant">
<head><meta charset="UTF-8"><title>GitHub Trending AI Radar 總覽與統計報告</title></head>
<body>
  <h1>GitHub Trending AI Radar — 總覽與統計儀表板報告</h1>
  <p><strong>最後更新日期：</strong>{html.escape(last_updated)}<br/>
  <strong>線上互動儀表板（每日 08:00 TST 自動更新）：</strong><a href="{LIVE_URL}">{LIVE_URL}</a><br/>
  <strong>GitHub 原始碼與自動排程庫：</strong><a href="{REPO_URL}">{REPO_URL}</a></p>

  <h2>一、核心統計 KPI</h2>
  <table border="1" cellpadding="6" cellspacing="0">
    <tr><th>指標</th><th>數值</th><th>說明</th></tr>
    <tr><td>總收錄開源專案數</td><td>{total_projects}</td><td>涵蓋 6 大 AI 工程領域</td></tr>
    <tr><td>累計追蹤星數規模</td><td>{total_stars:,}</td><td>跨 GitHub 開源社群實戰驗證</td></tr>
    <tr><td>最新焦點專案（{html.escape(last_updated)}）</td><td>{len(today_picks)}</td><td>{html.escape('、'.join(p['name'] for p in today_picks))}</td></tr>
    <tr><td>分類結構</td><td>熱門 Top 3: {cat_counts.get('熱門 Top 3', 0)} / 竄紅黑馬: {cat_counts.get('竄紅黑馬', 0)} / 高熱延續: {cat_counts.get('高熱延續', 0)}</td><td>隨每日 Actions 自動滾動更新</td></tr>
  </table>

  <h2>二、領域分佈統計</h2>
  <table border="1" cellpadding="6" cellspacing="0">
    <tr><th>技術領域</th><th>專案數</th><th>佔比</th></tr>
    {dom_rows}
  </table>

  <h2>三、分類與程式語言分佈</h2>
  <table border="1" cellpadding="6" cellspacing="0">
    <tr><th>熱度分類</th><th>專案數</th><th>佔比</th></tr>
    {cat_rows}
  </table>
  <br/>
  <table border="1" cellpadding="6" cellspacing="0">
    <tr><th>主要語言</th><th>專案數</th></tr>
    {lang_rows}
  </table>

  <h2>四、完整收錄專案三段式技術解析與導入檢查點</h2>
  {''.join(project_sections)}
</body>
</html>
"""


def build_notebooklm_prompts_html(meta: dict[str, Any]) -> str:
    last_updated = meta.get("lastUpdated", "2026-12-19")
    return f"""<!DOCTYPE html>
<html lang="zh-Hant">
<head><meta charset="UTF-8"><title>NotebookLM 提問模板與專案適配評估指南</title></head>
<body>
  <h1>GitHub AI Radar — NotebookLM 提問模板與快速使用指南</h1>
  <p><strong>同步日期：</strong>{html.escape(last_updated)}｜<strong>儀表板網址：</strong><a href="{LIVE_URL}">{LIVE_URL}</a></p>
  <p>本文件設計為 NotebookLM（Gemini Notebook）常駐來源，讓你可以零 Antigravity Token 消耗進行深度研究、語音摘要（Audio Overview）、簡報大綱與心智圖生成。</p>

  <h2>一、專案適配度深度評估 Prompt（直接複製貼到 NotebookLM）</h2>
  <ol>
    <li><strong>專案落地排序：</strong>「請根據來源文件中的全部專案，針對『【填入你的專案情境，例如：B2B 招募科技 SaaS 新創】』列出最適合在 2 週內做 PoC 的 Top 5 開源專案，用表格比較導入難度、預期 ROI、主要風險與第一步行動。」</li>
    <li><strong>省 Token 與多代理治理：</strong>「請比較 context-mode、ponytail、icm-architect、CLI-Anything 與 plannotator 在減少 Coding Agent Token 消耗與提升程式碼品質上的互補關係，設計一套 4 步驟導入順序。」</li>
    <li><strong>資安與隱私合規體檢：</strong>「如果我們的系統涉及企業客戶敏感個資與多代理外部 API 呼叫，請結合 Infisical、security-audit-skill、anarlog 與 Strata/colibri 撰寫一份架構合規檢查清單。」</li>
    <li><strong>主管週報／Audio Overview：</strong>「請用 3 分鐘口語簡報風格，總結 {html.escape(last_updated)} 最新收錄的 AI 開源趨勢亮點、最值得關注的 3 個技術典範轉移，以及本週團隊可立即嘗試的一個工具。」</li>
  </ol>

  <h2>二、Google Sheets `=AI()` 批次分析範例公式</h2>
  <p>打開同資料夾內的 <code>01_GitHub_AI_Radar_專案總表與7維度評分</code>，在最後一欄 <code>Gemini_AI_快速評估</code> 可直接使用或調整公式：</p>
  <ul>
    <li><code>=AI("用30字繁體中文評估此開源專案對B2B SaaS團隊的立即導入價值與風險", A2:P2)</code></li>
    <li><code>=AI("判斷此專案導入門檻為低/中/高，並給出1句理由", A2:M2)</code></li>
  </ul>

  <h2>三、日常維護與零重複同步方式</h2>
  <ul>
    <li><strong>每日自動更新：</strong>GitHub Actions 每天台灣時間 08:00 自動抓取最新 AI 熱榜並更新公開網站。</li>
    <li><strong>同步最新統計到 Google Drive（原地覆蓋，保留 NotebookLM Sync 連結）：</strong>執行 <code>python3 scripts/export_ai_pack.py --sync-drive</code>，再於 NotebookLM 點擊來源「重新同步（Sync）」即可。</li>
  </ul>
</body>
</html>
"""


FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def sheet_safe(value: Any) -> Any:
    """Stop text from GitHub or a model from running as a spreadsheet formula.

    Google Sheets and Excel run a cell that starts with = + - @ as a formula
    (CSV injection). Numbers pass through unchanged; such text gets a leading
    apostrophe so it shows as plain text.
    """
    if isinstance(value, str) and value.startswith(FORMULA_PREFIXES):
        return "'" + value
    return value


def write_projects_csv(path: Path, projects: list[dict[str, Any]], last_updated: str) -> None:
    headers = [
        "專案名稱",
        "分類",
        "領域",
        "程式語言",
        "總星數",
        "日增星數",
        "Fork數",
        "Fork/Star實戰比(%)",
        "防刷星健康燈號",
        "開源授權",
        "最後推送日",
        "熱度指數",
        "熱度說明",
        "收錄日期",
        "來源標記",
        "核心功能",
        "實現原理與操作交互",
        "核心價值與適用場景",
        "建議第一步(PoC)",
        "前端UI分",
        "文件報告分",
        "影片行銷分",
        "資安合規分",
        "本機推論分",
        "多代理協作分",
        "省Token檢索分",
        "GitHub連結",
        "Gemini_AI_快速評估（Google Sheets =AI 公式範例）",
    ]
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        for row_idx, p in enumerate(projects, start=2):
            dims = p.get("fitDimensions") or {}
            ai_formula = (
                f'=AI("結合Fork比、開源授權與三段描述，用35字繁中評估對我們團隊的導入風險與切入點", A{row_idx}:S{row_idx})'
            )
            data_cells = [
                p.get("name", ""),
                p.get("category", ""),
                p.get("domain", ""),
                p.get("language", ""),
                p.get("stars") if isinstance(p.get("stars"), int) else "",
                p.get("dailyStars") if p.get("starSampleDate") == last_updated and isinstance(p.get("dailyStars"), int) else "",
                p.get("forks") if isinstance(p.get("forks"), int) else "",
                p.get("forkRatio") if isinstance(p.get("forkRatio"), (int, float)) else "",
                p.get("healthSignal", ""),
                p.get("license", ""),
                p.get("lastPushed", ""),
                p.get("heatScore", ""),
                p.get("heatLabel", ""),
                p.get("addedDate", ""),
                p.get("sourceBadge", ""),
                p.get("coreFunction", ""),
                p.get("architecture", ""),
                p.get("valueAndUseCase", ""),
                p.get("firstStep", ""),
                dims.get("frontendUi", 0),
                dims.get("docsReport", 0),
                dims.get("videoMarketing", 0),
                dims.get("securityCompliance", 0),
                dims.get("localInference", 0),
                dims.get("multiAgent", 0),
                dims.get("contextToken", 0),
                p.get("url", ""),
            ]
            # 只有最後一欄是刻意放的 =AI() 公式，其餘欄位都當成純文字
            writer.writerow([*map(sheet_safe, data_cells), ai_formula])


def write_summary_csv(path: Path, meta: dict[str, Any], projects: list[dict[str, Any]]) -> None:
    total = max(1, len(projects))
    total_stars = sum(p["stars"] for p in projects if isinstance(p.get("stars"), int))
    dom_counts = Counter(p.get("domain", "") for p in projects)
    cat_counts = Counter(p.get("category", "") for p in projects)
    lang_counts = Counter(p.get("language", "") for p in projects)

    with path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["統計構面", "項目", "專案數", "佔比(%)", "備註 / 總星數"])
        writer.writerow(["總覽", "總收錄專案數", len(projects), "100%", f"最後更新：{meta.get('lastUpdated')}"])
        writer.writerow(["總覽", "累計追蹤星數", total_stars, "-", f"線上儀表板：{LIVE_URL}"])
        writer.writerow([])
        for d in sorted(VALID_DOMAINS, key=lambda x: dom_counts.get(x, 0), reverse=True):
            cnt = dom_counts.get(d, 0)
            dom_stars = sum(p["stars"] for p in projects if p.get("domain") == d and isinstance(p.get("stars"), int))
            writer.writerow(["領域分佈", d, cnt, f"{cnt / total * 100:.1f}%", f"累計 {dom_stars:,} Stars"])
        writer.writerow([])
        for c in VALID_CATEGORIES:
            cnt = cat_counts.get(c, 0)
            writer.writerow(["熱度分類", c, cnt, f"{cnt / total * 100:.1f}%", ""])
        writer.writerow([])
        for lang, cnt in lang_counts.most_common():
            writer.writerow(["程式語言", lang, cnt, f"{cnt / total * 100:.1f}%", ""])


def ensure_folder(name: str, parent_id: str | None = None, existing_id: str | None = None) -> str:
    if existing_id:
        return existing_id
    found = find_existing_item(name, parent_id=parent_id, is_folder=True)
    if found:
        return found
    args = ["mutate", "mkdir", name]
    if parent_id:
        args.extend(["--parent", parent_id])
    out = run_gdrive_raw(args)
    fid = extract_id_from_output(out) or find_existing_item(name, parent_id=parent_id, is_folder=True)
    if not fid:
        raise RuntimeError(f"無法取得資料夾 ID ({name})：{out}")
    return fid


def upsert_drive_file(
    local_path: Path,
    target_name: str,
    parent_id: str,
    mime_type: str | None = None,
    existing_id: str | None = None,
) -> str:
    if not existing_id:
        existing_id = find_existing_item(target_name, parent_id=parent_id, is_folder=False)

    if existing_id:
        args = ["mutate", "update", existing_id, str(local_path)]
        if mime_type:
            args.extend(["--mime-type", mime_type])
        run_gdrive_raw(args)
        return existing_id

    args = ["mutate", "upload", str(local_path), "--parent", parent_id]
    if mime_type:
        args.extend(["--mime-type", mime_type])
    out = run_gdrive_raw(args)
    fid = (
        extract_id_from_output(out)
        or find_existing_item(local_path.name, parent_id=parent_id, is_folder=False)
        or find_existing_item(target_name, parent_id=parent_id, is_folder=False)
    )
    if not fid:
        raise RuntimeError(f"無法取得上傳檔案 ID ({local_path})：{out}")

    info = run_gdrive_json(["readonly", "info", fid])
    uploaded_name = info.get("name") or ""
    if uploaded_name != target_name:
        run_gdrive_raw(["mutate", "rename", fid, target_name])
    return fid


def main() -> int:
    parser = argparse.ArgumentParser(description="Export AI Radar Google AI Pro Pack and optionally sync to Google Drive.")
    parser.add_argument("--sync-drive", action="store_true", help="Upload or update files in-place on Google Drive")
    parser.add_argument("--init-drive", action="store_true", help="With --sync-drive: allow creating new Drive folders when scripts/drive_manifest.json is missing (first-time setup only)")
    args = parser.parse_args()

    meta, dimensions, projects = load_dataset()
    rebuild_digest(meta, projects)
    last_updated = meta.get("lastUpdated", "2026-12-19")

    EXPORT_DIR.mkdir(parents=True, exist_ok=True)
    doc_overview_path = EXPORT_DIR / "01_GitHub_AI_Radar_總覽與統計儀表板報告.html"
    doc_prompts_path = EXPORT_DIR / "02_NotebookLM提問模板與專案適配評估指南.html"
    sheet_projects_path = EXPORT_DIR / "01_GitHub_AI_Radar_專案總表與7維度評分.csv"
    sheet_summary_path = EXPORT_DIR / "02_AI領域與分類統計彙總表.csv"
    snapshot_json_path = EXPORT_DIR / f"projects_snapshot_{last_updated}.json"

    doc_overview_path.write_text(build_overview_doc_html(meta, projects), encoding="utf-8")
    doc_prompts_path.write_text(build_notebooklm_prompts_html(meta), encoding="utf-8")
    write_projects_csv(sheet_projects_path, projects, last_updated)
    write_summary_csv(sheet_summary_path, meta, projects)
    snapshot_json_path.write_text(
        json.dumps({"meta": meta, "dimensions": dimensions, "projects": projects}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"[local] 已產生 Google AI 實戰包於 {EXPORT_DIR}（共 {len(projects)} 筆專案，日期 {last_updated}）")

    if not args.sync_drive:
        return 0

    if not MANIFEST_PATH.exists() and not args.init_drive:
        print(
            f"[drive] 找不到 {MANIFEST_PATH}，為避免在 Drive 重複建檔已停止。\n"
            "        以前同步過的話，請先依 AGENTS.md 從 git 歷史還原這個檔案；第一次設定才加 --init-drive。",
            file=sys.stderr,
        )
        return 1

    manifest: dict[str, Any] = {}
    if MANIFEST_PATH.exists():
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))

    folders = manifest.setdefault("folders", {})
    files = manifest.setdefault("files", {})

    root_id = ensure_folder(
        "GitHub_AI_Radar_GoogleAI實戰包",
        existing_id=folders.get("root"),
    )
    folders["root"] = root_id

    docs_folder_id = ensure_folder(
        "01_NotebookLM知識庫來源（原生GoogleDocs）",
        parent_id=root_id,
        existing_id=folders.get("notebooklm_docs"),
    )
    folders["notebooklm_docs"] = docs_folder_id

    sheets_folder_id = ensure_folder(
        "02_GoogleSheets專案統計與適配分析表（支援Gemini與=AI公式）",
        parent_id=root_id,
        existing_id=folders.get("sheets"),
    )
    folders["sheets"] = sheets_folder_id

    backup_folder_id = ensure_folder(
        "03_原始資料快照備份（5TB空間活化）",
        parent_id=root_id,
        existing_id=folders.get("backup"),
    )
    folders["backup"] = backup_folder_id

    # Native Google Docs
    files["doc_overview"] = upsert_drive_file(
        doc_overview_path,
        "01_GitHub_AI_Radar_總覽與統計儀表板報告",
        parent_id=docs_folder_id,
        mime_type="application/vnd.google-apps.document",
        existing_id=files.get("doc_overview"),
    )
    files["doc_prompts"] = upsert_drive_file(
        doc_prompts_path,
        "02_NotebookLM提問模板與專案適配評估指南",
        parent_id=docs_folder_id,
        mime_type="application/vnd.google-apps.document",
        existing_id=files.get("doc_prompts"),
    )

    # Native Google Sheets
    files["sheet_projects"] = upsert_drive_file(
        sheet_projects_path,
        "01_GitHub_AI_Radar_專案總表與7維度評分",
        parent_id=sheets_folder_id,
        mime_type="application/vnd.google-apps.spreadsheet",
        existing_id=files.get("sheet_projects"),
    )
    files["sheet_summary"] = upsert_drive_file(
        sheet_summary_path,
        "02_AI領域與分類統計彙總表",
        parent_id=sheets_folder_id,
        mime_type="application/vnd.google-apps.spreadsheet",
        existing_id=files.get("sheet_summary"),
    )

    # Raw backups (5 TB Google One)
    files["backup_digest"] = upsert_drive_file(
        DIGEST_PATH,
        "ai_digest.md",
        parent_id=backup_folder_id,
        existing_id=files.get("backup_digest"),
    )
    snapshot_key = f"snapshot_{last_updated}"
    files[snapshot_key] = upsert_drive_file(
        snapshot_json_path,
        snapshot_json_path.name,
        parent_id=backup_folder_id,
        existing_id=files.get(snapshot_key),
    )

    manifest["lastSynced"] = last_updated
    manifest["liveUrl"] = LIVE_URL
    manifest["repoUrl"] = REPO_URL
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print("[drive] 同步完成！已記錄所有 Folder/File ID 至 scripts/drive_manifest.json：")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
