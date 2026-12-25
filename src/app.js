/**
 * GitHub Trending AI Radar & Project Fit Analyzer — Application Logic (v3)
 * Features: Health Telemetry (Fork/Star anti-hype ratio, License compliance, Last Push),
 * Personal Shortlist + Markdown Export, Side-by-Side Multi-Repo Overlay Radar Comparison,
 * Real GitHub Avatars, Daily Spotlight, Persisted Adoption Checklists & 7-Axis Fit Analyzer.
 */

(function () {
  "use strict";

  const META = window.RADAR_META || {
    lastUpdated: "2026-12-19",
    categories: ["熱門 Top 3", "竄紅黑馬", "高熱延續"],
    domains: ["Agent Skills", "本地推論", "資安紅隊", "影音視覺", "上下文與記憶", "開發工具"]
  };
  const DIMENSIONS = window.RADAR_DIMENSIONS || [];
  const PROJECTS = window.RADAR_PROJECTS || [];

  const DOMAIN_COLORS = {
    "Agent Skills": "#10b981",
    "本地推論": "#0ea5e9",
    "資安紅隊": "#f43f5e",
    "影音視覺": "#f59e0b",
    "上下文與記憶": "#14b8a6",
    "開發工具": "#64748b"
  };

  const COMPARE_COLORS = [
    { stroke: "#10b981", fill: "rgba(16, 185, 129, 0.18)" },
    { stroke: "#0ea5e9", fill: "rgba(14, 165, 233, 0.18)" },
    { stroke: "#f59e0b", fill: "rgba(245, 158, 11, 0.18)" }
  ];

  const LANG_COLORS = {
    TypeScript: "#3178c6",
    JavaScript: "#eab308",
    Python: "#3572a5",
    Rust: "#dea584",
    "C++": "#f34b7d",
    C: "#7c8ea6",
    HTML: "#e34c26",
    SVG: "#ff9900",
    Go: "#00add8",
    Swift: "#f05138"
  };

  const ANALYZER_PRESETS = [
    {
      id: "b2b-hrtech",
      label: "B2B 招募科技新創",
      description:
        "我們是一家 B2B 招募科技 SaaS 新創，正在快速迭代前端平台與候選人評測功能。需要確保企業客戶個資與 API 金鑰的資安合規、上線前安全稽核；同時希望自動化產出新功能發表 Demo 影片、商業提案架構圖表，以及免機器人進會議室的本機客戶訪談紀錄與市場競品調研。"
    },
    {
      id: "ai-agent-workflow",
      label: "AI Agent 工作流",
      description:
        "我們的研發團隊重度使用 Claude Code、Codex 與 Gemini CLI 進行多代理並行開發。目前最大痛點是長日誌與讀檔造成上下文 Token 爆炸、AI 容易過度設計造成 PR 臃腫、缺乏人在迴路的計畫與 Diff 審閱介面，也希望能標準化團隊外掛（Skills/MCP）並將常用 GUI 工具轉成穩定 CLI。"
    },
    {
      id: "support-automation",
      label: "技術支援自動化",
      description:
        "我們要建置企業級技術支援與客服自動化系統：需要穩定抓取多份官方網頁文件與 FAQ 轉為乾淨 Markdown/JSON 餵給 RAG 知識庫、以透明資料夾架構組織 SOP 記憶供代理按需路由，並確保客戶線上排錯會議紀錄留在本地保障隱私，同時透過本機推論降低雲端推論費用。"
    },
    {
      id: "local-privacy-rd",
      label: "本機隱私與研發模擬",
      description:
        "我們在高度注重資料隱私與地端成本的環境下工作，希望在個人工作站或消費級 GPU / Apple Silicon / 高速 NVMe 硬體上一鍵運行大型 MoE 本地推論模型（相容 OpenAI/Anthropic API），兼顧機密金鑰治理、離線會議筆記與工程/物理模擬加速。"
    }
  ];

  // Application State
  const state = {
    theme: "dark",
    category: "全部",
    domain: "全部領域",
    onlyToday: false,
    onlyPermissive: false,
    onlyShortlist: false,
    search: "",
    sort: "featured",
    heroChartTab: "domain",
    activeModalProjectId: null,
    compareModalOpen: false,
    compareIds: [],
    shortlist: loadShortlist(),
    selectedPresetId: "b2b-hrtech",
    boostedDimensions: new Set(),
    checkpoints: loadCheckpoints()
  };

  // DOM References
  const dom = {
    root: document.documentElement,
    themeToggle: document.getElementById("theme-toggle"),
    themeIcon: document.getElementById("theme-icon"),
    themeLabel: document.getElementById("theme-label"),

    metaLastUpdated: document.getElementById("meta-last-updated"),
    kpiTotalProjects: document.getElementById("kpi-total-projects"),
    kpiTotalStars: document.getElementById("kpi-total-stars"),
    kpiCatRatio: document.getElementById("kpi-cat-ratio"),
    kpiSustainedNote: document.getElementById("kpi-sustained-note"),
    kpiTodayCount: document.getElementById("kpi-today-count"),
    kpiTodayDate: document.getElementById("kpi-today-date"),
    btnJumpToday: document.getElementById("btn-jump-today"),

    spotlightDateLabel: document.getElementById("spotlight-date-label"),
    spotlightGrid: document.getElementById("spotlight-grid"),

    chartTabDomain: document.getElementById("chart-tab-domain"),
    chartTabStars: document.getElementById("chart-tab-stars"),
    heroChartDomain: document.getElementById("hero-chart-domain"),
    heroChartStars: document.getElementById("hero-chart-stars"),
    domainDonutSvg: document.getElementById("domain-donut-svg"),
    domainLegendList: document.getElementById("domain-legend-list"),
    starsBarSvg: document.getElementById("stars-bar-svg"),
    chartActiveHint: document.getElementById("chart-active-hint"),

    resultCounter: document.getElementById("result-counter"),
    searchInput: document.getElementById("search-input"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    sortSelect: document.getElementById("sort-select"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    categoryFilters: document.getElementById("category-filters"),
    domainFilters: document.getElementById("domain-filters"),
    filterPermissiveBtn: document.getElementById("filter-permissive-btn"),
    filterShortlistBtn: document.getElementById("filter-shortlist-btn"),
    shortlistCount: document.getElementById("shortlist-count"),
    exportShortlistBtn: document.getElementById("export-shortlist-btn"),
    projectGrid: document.getElementById("project-grid"),
    emptyState: document.getElementById("empty-state"),
    emptyStateTitle: document.getElementById("empty-state-title"),
    emptyStateDesc: document.getElementById("empty-state-desc"),
    emptyResetBtn: document.getElementById("empty-reset-btn"),

    analyzerModeBadge: document.getElementById("analyzer-mode-badge"),
    presetButtons: document.getElementById("preset-buttons"),
    projectDescInput: document.getElementById("project-desc-input"),
    dimensionBoostChips: document.getElementById("dimension-boost-chips"),
    clearBoostBtn: document.getElementById("clear-boost-btn"),
    runAnalyzerBtn: document.getElementById("run-analyzer-btn"),
    clearAnalyzerBtn: document.getElementById("clear-analyzer-btn"),
    analyzerMatchedCount: document.getElementById("analyzer-matched-count"),
    analyzerResults: document.getElementById("analyzer-results"),
    analyzerDimChart: document.getElementById("analyzer-dim-chart"),
    analyzerKeywordHits: document.getElementById("analyzer-keyword-hits"),
    analyzerTop5Chart: document.getElementById("analyzer-top5-chart"),
    analyzerTop5List: document.getElementById("analyzer-top5-list"),

    modal: document.getElementById("project-modal"),
    modalAvatar: document.getElementById("modal-avatar"),
    modalBadges: document.getElementById("modal-badges"),
    modalTitle: document.getElementById("modal-title"),
    modalHeatLine: document.getElementById("modal-heat-line"),
    modalBody: document.getElementById("modal-body"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    modalCloseFooterBtn: document.getElementById("modal-close-footer-btn"),
    modalCopyBtn: document.getElementById("modal-copy-btn"),
    modalGithubLink: document.getElementById("modal-github-link"),

    compareDock: document.getElementById("compare-dock"),
    compareDockChips: document.getElementById("compare-dock-chips"),
    compareClearBtn: document.getElementById("compare-clear-btn"),
    compareOpenBtn: document.getElementById("compare-open-btn"),
    compareModal: document.getElementById("compare-modal"),
    compareCloseBtn: document.getElementById("compare-close-btn"),
    compareModalBody: document.getElementById("compare-modal-body"),

    toastBanner: document.getElementById("toast-banner")
  };

  /* ==========================================================================
     Utilities & Storage
     ========================================================================== */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** Only http(s) URLs may become links or image sources (data comes from GitHub / a model). */
  function safeUrl(url) {
    try {
      const parsed = new URL(String(url ?? ""), window.location.href);
      return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function getProject(projectId) {
    return PROJECTS.find((p) => p.id === projectId) || null;
  }

  /**
   * One listener on a container instead of one per rendered child; survives re-renders.
   * The handler receives the matched element and the event.
   */
  function delegate(container, eventType, selector, handler) {
    if (!container) return;
    container.addEventListener(eventType, (event) => {
      const target = event.target instanceof Element ? event.target.closest(selector) : null;
      if (target && container.contains(target)) handler(target, event);
    });
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }

  // Attributes that identify a re-rendered control, so keyboard focus can return to its replacement
  const FOCUS_KEYS = [
    "data-toggle-star",
    "data-toggle-compare",
    "data-remove-compare",
    "data-category",
    "data-domain",
    "data-domain-legend",
    "data-boost-dim",
    "data-preset-id",
    "data-open-modal",
    "data-spotlight-open"
  ];

  /** Run a render that replaces innerHTML, then put focus back on the equivalent control. */
  function withFocusRestore(render) {
    const active = document.activeElement;
    const key = active && FOCUS_KEYS.find((attr) => active.hasAttribute && active.hasAttribute(attr));
    const value = key ? active.getAttribute(key) : null;
    const container = key ? active.closest("[id]") : null;
    render();
    if (!key || document.contains(active)) return;
    const scope = (container && document.getElementById(container.id)) || document;
    const replacement = [...scope.querySelectorAll(`[${key}]`)].find((el) => el.getAttribute(key) === value);
    if (replacement) replacement.focus();
  }

  const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  /** Open a modal overlay: remember the trigger, lock scroll, move focus inside. */
  function showDialog(overlay, initialFocus) {
    overlay._returnFocus = document.activeElement;
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (initialFocus) initialFocus.focus();
  }

  /** Close a modal overlay and return focus to whatever opened it. */
  function hideDialog(overlay) {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    const back = overlay._returnFocus;
    overlay._returnFocus = null;
    if (back && document.contains(back) && typeof back.focus === "function") back.focus();
  }

  /** Keep Tab / Shift+Tab inside an open dialog. */
  function trapFocus(event, overlay) {
    const items = [...overlay.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0 || el === document.activeElement);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (!overlay.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function loadCheckpoints() {
    try {
      const raw = localStorage.getItem("radar_checkpoints_v1");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveCheckpoints() {
    try {
      localStorage.setItem("radar_checkpoints_v1", JSON.stringify(state.checkpoints));
    } catch {
      // ignore
    }
  }

  function loadShortlist() {
    try {
      const raw = localStorage.getItem("radar_shortlist_v1");
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  }

  function saveShortlist() {
    try {
      localStorage.setItem("radar_shortlist_v1", JSON.stringify([...state.shortlist]));
    } catch {
      // ignore
    }
  }

  function getLanguageColor(language) {
    if (!language) return "#94a3b8";
    const primary = language.split("/")[0].trim();
    return LANG_COLORS[primary] || "#94a3b8";
  }

  function getCategoryBadgeClass(category) {
    if (category === "熱門 Top 3") return "badge-top3";
    if (category === "竄紅黑馬") return "badge-darkhorse";
    return "badge-sustained";
  }

  function getHealthPillClass(level) {
    if (level === "strong") return "health-strong";
    if (level === "active") return "health-active";
    if (level === "caution") return "health-caution";
    return "";
  }

  function getLicensePillClass(tier) {
    if (tier === "permissive") return "lic-permissive";
    if (tier === "review") return "lic-review";
    return "";
  }

  function formatCompactStars(num) {
    if (num >= 10000) {
      return `${(num / 10000).toFixed(1)}萬+`;
    }
    return num.toLocaleString("en-US");
  }

  function getOwnerAndRepo(fullName) {
    if (fullName && fullName.includes("/")) {
      const [owner, repo] = fullName.split("/");
      return { owner, repo };
    }
    return { owner: "", repo: fullName || "" };
  }

  function getAvatarUrl(project) {
    if (project.avatarUrl) return safeUrl(project.avatarUrl);
    const { owner } = getOwnerAndRepo(project.name);
    if (!owner) return "";
    return `https://github.com/${encodeURIComponent(owner)}.png?size=96`;
  }

  function renderAvatarHtml(project, sizeClass = "h-10 w-10") {
    const { owner, repo } = getOwnerAndRepo(project.name);
    const initials = (owner || repo || "AI").slice(0, 2).toUpperCase();
    const color = DOMAIN_COLORS[project.domain] || "#10b981";
    const url = getAvatarUrl(project);

    return `
      <span class="repo-avatar ${sizeClass}" aria-hidden="true">
        ${
          url
            ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(owner)} avatar" loading="lazy" decoding="async" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />`
            : ""
        }
        <span class="repo-avatar-fallback" style="display: ${url ? "none" : "flex"}; color: ${color}; background-color: ${color}1c;">
          ${escapeHtml(initials)}
        </span>
      </span>`;
  }

  let toastTimer = null;
  function showToast(message) {
    dom.toastBanner.textContent = message;
    dom.toastBanner.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toastBanner.classList.remove("is-visible");
    }, 2600);
  }

  /* ==========================================================================
     Theme Management
     ========================================================================== */
  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem("radar_theme");
    } catch {
      saved = null;
    }
    if (saved !== "light" && saved !== "dark") {
      const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
      saved = prefersLight ? "light" : "dark";
    }
    applyTheme(saved, false);
  }

  function applyTheme(theme, persist = true) {
    state.theme = theme;
    dom.root.setAttribute("data-theme", theme);
    if (persist) {
      try {
        localStorage.setItem("radar_theme", theme);
      } catch {
        // ignore
      }
    }

    if (theme === "dark") {
      dom.themeLabel.textContent = "淺色";
      dom.themeIcon.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="4"></circle>
          <path d="M12 2v2"></path><path d="M12 20v2"></path>
          <path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path>
          <path d="M2 12h2"></path><path d="M20 12h2"></path>
          <path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path>
        </svg>`;
    } else {
      dom.themeLabel.textContent = "深色";
      dom.themeIcon.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
        </svg>`;
    }
  }

  /* ==========================================================================
     Hero Overview, Spotlight Banner & Interactive SVG Charts
     ========================================================================== */
  function renderHeroStats() {
    const total = PROJECTS.length;
    const totalStars = PROJECTS.reduce((sum, p) => sum + (typeof p.stars === "number" ? p.stars : 0), 0);
    const top3Count = PROJECTS.filter((p) => p.category === "熱門 Top 3").length;
    const darkHorseCount = PROJECTS.filter((p) => p.category === "竄紅黑馬").length;
    const sustainedCount = PROJECTS.filter((p) => p.category === "高熱延續").length;
    const todayCount = PROJECTS.filter((p) => p.addedDate === META.lastUpdated).length;

    dom.metaLastUpdated.textContent = META.lastUpdated;
    dom.kpiTotalProjects.textContent = String(total);
    dom.kpiTotalStars.textContent = formatCompactStars(totalStars);
    dom.kpiCatRatio.textContent = `${top3Count} / ${darkHorseCount}`;
    dom.kpiSustainedNote.textContent = `高熱延續 ${sustainedCount} 項`;
    dom.kpiTodayCount.textContent = String(todayCount);
    if (dom.kpiTodayDate) dom.kpiTodayDate.textContent = `${META.lastUpdated} 精選`;
    if (dom.spotlightDateLabel) dom.spotlightDateLabel.textContent = META.lastUpdated;

    renderHeroDomainChart();
    renderHeroStarsChart();
    renderSpotlightStrip();
    updateHeroChartTabs();
  }

  function renderSpotlightStrip() {
    if (!dom.spotlightGrid) return;

    let picks = PROJECTS.filter((p) => p.addedDate === META.lastUpdated);
    if (picks.length < 4) {
      const sorted = [...PROJECTS].sort(
        (a, b) =>
          String(b.addedDate).localeCompare(String(a.addedDate)) ||
          (b.starSampleDate === META.lastUpdated ? b.dailyStars ?? 0 : 0) -
            (a.starSampleDate === META.lastUpdated ? a.dailyStars ?? 0 : 0) ||
          (b.heatScore || 0) - (a.heatScore || 0)
      );
      picks = sorted.slice(0, 4);
    } else {
      picks = picks.slice(0, 4);
    }

    dom.spotlightGrid.innerHTML = picks
      .map((p, idx) => {
        const { owner, repo } = getOwnerAndRepo(p.name);
        const domainColor = DOMAIN_COLORS[p.domain] || "#10b981";
        const catClass = getCategoryBadgeClass(p.category);
        const surgePill = p.starSampleDate === META.lastUpdated && p.dailyStars > 0
          ? `<span class="badge-surge font-mono-num rounded-md px-1.5 py-0.5 text-[11px] font-semibold">+${p.dailyStars.toLocaleString("en-US")}/日</span>`
          : `<span class="health-pill ${getHealthPillClass(p.healthLevel)}">${escapeHtml(p.healthSignal || p.domain)}</span>`;

        return `
          <article
            class="spotlight-card animate-fade-rise flex flex-col justify-between rounded-2xl cursor-pointer"
            style="animation-delay: ${idx * 45}ms;"
            data-spotlight-open="${escapeHtml(p.id)}"
            tabindex="0"
            role="button"
            aria-label="展開 ${escapeHtml(p.name)} 詳情"
          >
            <div>
              <div class="spotlight-accent-bar" style="background-color: ${domainColor};"></div>
              <div class="p-4">
                <div class="flex items-start justify-between gap-2.5">
                  <div class="flex min-w-0 items-center gap-2.5">
                    ${renderAvatarHtml(p, "h-10 w-10")}
                    <div class="min-w-0">
                      <div class="truncate text-[11px] font-medium text-muted">${escapeHtml(owner)}</div>
                      <h3 class="truncate text-sm font-bold text-main">${escapeHtml(repo)}</h3>
                    </div>
                  </div>
                  <span class="${catClass} shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold">${escapeHtml(p.category)}</span>
                </div>

                <p class="clamp-2 mt-3 text-xs leading-relaxed text-sub">${escapeHtml(p.coreFunction)}</p>
              </div>
            </div>

            <div class="flex items-center justify-between gap-2 border-t border-hairline px-4 py-2.5 text-xs">
              <div class="flex items-center gap-2.5">
                <span class="font-mono-num inline-flex items-center gap-1 font-bold text-main">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" style="color: var(--accent-amber);" aria-hidden="true">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                  </svg>
                  <span>${escapeHtml(p.starsDisplay)}</span>
                </span>
                ${
                  typeof p.forkRatio === "number"
                    ? `<span class="font-mono-num text-[11px] text-muted" title="Fork / Star 實戰比">⑂ ${p.forkRatio}%</span>`
                    : `<span class="text-[11px] text-muted" title="Fork / Star 實戰比">⑂ 未知</span>`
                }
              </div>
              ${surgePill}
            </div>
          </article>`;
      })
      .join("");

  }

  function renderHeroDomainChart() {
    const counts = META.domains.map((domain) => ({
      domain,
      count: PROJECTS.filter((p) => p.domain === domain).length,
      color: DOMAIN_COLORS[domain] || "#10b981"
    })).sort((a, b) => b.count - a.count);

    const total = PROJECTS.length || 1;
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const slices = counts
      .filter((d) => d.count > 0)
      .map((item) => {
        const segment = (item.count / total) * circumference;
        const gap = 3;
        const dash = Math.max(0, segment - gap);
        const isActive = state.domain === item.domain;
        const isDimmed = state.domain !== "全部領域" && !isActive;
        const svgSlice = `
          <circle
            cx="88" cy="88" r="${radius}"
            fill="none"
            stroke="${item.color}"
            stroke-width="${isActive ? 22 : 18}"
            stroke-dasharray="${dash.toFixed(2)} ${(circumference - dash).toFixed(2)}"
            stroke-dashoffset="${(-offset).toFixed(2)}"
            opacity="${isDimmed ? 0.3 : 1}"
            style="cursor: pointer; transition: all 0.25s ease;"
            data-domain-slice="${escapeHtml(item.domain)}"
          >
            <title>${escapeHtml(item.domain)}：${item.count} 個專案（${Math.round((item.count / total) * 100)}%）</title>
          </circle>`;
        offset += segment;
        return svgSlice;
      })
      .join("");

    const centerValue =
      state.domain === "全部領域"
        ? total
        : PROJECTS.filter((p) => p.domain === state.domain).length;
    const centerLabel = state.domain === "全部領域" ? "總專案" : state.domain;

    dom.domainDonutSvg.innerHTML = `
      <svg viewBox="0 0 176 176" class="h-full w-full" role="img" aria-label="AI 領域專案分佈圓環圖">
        <circle cx="88" cy="88" r="${radius}" fill="none" stroke="var(--chart-track)" stroke-width="18"></circle>
        <g transform="rotate(-90 88 88)">
          ${slices}
        </g>
        <text x="88" y="84" text-anchor="middle" fill="var(--text-primary)" font-size="26" font-weight="800" class="font-mono-num">${centerValue}</text>
        <text x="88" y="105" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">${escapeHtml(centerLabel)}</text>
      </svg>
    `;

    dom.domainLegendList.innerHTML = counts
      .map((item) => {
        const pct = Math.round((item.count / total) * 100);
        const activeClass = state.domain === item.domain ? "is-active" : "";
        return `
          <button
            type="button"
            data-domain-legend="${escapeHtml(item.domain)}"
            aria-pressed="${state.domain === item.domain}"
            class="chart-legend-row ${activeClass} flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs"
          >
            <span class="flex items-center gap-2 min-w-0">
              <span class="h-2.5 w-2.5 shrink-0 rounded-full" style="background-color: ${item.color};"></span>
              <span class="truncate font-medium text-main">${escapeHtml(item.domain)}</span>
            </span>
            <span class="font-mono-num flex shrink-0 items-center gap-2 text-muted">
              <span class="font-semibold text-main">${item.count}</span>
              <span class="w-8 text-right">${pct}%</span>
            </span>
          </button>`;
      })
      .join("");

    dom.chartActiveHint.textContent =
      state.domain === "全部領域"
        ? `顯示全部 ${META.domains.length} 個領域`
        : `目前篩選領域：${state.domain}（再次點擊取消）`;
  }

  function renderHeroStarsChart() {
    const top6 = PROJECTS.filter((p) => typeof p.stars === "number")
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 6);
    const maxStars = top6[0]?.stars || 1;

    dom.starsBarSvg.innerHTML = `
      <div class="space-y-2.5">
        ${top6
          .map((p) => {
            const pct = Math.max(12, Math.round((p.stars / maxStars) * 100));
            const color = DOMAIN_COLORS[p.domain] || "#10b981";
            return `
              <button
                type="button"
                data-open-modal="${escapeHtml(p.id)}"
                class="chart-legend-row block w-full rounded-lg px-2 py-1.5 text-left"
              >
                <div class="mb-1 flex items-center justify-between gap-2 text-xs">
                  <span class="flex min-w-0 items-center gap-2">
                    ${renderAvatarHtml(p, "h-5 w-5 rounded-md")}
                    <span class="truncate font-semibold text-main">${escapeHtml(p.name)}</span>
                  </span>
                  <span class="font-mono-num shrink-0 text-sub">★ ${escapeHtml(p.starsDisplay)}</span>
                </div>
                <div class="heat-track h-2 w-full">
                  <div class="h-full rounded-full" style="width: ${pct}%; background-color: ${color};"></div>
                </div>
              </button>`;
          })
          .join("")}
      </div>
    `;
  }

  function updateHeroChartTabs() {
    const isDomain = state.heroChartTab === "domain";
    dom.heroChartDomain.classList.toggle("hidden", !isDomain);
    dom.heroChartStars.classList.toggle("hidden", isDomain);

    dom.chartTabDomain.setAttribute("aria-selected", String(isDomain));
    dom.chartTabStars.setAttribute("aria-selected", String(!isDomain));
    // Roving tabindex: only the selected tab is in the Tab order; arrow keys move between tabs
    dom.chartTabDomain.tabIndex = isDomain ? 0 : -1;
    dom.chartTabStars.tabIndex = isDomain ? -1 : 0;

    dom.chartTabDomain.style.backgroundColor = isDomain ? "var(--bg-surface)" : "transparent";
    dom.chartTabDomain.style.color = isDomain ? "var(--text-primary)" : "var(--text-muted)";
    dom.chartTabStars.style.backgroundColor = !isDomain ? "var(--bg-surface)" : "transparent";
    dom.chartTabStars.style.color = !isDomain ? "var(--text-primary)" : "var(--text-muted)";
  }

  function toggleDomainFromChart(domain) {
    state.domain = state.domain === domain ? "全部領域" : domain;
    state.onlyToday = false;
    renderAllProjectViews();
    scrollToSection("radar-wall");
  }

  /* ==========================================================================
     Filters, Search, Shortlist & Bento Project Grid
     ========================================================================== */
  function matchesSearch(project, query) {
    if (!query) return true;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      project.name,
      project.category,
      project.language,
      project.domain,
      project.license,
      project.healthSignal,
      project.heatLabel,
      project.sourceBadge,
      project.coreFunction,
      project.architecture,
      project.valueAndUseCase,
      ...(project.tags || []),
      ...(project.fitKeywords || [])
    ]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((token) => haystack.includes(token));
  }

  function currentSevenDayStars(project) {
    return project.starSampleDate === META.lastUpdated && Number.isFinite(project.sevenDayStars)
      ? project.sevenDayStars : null;
  }

  function formatSevenDayStars(project) {
    const stars = currentSevenDayStars(project);
    return stars === null ? "資料不足" : `${stars > 0 ? "+" : ""}${stars.toLocaleString("en-US")} Stars`;
  }

  function compareSevenDayStars(a, b) {
    const left = currentSevenDayStars(a);
    const right = currentSevenDayStars(b);
    if (left === null && right !== null) return 1;
    if (left !== null && right === null) return -1;
    return (right ?? 0) - (left ?? 0) || a.name.localeCompare(b.name);
  }

  /** Filters shared by the wall and the category/domain chip counts (everything except category and domain). */
  function passesBaseFilters(p) {
    if (state.onlyToday && p.addedDate !== META.lastUpdated) return false;
    if (state.onlyPermissive && p.licenseTier !== "permissive") return false;
    if (state.onlyShortlist && !state.shortlist.has(p.id)) return false;
    return matchesSearch(p, state.search);
  }

  function matchesCategory(p) {
    return state.category === "全部" || p.category === state.category;
  }

  function matchesDomain(p) {
    return state.domain === "全部領域" || p.domain === state.domain;
  }

  function getFilteredProjects() {
    let list = PROJECTS.filter((p) => passesBaseFilters(p) && matchesCategory(p) && matchesDomain(p));

    if (state.sort === "stars-desc") {
      list = [...list].sort((a, b) => (b.stars ?? -1) - (a.stars ?? -1));
    } else if (state.sort === "fork-ratio-desc") {
      list = [...list].sort((a, b) => (b.forkRatio ?? -1) - (a.forkRatio ?? -1));
    } else if (state.sort === "stars-7d-desc") {
      list = list.sort(compareSevenDayStars);
    } else if (state.sort === "heat-desc") {
      list = [...list].sort((a, b) => (b.heatScore ?? 0) - (a.heatScore ?? 0));
    } else if (state.sort === "date-desc") {
      list = [...list].sort((a, b) => String(b.addedDate).localeCompare(String(a.addedDate)));
    }
    return list;
  }

  function renderFilterControls() {
    const categories = ["全部", ...META.categories];
    dom.categoryFilters.innerHTML = categories
      .map((cat) => {
        const count = PROJECTS.filter(
          (p) => passesBaseFilters(p) && matchesDomain(p) && (cat === "全部" || p.category === cat)
        ).length;
        const active = state.category === cat ? "is-active" : "";
        return `
          <button
            type="button"
            data-category="${escapeHtml(cat)}"
            aria-pressed="${state.category === cat}"
            class="filter-tab ${active} inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm"
          >
            <span>${escapeHtml(cat)}</span>
            <span class="font-mono-num text-[11px] opacity-80">${count}</span>
          </button>`;
      })
      .join("");

    const domains = ["全部領域", ...META.domains];
    dom.domainFilters.innerHTML = domains
      .map((domName) => {
        const count = PROJECTS.filter(
          (p) => passesBaseFilters(p) && matchesCategory(p) && (domName === "全部領域" || p.domain === domName)
        ).length;
        const active = state.domain === domName ? "is-active" : "";
        const dotColor = DOMAIN_COLORS[domName];
        const dotHtml = dotColor
          ? `<span class="h-2 w-2 rounded-full" style="background-color: ${dotColor};"></span>`
          : "";
        return `
          <button
            type="button"
            data-domain="${escapeHtml(domName)}"
            aria-pressed="${state.domain === domName}"
            class="domain-chip ${active} inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
          >
            ${dotHtml}
            <span>${escapeHtml(domName)}</span>
            <span class="font-mono-num text-[11px] opacity-75">${count}</span>
          </button>`;
      })
      .join("");

    if (dom.filterPermissiveBtn) {
      dom.filterPermissiveBtn.classList.toggle("is-active", state.onlyPermissive);
      dom.filterPermissiveBtn.setAttribute("aria-pressed", String(state.onlyPermissive));
    }
    if (dom.filterShortlistBtn) {
      dom.filterShortlistBtn.classList.toggle("is-active", state.onlyShortlist);
      dom.filterShortlistBtn.setAttribute("aria-pressed", String(state.onlyShortlist));
    }
    if (dom.shortlistCount) {
      dom.shortlistCount.textContent = String(state.shortlist.size);
    }
    if (dom.exportShortlistBtn) {
      dom.exportShortlistBtn.classList.toggle("hidden", state.shortlist.size === 0);
    }

    dom.btnJumpToday.textContent = state.onlyToday
      ? `已篩選 ${META.lastUpdated} 焦點（點擊顯示全部）`
      : `僅看 ${META.lastUpdated} 最新焦點`;
    dom.btnJumpToday.classList.toggle("is-active", state.onlyToday);
    dom.btnJumpToday.setAttribute("aria-pressed", String(state.onlyToday));
    dom.clearSearchBtn.classList.toggle("hidden", !state.search);
  }

  function renderProjectGrid() {
    const filtered = getFilteredProjects();
    const activeNotes = [];
    if (state.onlyToday) activeNotes.push(`僅 ${META.lastUpdated} 焦點`);
    if (state.onlyPermissive) activeNotes.push("商用友善授權");
    if (state.onlyShortlist) activeNotes.push("我的收藏");

    dom.resultCounter.textContent = `顯示 ${filtered.length} / ${PROJECTS.length} 個專案${
      activeNotes.length ? `（${activeNotes.join(" · ")}）` : ""
    }`;

    if (filtered.length === 0) {
      dom.projectGrid.innerHTML = "";
      dom.emptyState.classList.remove("hidden");
      if (state.onlyShortlist && state.shortlist.size === 0) {
        dom.emptyStateTitle.textContent = "目前還沒有收藏的專案";
        dom.emptyStateDesc.textContent = "點擊任一張專案卡片右上角的「☆ 收藏」即可加入個人追蹤清單，並一鍵匯出成 Markdown 團隊評估報告。";
      } else if (state.category === "高熱延續" && !state.search && state.domain === "全部領域") {
        dom.emptyStateTitle.textContent = "目前尚未收錄「高熱延續」分類專案";
        dom.emptyStateDesc.textContent = "當每日 GitHub Actions 排程偵測到已收錄專案持續成長或新進高熱老牌專案時，將會自動歸類至「高熱延續」並呈現於此。";
      } else {
        dom.emptyStateTitle.textContent = "沒有符合目前篩選條件的專案";
        dom.emptyStateDesc.textContent = "試著放寬關鍵字、切換其他分類或點擊下方按鈕恢復完整清單。";
      }
      return;
    }

    dom.emptyState.classList.add("hidden");

    dom.projectGrid.innerHTML = filtered.map(renderProjectCard).join("");
  }

  function renderCardTelemetry(p) {
    if (typeof p.forkRatio !== "number" && !p.license) return "";
    return `
      <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
        ${
          p.healthSignal
            ? `<span class="health-pill ${getHealthPillClass(p.healthLevel)}" title="依 Fork/Star 比與近期推送活躍度綜合評估（防刷星體檢）">${escapeHtml(p.healthSignal)}</span>`
            : ""
        }
        ${
          typeof p.forkRatio === "number"
            ? `<span class="health-pill font-mono-num" title="總計 ${(p.forks || 0).toLocaleString("en-US")} Forks（健康開源專案通常為 8%–25%）">⑂ ${p.forkRatio}%</span>`
            : ""
        }
        ${
          p.license
            ? `<span class="health-pill ${getLicensePillClass(p.licenseTier)}" title="${
                p.licenseTier === "permissive"
                  ? "商用友善開源授權"
                  : p.licenseTier === "review"
                    ? "需注意授權條款（Copyleft / Custom）"
                    : "尚未標註標準授權"
              }">${escapeHtml(p.license)}</span>`
            : ""
        }
        ${
          p.lastPushed
            ? `<span class="font-mono-num ml-auto text-[10px] text-muted" title="GitHub 最近程式碼推送日期">推 ${escapeHtml(p.lastPushed.slice(5))}</span>`
            : ""
        }
      </div>`;
  }

  function renderProjectCard(p, idx) {
    const { owner, repo } = getOwnerAndRepo(p.name);
    const langColor = getLanguageColor(p.language);
    const catClass = getCategoryBadgeClass(p.category);
    const isToday = p.addedDate === META.lastUpdated;
    const heatFillClass = p.heatScore >= 90 ? "heat-fill-high" : "heat-fill-mid";
    const delayMs = Math.min(idx * 25, 220);

    const isStarred = state.shortlist.has(p.id);
    const isCompared = state.compareIds.includes(p.id);

    const dailyBadge = state.sort === "stars-7d-desc"
      ? `<span class="text-[11px] text-muted">近 7 日 ${formatSevenDayStars(p)}</span>`
      : p.starSampleDate === META.lastUpdated && p.dailyStars > 0
      ? `<span class="badge-surge font-mono-num rounded-md px-2 py-0.5 text-[11px] font-semibold">+${p.dailyStars.toLocaleString("en-US")}/日</span>`
      : "";

    const telemetryHtml = renderCardTelemetry(p);

    return `
      <article
        class="surface-card surface-card-interactive animate-fade-rise flex flex-col justify-between rounded-2xl p-5"
        style="animation-delay: ${delayMs}ms;"
        data-project-id="${escapeHtml(p.id)}"
      >
        <div>
          <!-- Top Badges + Shortlist/Compare Quick Actions -->
          <div class="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="${catClass} rounded-md px-2 py-0.5 text-[11px] font-semibold">${escapeHtml(p.category)}</span>
              <span class="badge-domain rounded-md px-2 py-0.5 text-[11px] font-medium">${escapeHtml(p.domain)}</span>
              ${isToday ? `<span class="badge-focus rounded-md px-2 py-0.5 text-[11px] font-medium">焦點</span>` : ""}
            </div>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                data-toggle-compare="${escapeHtml(p.id)}"
                class="action-pill-btn ${isCompared ? "is-compared" : ""}"
                aria-pressed="${isCompared}"
                aria-label="並排對比 ${escapeHtml(p.name)}"
                title="加入並排比較（最多 3 個專案）"
              >${isCompared ? "✓ 已選對比" : "+ 對比"}</button>
              <button
                type="button"
                data-toggle-star="${escapeHtml(p.id)}"
                class="action-pill-btn ${isStarred ? "is-starred" : ""}"
                aria-pressed="${isStarred}"
                aria-label="收藏 ${escapeHtml(p.name)}"
                title="加入個人追蹤清單"
              >${isStarred ? "★" : "☆"}</button>
            </div>
          </div>

          <!-- Avatar + Title + Language -->
          <div class="flex items-start justify-between gap-2.5">
            <div class="flex min-w-0 items-center gap-3">
              ${renderAvatarHtml(p, "h-10 w-10")}
              <div class="min-w-0">
                ${owner ? `<div class="truncate text-[11px] font-medium text-muted">${escapeHtml(owner)}</div>` : ""}
                <h3 class="truncate text-base font-bold leading-snug text-main">
                  <button
                    type="button"
                    data-open-modal="${escapeHtml(p.id)}"
                    class="text-left hover:underline"
                  >${escapeHtml(repo)}</button>
                </h3>
              </div>
            </div>
            <span class="surface-subtle inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium text-sub">
              <span class="h-2 w-2 rounded-full" style="background-color: ${langColor};"></span>
              <span>${escapeHtml(p.language)}</span>
            </span>
          </div>

          <!-- Star, Heat & Health Telemetry Box -->
          <div class="surface-subtle mt-3.5 rounded-xl px-3.5 py-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="font-mono-num inline-flex items-center gap-1 text-sm font-bold text-main">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="color: var(--accent-amber);" aria-hidden="true">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                  </svg>
                  <span>${escapeHtml(p.starsDisplay)}</span>
                </span>
                ${dailyBadge}
              </div>
              <span class="font-mono-num text-[11px] font-medium text-muted">熱度 ${p.heatScore}</span>
            </div>
            <div class="heat-track mt-2 h-1.5 w-full" role="img" aria-label="熱度指數 ${p.heatScore} / 100">
              <div class="heat-fill ${heatFillClass}" style="width: ${p.heatScore}%;"></div>
            </div>
            ${telemetryHtml}
          </div>

          <!-- Structured Three-Part Summary -->
          <div class="mt-4 space-y-3 text-[13px] leading-relaxed">
            <div class="card-section-block" style="border-left-color: rgba(16, 185, 129, 0.45);">
              <div class="card-section-label">
                <span class="card-section-dot" style="background-color: var(--accent-primary);"></span>
                <span>核心功能</span>
              </div>
              <p class="text-main">${escapeHtml(p.coreFunction)}</p>
            </div>

            <div class="card-section-block" style="border-left-color: rgba(14, 165, 233, 0.45);">
              <div class="card-section-label">
                <span class="card-section-dot" style="background-color: var(--accent-sky);"></span>
                <span>實現原理與操作交互</span>
              </div>
              <p class="text-sub">${escapeHtml(p.architecture)}</p>
            </div>

            <div class="card-section-block" style="border-left-color: rgba(245, 158, 11, 0.45);">
              <div class="card-section-label">
                <span class="card-section-dot" style="background-color: var(--accent-amber);"></span>
                <span>核心價值與適用場景</span>
              </div>
              <p class="text-sub">${escapeHtml(p.valueAndUseCase)}</p>
            </div>
          </div>
        </div>

        <!-- Card Footer Actions -->
        <div class="mt-5 flex items-center justify-between gap-2 border-t border-hairline pt-3.5">
          <button
            type="button"
            data-open-modal="${escapeHtml(p.id)}"
            class="btn-secondary flex-1 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            展開詳情與檢查點
          </button>
          <a
            href="${escapeHtml(safeUrl(p.url))}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-ghost inline-flex items-center gap-1 rounded-xl border border-hairline px-3 py-2 text-xs font-semibold"
            aria-label="在 GitHub 開啟 ${escapeHtml(p.name)}"
          >
            <span>GitHub</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M7 17 17 7"></path>
              <path d="M7 7h10v10"></path>
            </svg>
          </a>
        </div>
      </article>`;
  }

  function toggleShortlist(projectId) {
    const project = getProject(projectId);
    if (!project) return;
    if (state.shortlist.has(projectId)) {
      state.shortlist.delete(projectId);
      showToast(`已移出收藏：${project.name}`);
    } else {
      state.shortlist.add(projectId);
      showToast(`已加入收藏清單：${project.name}`);
    }
    saveShortlist();
    renderAllProjectViews();
  }

  async function exportShortlistMarkdown() {
    const items = PROJECTS.filter((p) => state.shortlist.has(p.id));
    if (items.length === 0) {
      showToast("目前沒有收藏的專案可匯出");
      return;
    }
    const lines = [
      `# GitHub AI Radar 團隊評估清單（${META.lastUpdated}）`,
      "",
      "| 專案 | 領域 | Stars | Fork/Star 比 | 授權 | 健康燈號 | 最近推送 |",
      "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |"
    ];
    // Keep each value inside its own Markdown table cell
    const cell = (value) => String(value ?? "-").replace(/\s+/g, " ").replace(/\|/g, "\\|");
    items.forEach((p) => {
      lines.push(
        `| [${cell(p.name)}](${p.url}) | ${cell(p.domain)} | ${cell(p.starsDisplay)} | ${
          typeof p.forkRatio === "number" ? `${p.forkRatio}%` : "-"
        } | ${cell(p.license || "-")} | ${cell(p.healthSignal || "-")} | ${cell(p.lastPushed || "-")} |`
      );
    });
    lines.push("", "## 詳細評估與第一步建議", "");
    items.forEach((p, i) => {
      lines.push(
        `### ${i + 1}. ${p.name}`,
        `- **核心功能**：${p.coreFunction}`,
        `- **核心價值**：${p.valueAndUseCase}`,
        `- **建議第一步（PoC）**：${p.firstStep}`,
        ""
      );
    });

    const md = lines.join("\n");
    try {
      await navigator.clipboard.writeText(md);
      showToast(`已複製 ${items.length} 個收藏專案的 Markdown 評估報告！`);
    } catch {
      showToast("無法存取剪貼簿，請確認瀏覽器權限");
    }
  }

  /* ==========================================================================
     Side-by-Side Multi-Repo Comparison Dock & Overlay Radar Modal
     ========================================================================== */
  function toggleCompare(projectId) {
    const idx = state.compareIds.indexOf(projectId);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        showToast("並排對比最多同時選擇 3 個專案，請先移除其中一項");
        return;
      }
      state.compareIds.push(projectId);
    }
    withFocusRestore(() => {
      renderCompareDock();
      renderProjectGrid();
    });
  }

  function renderCompareDock() {
    if (!dom.compareDock) return;
    const selected = state.compareIds
      .map(getProject)
      .filter(Boolean);

    dom.compareDock.classList.toggle("is-visible", selected.length > 0);
    if (selected.length === 0) return;

    dom.compareDockChips.innerHTML = selected
      .map((p, idx) => {
        const color = COMPARE_COLORS[idx % COMPARE_COLORS.length].stroke;
        return `
          <span class="surface-subtle inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-main">
            <span class="h-2 w-2 rounded-full" style="background-color: ${color};"></span>
            <span class="max-w-[140px] truncate">${escapeHtml(p.name)}</span>
            <button type="button" data-remove-compare="${escapeHtml(p.id)}" class="text-muted hover:text-main" aria-label="移除 ${escapeHtml(p.name)}">✕</button>
          </span>`;
      })
      .join("");

    dom.compareOpenBtn.textContent =
      selected.length >= 2
        ? `開始並排比較 (${selected.length}/3)`
        : `再選 1 個即可對比 (${selected.length}/3)`;
    dom.compareOpenBtn.disabled = selected.length < 2;
    dom.compareOpenBtn.style.opacity = selected.length < 2 ? "0.6" : "1";
  }

  function openCompareModal() {
    const selected = state.compareIds
      .map(getProject)
      .filter(Boolean);
    if (selected.length < 2) {
      showToast("請至少選擇 2 個專案進行並排對比");
      return;
    }

    state.compareModalOpen = true;
    renderCompareModalBody(selected);
    showDialog(dom.compareModal, dom.compareCloseBtn);
  }

  function closeCompareModal() {
    if (!state.compareModalOpen) return;
    state.compareModalOpen = false;
    hideDialog(dom.compareModal);
  }

  /**
   * Shared 7-axis radar scaffolding: a point mapper, the concentric grid and the axis lines.
   * Used by the analyzer's need radar and the compare modal's overlay radar.
   */
  function buildRadarFrame(cx, cy, maxR) {
    const n = DIMENSIONS.length || 7;
    const rings = [0.25, 0.5, 0.75, 1];
    const pointAt = (idx, ratio) => {
      const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
      return {
        x: cx + Math.cos(angle) * maxR * ratio,
        y: cy + Math.sin(angle) * maxR * ratio
      };
    };
    const toPoints = (ratioAt) =>
      DIMENSIONS.map((dim, i) => {
        const p = pointAt(i, ratioAt(dim, i));
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(" ");

    const gridPolygons = rings
      .map((r) => `<polygon points="${toPoints(() => r)}" fill="none" stroke="var(--chart-grid)" stroke-width="1"></polygon>`)
      .join("");
    const axisLines = DIMENSIONS.map((_, i) => {
      const p = pointAt(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="var(--chart-grid)" stroke-width="1"></line>`;
    }).join("");
    const labelAnchor = (p) => (Math.abs(p.x - cx) < 12 ? "middle" : p.x > cx ? "start" : "end");

    return { pointAt, toPoints, gridPolygons, axisLines, labelAnchor };
  }

  function renderOverlayRadarSvg(selected) {
    const { pointAt, toPoints, gridPolygons, axisLines, labelAnchor } = buildRadarFrame(190, 135, 90);

    const polygons = selected
      .map((proj, pIdx) => {
        const style = COMPARE_COLORS[pIdx % COMPARE_COLORS.length];
        const pts = toPoints((dim) => Math.max(1, (proj.fitDimensions && proj.fitDimensions[dim.key]) || 0) / 10);
        return `<polygon points="${pts}" fill="${style.fill}" stroke="${style.stroke}" stroke-width="2.2" stroke-linejoin="round"></polygon>`;
      })
      .join("");

    const labels = DIMENSIONS.map((dim, i) => {
      const p = pointAt(i, 1.24);
      return `<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="${labelAnchor(p)}" dominant-baseline="middle" fill="var(--text-secondary)" font-size="11" font-weight="600">${escapeHtml(dim.shortLabel)}</text>`;
    }).join("");

    return `
      <svg viewBox="0 0 380 272" class="mx-auto w-full max-w-[380px]" role="img" aria-label="多專案七維能力疊合雷達圖">
        ${gridPolygons}
        ${axisLines}
        ${polygons}
        ${labels}
      </svg>`;
  }

  function renderCompareModalBody(selected) {
    const legendHtml = selected
      .map((p, idx) => {
        const c = COMPARE_COLORS[idx % COMPARE_COLORS.length].stroke;
        return `
          <div class="surface-subtle flex items-center gap-2.5 rounded-xl px-3.5 py-2.5">
            <span class="h-3 w-3 shrink-0 rounded-full" style="background-color: ${c};"></span>
            ${renderAvatarHtml(p, "h-8 w-8")}
            <div class="min-w-0">
              <div class="truncate text-xs font-bold text-main">${escapeHtml(p.name)}</div>
              <div class="text-[11px] text-muted">${escapeHtml(p.domain)} · ${escapeHtml(p.language)}</div>
            </div>
          </div>`;
      })
      .join("");

    const colHeaders = selected
      .map(
        (p, idx) =>
          `<th style="color: ${COMPARE_COLORS[idx % COMPARE_COLORS.length].stroke}; font-size: 13px; white-space: normal;">${escapeHtml(p.name)}</th>`
      )
      .join("");

    const rows = [
      {
        label: "總星數 / 動能",
        cells: selected.map(
          (p) =>
            `<span class="font-mono-num font-bold text-main">★ ${escapeHtml(p.starsDisplay)}</span>` +
            (p.starSampleDate === META.lastUpdated && p.dailyStars > 0 ? ` <span class="badge-surge font-mono-num ml-1 rounded px-1.5 py-0.5 text-[11px]">+${p.dailyStars}/日</span>` : "")
        )
      },
      {
        label: "Fork / Star 比",
        cells: selected.map((p) =>
          typeof p.forkRatio === "number"
            ? `<span class="font-mono-num font-bold text-main">${p.forkRatio}%</span> <span class="text-xs text-muted">(${(p.forks || 0).toLocaleString("en-US")} forks)</span>`
            : `<span class="text-muted">-</span>`
        )
      },
      {
        label: "防刷星健康燈號",
        cells: selected.map(
          (p) =>
            `<span class="health-pill ${getHealthPillClass(p.healthLevel)}">${escapeHtml(p.healthSignal || "社群觀察")}</span>`
        )
      },
      {
        label: "開源授權合規",
        cells: selected.map(
          (p) =>
            `<span class="health-pill ${getLicensePillClass(p.licenseTier)}">${escapeHtml(p.license || "未標註")}</span>` +
            `<div class="mt-1 text-[11px] text-muted">${
              p.licenseTier === "permissive" ? "商用友善" : p.licenseTier === "review" ? "導入前建議審核授權條款" : "請查閱 repo LICENSE"
            }</div>`
        )
      },
      {
        label: "最近推送 / Issues",
        cells: selected.map(
          (p) =>
            `<span class="font-mono-num text-main">${escapeHtml(p.lastPushed || "-")}</span>` +
            (typeof p.openIssues === "number" ? `<div class="text-[11px] text-muted">${p.openIssues.toLocaleString("en-US")} Open Issues</div>` : "")
        )
      },
      {
        label: "核心功能",
        cells: selected.map((p) => `<span class="text-sub leading-relaxed">${escapeHtml(p.coreFunction)}</span>`)
      },
      {
        label: "建議第一步 (PoC)",
        cells: selected.map((p) => `<span class="text-main leading-relaxed">${escapeHtml(p.firstStep)}</span>`)
      }
    ];

    const tableRowsHtml = rows
      .map(
        (r) =>
          `<tr><th>${escapeHtml(r.label)}</th>${r.cells.map((c) => `<td>${c}</td>`).join("")}</tr>`
      )
      .join("");

    dom.compareModalBody.innerHTML = `
      <div class="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
        <div class="lg:col-span-5">
          <div class="surface-subtle rounded-xl p-4">
            <div class="mb-2 text-xs font-bold text-main">七維能力疊合雷達圖</div>
            ${renderOverlayRadarSvg(selected)}
          </div>
        </div>
        <div class="space-y-3 lg:col-span-7">
          <div class="text-xs font-semibold text-muted">對比專案圖例</div>
          <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1">${legendHtml}</div>
          <p class="text-xs leading-relaxed text-sub">
            依據 2026 開源專案實戰體檢標準：健康的開源工具通常具備 <strong>8%–25% 的 Fork/Star 比</strong>、<strong>近期持續 Commit 推送</strong>與明確的商用開源授權（MIT / Apache-2.0）。
          </p>
        </div>
      </div>

      <div class="overflow-x-auto rounded-xl border border-hairline">
        <table class="compare-table">
          <thead>
            <tr class="surface-subtle">
              <th>評核維度</th>
              ${colHeaders}
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderAllProjectViews() {
    withFocusRestore(() => {
      renderHeroDomainChart();
      renderFilterControls();
      renderProjectGrid();
      renderCompareDock();
    });
  }

  /* ==========================================================================
     Detail Modal & Persisted Adoption Checkpoints
     ========================================================================== */
  function openModal(projectId) {
    const project = getProject(projectId);
    if (!project) return;

    state.activeModalProjectId = projectId;
    const catClass = getCategoryBadgeClass(project.category);
    const langColor = getLanguageColor(project.language);

    if (dom.modalAvatar) {
      dom.modalAvatar.innerHTML = renderAvatarHtml(project, "h-12 w-12");
    }

    dom.modalBadges.innerHTML = `
      <span class="${catClass} rounded-md px-2.5 py-0.5 text-xs font-semibold">${escapeHtml(project.category)}</span>
      <span class="badge-domain rounded-md px-2.5 py-0.5 text-xs font-medium">${escapeHtml(project.domain)}</span>
      <span class="surface-subtle inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-medium text-sub">
        <span class="h-2 w-2 rounded-full" style="background-color: ${langColor};"></span>
        <span>${escapeHtml(project.language)}</span>
      </span>
      ${
        project.license
          ? `<span class="health-pill ${getLicensePillClass(project.licenseTier)}">${escapeHtml(project.license)}</span>`
          : ""
      }
    `;

    dom.modalTitle.textContent = project.name;
    dom.modalHeatLine.textContent = `${project.heatLabel} · 近 7 日 ${formatSevenDayStars(project)} · 收錄日期 ${project.addedDate} · 熱度指數 ${project.heatScore}/100`;
    dom.modalGithubLink.href = safeUrl(project.url) || "#";

    renderModalBody(project);
    if (!dom.modal.classList.contains("is-open")) showDialog(dom.modal, dom.modalCloseBtn);
  }

  function renderModalBody(project) {
    const checkedMap = state.checkpoints[project.id] || {};
    const checkpoints = project.adoptionCheckpoints || [];
    const doneCount = checkpoints.filter((_, i) => Boolean(checkedMap[i])).length;

    const healthStripHtml =
      typeof project.forkRatio === "number" || project.license
        ? `
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div class="surface-subtle rounded-xl p-3">
              <div class="text-[11px] text-muted">Fork / Star 實戰比</div>
              <div class="font-mono-num mt-0.5 text-base font-bold text-main">${typeof project.forkRatio === "number" ? `${project.forkRatio}%` : "未知"}</div>
              <div class="text-[11px] text-muted">${typeof project.forks === "number" ? `${project.forks.toLocaleString("en-US")} Forks` : ""}</div>
            </div>
            <div class="surface-subtle rounded-xl p-3">
              <div class="text-[11px] text-muted">防刷星健康燈號</div>
              <div class="mt-1"><span class="health-pill ${getHealthPillClass(project.healthLevel)}">${escapeHtml(project.healthSignal || "社群觀察")}</span></div>
            </div>
            <div class="surface-subtle rounded-xl p-3">
              <div class="text-[11px] text-muted">開源授權合規</div>
              <div class="mt-1"><span class="health-pill ${getLicensePillClass(project.licenseTier)}">${escapeHtml(project.license || "未標註")}</span></div>
            </div>
            <div class="surface-subtle rounded-xl p-3">
              <div class="text-[11px] text-muted">最近程式碼推送</div>
              <div class="font-mono-num mt-0.5 text-sm font-bold text-main">${escapeHtml(project.lastPushed || "-")}</div>
              <div class="text-[11px] text-muted">${typeof project.openIssues === "number" ? `${project.openIssues.toLocaleString("en-US")} Issues` : ""}</div>
            </div>
          </div>`
        : "";

    const dimBarsHtml = DIMENSIONS.map((dim) => {
      const score = (project.fitDimensions && project.fitDimensions[dim.key]) || 0;
      const pct = Math.min(100, Math.round((score / 10) * 100));
      return `
        <div>
          <div class="mb-1 flex items-center justify-between text-xs">
            <span class="text-sub">${escapeHtml(dim.shortLabel)}</span>
            <span class="font-mono-num font-semibold text-main">${score} / 10</span>
          </div>
          <div class="heat-track h-1.5 w-full">
            <div class="h-full rounded-full" style="width: ${pct}%; background-color: ${score >= 8 ? "var(--accent-primary)" : "var(--accent-sky)"};"></div>
          </div>
        </div>`;
    }).join("");

    const checkpointsHtml = checkpoints
      .map((item, idx) => {
        const isChecked = Boolean(checkedMap[idx]);
        return `
          <label class="checkpoint-item ${isChecked ? "is-checked" : ""} flex cursor-pointer items-start gap-3 rounded-xl px-3.5 py-3 text-sm">
            <input
              type="checkbox"
              data-checkpoint-idx="${idx}"
              ${isChecked ? "checked" : ""}
              class="mt-0.5 h-4 w-4 shrink-0 accent-emerald-500"
            />
            <span class="checkpoint-text text-main leading-relaxed">${escapeHtml(item)}</span>
          </label>`;
      })
      .join("");

    const tagsHtml = (project.tags || [])
      .map(
        (tag) =>
          `<span class="surface-subtle rounded-md px-2.5 py-1 text-xs font-medium text-sub">#${escapeHtml(tag)}</span>`
      )
      .join("");

    dom.modalBody.innerHTML = `
      ${healthStripHtml}

      <div class="grid grid-cols-1 gap-4">
        <div class="surface-subtle rounded-xl p-4">
          <div class="card-section-label">
            <span class="card-section-dot" style="background-color: var(--accent-primary);"></span>
            <span>核心功能</span>
          </div>
          <p class="mt-1 text-sm leading-relaxed text-main">${escapeHtml(project.coreFunction)}</p>
        </div>

        <div class="surface-subtle rounded-xl p-4">
          <div class="card-section-label">
            <span class="card-section-dot" style="background-color: var(--accent-sky);"></span>
            <span>實現原理與操作交互方式</span>
          </div>
          <p class="mt-1 text-sm leading-relaxed text-main">${escapeHtml(project.architecture)}</p>
        </div>

        <div class="surface-subtle rounded-xl p-4">
          <div class="card-section-label">
            <span class="card-section-dot" style="background-color: var(--accent-amber);"></span>
            <span>核心價值與適用場景</span>
          </div>
          <p class="mt-1 text-sm leading-relaxed text-main">${escapeHtml(project.valueAndUseCase)}</p>
        </div>
      </div>

      <div class="surface-elevated rounded-xl p-4">
        <div class="text-xs font-bold uppercase tracking-wider" style="color: var(--accent-primary-text);">建議的第一步（PoC 切入點）</div>
        <p class="mt-1.5 text-sm leading-relaxed text-main">${escapeHtml(project.firstStep)}</p>
      </div>

      <div>
        <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-main">導入評估檢查點（可勾選追蹤）</h3>
          <span id="modal-checkpoint-progress" class="font-mono-num text-xs font-semibold" style="color: var(--accent-primary-text);">
            已完成 ${doneCount} / ${checkpoints.length} 項
          </span>
        </div>
        <div class="space-y-2">${checkpointsHtml}</div>
      </div>

      <div>
        <h3 class="mb-3 text-sm font-bold text-main">能力維度側寫</h3>
        <div class="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">${dimBarsHtml}</div>
      </div>

      <div class="flex flex-wrap gap-2 pt-1">${tagsHtml}</div>
    `;
  }

  /** Reflect one checkbox change without re-rendering the modal (keeps keyboard focus in place). */
  function updateCheckpointProgress(project, checkbox) {
    const item = checkbox.closest(".checkpoint-item");
    if (item) item.classList.toggle("is-checked", checkbox.checked);
    const checkedMap = state.checkpoints[project.id] || {};
    const total = (project.adoptionCheckpoints || []).length;
    const done = (project.adoptionCheckpoints || []).filter((_, i) => Boolean(checkedMap[i])).length;
    const progress = document.getElementById("modal-checkpoint-progress");
    if (progress) progress.textContent = `已完成 ${done} / ${total} 項`;
  }

  function closeModal() {
    if (!state.activeModalProjectId) return;
    state.activeModalProjectId = null;
    hideDialog(dom.modal);
  }

  /* ==========================================================================
     Interactive Project Fit Analyzer Engine + 7-Axis SVG Radar Chart
     ========================================================================== */
  function initAnalyzerControls() {
    dom.presetButtons.innerHTML = ANALYZER_PRESETS.map((preset) => {
      const selected = preset.id === state.selectedPresetId ? "is-selected" : "";
      return `
        <button
          type="button"
          data-preset-id="${escapeHtml(preset.id)}"
          aria-pressed="${preset.id === state.selectedPresetId}"
          class="preset-btn ${selected} rounded-xl px-3.5 py-2 text-xs sm:text-sm"
        >
          ${escapeHtml(preset.label)}
        </button>`;
    }).join("");

    renderBoostChips();

    const defaultPreset = ANALYZER_PRESETS[0];
    dom.projectDescInput.value = defaultPreset.description;
    runFitAnalysis();
  }

  function updatePresetStyles() {
    dom.presetButtons.querySelectorAll("[data-preset-id]").forEach((btn) => {
      const selected = btn.getAttribute("data-preset-id") === state.selectedPresetId;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });
  }

  function renderBoostChips() {
    withFocusRestore(renderBoostChipsNow);
  }

  function renderBoostChipsNow() {
    dom.dimensionBoostChips.innerHTML = DIMENSIONS.map((dim) => {
      const isBoosted = state.boostedDimensions.has(dim.key);
      return `
        <button
          type="button"
          data-boost-dim="${escapeHtml(dim.key)}"
          aria-pressed="${isBoosted}"
          class="domain-chip ${isBoosted ? "is-active" : ""} rounded-lg px-3 py-1.5 text-xs"
        >
          <span>${isBoosted ? "★ " : "+ "}${escapeHtml(dim.shortLabel)}</span>
        </button>`;
    }).join("");

    dom.clearBoostBtn.classList.toggle("hidden", state.boostedDimensions.size === 0);
  }

  function analyzeProjectText(rawText) {
    const text = (rawText || "").trim();
    const lower = text.toLowerCase();

    const dimScores = {};
    const allMatchedKeywords = new Set();

    DIMENSIONS.forEach((dim) => {
      const hits = [];
      dim.keywords.forEach((kw) => {
        const kwLower = kw.toLowerCase();
        if (lower.includes(kwLower)) {
          hits.push(kw);
          allMatchedKeywords.add(kw);
        }
      });

      const boostBonus = state.boostedDimensions.has(dim.key) ? 38 : 0;
      const keywordSignal = Math.min(82, hits.length * 18 + (hits.length > 0 ? 14 : 0));
      dimScores[dim.key] = Math.min(100, keywordSignal + boostBonus);
    });

    const totalDimSignal = Object.values(dimScores).reduce((a, b) => a + b, 0);

    const effectiveDims = { ...dimScores };
    if (totalDimSignal === 0) {
      effectiveDims.multiAgent = 65;
      effectiveDims.contextToken = 60;
      effectiveDims.docsReport = 55;
      effectiveDims.securityCompliance = 50;
      effectiveDims.frontendUi = 45;
      effectiveDims.localInference = 40;
      effectiveDims.videoMarketing = 35;
    }

    const sumWeights = Object.values(effectiveDims).reduce((a, b) => a + b, 0) || 1;

    const ranked = PROJECTS.map((project) => {
      let weightedAlign = 0;
      const strongDims = [];

      DIMENSIONS.forEach((dim) => {
        const userWeight = effectiveDims[dim.key] / sumWeights;
        const projCap = ((project.fitDimensions && project.fitDimensions[dim.key]) || 0) / 10;
        weightedAlign += userWeight * projCap;

        if (effectiveDims[dim.key] >= 25 && projCap >= 0.7) {
          strongDims.push({
            key: dim.key,
            label: dim.shortLabel,
            projScore: Math.round(projCap * 10),
            userScore: effectiveDims[dim.key]
          });
        }
      });

      const directHits = [];
      (project.fitKeywords || []).forEach((kw) => {
        if (lower.includes(kw.toLowerCase())) {
          directHits.push(kw);
        }
      });
      if (lower.includes(project.domain.toLowerCase())) {
        directHits.push(project.domain);
      }

      const alignComponent = weightedAlign * 72;
      const directBonus = Math.min(20, directHits.length * 4.2);
      const maturityBonus = ((project.heatScore || 75) / 100) * 8;
      const finalScore = Math.max(38, Math.min(99, Math.round(alignComponent + directBonus + maturityBonus)));

      strongDims.sort((a, b) => b.userScore * b.projScore - a.userScore * a.projScore);

      const matchedDimLabels = strongDims.slice(0, 3).map((d) => d.label);
      const uniqueDirectHits = [...new Set(directHits)].slice(0, 4);

      let tailoredWhy = project.whyFitSummary;
      if (matchedDimLabels.length > 0) {
        const kwText =
          uniqueDirectHits.length > 0
            ? `（命中關鍵需求：${uniqueDirectHits.join("、")}）`
            : "";
        tailoredWhy = `高度契合你的「${matchedDimLabels.join(" + ")}」需求${kwText}。${project.whyFitSummary}`;
      }

      return {
        project,
        score: finalScore,
        strongDims: strongDims.slice(0, 3),
        directHits: uniqueDirectHits,
        tailoredWhy
      };
    }).sort((a, b) => b.score - a.score || (b.project.heatScore || 0) - (a.project.heatScore || 0));

    return {
      isEmptyInput: text.length === 0 && state.boostedDimensions.size === 0,
      dimScores: effectiveDims,
      allMatchedKeywords: [...allMatchedKeywords].slice(0, 14),
      top5: ranked.slice(0, 5)
    };
  }

  function runFitAnalysis() {
    const text = dom.projectDescInput.value;
    const analysis = analyzeProjectText(text);

    if (analysis.isEmptyInput) {
      dom.analyzerMatchedCount.textContent = "請輸入專案描述或點選上方快速範例，目前顯示通用推薦基準。";
    } else if (analysis.allMatchedKeywords.length > 0) {
      dom.analyzerMatchedCount.textContent = `已偵測 ${analysis.allMatchedKeywords.length} 組關鍵需求詞彙並完成全部 ${PROJECTS.length} 個專案評分`;
    } else {
      dom.analyzerMatchedCount.textContent = `已依據加權維度與綜合能力完成全部 ${PROJECTS.length} 個專案評分`;
    }

    renderAnalyzerDimChart(analysis);
    renderAnalyzerTop5Chart(analysis.top5);
    renderAnalyzerTop5List(analysis.top5);
  }

  function renderAnalyzerDimChart(analysis) {
    const { pointAt, gridPolygons, axisLines, labelAnchor } = buildRadarFrame(165, 128, 82);

    const dataPts = DIMENSIONS.map((dim, i) => {
      const val = Math.max(12, analysis.dimScores[dim.key] || 0) / 100;
      return pointAt(i, val);
    });
    const dataPolygon = dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

    const dataDots = dataPts
      .map(
        (p, i) =>
          `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.6" fill="var(--radar-stroke)" stroke="var(--bg-surface)" stroke-width="1.5"><title>${escapeHtml(DIMENSIONS[i].label)}：${analysis.dimScores[DIMENSIONS[i].key] || 0}</title></circle>`
      )
      .join("");

    const axisLabels = DIMENSIONS.map((dim, i) => {
      const p = pointAt(i, 1.24);
      const score = analysis.dimScores[dim.key] || 0;
      return `
        <text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="${labelAnchor(p)}" dominant-baseline="middle" fill="var(--text-secondary)" font-size="10.5" font-weight="600">
          ${escapeHtml(dim.shortLabel)} <tspan fill="var(--text-primary)" class="font-mono-num">${score}</tspan>
        </text>`;
    }).join("");

    const orderedScores = DIMENSIONS.map((dim) => ({
      ...dim,
      score: analysis.dimScores[dim.key] || 0,
      boosted: state.boostedDimensions.has(dim.key)
    })).sort((a, b) => b.score - a.score);

    dom.analyzerDimChart.innerHTML = `
      <div class="grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
        <div class="sm:col-span-7">
          <svg viewBox="0 0 330 256" class="mx-auto w-full max-w-[330px]" role="img" aria-label="七維專案需求雷達圖">
            ${gridPolygons}
            ${axisLines}
            <polygon points="${dataPolygon}" fill="var(--radar-fill)" stroke="var(--radar-stroke)" stroke-width="2" stroke-linejoin="round"></polygon>
            ${dataDots}
            ${axisLabels}
          </svg>
        </div>
        <div class="space-y-1.5 sm:col-span-5">
          ${orderedScores
            .map((d) => {
              const barColor = d.score >= 60 ? "var(--accent-primary)" : d.score >= 30 ? "var(--accent-sky)" : "var(--text-muted)";
              return `
                <div>
                  <div class="mb-0.5 flex items-center justify-between text-[11px]">
                    <span class="truncate font-medium text-main">${escapeHtml(d.shortLabel)}${d.boosted ? " ★" : ""}</span>
                    <span class="font-mono-num font-semibold text-sub">${d.score}</span>
                  </div>
                  <div class="heat-track h-1.5 w-full">
                    <div class="h-full rounded-full" style="width: ${Math.max(4, d.score)}%; background-color: ${barColor};"></div>
                  </div>
                </div>`;
            })
            .join("")}
        </div>
      </div>
    `;

    if (analysis.allMatchedKeywords.length > 0) {
      dom.analyzerKeywordHits.innerHTML =
        `<span class="mr-1 text-[11px] font-semibold text-muted self-center">命中訊號：</span>` +
        analysis.allMatchedKeywords
          .map(
            (kw) =>
              `<span class="badge-focus rounded-md px-2 py-0.5 text-[11px] font-medium">${escapeHtml(kw)}</span>`
          )
          .join("");
    } else {
      dom.analyzerKeywordHits.innerHTML = `<span class="text-xs text-muted">提示：輸入包含「資安、影片、Token、本機、圖表、爬蟲、會議、多代理」等關鍵詞可獲得更精準的權重解析。</span>`;
    }
  }

  function renderAnalyzerTop5Chart(top5) {
    const barHeight = 28;
    const rowGap = 16;
    const topPad = 8;
    const svgHeight = topPad + top5.length * (barHeight + rowGap);

    const rowsSvg = top5
      .map((item, idx) => {
        const y = topPad + idx * (barHeight + rowGap);
        const widthPct = Math.max(18, item.score);
        const color = idx === 0 ? "#10b981" : idx === 1 ? "#14b8a6" : idx === 2 ? "#0ea5e9" : "#f59e0b";

        return `
          <g class="cursor-pointer" data-open-modal="${escapeHtml(item.project.id)}">
            <text x="0" y="${y + 11}" fill="var(--text-primary)" font-size="12" font-weight="600">
              #${idx + 1} ${escapeHtml(item.project.name)}
            </text>
            <text x="420" y="${y + 11}" text-anchor="end" fill="var(--text-primary)" font-size="12" font-weight="700" class="font-mono-num">
              ${item.score}%
            </text>
            <rect x="0" y="${y + 18}" width="420" height="8" rx="4" fill="var(--chart-track)"></rect>
            <rect x="0" y="${y + 18}" width="${(420 * widthPct) / 100}" height="8" rx="4" fill="${color}"></rect>
          </g>`;
      })
      .join("");

    dom.analyzerTop5Chart.innerHTML = `
      <svg viewBox="0 0 420 ${svgHeight}" class="w-full h-auto" role="img" aria-label="Top 5 專案推薦適配度條形圖">
        ${rowsSvg}
      </svg>
    `;
  }

  function renderAnalyzerTop5List(top5) {
    dom.analyzerTop5List.innerHTML = top5
      .map((item, idx) => {
        const p = item.project;
        const catClass = getCategoryBadgeClass(p.category);
        const dimPills = item.strongDims
          .map(
            (d) =>
              `<span class="badge-focus rounded-md px-2 py-0.5 text-[11px] font-medium">${escapeHtml(d.label)}</span>`
          )
          .join("");

        return `
          <div class="surface-elevated animate-fade-rise rounded-xl p-5" style="animation-delay: ${idx * 40}ms;">
            <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div class="flex min-w-0 items-start gap-3">
                ${renderAvatarHtml(p, "h-11 w-11")}
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono-num inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold" style="color: var(--on-accent); background-color: ${idx === 0 ? "var(--accent-primary)" : "var(--accent-sky-solid)"};">
                      ${idx + 1}
                    </span>
                    <h4 class="text-base font-bold text-main">${escapeHtml(p.name)}</h4>
                    <span class="${catClass} rounded-md px-2 py-0.5 text-[11px] font-semibold">${escapeHtml(p.category)}</span>
                    <span class="badge-domain rounded-md px-2 py-0.5 text-[11px] font-medium">${escapeHtml(p.domain)}</span>
                    ${p.license ? `<span class="health-pill ${getLicensePillClass(p.licenseTier)}">${escapeHtml(p.license)}</span>` : ""}
                  </div>
                  <div class="mt-2 flex flex-wrap items-center gap-1.5">
                    ${dimPills}
                    <span class="font-mono-num text-[11px] text-muted">★ ${escapeHtml(p.starsDisplay)}</span>
                    ${typeof p.forkRatio === "number" ? `<span class="font-mono-num text-[11px] text-muted">· ⑂ ${p.forkRatio}%</span>` : ""}
                  </div>
                </div>
              </div>

              <div class="flex shrink-0 items-center gap-3">
                <div class="text-right">
                  <div class="text-[11px] text-muted">適配分數</div>
                  <div class="font-mono-num text-xl font-extrabold" style="color: var(--accent-primary-text);">${item.score}%</div>
                </div>
              </div>
            </div>

            <div class="mt-4 grid grid-cols-1 gap-3 border-t border-hairline pt-3.5 md:grid-cols-2">
              <div>
                <div class="text-xs font-bold text-main">為什麼適合</div>
                <p class="mt-1 text-xs leading-relaxed text-sub sm:text-[13px]">${escapeHtml(item.tailoredWhy)}</p>
              </div>
              <div>
                <div class="text-xs font-bold" style="color: var(--accent-primary-text);">建議的第一步</div>
                <p class="mt-1 text-xs leading-relaxed text-main sm:text-[13px]">${escapeHtml(p.firstStep)}</p>
              </div>
            </div>

            <div class="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                data-toggle-compare="${escapeHtml(p.id)}"
                aria-pressed="${state.compareIds.includes(p.id)}"
                class="btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold"
              >
                加入並排對比
              </button>
              <button
                type="button"
                data-open-modal="${escapeHtml(p.id)}"
                class="btn-secondary rounded-lg px-3.5 py-1.5 text-xs font-semibold"
              >
                檢視詳情與檢查點
              </button>
              <a
                href="${escapeHtml(safeUrl(p.url))}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-ghost inline-flex items-center gap-1 rounded-lg border border-hairline px-3.5 py-1.5 text-xs font-semibold"
              >
                <span>前往 GitHub</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7"></path>
                  <path d="M7 7h10v10"></path>
                </svg>
              </a>
            </div>
          </div>`;
      })
      .join("");
  }

  /* ==========================================================================
     Event Listeners & Initialization
     ========================================================================== */
  function bindDelegatedEvents() {
    // Open the detail modal from any rendered card, chart row or Top 5 entry
    [dom.starsBarSvg, dom.projectGrid, dom.analyzerTop5Chart, dom.analyzerTop5List].forEach((container) => {
      delegate(container, "click", "[data-open-modal]", (el) => openModal(el.getAttribute("data-open-modal")));
    });

    delegate(dom.spotlightGrid, "click", "[data-spotlight-open]", (el) => openModal(el.getAttribute("data-spotlight-open")));
    delegate(dom.spotlightGrid, "keydown", "[data-spotlight-open]", (el, e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(el.getAttribute("data-spotlight-open"));
      }
    });

    delegate(dom.domainDonutSvg, "click", "[data-domain-slice]", (el) => toggleDomainFromChart(el.getAttribute("data-domain-slice")));
    delegate(dom.domainLegendList, "click", "[data-domain-legend]", (el) => toggleDomainFromChart(el.getAttribute("data-domain-legend")));

    delegate(dom.categoryFilters, "click", "[data-category]", (el) => {
      state.category = el.getAttribute("data-category");
      renderAllProjectViews();
    });
    delegate(dom.domainFilters, "click", "[data-domain]", (el) => {
      state.domain = el.getAttribute("data-domain");
      renderAllProjectViews();
    });

    delegate(dom.projectGrid, "click", "[data-toggle-star]", (el) => toggleShortlist(el.getAttribute("data-toggle-star")));
    delegate(dom.projectGrid, "click", "[data-toggle-compare]", (el) => toggleCompare(el.getAttribute("data-toggle-compare")));
    delegate(dom.compareDockChips, "click", "[data-remove-compare]", (el) => toggleCompare(el.getAttribute("data-remove-compare")));
    delegate(dom.analyzerTop5List, "click", "[data-toggle-compare]", (el) => {
      toggleCompare(el.getAttribute("data-toggle-compare"));
      showToast("已更新並排對比清單（見畫面下方對比列）");
    });

    delegate(dom.presetButtons, "click", "[data-preset-id]", (el) => {
      const preset = ANALYZER_PRESETS.find((p) => p.id === el.getAttribute("data-preset-id"));
      if (!preset) return;
      state.selectedPresetId = preset.id;
      dom.projectDescInput.value = preset.description;
      updatePresetStyles();
      dom.analyzerModeBadge.textContent = `範例模式：${preset.label}`;
      runFitAnalysis();
    });
    delegate(dom.dimensionBoostChips, "click", "[data-boost-dim]", (el) => {
      const key = el.getAttribute("data-boost-dim");
      if (state.boostedDimensions.has(key)) {
        state.boostedDimensions.delete(key);
      } else {
        state.boostedDimensions.add(key);
      }
      renderBoostChips();
      runFitAnalysis();
    });

    delegate(dom.modalBody, "change", "[data-checkpoint-idx]", (el) => {
      const project = getProject(state.activeModalProjectId);
      if (!project) return;
      const idx = Number(el.getAttribute("data-checkpoint-idx"));
      if (!state.checkpoints[project.id]) state.checkpoints[project.id] = {};
      state.checkpoints[project.id][idx] = el.checked;
      saveCheckpoints();
      updateCheckpointProgress(project, el);
    });
  }

  function bindEvents() {
    bindDelegatedEvents();

    dom.themeToggle.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    dom.chartTabDomain.addEventListener("click", () => {
      state.heroChartTab = "domain";
      updateHeroChartTabs();
    });
    dom.chartTabStars.addEventListener("click", () => {
      state.heroChartTab = "stars";
      updateHeroChartTabs();
    });
    [dom.chartTabDomain, dom.chartTabStars].forEach((tab) => {
      tab.addEventListener("keydown", (e) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        state.heroChartTab = state.heroChartTab === "domain" ? "stars" : "domain";
        if (e.key === "Home") state.heroChartTab = "domain";
        if (e.key === "End") state.heroChartTab = "stars";
        updateHeroChartTabs();
        (state.heroChartTab === "domain" ? dom.chartTabDomain : dom.chartTabStars).focus();
      });
    });

    dom.btnJumpToday.addEventListener("click", () => {
      state.onlyToday = !state.onlyToday;
      state.category = "全部";
      state.domain = "全部領域";
      renderAllProjectViews();
      scrollToSection("radar-wall");
    });

    dom.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderAllProjectViews();
    });

    dom.clearSearchBtn.addEventListener("click", () => {
      state.search = "";
      dom.searchInput.value = "";
      dom.searchInput.focus();
      renderAllProjectViews();
    });

    dom.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderProjectGrid();
    });

    if (dom.filterPermissiveBtn) {
      dom.filterPermissiveBtn.addEventListener("click", () => {
        state.onlyPermissive = !state.onlyPermissive;
        renderAllProjectViews();
      });
    }

    if (dom.filterShortlistBtn) {
      dom.filterShortlistBtn.addEventListener("click", () => {
        state.onlyShortlist = !state.onlyShortlist;
        renderAllProjectViews();
      });
    }

    if (dom.exportShortlistBtn) {
      dom.exportShortlistBtn.addEventListener("click", exportShortlistMarkdown);
    }

    const resetAllFilters = () => {
      state.category = "全部";
      state.domain = "全部領域";
      state.onlyToday = false;
      state.onlyPermissive = false;
      state.onlyShortlist = false;
      state.search = "";
      state.sort = "featured";
      dom.searchInput.value = "";
      dom.sortSelect.value = "featured";
      renderAllProjectViews();
    };
    dom.resetFiltersBtn.addEventListener("click", resetAllFilters);
    dom.emptyResetBtn.addEventListener("click", resetAllFilters);

    // Compare Dock & Modal
    if (dom.compareClearBtn) {
      dom.compareClearBtn.addEventListener("click", () => {
        state.compareIds = [];
        renderCompareDock();
        renderProjectGrid();
      });
    }
    if (dom.compareOpenBtn) {
      dom.compareOpenBtn.addEventListener("click", openCompareModal);
    }
    if (dom.compareCloseBtn) {
      dom.compareCloseBtn.addEventListener("click", closeCompareModal);
    }
    if (dom.compareModal) {
      dom.compareModal.addEventListener("click", (e) => {
        if (e.target === dom.compareModal) closeCompareModal();
      });
    }

    // Analyzer
    dom.projectDescInput.addEventListener("input", () => {
      state.selectedPresetId = null;
      updatePresetStyles();
      dom.analyzerModeBadge.textContent = "自訂專案描述模式";
    });

    dom.runAnalyzerBtn.addEventListener("click", () => {
      runFitAnalysis();
      showToast("已完成專案適配度計算與 Top 5 排序");
    });

    dom.clearAnalyzerBtn.addEventListener("click", () => {
      state.selectedPresetId = null;
      state.boostedDimensions.clear();
      dom.projectDescInput.value = "";
      updatePresetStyles();
      renderBoostChips();
      dom.analyzerModeBadge.textContent = "尚未輸入專案描述";
      runFitAnalysis();
      dom.projectDescInput.focus();
    });

    dom.clearBoostBtn.addEventListener("click", () => {
      state.boostedDimensions.clear();
      renderBoostChips();
      runFitAnalysis();
    });

    // Detail Modal
    dom.modalCloseBtn.addEventListener("click", closeModal);
    dom.modalCloseFooterBtn.addEventListener("click", closeModal);
    dom.modal.addEventListener("click", (e) => {
      if (e.target === dom.modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      const openOverlay = state.compareModalOpen ? dom.compareModal : state.activeModalProjectId ? dom.modal : null;
      if (!openOverlay) return;
      if (e.key === "Escape") {
        if (state.compareModalOpen) closeCompareModal();
        else closeModal();
      } else if (e.key === "Tab") {
        trapFocus(e, openOverlay);
      }
    });

    dom.modalCopyBtn.addEventListener("click", async () => {
      const project = getProject(state.activeModalProjectId);
      if (!project) return;
      try {
        await navigator.clipboard.writeText(project.url);
        showToast(`已複製連結：${project.name}`);
      } catch {
        showToast(project.url);
      }
    });
  }

  function init() {
    initTheme();
    renderHeroStats();
    renderAllProjectViews();
    initAnalyzerControls();
    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
