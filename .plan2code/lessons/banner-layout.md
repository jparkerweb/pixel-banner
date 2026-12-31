# Banner layout
Paths: styles.css, src/core/**

### Flatten a frontmatter value before testing it as text in the post processor.
- Kind: correction
- About: src/core/bannerManager.js, src/utils/frontmatterUtils.js
- Why: An unquoted `[[x.png]]` arrives as a nested array, so `icon-image: [[x.png]]` looked empty and got no icon-only header or PDF icon.
- Noted: 2026-12-30, Failure log

### Insert plugin elements into a sizer with `insertPersistentElement`, in front of Obsidian's children, never `appendChild`.
- Kind: correction
- About: src/core/bannerManager.js
- Why: A trailing absolutely positioned element breaks heading fold in reading view (issue #315); only long notes show it.
- Noted: 2026-12-30, Failure log

### Keep the unit inside every `--pixel-banner-icon-*` value (`px`, `%`, `deg`) and never multiply one in CSS; only the unitless `--pixel-banner-icon-x-ratio` is made for that.
- Kind: correction
- About: styles.css, src/core/headerMode.js
- Why: `calc(var(...) * 1px)` was invalid and only worked while inline styles on the overlay hid it.
- Noted: 2026-12-30, Failure log, checked 2026-12-30

### Load a vault video with `crossOrigin = 'anonymous'` (`setBannerVideoSource()`) before drawing it on a canvas.
- Kind: correction
- About: src/core/bannerManager.js
- Why: `app://<hash>/` is another origin than `app://obsidian.md`, so the video taints the canvas otherwise.
- Noted: 2026-12-30, Failure log

### Look up a main pane's sizers through its own views, as `getMainSizers()` does, never `contentEl.querySelector('.markdown-preview-sizer')`.
- Kind: correction
- About: src/core/bannerManager.js
- Why: A live preview embed has its own preview sizer, so the icon-only overlay landed in an embedded note.
- Noted: 2026-12-30, Failure log

### Move the banner image on phones with `top`, never `translate` or a margin, and check a phone layout fix under a theme too.
- Kind: correction
- About: styles.css
- Why: Themes such as Baseline set the same `top`, so an offset that adds to it doubled the gap above the banner (issue #347).
- Noted: 2026-12-30, Failure log

### Tell Live Preview from Reading with `view.getMode()` plus `view.getState().source`: Reading is `preview`; `source:false` is Live Preview, `source:true` raw Source.
- Kind: correction
- About: src/core/domManager.js
- Why: A `=== 'preview'` guard silently skips Live Preview (issue #346).
- Noted: 2026-12-30, Failure log

### Test for an embed root with `isEmbedRoot()`, `EMBED_ROOT_SELECTOR` or `isCanvasCardRoot()`, never `internal-embed` alone.
- Kind: correction
- About: src/core/headerMode.js
- Why: A Canvas note card's root is `.canvas-node-content.markdown-embed` (issue #329).
- Noted: 2026-12-30, Failure log

### When an embed turns icon-only, write `--pixel-banner-content-start` and `--pixel-banner-embed-min-height` on its `.markdown-preview-view` as well as the embed root.
- Kind: correction
- About: src/core/bannerManager.js
- Why: A banner render sets both, and the inner values shadow the root's.
- Noted: 2026-12-30, Failure log
