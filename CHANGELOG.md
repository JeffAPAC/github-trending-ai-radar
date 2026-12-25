# 變更紀錄

這個專案值得記下的改動都寫在這裡，格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)。
專案還沒有打版本標籤，所以先用日期分段（台灣時間）。每天排程自動寫入的資料更新（`chore(radar): daily AI trending update`）不另外列出。

## [未發布]

### 新增

- 用 Tailwind CLI 預先產生 `src/tailwind.css`（15 KB，gzip 後約 4 KB），取代原本在瀏覽器執行的 Tailwind Play CDN 腳本（約 416 KB）。Tests 工作流程會檢查這份 CSS 有沒有過期。
- 社群分享預覽：Open Graph、Twitter 卡片標籤，用 `docs/screenshot.jpg` 當預覽圖；加上 canonical 網址與 JSON-LD 結構化資料。
- `404.html` 找不到頁面時的提示頁、`sitemap.xml`、`favicon.svg` 與 `apple-touch-icon.png`。
- 鍵盤與螢幕報讀支援：跳到主要內容的連結、對話框內 Tab 循環並在關閉後回到原按鈕、所有切換按鈕標示 `aria-pressed`、圖表分頁可用方向鍵切換、篩選結果數會自動朗讀。
- 支援系統的「減少動態效果」設定。
- 測試從 5 個增加到 42 個，涵蓋資料解析、分類規則、健康度判斷、Gemini 回應驗證與匯出格式，並檢查 `projects.js` 仍符合網頁需要的欄位。全部不連網。
- `pyproject.toml` 的 ruff 設定與 `.editorconfig`。
- Tests 工作流程加上 ruff、`node --check` 前端語法檢查與資料集載入檢查，也會在推送到 main 時執行。

### 變更

- 首頁不再等 Tailwind 腳本下載並在瀏覽器裡產生樣式才顯示，畫面樣式維持不變；Tailwind CDN 被擋或離線時版面也不會壞。
- 淺色模式使用者開頁時不再先閃一下深色主題。
- 深色模式的主要按鈕改用深色文字（對比從 2.5:1 提高到 6.5:1），次要文字顏色微調，兩種主題都符合 WCAG AA。
- 點選篩選、收藏、對比後，鍵盤焦點會停在原本的按鈕，不會跳回頁首；勾選導入檢查點時焦點也不會跑掉。
- `add-project.py` 改用共用函式庫，不再複製一份；`--date` 預設改為台灣時間的今天。
- `app.js` 重構：事件改為委派、共用雷達圖與篩選邏輯、專案卡片拆成獨立函式。畫面輸出不變。

### 修正

- 關閉的對話框與隱藏的對比列仍能被 Tab 鍵選到。
- 專案描述含有 `];` 時，`projects.js` 解析會被截斷。
- 摘要表格與收藏匯出的 Markdown 遇到 `|` 會跑版。
- `normalize_project` 遇到 `language` 為空值時會當掉。

### 安全性

- Gemini API 金鑰改放在請求標頭，不再出現在網址裡。
- 匯出到 Google Sheets 的 CSV 會把開頭是 `=`、`+`、`-`、`@` 的文字加上單引號，避免被當成公式執行（CSV injection）；刻意放的 `=AI()` 欄位不受影響。
- 模型回傳的文字加上長度上限。
- 網頁上的連結與頭像只接受 http(s) 網址。

## 2026-12-25

### 新增

- README 改寫（繁中與英文版）並附上截圖。
- Issue 與 PR 範本、`CONTRIBUTING.md`、`SECURITY.md`、Dependabot（每月更新 GitHub Actions）、MIT 授權。
- PR 自動跑單元測試的 Tests 工作流程。

### 安全性

- Google Drive 資料夾與檔案 ID 改存在本機、不進公開 repo 的 `scripts/drive_manifest.json`；`export_ai_pack.py --sync-drive` 找不到這個檔案時會停止，避免重複建檔。

## 2026-12-20

### 新增

- 從每天記錄的星數快照計算「較前日」與「近 7 日」實測成長，並新增「近 7 日 Stars 實測變動」排序。

### 變更

- Fork/Star 比偏低的候選專案照常收錄與排序，只標記「低 Fork 比・宜核查」提醒。
- 舊的累計星數不再被當成歷史快照，避免算出錯誤的日增量。

## 2026-12-19

### 新增

- 第一版：單頁式雷達網頁、每日 GitHub Actions 排程抓取與 GitHub Pages 部署、七維度專案適配度分析器。
- Google AI Pro 實戰包匯出（NotebookLM 報告、Google Sheets CSV、原始資料快照）與 Drive 原地同步。
- v3：Fork/Star 健康度體檢、授權合規標記、最近推送日、個人收藏與 Markdown 匯出、最多 3 個專案的並排對比與疊合雷達圖。

[未發布]: https://github.com/JeffAPAC/github-trending-ai-radar/compare/30f3f2f...HEAD
