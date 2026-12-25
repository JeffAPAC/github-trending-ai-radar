# 一起讓 GitHub Trending AI Radar 更好

謝謝你願意幫忙，不會寫程式也能出力。

## 不用寫程式

- **推薦專案**：用[這個表單](https://github.com/JeffAPAC/github-trending-ai-radar/issues/new?template=suggest-project.yml)，附上 GitHub 網址和推薦理由。
- **回報錯誤**：分類錯、解析不對、頁面壞掉，[開 issue](https://github.com/JeffAPAC/github-trending-ai-radar/issues/new?template=bug.yml)，最好附截圖。

## 改程式之前

- 前端是純靜態網頁；Python 只用標準函式庫。唯一的建置是 Tailwind：新增或改了 `index.html`、`404.html`、`src/app.js` 裡的 Tailwind class，要跑 `npm ci && npm run build:css` 並一起提交 `src/tailwind.css`。class 要寫成完整字串，不要用字串拼出來，否則不會被收進 CSS。
- 讀者看到的文字一律用繁體中文，日期用台灣時間。
- `src/data/projects.js` 的星數、日增量、Fork、授權等欄位由排程自動寫入，不要手改；要新增專案用 `scripts/add-project.py`。
- 從 GitHub 或模型拿到的文字一律當成不可信資料，插入頁面前要跳脫 HTML（`escapeHtml`）或用文字節點；網址用 `safeUrl` 只放行 http(s)。
- 新增按鈕、對話框或可切換的元件時，記得鍵盤也能操作（`aria-pressed`、焦點樣式），並在深淺兩種主題都檢查對比。
- 每個檔案做什麼，看 [`README.md`](README.md) 的專案結構和 [`AGENTS.md`](AGENTS.md)。

## 本機測試

```bash
python3 -m unittest discover -s scripts
ruff check .                 # 需要先 pip install ruff
node --check src/app.js
npm ci && npm run check:css  # 確認 src/tailwind.css 沒有過期
python3 scripts/fetch-daily-trending.py --dry-run
python3 -m http.server 8080
```

送 PR 時 GitHub Actions 會自動跑 ruff、單元測試、前端語法檢查和 Tailwind CSS 是否過期。值得記錄的改動請順手寫進 [`CHANGELOG.md`](CHANGELOG.md) 的「未發布」區塊。
