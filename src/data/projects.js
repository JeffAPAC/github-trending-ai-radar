/**
 * GitHub Trending AI Radar — Project Dataset
 *
 * 格式說明：
 * - 可直接執行 `python3 scripts/add-project.py` 追加每日 Trending 專案
 * - 同時相容瀏覽器直接開啟 (window.RADAR_DATA) 與 Node/打包工具匯入
 */

window.RADAR_META = {
  "lastUpdated": "2026-12-19",
  "version": "1.0.0",
  "title": "GitHub Trending AI Radar & Project Fit Analyzer",
  "categories": [
    "熱門 Top 3",
    "竄紅黑馬",
    "高熱延續"
  ],
  "domains": [
    "Agent Skills",
    "本地推論",
    "資安紅隊",
    "影音視覺",
    "上下文與記憶",
    "開發工具"
  ]
};

window.RADAR_DIMENSIONS = [
  {
    "key": "frontendUi",
    "label": "前端 / UI 設計",
    "shortLabel": "前端 / UI",
    "description": "介面元件、設計系統、圖表視覺化與互動產品前端",
    "keywords": [
      "前端", "ui", "ux", "介面", "網頁", "html", "css", "svg", "react", "元件",
      "視覺", "排版", "簡報", "品牌", "圖表", "dashboard", "儀表板", "saas",
      "招募", "平台", "設計", "frontend", "web", "gui", "互動"
    ]
  },
  {
    "key": "docsReport",
    "label": "文件 / 報告與調研",
    "shortLabel": "文件 / 報告",
    "description": "技術架構圖、市場調研、會議紀錄、知識庫與商業提案",
    "keywords": [
      "文件", "報告", "簡報", "提案", "會議", "訪談", "紀錄", "知識庫", "調研",
      "研究", "趨勢", "競品", "分析", "新聞", "摘要", "markdown", "架構圖",
      "支援", "客服", "faq", "工單", "招募", "b2b", "文檔", "整理", "筆記"
    ]
  },
  {
    "key": "videoMarketing",
    "label": "影片行銷與 Demo",
    "shortLabel": "影片行銷",
    "description": "產品發表短片、功能導覽、動態設計與自動化影片渲染",
    "keywords": [
      "影片", "行銷", "短片", "demo", "發表", "發布", "導覽", "動畫", "動態",
      "mp4", "宣傳", "產品", "growth", "marketing", "video", "motion", "社群",
      "推廣", "新創", "展示", "錄影", "pr"
    ]
  },
  {
    "key": "securityCompliance",
    "label": "資安合規與機密治理",
    "shortLabel": "資安合規",
    "description": "程式碼安全稽核、金鑰控管、權限治理與資料隱私合規",
    "keywords": [
      "資安", "安全", "合規", "稽核", "紅隊", "漏洞", "金鑰", "憑證", "權限",
      "隱私", "gdpr", "soc2", "金流", "敏感", "api key", "env", "secret",
      "security", "audit", "auth", "b2b", "企業", "客戶資料", "個資", "招募"
    ]
  },
  {
    "key": "localInference",
    "label": "本機推論與隱私離線",
    "shortLabel": "本機推論",
    "description": "地端大型/MoE 模型部署、免雲端計費、低延遲與離線隱私",
    "keywords": [
      "本機", "本地", "地端", "離線", "推論", "gpu", "vram", "ram", "moe",
      "llm", "模型", "自託管", "隱私", "省費", "免雲端", "localhost", "apple silicon",
      "nvidia", "硬體", "工作站", "物理", "模擬", "科學", "local", "offline", "byok"
    ]
  },
  {
    "key": "multiAgent",
    "label": "多代理協作與規範",
    "shortLabel": "多代理協作",
    "description": "Agent 外掛標準、程式碼品質守門、計畫審閱與 CLI 化自動化",
    "keywords": [
      "agent", "代理", "多代理", "工作流", "workflow", "自動化", "skill", "skills",
      "mcp", "hook", "codex", "claude", "gemini", "pr", "審查", "review", "diff",
      "cli", "外掛", "plugin", "品質", "重構", "人在迴路", "協作", "coding", "自動化"
    ]
  },
  {
    "key": "contextToken",
    "label": "上下文省 Token 與檢索",
    "shortLabel": "省 Token / 檢索",
    "description": "長日誌壓縮、本機全文索引、結構化網頁抓取與資料夾記憶架構",
    "keywords": [
      "token", "上下文", "context", "記憶", "memory", "rag", "檢索", "搜尋",
      "爬蟲", "抓取", "網頁", "日誌", "log", "sqlite", "fts5", "成本", "省錢",
      "知識庫", "資料夾", "架構", "資訊", "技術支援", "客服", "資料擷取", "爬取"
    ]
  }
];

