# GitHub Trending AI Radar

**Every morning, the AI open-source projects rising on GitHub, ranked by how well they fit your own project.**

[![Daily update](https://github.com/JeffAPAC/github-trending-ai-radar/actions/workflows/daily-radar.yml/badge.svg)](https://github.com/JeffAPAC/github-trending-ai-radar/actions/workflows/daily-radar.yml)
[![Tests](https://github.com/JeffAPAC/github-trending-ai-radar/actions/workflows/tests.yml/badge.svg)](https://github.com/JeffAPAC/github-trending-ai-radar/actions/workflows/tests.yml)
[![GitHub stars](https://img.shields.io/github/stars/JeffAPAC/github-trending-ai-radar?style=flat&color=0f7a5c)](https://github.com/JeffAPAC/github-trending-ai-radar/stargazers)

### [Open today's radar](https://jeffapac.github.io/github-trending-ai-radar/) · [中文說明](README.md)

[![The radar: project counts and star totals on the left, a donut chart of AI domains on the right, today's spotlight cards below](docs/screenshot.jpg)](https://jeffapac.github.io/github-trending-ai-radar/)

The page itself is in Traditional Chinese.

## What it does

1. **Collects** AI, agent, MCP and local-inference repositories that are rising on GitHub, skipping archived repos, forks and repos with no description.
2. **Checks** each one: stars, daily and 7-day growth, fork-to-star ratio, license and last push, flagging projects that look actively used or need a license check.
3. **Matches** them to your needs: describe your project and a seven-dimension radar chart ranks the top 5, with why each fits and a first step.

Daily and 7-day growth come only from measured snapshots by Taiwan date; a missing baseline shows as unknown rather than an estimate.

## Make your own

No server, packages or API key needed.

1. Fork this repository.
2. Open **Actions** and enable workflows. GitHub turns schedules off in forks.
3. In **Settings → Pages**, set the source to **GitHub Actions**.
4. Run **Actions → Daily AI Radar Update & GitHub Pages Deploy → Run workflow** once.

Optionally add a `GEMINI_API_KEY` secret and Gemini reads each new project's README to write the analysis. Without it, rule-based templates are used.

## How it works

A GitHub Actions job runs daily at 00:00 UTC, refreshes repository stats with the built-in `GITHUB_TOKEN`, searches for new candidates, writes `src/data/projects.js` and `src/data/ai_digest.md`, commits them and deploys the static site to GitHub Pages. The data pipeline uses the Python standard library only. The page needs no build to run: `src/tailwind.css` is prebuilt and committed. After adding or changing Tailwind classes, run `npm ci && npm run build:css`; CI fails if the CSS is out of date.

```bash
python3 -m http.server 8080
python3 scripts/fetch-daily-trending.py --dry-run
python3 -m unittest discover -s scripts
ruff check .            # lint (pip install ruff)
node --check src/app.js
npm ci && npm run build:css   # only after changing Tailwind classes
```

## Limits

- GitHub often starts scheduled jobs hours late; the page shows the real last update.
- "Trending" is approximated with GitHub search, not the official Trending page.
- Activity labels are rule-based. Read a project's own LICENSE before commercial use.

## Contributing

[Suggest a project](https://github.com/JeffAPAC/github-trending-ai-radar/issues/new?template=suggest-project.yml), [report a bug](https://github.com/JeffAPAC/github-trending-ai-radar/issues/new?template=bug.yml), or see [`CONTRIBUTING.md`](CONTRIBUTING.md). Security issues: [`SECURITY.md`](SECURITY.md).

Related: [WakeBriefing](https://github.com/JeffAPAC/ai-macro-intel-briefing), an overnight markets and AI news brief for Taiwan.

## License

[MIT](LICENSE). Each project listed on the radar has its own license; check its LICENSE before use.
