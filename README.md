# GitHub Trending AI Radar & Project Fit Analyzer

一個零建置步驟（Zero-Build）、部署於 **GitHub Pages** 並搭配 **GitHub Actions 每日自動排程**的單頁式互動儀表板，用於追蹤每日 GitHub Trending AI 開源熱點與高價值代理基建，並協助團隊即時評估與自身專案的適配度。

## 核心功能與視覺特色

1. **Hero 總覽、互動圓環圖與最新焦點橫幅（Daily Spotlight）**
   - 顯示最後更新日期、總收錄專案數、累計追蹤星數與分類比例，並內建純 SVG「領域分佈圓環圖」與「星數排行長條圖」。
   - **最新焦點精選橫幅**以組織真實 GitHub 頭像、領域色條與日增星數徽章突顯最新趨勢專案。日增與近 7 日增量只使用台灣日期對應的實測快照；缺基準日顯示未知，同一天重跑更新該日快照。
2. **多維度篩選與即時搜尋**
   - 支援依「分類（全部 / 熱門 Top 3 / 竄紅黑馬 / 高熱延續）」、「領域標籤（6 大 AI 領域）」、今日焦點、關鍵字搜尋與多種排序方式即時過濾。近 7 日 Stars 排序會把缺值或未同步的專案放在所有實測值之後，實測值包含 0 或負成長。
3. **Bento Grid 專案卡片牆與導入檢查點 Modal**
   - 每張卡片整合 GitHub 組織頭像、語言標籤、分類徽章、視覺化熱度條與三段式結構化解析（核心功能、實現原理與操作交互、核心價值與適用場景）。
   - 點擊「展開詳情與檢查點」開啟 Modal，提供 7 維度能力側寫與可勾選保存（`localStorage`）的導入檢查清單。
4. **專案適配度分析器（含七維 SVG 雷達圖）**
   - 內建 4 組情境範例（B2B 招募科技新創、AI Agent 工作流、技術支援自動化、本機隱私與研發模擬），亦支援自由輸入專案描述與手動維度加權。
   - 即時繪製 **七維需求重心雷達圖（Spider Chart）** 與 **Top 5 評分條形圖**，列出「為什麼適合」與「建議的第一步」。
5. **每日自動排程更新（雙模式 GitHub Actions）**
   - 透過 [`.github/workflows/daily-radar.yml`](.github/workflows/daily-radar.yml) 每天台灣時間 **08:00（UTC 00:00）** 自動執行：
     - **預設免費模式（零外部 Key）**：使用內建 `GITHUB_TOKEN` 同步既有專案星數與日增動能、自動發掘最新 AI 熱榜並歸類，隨後自動提交並重新部署 GitHub Pages。
     - **Gemini 深度解析模式（選用）**：只要在 Repository **Settings → Secrets and variables → Actions** 新增 `GEMINI_API_KEY`，每日自動收錄新專案時將額外讀取 README 並以 `gemini-2.5-flash` 產出深度繁中三段式解析與導入檢查點（若未設定或額度受限則自動降級回規則模板，排程零中斷）。

---

## 專案結構

```text
github-trending-ai-radar/
├── .github/workflows/
│   └── daily-radar.yml         # 每日 08:00 TST 自動更新資料 + 自動部署 GitHub Pages
├── index.html                  # 單頁式主畫面（Tailwind CSS CDN + 語意化 HTML）
├── src/
│   ├── styles.css              # 深色/淺色設計系統變數、頭像、Spotlight 與雷達圖樣式
│   ├── app.js                  # 篩選搜尋、SVG 圓環/雷達圖、Modal 與適配度分析引擎
│   └── data/
│       ├── projects.js         # 專案資料集（初始收錄 18 個精選專案，每日自動滾動更新）
│       └── ai_digest.md        # 自動同步的精簡摘要檔（供 AI 代理低 Token 速讀）
├── scripts/
│   ├── fetch-daily-trending.py # 雙模式每日自動抓取腳本（GitHub API + 選用 Gemini）
│   ├── add-project.py          # 手動追加單筆或 JSON 批次匯入工具
│   ├── add_project_lib.py      # 共用資料解析與摘要重建模組
│   └── sample-daily.json       # 手動批次匯入 JSON 範本
├── AGENTS.md
└── README.md
```

---

## 本機預覽與手動操作

### 啟動靜態預覽
```bash
python3 -m http.server 8080
```

### 測試每日自動抓取（乾跑不改檔）
```bash
python3 scripts/fetch-daily-trending.py --dry-run
```

### 手動追加專案（CLI / JSON）
```bash
# 批次匯入 JSON
python3 scripts/add-project.py --from-json scripts/sample-daily.json --date 2026-12-20

# 或在 GitHub Actions 頁面點選 "Daily AI Radar Update & GitHub Pages Deploy" → "Run workflow" 立即手動觸發
```

---

## 選用：開啟 Gemini 深度繁中解析

1. 前往本 Repository 的 **Settings → Secrets and variables → Actions**。
2. 點選 **New repository secret**，名稱填入 `GEMINI_API_KEY`，值貼上你的 Google AI Studio API Key。
3. 下一次每日排程（或手動 `Run workflow`）就會自動啟用 Gemini 深度繁中三段式解析。