window.RADAR_PROJECTS = [
  {
    "id": "leonxlnx-cinetic",
    "name": "Leonxlnx/cinetic",
    "category": "熱門 Top 3",
    "language": "TypeScript",
    "domain": "影音視覺",
    "url": "https://github.com/Leonxlnx/cinetic",
    "stars": 3726,
    "starsDisplay": "3,726",
    "dailyStars": 768,
    "heatLabel": "日增約 +768 Stars（總星數約 3,726）",
    "heatScore": 91,
    "addedDate": "2026-12-19",
    "sourceBadge": "2026-12-19 焦點",
    "coreFunction": "讓 AI 編碼代理直接從程式碼與專案脈絡生成電影級產品發表短片與動態設計（Motion Design）。",
    "architecture": "以 TypeScript 建構可程式化動態場景與轉場描述層，讓 Coding Agent 依版本變更、UI 畫面或腳本驅動時間軸與鏡頭運動。",
    "valueAndUseCase": "降低「改完功能還要重錄 Demo 影片」的成本，適合新功能發布、導覽與產品行銷短片。",
    "tags": ["Motion Design", "產品發表短片", "Demo 自動化", "Coding Agent", "TypeScript"],
    "fitDimensions": {
      "frontendUi": 8,
      "docsReport": 3,
      "videoMarketing": 10,
      "securityCompliance": 1,
      "localInference": 2,
      "multiAgent": 7,
      "contextToken": 2
    },
    "fitKeywords": ["影片", "demo", "發表", "行銷", "短片", "動畫", "ui", "前端", "產品", "新創", "b2b", "導覽"],
    "whyFitSummary": "可直接讀取專案程式碼與最新 UI 變動，自動產出電影感產品 Demo 與發布短片，大幅減少反覆重錄畫面的人力。",
    "firstStep": "挑選一個近期上線的核心功能頁面，讓 Coding Agent 依據元件結構生成 30 秒版本更新短片 PoC。",
    "adoptionCheckpoints": [
      "確認團隊前端專案是否具備可截圖/錄製的穩定 Staging 畫面或元件故事書",
      "定義品牌色票、字體與片頭/片尾模板參數，避免每次生成風格飄移",
      "在 CI/CD 或 Release 流程中加入「版本變更摘要 → 腳本草案 → 預覽輸出」節點",
      "建立 15–45 秒短片驗收標準（解析度、字幕可讀性與轉場節奏）"
    ]
  },
  {
    "id": "commaai-openpilot",
    "name": "commaai/openpilot",
    "category": "熱門 Top 3",
    "language": "Python",
    "domain": "開發工具",
    "url": "https://github.com/commaai/openpilot",
    "stars": 65744,
    "starsDisplay": "65,744",
    "dailyStars": 715,
    "heatLabel": "日增約 +715 Stars（總星數約 65,744）",
    "heatScore": 95,
    "addedDate": "2026-12-19",
    "sourceBadge": "2026-12-19 焦點",
    "coreFunction": "面向機器人與車輛的開源作業系統，支援 300+ 車型的進階駕駛輔助升級。",
    "architecture": "整合感測器融合、模型推論、橫縱向控制迴圈與車輛 CAN 匯流排介面。",
    "valueAndUseCase": "提供高成熟度的端到端控制研究與資料收集基座（實車需遵守當地法規）。",
    "tags": ["機器人 OS", "自動駕駛", "感測器融合", "控制迴圈", "CAN Bus"],
    "fitDimensions": {
      "frontendUi": 2,
      "docsReport": 2,
      "videoMarketing": 1,
      "securityCompliance": 5,
      "localInference": 8,
      "multiAgent": 3,
      "contextToken": 2
    },
    "fitKeywords": ["機器人", "車輛", "感測器", "控制", "邊緣", "推論", "硬體", "即時", "python", "嵌入式"],
    "whyFitSummary": "提供經過大量真實道路驗證的感測器融合與即時控制迴圈架構，適合機器人、邊緣推論與硬體控制研發參考。",
    "firstStep": "先於離線模擬環境（Replay / Simulator）檢視其感測器訊息匯流排與控制模組切分，再評估硬體移植。",
    "adoptionCheckpoints": [
      "確認目標場域法規合規性（若涉及實車道路測試，須嚴格遵守當地交通法規）",
      "檢視通訊匯流排協定（CAN/感測器介面）與硬體算力延遲預算",
      "建立離線回放測試資料集，確保控制參數調整不造成安全回歸",
      "評估模型權重授權與硬體安全監控（Safety Model）邊界"
    ]
  },
  {
    "id": "fastrepl-anarlog",
    "name": "fastrepl/anarlog",
    "category": "熱門 Top 3",
    "language": "Rust",
    "domain": "開發工具",
    "url": "https://github.com/fastrepl/anarlog",
    "stars": 10430,
    "starsDisplay": "10,430",
    "dailyStars": null,
    "heatLabel": "總星數約 10,430",
    "heatScore": 76,
    "addedDate": "2026-12-19",
    "sourceBadge": "2026-12-19 焦點",
    "coreFunction": "開源、本機優先的 AI 會議記事本，免機器人進會議室、本機 SQLite 儲存與自帶金鑰（BYOK）。",
    "architecture": "原生 Rust 與 GPUI 渲染介面，直接於本機擷取音訊/轉寫並寫入 SQLite。",
    "valueAndUseCase": "兼顧啟動速度、隱私合規與模型選擇彈性，適合客戶訪談、跨團隊會議與敏感討論。",
    "tags": ["本機會議筆記", "BYOK", "SQLite", "Rust", "隱私合規"],
    "fitDimensions": {
      "frontendUi": 4,
      "docsReport": 9,
      "videoMarketing": 2,
      "securityCompliance": 8,
      "localInference": 8,
      "multiAgent": 4,
      "contextToken": 6
    },
    "fitKeywords": ["會議", "訪談", "客戶", "招募", "面試", "隱私", "合規", "本機", "紀錄", "筆記", "byok", "技術支援", "客服", "b2b"],
    "whyFitSummary": "免機器人進會議室且全資料留存本機 SQLite，非常適合 B2B 客戶訪談、候選人面試與敏感技術支援討論紀錄。",
    "firstStep": "在本機安裝並設定 BYOK API 金鑰，實際錄製一場內部同步或客戶訪談，驗證轉寫準確度與摘要模板。",
    "adoptionCheckpoints": [
      "確認作業系統音訊擷取權限與麥克風/系統聲音雙軌設定",
      "設定 BYOK 模型供應商或本地推論端點，並確認資料不留存雲端日誌",
      "建立會議摘要匯出格式，串接至團隊既有知識庫或 CRM/ATS 流程",
      "告知與會者錄音/轉寫政策以符合企業內控與隱私法規"
    ]
  },
  {
    "id": "nvidia-physicsnemo",
    "name": "NVIDIA/physicsnemo",
    "category": "竄紅黑馬",
    "language": "Python",
    "domain": "本地推論",
    "url": "https://github.com/NVIDIA/physicsnemo",
    "stars": 3761,
    "starsDisplay": "3,761",
    "dailyStars": null,
    "heatLabel": "總星數約 3,761",
    "heatScore": 70,
    "addedDate": "2026-12-19",
    "sourceBadge": "2026-12-19 焦點",
    "coreFunction": "面向物理 AI（Physics-AI）模型的開源研究、訓練與部署框架。",
    "architecture": "結合神經網路與偏微分方程/物理守恆約束，透過 GPU 加速代理模型（Surrogate）求解。",
    "valueAndUseCase": "加速工程模擬與參數掃描迴圈，適合科學計算與數位孿生研發。",
    "tags": ["Physics-AI", "PDE", "GPU 加速", "數位孿生", "科學計算"],
    "fitDimensions": {
      "frontendUi": 1,
      "docsReport": 3,
      "videoMarketing": 2,
      "securityCompliance": 2,
      "localInference": 9,
      "multiAgent": 2,
      "contextToken": 1
    },
    "fitKeywords": ["物理", "模擬", "gpu", "nvidia", "科學", "數位孿生", "工程", "模型訓練", "python", "推論"],
    "whyFitSummary": "以物理約束神經網路建構 GPU 加速代理模型，能將傳統耗時的數值模擬壓縮至秒級推論。",
    "firstStep": "在 CUDA 環境執行官方基準範例，比對代理模型與既有求解器的精度誤差與加速倍率。",
    "adoptionCheckpoints": [
      "盤點 NVIDIA GPU 顯存規格與 CUDA/PyTorch 版本相容性",
      "準備具代表性的幾何與邊界條件模擬資料集作為訓練基準",
      "定義物理守恆誤差門檻，避免代理模型在極端參數區間失真",
      "規劃訓練管線與推論封裝（ONNX/TensorRT）以對接工程端"
    ]
  },
  {
    "id": "openai-plugins",
    "name": "openai/plugins",
    "category": "熱門 Top 3",
    "language": "JavaScript",
    "domain": "Agent Skills",
    "url": "https://github.com/openai/plugins",
    "stars": 11100,
    "starsDisplay": "11,100+",
    "dailyStars": null,
    "heatLabel": "總星數約 11,100+",
    "heatScore": 80,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "OpenAI 官方 Codex 外掛範例與市集清單庫，展示設計工具、筆記、自動化流程的擴充方式。",
    "architecture": "透過 `.codex-plugin/plugin.json` 清單檔與目錄結構組合 Skills、MCP 伺服器、Hooks 與安全規則。",
    "valueAndUseCase": "作為團隊建立可攜式、標準化代理外掛的第一方範本。",
    "tags": ["Codex Plugins", "MCP", "Skills 規範", "Hooks", "代理擴充"],
    "fitDimensions": {
      "frontendUi": 5,
      "docsReport": 5,
      "videoMarketing": 2,
      "securityCompliance": 6,
      "localInference": 2,
      "multiAgent": 10,
      "contextToken": 5
    },
    "fitKeywords": ["外掛", "plugin", "codex", "agent", "skill", "mcp", "hook", "標準化", "工作流", "自動化", "設計工具"],
    "whyFitSummary": "提供第一方標準外掛清單結構，協助團隊將內部 Skills、MCP 與安全 Hooks 封裝成可跨專案複用的插件。",
    "firstStep": "複製一個與團隊場景最接近的官方範例目錄，改寫 `.codex-plugin/plugin.json` 並掛載一項內部查詢工具。",
    "adoptionCheckpoints": [
      "盤點團隊現有重複使用的 Prompts、Scripts 與 MCP 工具清單",
      "統一 `.codex-plugin/plugin.json` 版本號、權限範圍與依賴宣告",
      "於 Hook 層加入最小權限與敏感操作確認規則",
      "建立內部外掛測試腳本，確保跨開發者環境一致載入"
    ]
  },
  {
    "id": "heygen-com-hyperframes",
    "name": "heygen-com/hyperframes",
    "category": "熱門 Top 3",
    "language": "TypeScript / HTML",
    "domain": "影音視覺",
    "url": "https://github.com/heygen-com/hyperframes",
    "stars": 106000,
    "starsDisplay": "10.6 萬+",
    "dailyStars": null,
    "heatLabel": "總星數突破 10.6 萬",
    "heatScore": 96,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "開源 AI 影片編輯器，支援以 HTML/CSS/JS 編寫動態畫面並渲染為 MP4，內建 450+ 組件、CLI、10 項代理技能與 Studio 介面。",
    "architecture": "透過 `npx skills add heygen-com/hyperframes` 接入主流代理，結合組件庫與渲染契約產出或重製影片。",
    "valueAndUseCase": "適合產品發表短片、PR 導覽與資料動畫自動化製作。",
    "tags": ["HTML 轉 MP4", "450+ 動畫組件", "AI 影片編輯", "Agent Skills", "產品行銷"],
    "fitDimensions": {
      "frontendUi": 9,
      "docsReport": 5,
      "videoMarketing": 10,
      "securityCompliance": 1,
      "localInference": 3,
      "multiAgent": 8,
      "contextToken": 2
    },
    "fitKeywords": ["影片", "mp4", "html", "css", "前端", "行銷", "短片", "資料動畫", "產品發表", "pr", "demo", "studio", "新創"],
    "whyFitSummary": "能直接用前端熟悉的 HTML/CSS/JS 與 450+ 現成組件渲染高質感 MP4，讓工程師與代理輕鬆批次產出產品與數據影片。",
    "firstStep": "執行 `npx skills add heygen-com/hyperframes`，套用內建資料動畫與產品展示組件渲染第一支 15 秒功能介紹片。",
    "adoptionCheckpoints": [
      "確認本機或 CI 環境已備妥 Node.js 與無頭瀏覽器/FFmpeg 渲染依賴",
      "挑選 3–5 個高頻組件建立團隊專屬品牌樣式變數（色系、字型、比例）",
      "測試 16:9 桌機導覽與 9:16 社群短片雙尺寸渲染契約",
      "將影片腳本納入 Git 版本控管，實現像改程式碼一樣修改影片"
    ]
  },
  {
    "id": "mksglu-context-mode",
    "name": "mksglu/context-mode",
    "category": "竄紅黑馬",
    "language": "JavaScript",
    "domain": "上下文與記憶",
    "url": "https://github.com/mksglu/context-mode",
    "stars": 41000,
    "starsDisplay": "4.1 萬+",
    "dailyStars": null,
    "heatLabel": "總星數突破 4.1 萬",
    "heatScore": 89,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "將編碼代理執行指令、讀檔或抓網頁時產生的龐大原始輸出移出主上下文視窗，改為本機索引與按需檢索。",
    "architecture": "透過 Hook、MCP 與 Skill 接入代理，於沙箱處理輸出並存入本機 SQLite（FTS5 全文檢索），僅回傳必要摘要，零遙測。",
    "valueAndUseCase": "大幅減少 Token 浪費並避免長日誌淹沒上下文，適合重度 CLI 編碼代理工作流。",
    "tags": ["省 Token", "FTS5 檢索", "沙箱摘要", "MCP / Hook", "零遙測"],
    "fitDimensions": {
      "frontendUi": 3,
      "docsReport": 6,
      "videoMarketing": 1,
      "securityCompliance": 7,
      "localInference": 6,
      "multiAgent": 9,
      "contextToken": 10
    },
    "fitKeywords": ["token", "上下文", "context", "日誌", "log", "檢索", "fts5", "sqlite", "省錢", "成本", "cli", "代理", "工作流", "mcp"],
    "whyFitSummary": "把測試日誌、長文件與網頁原始輸出隔離到本機 SQLite FTS5，僅回傳精準摘要，直接治癒長對話 Token 爆炸與注意力稀釋。",
    "firstStep": "於開發機掛載 context-mode 的 MCP 與 Hook，跑一次完整測試套件或建置流程，對比導入前後的 Token 消耗量。",
    "adoptionCheckpoints": [
      "確認目前使用的 Coding Agent 支援 Hook 或 MCP Server 掛載方式",
      "設定本機 SQLite 索引清理週期，避免暫存檢索庫無限膨脹",
      "驗證沙箱規則與零遙測設定符合公司資安規範",
      "追蹤一週內平均單任務 Token 降幅與代理回覆準確度變化"
    ]
  },
  {
    "id": "cloudflare-security-audit-skill",
    "name": "cloudflare/security-audit-skill",
    "category": "熱門 Top 3",
    "language": "JavaScript / Skill",
    "domain": "資安紅隊",
    "url": "https://github.com/cloudflare/security-audit-skill",
    "stars": 86930,
    "starsDisplay": "86,930",
    "dailyStars": null,
    "heatLabel": "總星數約 86,930",
    "heatScore": 94,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "多階段程式碼資安稽核技能，產出包含攻擊路徑、影響評估、修復建議與獨立查核判定的結構化報告。",
    "architecture": "拆解檔案交由唯讀子代理平行分析，再由獨立查核腳本交叉覆核以過濾假警報。",
    "valueAndUseCase": "版本上線前或改動權限/金流邏輯時，對自有專案進行系統化安全體檢。",
    "tags": ["多階段稽核", "唯讀子代理", "假警報過濾", "攻擊路徑", "資安合規"],
    "fitDimensions": {
      "frontendUi": 4,
      "docsReport": 7,
      "videoMarketing": 1,
      "securityCompliance": 10,
      "localInference": 3,
      "multiAgent": 8,
      "contextToken": 5
    },
    "fitKeywords": ["資安", "安全", "稽核", "漏洞", "紅隊", "合規", "權限", "金流", "b2b", "saas", "招募", "個資", "報告", "上線"],
    "whyFitSummary": "採唯讀平行子代理搭配獨立查核機制，能在版本上線或改動權限/個資邏輯前，產出低誤報的可執行資安報告。",
    "firstStep": "先針對專案中的認證授權（Auth）與 API 邊界目錄執行一次多階段安全稽核，檢視產出的攻擊路徑與修復建議。",
    "adoptionCheckpoints": [
      "界定高風險掃描範圍（權限控管、個資處理、金流、Webhook 與外部輸入）",
      "確保稽核子代理以唯讀模式執行，不直接改寫生產程式碼",
      "將產出的高嚴重度項目納入 Release Blocker 與 PR 修復追蹤",
      "定期比對誤報清單並微調專案專屬安全假設說明"
    ]
  },
  {
    "id": "dietrichgebert-ponytail",
    "name": "DietrichGebert/ponytail",
    "category": "竄紅黑馬",
    "language": "JavaScript / Skill",
    "domain": "Agent Skills",
    "url": "https://github.com/DietrichGebert/ponytail",
    "stars": 210000,
    "starsDisplay": "21 萬+",
    "dailyStars": null,
    "heatLabel": "總星數突破 21 萬",
    "heatScore": 99,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "引導 Coding Agent 避免過度設計與冗餘程式碼，支援強度切換、債務註解追蹤與多輪 PR 審查。",
    "architecture": "以技能/Hook 規範介入開發決策，搭配 `/ponytail-debt` 與 `/ponytail-task-to-pr` 收斂審查意見。",
    "valueAndUseCase": "控管 AI 寫扣膨脹、降低 Token 消耗並提升 PR 可維護性。",
    "tags": ["反過度設計", "技術債追蹤", "PR 審查", "省 Token", "Agent 紀律"],
    "fitDimensions": {
      "frontendUi": 6,
      "docsReport": 4,
      "videoMarketing": 1,
      "securityCompliance": 5,
      "localInference": 2,
      "multiAgent": 10,
      "contextToken": 9
    },
    "fitKeywords": ["pr", "審查", "過度設計", "重構", "程式碼品質", "token", "技術債", "agent", "工作流", "團隊", "維護", "開發"],
    "whyFitSummary": "能有效約束 AI 編碼代理產生冗餘抽象與過度工程，透過債務註解與多輪 PR 收斂維持精簡高品質程式碼。",
    "firstStep": "將 ponytail 規範導入一個活躍開發中的 repo，嘗試以 `/ponytail-task-to-pr` 完成下一個功能 PR 並檢視精簡度。",
    "adoptionCheckpoints": [
      "依專案成熟度選定適合的規範強度（Prototype 寬鬆 vs 核心模組嚴格）",
      "約定團隊 `/ponytail-debt` 註解格式並納入每週 Sprint 清理",
      "在 PR 範本加入審查收斂檢查，避免代理反覆改寫無關檔案",
      "追蹤導入前後的 PR 變更行數與 Review 往返次數"
    ]
  },
  {
    "id": "cathrynlavery-diagram-design",
    "name": "cathrynlavery/diagram-design",
    "category": "竄紅黑馬",
    "language": "HTML / SVG",
    "domain": "影音視覺",
    "url": "https://github.com/cathrynlavery/diagram-design",
    "stars": 78510,
    "starsDisplay": "78,510",
    "dailyStars": null,
    "heatLabel": "總星數約 78,510",
    "heatScore": 93,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "支援 54 種圖表類型的代理設計技能，產出無陰影、編輯排版級的自包含 HTML 與 SVG 圖表。",
    "architecture": "可擷取品牌網站色票與字體自動映射語義角色，並支援匯入 Mermaid/Draw.io。",
    "valueAndUseCase": "適合技術架構圖、商業提案與產品簡報的視覺一致性製作。",
    "tags": ["54 種圖表", "SVG / HTML", "品牌色票映射", "Mermaid 匯入", "簡報視覺"],
    "fitDimensions": {
      "frontendUi": 9,
      "docsReport": 10,
      "videoMarketing": 7,
      "securityCompliance": 1,
      "localInference": 1,
      "multiAgent": 6,
      "contextToken": 3
    },
    "fitKeywords": ["圖表", "架構圖", "簡報", "提案", "文件", "報告", "svg", "html", "品牌", "ui", "視覺", "mermaid", "b2b", "產品"],
    "whyFitSummary": "內建 54 種編輯級圖表版型並可自動映射品牌色票，將技術架構與商業提案快速轉為一致、可直接嵌入簡報的 SVG。",
    "firstStep": "輸入公司官網 URL 擷取品牌色票，並將現有一張 Mermaid 系統架構圖匯入轉換成編輯級 SVG 檢視效果。",
    "adoptionCheckpoints": [
      "擷取並鎖定品牌語義色票檔（主色、強調色、中性字色與圖表序列色）",
      "測試深色/淺色簡報背景下的 SVG 対比度與繁體中文字體相容性",
      "建立團隊常用的 5 種圖表範本（系統架構、流程泳道、比較矩陣、漏斗、時間軸）",
      "將原始定義檔與輸出 SVG 並存於文件庫以便版本追蹤"
    ]
  },
  {
    "id": "rindig-icm-architect",
    "name": "RinDig/icm-architect",
    "category": "熱門 Top 3",
    "language": "Python / Skill",
    "domain": "上下文與記憶",
    "url": "https://github.com/RinDig/icm-architect",
    "stars": 9900,
    "starsDisplay": "9,900",
    "dailyStars": null,
    "heatLabel": "總星數約 9,900",
    "heatScore": 75,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "將任何流程、構想或問題設計為「以資料夾結構作為 Agent 架構」的 ICM 工作區，或重構既有目錄。",
    "architecture": "建立純資料夾與 Markdown 工作區（`AGENTS.md` 入口），按需路由讀取檔案並附檢查腳本。",
    "valueAndUseCase": "讓人工與代理都能直覺看懂專案狀態，適合知識庫與自動化流程整理。",
    "tags": ["資料夾即架構", "AGENTS.md", "按需路由", "知識庫治理", "Markdown"],
    "fitDimensions": {
      "frontendUi": 2,
      "docsReport": 9,
      "videoMarketing": 1,
      "securityCompliance": 4,
      "localInference": 3,
      "multiAgent": 9,
      "contextToken": 10
    },
    "fitKeywords": ["資料夾", "記憶", "知識庫", "agents.md", "上下文", "流程", "文件", "自動化", "技術支援", "sop", "token", "代理"],
    "whyFitSummary": "以純資料夾與 `AGENTS.md` 按需路由組織專案狀態與 SOP，讓團隊成員與多個 AI 代理共享零黑盒的記憶結構。",
    "firstStep": "挑選一個文件散落的跨部門流程或知識庫，用 icm-architect 產生初始目錄與 `AGENTS.md` 路由表並執行結構檢查腳本。",
    "adoptionCheckpoints": [
      "設計淺層、語意清晰的頂層目錄，避免超過三層嵌套導致路由成本上升",
      "撰寫精簡的 `AGENTS.md` 導覽索引，明訂「先讀摘要、按需讀細項」規則",
      "整合內附檢查腳本於 Git Hook，確保新增文件符合命名與索引規範",
      "為敏感或唯讀區段明確標註代理存取邊界"
    ]
  },
  {
    "id": "niko1221-strata",
    "name": "Niko1221/Strata",
    "category": "熱門 Top 3",
    "language": "C++",
    "domain": "本地推論",
    "url": "https://github.com/Niko1221/Strata",
    "stars": 57000,
    "starsDisplay": "5.7 萬+",
    "dailyStars": null,
    "heatLabel": "總星數突破 5.7 萬",
    "heatScore": 91,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "讓消費級硬體（NVIDIA/AMD/Intel/Apple Silicon）一鍵運行大型/MoE 模型的本地推論引擎。",
    "architecture": "依 VRAM 與 RAM 調度適配量化包，並在 localhost 暴露 OpenAI 與 Anthropic 相容 API。",
    "valueAndUseCase": "免雲端 Token 計費並保留資料隱私，適合本機 Coding Agent 實驗。",
    "tags": ["一鍵本地推論", "MoE 調度", "OpenAI/Anthropic API", "跨平台硬體", "零雲端費"],
    "fitDimensions": {
      "frontendUi": 2,
      "docsReport": 3,
      "videoMarketing": 1,
      "securityCompliance": 8,
      "localInference": 10,
      "multiAgent": 7,
      "contextToken": 7
    },
    "fitKeywords": ["本機", "本地", "推論", "離線", "api", "openai", "anthropic", "隱私", "省費", "token", "coding", "硬體", "apple silicon", "gpu"],
    "whyFitSummary": "免繁瑣調參即可在消費級設備自動匹配量化模型並暴露 OpenAI/Anthropic 相容端點，無縫切換本機隱私推論。",
    "firstStep": "在主力開發機安裝 Strata，啟動 localhost API 後將 Coding Agent 或內部工具的 Base URL 指向本機端點實測吞吐量。",
    "adoptionCheckpoints": [
      "檢查目標機器 VRAM 與系統記憶體容量，選擇兼顧速度與精度的量化層級",
      "實測常用 Coding/摘要任務的 TTFT（首字延遲）與每秒生成 Token 數",
      "確認本機服務僅綁定 `127.0.0.1`，避免內網未授權存取",
      "區分「日常草稿走本機、關鍵推理走雲端」的混合路由策略"
    ]
  },
  {
    "id": "justvugg-colibri",
    "name": "JustVugg/colibri",
    "category": "竄紅黑馬",
    "language": "C",
    "domain": "本地推論",
    "url": "https://github.com/JustVugg/colibri",
    "stars": 53000,
    "starsDisplay": "5.3 萬+",
    "dailyStars": null,
    "heatLabel": "總星數突破 5.3 萬",
    "heatScore": 90,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "純 C 編寫的 MoE 大模型分層推論引擎，支援 CLI、網頁介面與 MCP 伺服器。",
    "architecture": "將熱點專家放 GPU、溫點放 RAM、冷點從 NVMe 磁碟串流讀取。",
    "valueAndUseCase": "適合顯存有限但具備高速 NVMe 與足夠 RAM 的個人工作站。",
    "tags": ["純 C 引擎", "MoE 分層快取", "NVMe 串流", "內建 MCP", "低顯存友善"],
    "fitDimensions": {
      "frontendUi": 2,
      "docsReport": 3,
      "videoMarketing": 1,
      "securityCompliance": 7,
      "localInference": 10,
      "multiAgent": 6,
      "contextToken": 6
    },
    "fitKeywords": ["本機", "本地", "moe", "nvme", "顯存", "vram", "ram", "mcp", "離線", "推論", "工作站", "隱私", "輕量"],
    "whyFitSummary": "透過 GPU / RAM / NVMe 三層分層串流突破顯存限制，且內建 MCP 伺服器，讓普通工作站也能跑超大 MoE 模型。",
    "firstStep": "在具備 PCIe Gen4/Gen5 NVMe 的機器上編譯 colibri，掛載一個開源 MoE 模型並實測開啟 MCP 伺服器的資源佔用。",
    "adoptionCheckpoints": [
      "驗證 NVMe 順序與隨機讀取頻寬，確認磁碟 I/O 不成為主要瓶頸",
      "調整 GPU 熱點專家快取比例與系統 RAM 保留空間",
      "測試內建 Web UI 與 MCP Server 的並發連線穩定度",
      "評估模型檔案儲存空間需求並規劃獨立快取目錄"
    ]
  },
  {
    "id": "infisical-infisical",
    "name": "Infisical/infisical",
    "category": "熱門 Top 3",
    "language": "TypeScript",
    "domain": "資安紅隊",
    "url": "https://github.com/Infisical/infisical",
    "stars": 33026,
    "starsDisplay": "33,026",
    "dailyStars": null,
    "heatLabel": "總星數約 33,026",
    "heatScore": 87,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "開源機密資訊、憑證、存取權限與 AI Agent 安全治理平台。",
    "architecture": "透過自託管/雲端控制平面、短期憑證與稽核日誌控管代理對敏感金鑰的存取。",
    "valueAndUseCase": "避免明文 `.env` 散落，適合團隊與多代理自動化呼叫外部 API。",
    "tags": ["機密治理", "短期憑證", "稽核日誌", "去 .env 化", "Agent 安全"],
    "fitDimensions": {
      "frontendUi": 3,
      "docsReport": 4,
      "videoMarketing": 1,
      "securityCompliance": 10,
      "localInference": 4,
      "multiAgent": 8,
      "contextToken": 2
    },
    "fitKeywords": ["機密", "金鑰", "憑證", "env", "資安", "安全", "合規", "權限", "稽核", "api", "agent", "b2b", "saas", "團隊", "招募"],
    "whyFitSummary": "徹底消滅明文 `.env` 風險，透過短期動態憑證與完整稽核日誌安全授權 AI Agent 與微服務存取外部 API。",
    "firstStep": "從最關鍵的一組開發/Staging 環境 `.env` 開始，遷移至 Infisical 並配置專用的短期 Machine Identity 給自動化代理。",
    "adoptionCheckpoints": [
      "決定採自託管（Docker/K8s）或受管雲端方案，並規劃備份與金鑰輪換策略",
      "依環境（dev/staging/prod）與代理角色落實最小權限 RBAC",
      "將現有 CI/CD 與 Agent 啟動指令改為注入式取密，移除本機明文 `.env`",
      "開啟異常存取告警與定期稽核日誌檢視流程"
    ]
  },
  {
    "id": "hkuds-cli-anything",
    "name": "HKUDS/CLI-Anything",
    "category": "熱門 Top 3",
    "language": "Python",
    "domain": "Agent Skills",
    "url": "https://github.com/HKUDS/CLI-Anything",
    "stars": 72000,
    "starsDisplay": "7.2 萬+",
    "dailyStars": null,
    "heatLabel": "總星數突破 7.2 萬",
    "heatScore": 92,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "將原本依賴 GUI 的軟體轉化為支援 JSON 輸出且可被 AI 代理調用的原生 CLI 與 `SKILL.md`。",
    "architecture": "提供 `cli-hub` 現成工具與七階段 CLI Harness 生成器，取代脆弱的螢幕點擊。",
    "valueAndUseCase": "降低 UI 自動化失效風險與視覺辨識 Token 成本。",
    "tags": ["GUI 轉 CLI", "JSON 輸出", "SKILL.md 生成", "自動化降本", "cli-hub"],
    "fitDimensions": {
      "frontendUi": 5,
      "docsReport": 5,
      "videoMarketing": 4,
      "securityCompliance": 4,
      "localInference": 4,
      "multiAgent": 10,
      "contextToken": 9
    },
    "fitKeywords": ["cli", "gui", "自動化", "skill", "json", "agent", "代理", "工作流", "token", "螢幕", "工具", "技術支援", "客服"],
    "whyFitSummary": "把仰賴人工操作或脆弱 GUI 點擊的軟體封裝為結構化 JSON CLI 與 `SKILL.md`，大幅提升自動化穩定度並省下視覺 Token。",
    "firstStep": "先查詢 `cli-hub` 是否已有團隊常用軟體的現成封裝，或針對一項高重複性操作執行七階段 CLI Harness 生成器。",
    "adoptionCheckpoints": [
      "盤點團隊內仰賴 GUI 操作、最常中斷自動化的 1–2 套關鍵軟體",
      "驗證生成之 CLI 的 `--json` 輸出結構與錯誤碼是否具決定性",
      "為高影響操作（刪除、發送外部訊息）加上 `--dry-run` 安全旗標",
      "將生成的 `SKILL.md` 納入團隊技能庫並撰寫整合回歸測試"
    ]
  },
  {
    "id": "firecrawl-firecrawl",
    "name": "firecrawl/firecrawl",
    "category": "熱門 Top 3",
    "language": "TypeScript / Python",
    "domain": "上下文與記憶",
    "url": "https://github.com/firecrawl/firecrawl",
    "stars": 216158,
    "starsDisplay": "216,158",
    "dailyStars": null,
    "heatLabel": "總星數約 216,158",
    "heatScore": 100,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "面向 LLM 與 AI Agent 的網頁爬取與多來源結構化資料擷取基建。",
    "architecture": "透過 API/SDK/CLI/MCP 處理動態渲染與雜訊清理，輸出乾淨 Markdown 或 JSON。",
    "valueAndUseCase": "為研究型 Agent、RAG 知識庫提供穩定的外部資料輸入層。",
    "tags": ["LLM 網頁擷取", "乾淨 Markdown", "JSON Schema", "RAG 輸入層", "MCP"],
    "fitDimensions": {
      "frontendUi": 4,
      "docsReport": 9,
      "videoMarketing": 3,
      "securityCompliance": 4,
      "localInference": 4,
      "multiAgent": 8,
      "contextToken": 10
    },
    "fitKeywords": ["爬蟲", "網頁", "抓取", "rag", "知識庫", "文件", "markdown", "json", "技術支援", "客服", "招募", "履歷", "資料擷取", "b2b", "研究"],
    "whyFitSummary": "直接把動態渲染網頁清理成高密度 Markdown 或結構化 JSON，是建置 RAG 知識庫、客服文件同步與企業情報代理的黃金輸入層。",
    "firstStep": "以 Firecrawl CLI 或 MCP 抓取目標官方說明文件或企業頁面，將輸出直接接進團隊 RAG 管線驗證切塊品質。",
    "adoptionCheckpoints": [
      "確認目標網站的 `robots.txt`、服務條款與爬取頻率禮儀",
      "設計結構化 JSON Schema 以精準抽取關鍵欄位、降低下游 LLM 解析成本",
      "規劃增量排程更新與快取機制，避免重複抓取消耗額度",
      "評估雲端 API 與自託管部署的延遲及資料駐留需求"
    ]
  },
  {
    "id": "mvanhorn-last30days-skill",
    "name": "mvanhorn/last30days-skill",
    "category": "竄紅黑馬",
    "language": "Python",
    "domain": "上下文與記憶",
    "url": "https://github.com/mvanhorn/last30days-skill",
    "stars": 80166,
    "starsDisplay": "80,166",
    "dailyStars": null,
    "heatLabel": "總星數約 80,166",
    "heatScore": 93,
    "addedDate": "2026-12-15",
    "sourceBadge": "近期精選基建",
    "coreFunction": "平行檢索過去 30 天 Reddit、X、YouTube、HN 與 Polymarket 的主題調研技能。",
    "architecture": "結合互動熱度與預測市場數據進行加權整理，輸出跨平台動態摘要。",
    "valueAndUseCase": "快速掌握技術趨勢、開源熱度與市場情緒變化。",
    "tags": ["30 天趨勢調研", "多平台平行檢索", "熱度加權", "市場情緒", "情報摘要"],
    "fitDimensions": {
      "frontendUi": 2,
      "docsReport": 10,
      "videoMarketing": 6,
      "securityCompliance": 2,
      "localInference": 2,
      "multiAgent": 7,
      "contextToken": 8
    },
    "fitKeywords": ["調研", "趨勢", "市場", "情緒", "競品", "報告", "摘要", "新聞", "社群", "行銷", "產品", "研究", "b2b", "新創"],
    "whyFitSummary": "一次平行掃描五大社群與預測市場並依互動熱度加權，幫助產品、行銷與技術團隊在幾分鐘內產出高信噪比趨勢報告。",
    "firstStep": "輸入一個核心競品名稱或產品關鍵技術主題，執行一次 30 天掃描並將摘要整理為團隊週會情報簡報。",
    "adoptionCheckpoints": [
      "設定各來源平台的查詢 API 金鑰或檢索配額上限",
      "建立團隊關注的領域關鍵字清單（競品、核心技術、客戶痛點）",
      "為產出摘要保留原始出處連結，方便人工覆核高影響論點",
      "排程每週自動產出一次摘要，避免高頻重複查詢"
    ]
  },
  {
    "id": "backnotprop-plannotator",
    "name": "backnotprop/plannotator",
    "category": "竄紅黑馬",
    "language": "TypeScript",
    "domain": "開發工具",
    "url": "https://github.com/backnotprop/plannotator",
    "stars": null,
    "starsDisplay": "高頻更新",
    "dailyStars": null,
    "heatLabel": "2026-12 持續高頻更新",
    "heatScore": 84,
    "addedDate": "2026-12-18",
    "sourceBadge": "近期精選基建",
    "coreFunction": "將多代理產出的計畫卡片、決策選項與程式碼 Diff 集中到統一介面供審閱與批注。",
    "architecture": "透過 Skill/Hook 接入 Claude Code、Codex、Gemini CLI 等工具，支援逐段退回與修正。",
    "valueAndUseCase": "落實多代理並行開發時的「人在迴路（Human-in-the-loop）」把關。",
    "tags": ["人在迴路", "計畫審閱", "Diff 批注", "多代理統一介面", "Claude/Codex/Gemini"],
    "fitDimensions": {
      "frontendUi": 7,
      "docsReport": 6,
      "videoMarketing": 1,
      "securityCompliance": 6,
      "localInference": 2,
      "multiAgent": 10,
      "contextToken": 7
    },
    "fitKeywords": ["計畫", "審閱", "批注", "diff", "多代理", "人在迴路", "claude", "codex", "gemini", "工作流", "協作", "開發", "review"],
    "whyFitSummary": "統一收斂多個 AI 編碼代理的實作計畫與程式碼 Diff，讓你用逐段批注精準退回修改，不再迷失在多視窗終端機中。",
    "firstStep": "透過 Hook 接入團隊最常用的 CLI Coding Agent，在下次跨檔案重構任務中先於 plannotator 審閱計畫再放行改扣。",
    "adoptionCheckpoints": [
      "確認目前使用的代理工具（Claude Code / Codex / Gemini CLI）與 Hook 版本相容",
      "設定「高風險檔案異動必經計畫審閱」的觸發條件",
      "建立團隊一致的批注規範（架構決策、邊界條件、資安檢查）",
      "評估審閱記錄是否需隨 PR 一併存檔以利事後追溯"
    ]
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    RADAR_META: window.RADAR_META,
    RADAR_DIMENSIONS: window.RADAR_DIMENSIONS,
    RADAR_PROJECTS: window.RADAR_PROJECTS
  };
}
