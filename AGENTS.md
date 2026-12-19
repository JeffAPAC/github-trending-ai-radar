# AGENTS.md — GitHub Trending AI Radar

## Token-Saving Reading Rule
1. Always read `src/data/ai_digest.md` FIRST in a single `view_file` call before reading `src/data/projects.js`.
2. Only inspect `src/data/projects.js` when editing project records, scoring weights, or checkpoints.

## Daily Update Workflow
- Append daily Trending projects using:
  ```bash
  python3 scripts/add-project.py --from-json path/to/daily.json --date YYYY-MM-DD
  ```
- Or rebuild the compact digest after manual edits:
  ```bash
  python3 scripts/add-project.py --rebuild-digest
  ```
- Both `src/data/projects.js` and `src/data/ai_digest.md` stay automatically in sync.

## Architecture Notes
- Pure static single-page web app (`index.html` + `src/styles.css` + `src/data/projects.js` + `src/app.js`) designed for zero-build GitHub Pages deployment.
- No backend or build step required; verify locally via `python3 -m http.server 8080`.
