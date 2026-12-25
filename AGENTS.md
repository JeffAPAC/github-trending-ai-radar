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
  All mapped IDs are persisted in the local, gitignored `scripts/drive_manifest.json` (see below).

## Live URLs & Google Drive IDs
- **Live GitHub Pages**: `https://jeffapac.github.io/github-trending-ai-radar/`
- **GitHub Repository**: `JeffAPAC/github-trending-ai-radar`
- **Google Drive folder and file IDs are NOT kept in this public repo.** They live only in the local, gitignored `scripts/drive_manifest.json`. Never commit that file or paste its IDs into any tracked file.
- If `scripts/drive_manifest.json` is missing on a machine that synced before, restore it from git history before syncing, otherwise a sync would create a second set of Drive files and break the NotebookLM links:
  ```bash
  git show "$(git log -1 --format=%H --diff-filter=D -- scripts/drive_manifest.json)^:scripts/drive_manifest.json" > scripts/drive_manifest.json
  ```
  `export_ai_pack.py --sync-drive` refuses to run without the manifest; only pass `--init-drive` for a genuinely first-time setup.

## Architecture Notes
- Pure static single-page web app (`index.html` + `src/styles.css` + `src/tailwind.css` + `src/data/projects.js` + `src/app.js`) deployed to GitHub Pages as-is.
- `src/tailwind.css` is prebuilt with the Tailwind CLI (pinned 3.4.17 in `package.json`) and committed. If you add or change Tailwind classes in `index.html`, `404.html` or `src/app.js`, run `npm ci && npm run build:css` and commit the CSS; the Tests workflow fails when it is stale. Write classes as complete strings (no string concatenation). It loads after `styles.css` so utilities win ties, matching the old Play CDN order. The daily data job never needs a rebuild.
- Verify locally via `python3 -m http.server 8080`.
