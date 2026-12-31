# AGENTS.md

This file provides guidance to AI coding agents like Claude Code (claude.ai/code), Cursor AI, Codex, Gemini CLI, GitHub Copilot, and other AI coding assistants when working with code in this repository.

## Project Overview

Pixel Banner is an Obsidian plugin that adds customizable banner images to notes. It supports AI-generated banners via Pixel Banner Plus, local images/videos, and integrations with Pexels, Pixabay, Flickr, and Unsplash APIs.

- **Language**: JavaScript (no TypeScript)
- **Target**: Obsidian 1.6.0+
- **Bundler**: esbuild (ES2018)
- **No linting/formatting tools** - maintain consistent style manually

## How to Use This File

This file is an index. Each section below has a short summary; open the linked `.agents-docs/` file only when your task touches that area. Sections short enough to read every time stay inline here.

**Lessons:** before changing code here, read `.plan2code/lessons/general.md`, then each other file in that folder whose `Paths:` line (line 2) covers a file you will change. Skip any that do not exist. Follow them as project rules; where one disagrees with this file, this file wins, and where one no longer matches the code, trust the code and say so. Plan2Code skills load these themselves.

## Essential Commands

`npm run test-build` is the primary dev command (builds and copies to the test vault); `npx vitest run` runs the suite once (`npm test` stays in watch mode); `npx vitest run <file>` or `-t "<name>"` narrows it. Commits run the full suite via a Husky pre-commit hook.

Details: [Essential Commands](./.agents-docs/AGENTS-essential-commands.md)

## Architecture

Entry is `src/core/pixelBannerPlugin.js`, a thin class that binds module functions; `eventHandler.js` reacts to workspace events, `bannerManager.js` resolves banners (`addPixelBanner()`, `updateBanner()`), `domManager.js` runs the DOM observers, `headerMode.js` decides a note's header (banner, icon-only or none) and holds the icon layout and banner width helpers, `bannerUtils.js:getInputType()` classifies frontmatter input (path, wiki link, markdown image, URL, file://, keyword), `cacheHelpers.js` caches images, `fieldRegistry.js` holds every frontmatter field's names, value chain and write rule, and `printBanner.js` adds the banner to Export to PDF renders synchronously. Covers the delegator pattern, input resolution order, DOM persistence, Export to PDF, the confetti subsystem, the release notes pipeline, modals, services and a key-files table. Before changing banner insertion or cleanup, read `OBSIDIAN_DOM_LIFECYCLE.md`.

Details: [Architecture](./.agents-docs/AGENTS-architecture.md)

## Testing

Vitest with happy-dom; tests in `tests/unit/` and `tests/integration/`; `obsidian` and `virtual:release-notes` are aliased to mocks in `tests/mocks/`.

Details: [Testing](./.agents-docs/AGENTS-testing.md)

## Live UI Testing

Drive a running Obsidian through the official Obsidian CLI to verify changes for real: build, reload the plugin, check errors, inspect DOM, take screenshots, send real mouse clicks over CDP. The plugin id is `pexels-banner`, and always pass `vault=pixel-banner-example`.

Details: [Live UI Testing](./.agents-docs/AGENTS-live-ui-testing.md)

## Adding New Features

Step lists for adding a new image provider and a new Image Property Format, naming every file to touch.

Details: [Adding New Features](./.agents-docs/AGENTS-adding-new-features.md)

## Required Updates When Modifying Code

1. **Always update `inventory.md`** when modifying files
2. **Update `UPDATE.md`** for user-facing changes (shown in plugin UI)
3. **Update `CHANGELOG.md`** for technical changes
4. Test in `.vault/pixel-banner-example/` before committing

## Code Style

- camelCase for variables/functions
- PascalCase for classes/components
- Ensure desktop and mobile Obsidian compatibility
- Console logs acceptable during development
- Before settings UI, DOM construction, lifecycle, vault or networking work, check `OBSIDIAN_DEVELOPMENT_STANDARDS.md` (repo root); its [REQUIRED] items are what the Obsidian review team enforces

## Debugging

- Obsidian Developer Tools: Ctrl+Shift+I
- Banner issues: Check `bannerManager.js`
- Banner disappears or flickers: Check `domManager.js` observers and the `setChildrenInPlace` override in `bannerManager.js` (see `OBSIDIAN_DOM_LIFECYCLE.md`)
- Path resolution issues: Check `bannerUtils.js:getInputType()`

## Release Process

1. Update version in `manifest.json` and `package.json`. Any version bump, a CHANGELOG renumber included, sets the same number in `CHANGELOG.md`, the `UPDATE.md` heading, `package.json` and `manifest.json` together
2. Update `CHANGELOG.md` (technical) and `UPDATE.md` (user-facing)
3. Update `inventory.md` if files changed
4. Run `npm run build` (bundle only; `npm run build-vault` also copies to the test vault and zips it)
5. Test in `.vault` environment
6. Commit and push the version bump, then push the tag: `git tag <version> && git push origin <version>` (the tag equals the manifest version, no leading `v`). `.github/workflows/release.yml` builds, attests `main.js`, `manifest.json` and `styles.css`, and publishes the GitHub release; it fails when the tag differs from `manifest.json` or `package.json`
7. Publish releases only through that workflow so the assets carry attestations. Do not run `/ai-assist-git-publish` for the same tag: it would create a second release without attestations. Check an asset with `gh attestation verify main.js --repo jparkerweb/pixel-banner`

