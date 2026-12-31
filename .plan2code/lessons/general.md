# General

### Compare `git diff --stat` with `--ignore-all-space` after any scripted edit.
- Kind: correction
- About: tests/integration/bannerWorkflow.test.js
- Why: sed rewrote a whole test file from CRLF to LF; compare `git diff --stat` with `--ignore-all-space` after a scripted edit.
- Noted: 2026-12-30, Failure log

### Count line endings with Node (`(s.match(/\r\n/g)||[]).length`), not `grep -c $'\r$'` in Git Bash.
- Kind: correction
- About: src/core/printBanner.js
- Why: grep reported every line of an LF-only file as CRLF.
- Noted: 2026-12-30, Failure log

### Edit CRLF files with the Edit tool or a Node script that keeps `\r\n`, never `sed -i` in Git Bash: it rewrote `tests/integration/bannerWorkflow.test.js` from CRLF to LF, a whole-file diff.
- Kind: correction
- About: tests/integration/bannerWorkflow.test.js
- Why: sed rewrote a whole test file from CRLF to LF; compare `git diff --stat` with `--ignore-all-space` after a scripted edit.
- Noted: 2026-12-30, Failure log

### If `git diff --stat` is far larger than your change, compare with `--ignore-all-space`, restore the file and re-apply the edit byte-preserving.
- Kind: correction
- About: src/settings/tabs/settingsTabAPISettings.js
- Why: Some files mix CRLF and LF in their git blob, so an ordinary edit rewrites every line ending.
- Noted: 2026-12-30, Failure log

### Open a settings tab with `openPluginSettings()` or `openCommunityPluginsSettings()`, never `document.querySelectorAll` on the sidebar.
- Kind: correction
- About: src/utils/openSettings.js
- Why: Settings can live in their own window, so the click silently lands nowhere.
- Noted: 2026-12-30, Failure log

### Run `npm ci --dry-run` after any dependency change and before tagging.
- Kind: correction
- About: package.json
- Why: `npm install` tolerates an invalid peer, but the release workflow's `npm ci` fails with ERESOLVE.
- Noted: 2026-12-30, Failure log

### Since Obsidian 1.16.2, showing backlinks in the document makes .cm-sizer position: relative in editing view, so check absolutely positioned banner pieces with it on and off.
- Kind: how-it-works
- About: styles.css, src/core/bannerManager.js
- Noted: 2026-12-30, diagnose
