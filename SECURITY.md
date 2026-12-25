# 安全回報

如果你發現可能被濫用的問題，例如頁面會執行專案說明裡的程式碼、連結被導到奇怪的網站，或 workflow 可能洩漏 secret，請**不要開公開的 issue**。

請到 repo 的 **Security → Report a vulnerability** 私下回報，寫下在哪裡、怎麼重現、可能造成什麼影響。這是個人維護的開源專案，收到後會盡快回覆。

## 專案本身的防護

- 從 GitHub 與 Gemini 拿到的文字顯示前都會先跳脫 HTML，不會被當成程式碼執行。
- 只用 Python 標準函式庫，沒有第三方套件。
- `GEMINI_API_KEY` 只存在 GitHub Secrets；workflow 只用內建的 `GITHUB_TOKEN`。