A step-by-step walkthrough of this process lives in the local skill `.claude/skills/pixel-banner-release/` (gitignored, so it exists only on the maintainer's machine).

## Keeping this file current

During a Plan2Code skill run, mistakes are offered as lessons at the end of the run, not written here. Outside a skill run, add one line to the failure log as before.

The `Failure log` section below is a recording of mistakes made by previous AI Agents while working with this code base.

When you make a mistake, get corrected, or discover something about this codebase that wasn't written down:

1. Add one line to the `Failure log` below, in the imperative, describing the correct behaviour.
2. Keep it specific to this repo. General advice belongs nowhere.
3. If this fix is a workflow rather than a rule, put it in `.claude/skills/` and link it from here.
4. Include the change in the same commit and mention it in your summary.

## Failure log

- Reload the plugin through the app API (`obsidian vault=pixel-banner-example eval code="(async()=>{await app.plugins.disablePlugin('pexels-banner');await app.plugins.enablePlugin('pexels-banner')})()"`): `obsidian plugin:reload`, `plugin:disable` and `plugin:enable` exit 127 without doing anything, so check a new method exists on `app.plugins.plugins['pexels-banner']` before trusting a live check. (kept in the log)
- Keep the Obsidian window on screen during live confetti checks: a covered window reports `document.hidden`, effects pause by design and Chromium stops animation frames, so nothing draws. (kept in the log)
- Take live screenshots with `%LOCALAPPDATA%\Programs\Obsidian\Obsidian.com vault=pixel-banner-example dev:screenshot path=<absolute Windows path>`: the `obsidian` shim on PATH exits 127 for `dev:screenshot` too, and paths inside the agent scratchpad are reported written but never land, so write to a plain `%TEMP%` folder. (kept in the log)
- Restart Obsidian (or clear the inline style) before a live check of confetti container styling: a plugin reload keeps inline styles the previous build set on open panes, such as the old `position: relative` on `.view-content`. (kept in the log)
- Call `dev:cdp` through `%LOCALAPPDATA%\Programs\Obsidian\Obsidian.com vault=pixel-banner-example`: the `obsidian` shim exits 127 for it, as for `dev:screenshot`. (kept in the log)
- Do not expect `obsidian eval` to await a promise: it prints nothing for async code, so store results on `window` and read them back with a second synchronous `eval`. (kept in the log)
- Expect `app.emulateMobile(true|false)` to reload the window: anything injected with `eval` is gone afterwards. (kept in the log)
- Wait at least 3s after an editor edit before checking metadata-driven behaviour (confetti restarts, lastFrontmatter): edits reach the metadata cache only after Obsidian's ~2s save. (kept in the log)
- Get the phone layout (`is-phone`, floating header, `--view-top-spacing-markdown` scroller padding) with `dev:mobile on` followed by `dev:cdp method=Emulation.setDeviceMetricsOverride params='{"width":393,"height":852,"deviceScaleFactor":1,"mobile":true}'`: `dev:mobile on` alone emulates a tablet. Undo with `Emulation.clearDeviceMetricsOverride` and `dev:mobile off`. (kept in the log)
- Test startup behaviour with `eval code="app.commands.executeCommandById('app:reload')"` (reloads only the test vault window, unlike killing Obsidian) and record diagnostics in a `window` array read back afterwards: `dev:console` is empty after a reload. Debounces keyed by file path miss a note re-opened in a new view (Homepage plugin, issue #333), so key them by view. (kept in the log)
- Check `document.hidden` before a live reading view or hover popover check: a covered window renders an empty reading view and opens no popovers. Bring it forward with `eval code="(()=>{const w=require('@electron/remote').getCurrentWindow();w.show();w.focus();w.moveTop()})()"`. (kept in the log)
- Read plugin errors in a live check with `dev:debug on` then `dev:console level=error`: a `console.error` hook installed through `eval` never sees the plugin's own calls, and `dev:errors` lists only uncaught exceptions. Never leave accessors defined on a banner element's `style` after a trace: `updateBanner` writes `style.backgroundImage` and fails on them. (kept in the log)
- Stub the Export to PDF save dialog before every export and keep a reference on `window` (`window.__dlg=require('@electron/remote').dialog; __dlg.showSaveDialog=async()=>({canceled:false,filePath:'<%TEMP% path>'})`): the remote module caches that proxy weakly, a stub applied once is lost when it is collected, and the person at the machine gets real Save As dialogs. Click the **Export to PDF** button of the last `.modal-container`, and set `app.vault.setConfig('pdfExportSettings', …)` back if you toggled *Include file name as title*. (kept in the log)
- Capture the print render with a post processor registered on the plugin (`plugin.registerMarkdownPostProcessor((el,ctx)=>{const p=ctx.containerEl.closest('.print');if(p)window.__printRoot=p})`) and read `__printRoot` after the export: the print window is gone by then, so `ownerDocument.defaultView` is `null` (no `getComputedStyle`), and `require('obsidian')` is not available in `eval`. A plugin reload removes the processor. (kept in the log)
- Read the settings UI from `app.setting.win.document` in a live check: this Obsidian build opens settings in its own window, so `document.querySelector('.mod-settings')` finds nothing and `app.setting.containerEl.isConnected` is `false`. (kept in the log)
- Emulate the OS reduce-motion preference in a live check with `Obsidian.com vault=pixel-banner-example dev:cdp method=Emulation.setEmulatedMedia params='{"features":[{"name":"prefers-reduced-motion","value":"reduce"}]}'`, and clear it afterwards with `"value":""`. (kept in the log)
- Test a broken banner with a broken link (`banner: "[[missing.jpg]]"`), not a missing plain path: `getInputType()` reads `missing/x.jpg` as a keyword and fetches a stock image. (kept in the log)
