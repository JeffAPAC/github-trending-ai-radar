<div align="center">

# GitHub Trending AI Radar

**每天早上 8 點，自動整理 GitHub 上正在竄紅的 AI 開源專案，再告訴你哪幾個最適合你的專案。**

[![每日更新](https://github.com/JeffAPAC/github-trending-ai-radar/actions/workflows/daily-radar.yml/badge.svg)](https://github.com/JeffAPAC/github-trending-ai-radar/actions/workflows/daily-radar.yml)
[![測試](https://github.com/JeffAPAC/github-trending-ai-radar/actions/workflows/tests.yml/badge.svg)](https://github.com/JeffAPAC/github-trending-ai-radar/actions/workflows/tests.yml)
[![GitHub stars](https://img.shields.io/github/stars/JeffAPAC/github-trending-ai-radar?style=flat&color=0f7a5c)](https://github.com/JeffAPAC/github-trending-ai-radar/stargazers)
[![最後更新](https://img.shields.io/github/last-commit/JeffAPAC/github-trending-ai-radar?label=最後更新)](https://github.com/JeffAPAC/github-trending-ai-radar/commits/main)
[![授權](https://img.shields.io/github/license/JeffAPAC/github-trending-ai-radar)](LICENSE)
![免建置](https://img.shields.io/badge/免建置-純靜態網頁-1c2a5c)
[![歡迎 PR](https://img.shields.io/badge/PR-歡迎-b94a14)](CONTRIBUTING.md)

### [打開今天的雷達](https://jeffapac.github.io/github-trending-ai-radar/)

[功能](#功能) · [自己做一份](#自己做一份) · [它怎麼運作](#它怎麼運作) · [限制](#先知道這些限制) · [參與](#一起讓它更好) · [授權](#授權) · [English](README.en.md)

[![雷達首頁：左邊是收錄專案數與星數統計，右邊是 AI 領域分佈圓環圖，下面是今日焦點卡片](docs/screenshot.jpg)](https://jeffapac.github.io/github-trending-ai-radar/)

</div>

## 為什麼做這個

GitHub Trending 每天都在換，AI 專案又多又雜。光看星數分不出哪些是真的有人在用、哪些是刷出來的，更看不出跟自己手上的專案合不合。

這個雷達每天自動做三件事：

1. **收錄**：從 GitHub 搜尋近期竄紅的 AI、Agent、MCP、本地推論專案，排除封存、Fork 和沒有說明的 repo。
2. **體檢**：同步星數、日增量、近 7 日成長、Fork/Star 比、授權與最近推送日，標出「實戰活躍」或「需注意授權」。
3. **配對**：輸入你的專案需求，用七個面向的雷達圖排出最適合導入的前 5 名，附「為什麼適合」和「建議的第一步」。

## 功能

| 功能 | 說明 |
| :-- | :-- |
| 總覽統計 | 收錄數、累計星數、分類比例，領域分佈圓環圖與星數排行 |
| 今日焦點 | 當天新收錄的專案，附組織頭像、領域色條與日增星數 |
| 專案雷達牆 | 依分類、領域、關鍵字篩選，可用星數、近 7 日成長、Fork/Star 比、熱度排序 |
| 三段式解析 | 每個專案拆成「核心功能」「實現原理與操作」「核心價值與適用場景」 |
| 導入檢查點 | 點開專案看七維能力側寫，勾選的檢查清單會留在你的瀏覽器 |
| 收藏與對比 | 把專案加入收藏或並排比較，只存在你的瀏覽器 |
| 商用友善篩選 | 一鍵只看 MIT、Apache-2.0 等可商用授權 |
| 適配度分析器 | 4 組情境範例或自由輸入需求，畫出七維雷達圖與 Top 5 評分 |

日增與近 7 日增量只用台灣日期對應的實測快照計算；缺基準日顯示「未知」，不會用估計值補。

## 自己做一份

不用伺服器、不用安裝套件、不用 API 金鑰，GitHub 免費方案就夠。

1. 按右上角 **Fork**。
2. 到你的 repo 的 **Actions** 頁按下啟用。Fork 來的排程預設是關的。
3. 到 **Settings → Pages**，Source 選 **GitHub Actions**。
4. 回 **Actions → Daily AI Radar Update & GitHub Pages Deploy → Run workflow** 跑第一次。幾分鐘後，網站就在 `https://你的帳號.github.io/github-trending-ai-radar/`。

### 選用：讓 Gemini 寫深度解析

沒有金鑰時，新專案的解析由規則模板產生。加上免費的 Gemini 金鑰後，每天收錄的新專案會先讀 README，再寫繁體中文三段式解析與導入檢查點。

1. 到 [Google AI Studio](https://aistudio.google.com/apikey) 建立金鑰。
2. 在你的 repo 開 **Settings → Secrets and variables → Actions → New repository secret**，名稱填 `GEMINI_API_KEY`。

額度用完或呼叫失敗時，會自動退回規則模板，排程不會中斷。

## 它怎麼運作

```text
GitHub Actions：每天 00:00 UTC（台灣時間 08:00）
  ├─ 同步既有專案   星數、Fork、授權、最近推送日（內建 GITHUB_TOKEN）
  ├─ 發掘新專案     GitHub 搜尋近 30 天建立、近 7 天活躍的 AI 專案，依成長速度排序
  ├─ 解析           有 GEMINI_API_KEY 就讀 README 寫深度解析，沒有就用規則模板
  ├─ 寫回           src/data/projects.js 與 src/data/ai_digest.md，自動 commit
  └─ 部署           整個 repo 直接發布到 GitHub Pages
```

前端是純靜態網頁：`index.html` 搭配 `src/app.js`、`src/styles.css`，圖表全部用 SVG 手繪，不需要建置步驟。

### 專案結構

```text
github-trending-ai-radar/
├── index.html                  # 單頁式主畫面（含 SEO / 社群分享標籤）
├── 404.html                    # 找不到頁面時的提示頁
├── sitemap.xml                 # 給搜尋引擎的網址清單
├── favicon.svg, apple-touch-icon.png
├── src/
│   ├── app.js                  # 篩選、搜尋、SVG 圖表、Modal 與適配度分析
│   ├── styles.css              # 深淺色主題、卡片與雷達圖樣式
│   └── data/
│       ├── projects.js         # 專案資料集（每天自動更新）
│       └── ai_digest.md        # 精簡摘要，給 AI 助理快速讀
├── scripts/
│   ├── fetch-daily-trending.py # 每日抓取（GitHub API，選用 Gemini）
│   ├── add-project.py          # 手動追加單筆或 JSON 批次匯入
│   ├── add_project_lib.py      # 共用解析與摘要重建
│   ├── export_ai_pack.py       # 匯出 CSV 與報告（NotebookLM、Google Sheets）
│   ├── sample-daily.json       # 批次匯入範本
│   └── test_*.py               # 單元測試（不連網）
├── docs/screenshot.jpg         # README 截圖，也是社群分享預覽圖
├── .github/workflows/          # daily-radar.yml（排程與部署）、tests.yml（lint 與測試）
├── pyproject.toml              # ruff 設定
├── package.json                # 只用來產生 src/tailwind.css（Tailwind CLI）
├── tailwind.config.js          # Tailwind 主題與要掃描的檔案
├── CHANGELOG.md                # 版本變更紀錄
├── AGENTS.md                   # 給 AI 協作工具的說明
└── CONTRIBUTING.md
```

### 本機預覽與手動操作

```bash
python3 -m http.server 8080                                   # 打開 http://localhost:8080
python3 scripts/fetch-daily-trending.py --dry-run             # 試抓一次，不寫檔
python3 scripts/add-project.py --from-json scripts/sample-daily.json --date 2026-12-20
python3 -m unittest discover -s scripts                       # 跑測試
ruff check .                                                  # Python lint（pip install ruff）
node --check src/app.js                                       # 前端語法檢查
npm ci && npm run build:css                                   # 改了 index.html 或 app.js 的 class 之後重建 CSS
```

資料管線只用 Python 標準函式庫。網頁本身不需要建置，`src/tailwind.css` 已經建好並放在 repo 裡；只有新增或改了 Tailwind class 時才要跑 `npm run build:css`，CI 會檢查它有沒有過期。

## 先知道這些限制

- **更新時間不保證。** GitHub 的排程常晚幾個小時才啟動，頁面上方會寫實際的最後更新日期。
- **「趨勢」是用 GitHub 搜尋近似出來的**，不是官方 Trending 頁的同一份名單。
- **熱度與「實戰活躍」是規則判斷**，依 Fork/Star 比與推送頻率計算，只能當參考。
- **授權以 GitHub 偵測結果為準**，商用前請自己讀一次對方的 LICENSE。
- **規則模板的解析比較籠統**，加上 Gemini 金鑰後的新專案才有深度解析。

## 一起讓它更好

- **推薦專案**：覺得某個 AI 專案應該收錄，[用這個表單](https://github.com/JeffAPAC/github-trending-ai-radar/issues/new?template=suggest-project.yml)。
- **回報錯誤**：分類錯、解析不對、頁面壞掉，[開 issue](https://github.com/JeffAPAC/github-trending-ai-radar/issues/new?template=bug.yml)。
- **改程式**：先看 [`CONTRIBUTING.md`](CONTRIBUTING.md)，發現安全問題請照 [`SECURITY.md`](SECURITY.md) 私下回報。

## 相關專案

- [醒來就知道 WakeBriefing](https://github.com/JeffAPAC/ai-macro-intel-briefing)：一覺醒來，昨晚的財經、AI 新聞與 28 位關鍵人物發言一次看完。

## Star 趨勢

[![Star History Chart](https://api.star-history.com/svg?repos=JeffAPAC/github-trending-ai-radar&type=Date)](https://star-history.com/#JeffAPAC/github-trending-ai-radar&Date)

覺得有用的話，按右上角的 ⭐ Star，讓更多人找到它。

## 授權

[MIT](LICENSE)。程式碼可以自由使用、修改和商用，保留版權聲明即可。雷達裡列出的各個專案有各自的授權，請以對方的 LICENSE 為準。
