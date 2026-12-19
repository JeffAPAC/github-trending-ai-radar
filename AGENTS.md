# AGENTS.md — GitHub Trending AI Radar

## Token-Saving Reading Rule
1. Always read `src/data/ai_digest.md` FIRST in a single `view_file` call before reading `src/data/projects.js`.
2. Only inspect `src/data/projects.js` when editing project records, scoring weights, or checkpoints.

## Daily Update & Google Drive Sync Workflow
- **Automated Daily Update (GitHub Actions)**: `.github/workflows/daily-radar.yml` runs every day at `08:00 TST` (`00:00 UTC`) via `python3 scripts/fetch-daily-trending.py` and auto-deploys to GitHub Pages.
- **Manual Append**:
  ```bash
  python3 scripts/add-project.py --from-json path/to/daily.json --date YYYY-MM-DD
  ```
- **Sync Statistics & Reports In-Place to Google Drive** (preserves all Drive URLs and NotebookLM 1-click Sync links):
  ```bash
  python3 scripts/export_ai_pack.py --sync-drive
  ```
  All mapped IDs are persisted in `scripts/drive_manifest.json`.

## Live URLs & Mapped Google Drive IDs
- **Live GitHub Pages**: `https://jeffapac.github.io/github-trending-ai-radar/`
- **GitHub Repository**: `JeffAPAC/github-trending-ai-radar`
- **Google Drive Root Folder (`GitHub_AI_Radar_GoogleAI實戰包`)**: `1jHdesa2lD3DtR930pA9lkvsUI3mKYJbi`
  - `01_NotebookLM知識庫來源（原生GoogleDocs）`: `1m214xGjrBHhREVtrlSqJJL-JvK1efEbB`
    - `01_GitHub_AI_Radar_總覽與統計儀表板報告`: `1BBKOKvYMQD6uk5pMkCyZeC762Su1c2RxO99i44zjZMA`
    - `02_NotebookLM提問模板與專案適配評估指南`: `1wnrMajUP4xHvhIoN1ZKlJv2eWBx4sDvGC3eYB793xVU`
  - `02_GoogleSheets專案統計與適配分析表（支援Gemini與=AI公式）`: `1BZGeVGfkB2hT1miL5o0uyqrjWL9bkFDG`
    - `01_GitHub_AI_Radar_專案總表與7維度評分`: `1Z9MWwWx7XY4dA4ZPm45pZ69ILkED6QHV7uiFG2m1eao`
    - `02_AI領域與分類統計彙總表`: `1QR3ZNNpfPzoYYC82uie4iDNiXds9FaUiHPwL580ApG4`
  - `03_原始資料快照備份（5TB空間活化）`: `1zPZ6fmW-x8TnzE0kbiIBmzua9Xm9hpCg`
    - `ai_digest.md`: `1o2c1niASzeIZ-zsyP7Yqv2J72UKbolJq`

## Architecture Notes
- Pure static single-page web app (`index.html` + `src/styles.css` + `src/data/projects.js` + `src/app.js`) designed for zero-build GitHub Pages deployment.
- Verify locally via `python3 -m http.server 8080`.
