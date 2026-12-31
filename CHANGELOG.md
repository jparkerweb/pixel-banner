# Changelog

All notable changes to the Pixel Banner plugin will be documented in this file.

### v3.8.1 - 2026-12-30
#### 🐛 Fixed
- **Banner inset in editing view while backlinks show in the note** (issue #350): Obsidian 1.16.2 gives `.cm-sizer.has-backlinks` `position: relative`, so the banner, the icon and the top-left buttons were placed from the text column instead of the scroller: a gap above and beside the banner as wide as the note margins, or the readable line width with *Readable line length* on
  - New `watchSizerOffset()` (`domManager.js`), called by `updateBanner()` for every main pane and by `handleLayoutChange()` (`eventHandler.js`) for panes moved to another window, watches the editing view's sizer and scroller and writes `--pixel-banner-sizer-left`, `--pixel-banner-sizer-top` and `--pixel-banner-scroller-width` on the sizer; `onunload()` disconnects that observer. Notes without a banner or icon are measured too, since their flag button sits in the sizer, and the observer comes from the pane's own window, because the main window's never fires in a pop-out
  - New `.cm-sizer.has-backlinks` rules in `styles.css` undo the offset. The sizer stays positioned, because Obsidian places the backlinks' click area against it
  - `getIconLayoutVars()` (`headerMode.js`) also writes `--pixel-banner-icon-x-ratio`, the icon's x position without a unit
  - The top-left buttons animate only `opacity` and `transform` instead of every property, so they do not slide when backlinks are toggled
  - Verified live on Obsidian 1.16.2, backlinks on and off: readable line length on and off, banner gap, a maximum width, a resized pane, an icon-only note, the phone layout, a note opened with backlinks on, a note without a banner, a video banner, raw Source mode, pop-out windows, the Minimal and Baseline styles. Tests in `domManager.test.js`, `bannerManager.updateBanner.test.js`, `eventHandler.test.js`, `headerMode.test.js`, `bannerManager.applyBannerSettings.test.js` and `pluginLifecycle.test.js`

### v3.8.0 - 2026-12-12
#### ✨ Added
- **Banners in Canvas note cards** (issue #329): a note placed on a Canvas now shows its banner, its icon, or its icon-only header, as an embedded note does
  - Cause: a card's root is `.canvas-node-content.markdown-embed` (no `internal-embed`), and the markdown post processor receives the card's `.markdown-preview-sizer` as `ctx.containerEl`, so its `markdown-preview-view` check returned early and nothing was drawn
  - New `EMBED_ROOT_SELECTOR`, `isEmbedRoot()` and `isCanvasCardRoot()` in `headerMode.js` name both embed roots; `addPixelBanner()`, `updateBanner()` and `applyBannerSettings()` in `bannerManager.js` use them instead of checking `internal-embed`
  - The post processor in `pixelBannerPlugin.js` finds the nearest embed root and, when it is a card, calls `updateBanner()` with the card root as the stand-in view's `contentEl`. Only the nearest root counts, so a note embedded inside a card is not taken for the card
  - A card renders the headers of the notes embedded in it, as a pane does: no pane pass reaches them
  - Cards follow *Hide embedded note banners* and its folder and frontmatter overrides; the hide rules in `domManager.js` and the embed min-height, padding and pusher rules in `styles.css` also match `.canvas-node-content.markdown-embed`
  - While a card is being edited it shows Obsidian's own editor without a banner; the banner comes back when editing ends
  - Verified live on a test canvas: banners, an emoji icon on a banner, icon-only and broken-banner cards, a note embedded inside a card, a plain text card untouched, the hide setting on and off, editing a card. Tests in `tests/unit/core/headerMode.test.js`, `tests/unit/core/bannerManager.embed.test.js` and `tests/integration/bannerWorkflow.test.js`

### v3.7.5 - 2026-12-12
#### 🐛 Fixed
- **Banner shrunk to the text column in the Minimal theme** (issue #334): Minimal sizes every `.markdown-preview-view.is-readable-line-width .markdown-preview-sizer > div` to the line width with `margin-inline: ... !important`, and the banner is a direct `div` child of the sizer, so it lost its full width
  - New `styles.css` rule for `.markdown-preview-view .markdown-preview-sizer > div.pixel-banner-image.pixel-banner-image` and the same under `.markdown-source-view .cm-sizer`: `width: unset`, `max-width: var(--pixel-banner-max-width, unset)` and `margin: var(--pixel-banner-alignment, 0 auto) !important`. The doubled class outranks Minimal's (0,3,1) selector; the one new `!important` (29 declarations in `styles.css` now) beats Minimal's `!important` margin
  - Verified live with Minimal 9.1.4's CSS: Reading view and Live Preview back to full width, *Match readable line length* still caps the banner, embedded banners still fill their embed. Test in `tests/unit/core/bannerManager.applyBannerSettings.test.js`
- **Blank gap above the banner on phones with some themes** (issue #347): Baseline (and other themes) already move `.pixel-banner-image` below the phone's floating header with `top: var(--view-top-spacing-markdown)`, and the 3.7.0 phone rule (issue #335) added `translate` by the same amount, so the banner landed one header height too low (238 px instead of 119 px on a 393 px wide phone layout) and the icon sat mid-banner
  - The phone rule in `styles.css` now moves the banner image with `top: var(--view-top-spacing-markdown, 0px)`, so a theme that sets the same `top` lands on the same value; `.banner-icon-overlay` and the top-left buttons keep `translate`, since they have their own `top` and themes leave them alone
  - Verified live in the phone layout with Baseline 4.1.2 and the default theme, Reading and Live Preview: banner at 119 px, icon on the banner's bottom edge. Tests (`phone header offset`) in `tests/unit/core/bannerManager.applyBannerSettings.test.js`

### v3.7.4 - 2026-11-04
#### 🐛 Fixed
- **Banner properties shown in Live Preview** (issue #346): *Hide Pixel Banner Fields* and *Hide Properties Section* only worked in Reading mode, so Live Preview kept showing `banner`, `banner-x` and `banner-y`
  - `updateFieldVisibility()` (`domManager.js`) no longer returns early unless `getMode() === 'preview'` (it only needs the view's `contentEl`), and `addPixelBanner()` (`bannerManager.js`) calls it whenever `hidePixelBannerFields` is on; the `pixel-banner-hidden-field` and `pixel-banner-hidden-section` rules in `styles.css` were never scoped to Reading mode
  - Both setting descriptions now say "Reading mode and Live Preview"; the 'non-preview mode' test became a Live Preview case in `tests/unit/core/domManager.test.js`

### v3.7.3 - 2026-10-19
#### ✨ Added
- **Icon-only headers** (issues #322, #238): a note with `banner-icon` or `banner-icon-image` and no banner now shows its icon as a compact header, with the content starting below it (`content-start` still wins). A banner path that gives no image falls back to the icon too. Works in reading and editing view, in embedded notes (unless *Hide Embedded Note Banners* is on) and in Export to PDF
  - New `src/core/headerMode.js` (pure, no DOM): `getHeaderMode()` (banner, icon-only or none), `getIconLayoutVars()`, `getIconOnlyContentStart()` (16 px inset and gap, or the note's own content start), `resolveMaxWidth()`, `maxWidthCssValue()` and `resolveHideEmbeddedBanners()`. Tests in `tests/unit/core/headerMode.test.js`
  - `updateBanner()` routes each main pane on its header mode through `clearHeaderLayout()` and `applyIconOnlyLayout()`, and embeds through `applyEmbedIconOnlyLayout()`; only `.view-content` panes get header modes, so the post processor's embed stand-ins keep their old path
  - `addPixelBanner()` now resolves to whether it showed an image (`false` for a broken banner path), which is how a broken banner falls back to the icon
  - Export to PDF: `addPrintBanner()` falls back to `addPrintIconOnly()` (a `div.pixel-banner-print.pixel-banner-print-icon-only` holding the cloned pane icon, in normal flow); the post processor lets notes with an icon and no banner through, but not hover popovers
  - New CSS: `pixel-banner-icon-only` (pane and embed), `pixel-banner-print-icon-only`, `pixel-banner-target-icon-only` and `pixel-banner-banner-only` (the modal), `pixel-banner-setting-inactive`, `pixel-banner-no-position-transition`, and `--pixel-banner-readable-width`
- **Icons and Position, Size, & Style without a banner**: the Select modal's icon buttons and commands work on any note, Position, Size & Style opens for a note with only an icon (banner-only controls hidden), and setting an icon through the emoji modal opens it
  - `hasBannerSource()` and `hasBannerOrIcon()` (`bannerUtils.js`, bound on the plugin) gate the Select modal's icon buttons, the icon commands and Position, Size & Style; `TargetPositionModal` has an icon-only mode (`isIconOnly`, `pixel-banner-target-icon-only` with `pixel-banner-banner-only` on the banner controls), and `EmojiSelectionModal` opens it after an icon is saved on a banner-less note
- **Match readable line length** (issue #267): new global setting (default off) and `banner-max-width: readable` per note, a `readable` checkbox in Position, Size, & Style; the banner then matches the note's text column. A numeric string such as `720px` is now read as 720
  - Setting `bannerMaxWidthReadable` (default false); `banner-max-width: readable` and the toggle resolve to `var(--pixel-banner-readable-width, none)`, defined as `var(--file-line-width)` on readable-width views, so the cap is `none` when Readable line length is off. The slider is disabled and carries `pixel-banner-setting-inactive` while the toggle is on
- **Animate banner position changes** (issue #226): new global setting (default on) to turn off the half second slide when the focal point changes; reduced motion is honoured
  - Setting `bannerPositionTransition` (default true); `applyBannerSettings()` toggles `pixel-banner-no-position-transition` on the banner element, and a `prefers-reduced-motion: reduce` block turns the slide off

#### 🔧 Changed
- **Icon overlay styled by CSS variables only**: the overlay no longer carries inline styles; it reads `--pixel-banner-icon-*` from the view, and an unchanged icon is no longer rebuilt on every update (`shouldUpdateIconOverlay()` compares the state it was built from)
  - The overlay is created per sizer without needing a banner element and inserted with `insertPersistentElement()` (with the `setChildrenInPlace` override installed on icon-only sizers); the `margin-top` rule was `calc(var(--pixel-banner-icon-vertical-offset, 0) * 1px)` on a variable that already carries `px`, which inline styles had hidden, and is now `var(--pixel-banner-icon-vertical-offset, 0px)`
- **Print render** icon variables now written on the `.pixel-banner-print` wrapper, because the cloned overlay has no inline styles

### v3.7.2 - 2026-10-18
#### ✨ Added
- **Popover Banner Max Height** (issue #342): new global setting `popoverBannerMaxHeight` (default 150, 0-1280) in General settings, after *Show Banner in Popover Previews*, with a reset button
  - `capPopoverBannerHeight()` (`bannerManager.js`) caps the height `applyBannerSettings()` writes to `--pixel-banner-height` and `--pixel-banner-icon-start` for a banner inside `.hover-popover`; a banner already shorter is unchanged, other views are unaffected
  - In the popover branch of `addPixelBanner()` the content start is reduced by the height the cap removed (floor 0), so the gap below the banner is kept
  - Tests in `tests/unit/core/bannerManager.applyBannerSettings.test.js`

#### 🔧 Changed
- **Fewer `!important` rules in `styles.css`** (scorecard): 67 down to 26 live declarations
  - 19 unused helper classes (`.display-none`, `.width-100`, `.margin-right-*`, the unused `.margin-top|left|bottom-*` sizes) deleted; the four in use (`.margin-top-0`, `.margin-left-5`, `.margin-bottom-0`, `.cursor-pointer`) are scoped to `.modal` / `.vertical-tab-content` instead of using `!important`
  - 16 banner rules lost `!important` after a live check showed no change in 11 views (reading view, live preview, embeds, hover popover, icon notes) on desktop and the phone layout
  - A dead commented-out rule was deleted; the 26 remaining rules fight an Obsidian rule, an inline style or a theme, or could not be proven removable by a live check (video banners, hover and pane states)
- **Build uses Node built-ins** (scorecard): `builtin-modules` and `fs-extra` removed from `devDependencies`; `scripts/esbuild.config.mjs` and `scripts/copy-build.mjs` use Node's own modules instead
- **`npm run build` is a plain bundle**: it no longer copies to the test vault and zips it; that flow is now `npm run build-vault` (`npm run test-build` is unchanged)
- **README discloses network use and filesystem access**: a new *Network use and privacy* section lists each service the plugin contacts and when, and states that reading an external file is desktop only and read only
- **Tag-triggered release workflow** (`.github/workflows/release.yml`): pushing a version tag builds the plugin, attests `main.js`, `manifest.json` and `styles.css`, and creates the GitHub release with the CHANGELOG section as notes; it fails when the tag differs from `manifest.json` or `package.json`
- **Duplicate `text-wrap` declaration removed** from `styles.css`

#### 🐛 Fixed
- **Plugin Settings button opened the generic Obsidian settings**: this Obsidian build shows settings in its own window, so the sidebar lookup on the main `document` found nothing
  - New `src/utils/openSettings.js` (`openPluginSettings()`, `openCommunityPluginsSettings()`) opens the tab with `app.setting.openTabById()`, falling back to the sidebar entry in `app.setting.win.document`
  - Used by the Pixel Banner modal (Plugin Settings button, Plus account links, update link), the store modal and the General settings update button
  - Tests in `tests/unit/utils/openSettings.test.js`

### v3.7.1 - 2026-10-17
#### ✨ Added
- **Banner in Export to PDF** (issues #298, #323): Obsidian renders the export into a separate, short-lived print document and prints it about a second later, while the async `updateBanner()` path (50 ms timer, then `addPixelBanner()`) resolved at ~2 s, so PDFs came out without a banner or with one laid over the text
  - Print branch in the markdown post processor (`pixelBannerPlugin.js`): `isPrintRender()` (top level `.print > .markdown-preview-view`, not embeds) hands the render to `addPrintBanner()` synchronously and skips `updateBanner()`
  - New `src/core/printBanner.js`: inserts `div.pixel-banner-print` with an `<img>` in normal flow as the container's first child, once per render, from the image the open pane cached (else a direct URL or the vault resource path; keywords print the pane's image only), with the pane's icon cloned and `applyBannerSettings()` for every CSS variable. No fetch, no timers, no writes to the pane's caches; errors are caught so the export always completes
  - Video banners print the frame the pane's video is showing (`grabVideoFrame()`: canvas in the main document, JPEG data URL); no frame or a tainted canvas prints no banner
  - `.print`-scoped rules in `styles.css`: height capped at 40% of the page, crop, radius, fade, icon placement, and the banner title color on the file name title that *Include file name as title* adds (a bare `h1` after the banner, confirmed against a real export)
  - Setting `includeBannerInPdfExport` (default on) with a toggle in General settings
  - Verified with real PDFs from the test vault: local, URL (three exports in a row), keyword, icon, title color, video, no-banner and setting-off notes; both `blob:` and `app://` sources resolve in the print document, and the pane's banner is untouched by an export

#### 🔧 Changed
- **Vault video banners load in CORS mode** (`bannerManager.js`, `setBannerVideoSource()`): a vault video plays from `app://<hash>/...`, another origin than `app://obsidian.md`, so drawing it on a canvas tainted it and the PDF export could not read its frame. Both video branches of `addPixelBanner()` now set `crossOrigin = 'anonymous'` before `src` for `app://` URLs; remote video URLs are unchanged
- **Banner field registry** (`src/core/fieldRegistry.js`, new): one frozen, hand-written table of the 31 frontmatter fields (`id`, `namesKey`, `settingKey`, `folderKey`, `default`, `group` of `banner` / `icon` / `confetti`), guarded by a test that fails when a `custom*Field` in `DEFAULT_SETTINGS` has no entry
  - `getFieldNames` / `getPrimaryName` / `getAllFieldNames`: configured names read live from settings, comma-separated entries split and trimmed
  - `resolveField`: frontmatter, folder override, setting, registry default; `null`, `undefined` and `''` fall through, `0` is a real value, `'true'` / `'false'` become booleans
  - `writeField` / `clearField`: edit the object a `processFrontMatter` callback received; a write goes to the name the note already uses (else the primary name) and removes the field's other names, a clear removes every configured name
- **The five hand-kept field lists replaced**: Properties hiding (`domManager.js`) uses every registry field; the `metadataCache` `changed` and `resolved` refresh checks (`pixelBannerPlugin.js`) and the leaf-change comparison (`eventHandler.js`) use every field outside the `confetti` group; the fifth lived in the dead `postProcessor`, removed with it (below)
- **Value lookups and writers on the registry**: the embed branch, `updateBanner` and `applyBannerSettings` (`bannerManager.js`) and the icon state in `handleActiveLeafChange` read through `resolveField` (hard-coded tails such as `-75`, `150` and `'normal'` removed); the banner writers in `frontmatterUtils.js`, the icon writers in `bannerIconHelpers.js` and every modal (web address, target position, select banner, emoji, icon image selection, generate AI, store) write and clear through `writeField` / `clearField`, with the ~118 pasted `split(',')[0]` primary-name lookups gone
- **`handleSelectImage()`** writes through `processFrontMatter` + `writeField` instead of a hand-rolled frontmatter regex, which mis-handled names containing regex characters and comma-separated names and moved the banner line to the top
- **Shared video builder**: both `<video>` paths in `addPixelBanner()` (first render and the keyword refresh icon) go through one inner `buildBannerVideo()`
- **Removed**: `getValueWithZeroCheck` (`frontmatterUtils.js`), the dead `postProcessor` method (`pixelBannerPlugin.js`) and `getFolderSpecificSetting` with its pass-through (`bannerUtils.js`)
- **Pinning tests first** for the modals that had none (`iconImageSelectionModal`, `generateAIBannerModal`, `pixelBannerStoreModal`) and for `handleSelectImage()`, written against the old code before each moved and kept

#### 🐛 Fixed
- Embedded notes ignored `banner-fade` and the folder fade and positions (a nonexistent `customBannerFadeField` and a `-75` fallback); they now resolve like the note itself
- Hand edits of alignment, icon image, flag color and other fields missing from the refresh lists did not refresh the banner
- The keyword refresh path hard-coded `objectFit = 'cover'` for video banners, ignoring Image Display
- `targetPositionModal.js` removed `style:last-child` on close, which could be another component's style element; it now keeps and removes its own (`this.styleEl`)
- A `0` value no longer falls back to the default in the value chains, and the folder fade slider starts at `DEFAULT_SETTINGS.fade` (`-40`) instead of `-75`
- The Target Position and Emoji modals start from the value a note has under any configured property name, and keep a `0`, so a value saved under a second name shows again when the modal reopens; both read through `resolveField` / `getFieldNames` instead of the primary name only
- Each of the four X-ray bugs and the `0` fallback has a test that failed before its fix

### v3.7.0 - 2026-06-10
#### ✨ Added
- **Confetti/Particle Effects**: Add animated particle effects to notes using the `banner-confetti` frontmatter field
  - 14 built-in presets: snow, snowflakes, leaves, rain_light, rain_heavy, space, aliens, fireworks, confetti, hearts, sparkles, pop_rocks, crystals, bubbles
  - Customizable via ConfettiModal (accessible from Target Position modal)
  - Live preview rendered over the modal itself (debounced, reuses `confettiManager` under a synthetic note ID so it goes through the exact same render path as the on-note effect); the note's own active effect is paused while the modal is open so the preview is the only confetti on screen, and is restored on Cancel
  - Custom SVG shapes and emoji particle support
  - Settings: custom field names, mobile disable option
  - Respects user's reduced motion preference for accessibility

- **Use Note Filename for Banner Images**: New setting that automatically uses the current note's filename as the default filename when saving banner images
  - When enabled, saved banners will be named after the note they belong to (e.g., `My Project Note.jpg` instead of `pixel-banner-image.jpg`)
  - Works with all save methods: pin icon, AI generation, and Plus Collection downloads
  - Automatically falls back to default filename if the note is named "Untitled" or has no name
  - Pre-fills the filename (still editable in the save dialog)
  - Located in Settings → General tab

#### 🔧 Changed
- **Confetti hardened before release**: fixes for the issues found when the feature was reviewed and tested live
  - One config codec (`src/utils/confettiConfig.js`) owns parsing, sanitizing, comparing and writing the `banner-confetti` value, so a value the modal writes reads back the same and unchanged settings are not rewritten
  - Effects run one per pane, keyed by leaf id, on canvas-confetti main-thread instances (`useWorker: false`): the library's worker is bound to a single canvas, so split panes now animate independently. Effects pause while the window is hidden, the pane has no size or the banner is scrolled away, and the plugin's unload disposes all of them
  - Confetti modal: edits exactly what it shows, writes only real changes, keeps Shape and 3D Wobble usable after switching to None and back, snaps dragged values without float noise, and names an unknown preset instead of showing it as no effect
  - Presets retuned so each one is visible and recognisable in light and dark themes; emoji split into whole graphemes (`Intl.Segmenter` with a regex fallback)
  - Obsidian standards: the confetti canvas, the confetti modal and the Target Position confetti row are styled from `styles.css` (the injected modal stylesheet and inline styles are gone, dynamic values use CSS variables via `setCssProps`), the pane container gets a `pixel-banner-confetti-host` class while an effect runs instead of a permanent `position: relative`, and `console.log` diagnostics were removed
  - Custom Field Names: the reset button now clears the red invalid state and its tooltip, and stores a copy of the defaults
  - Tests for the codec and the per-pane engine; `tests/setup.js` adds a `setCssProps` polyfill
  - Fixes from the live verification pass: a note opened in a new split pane now animates (the effect no longer watches its container against the pane's own scroller before the banner exists), and a background tab resumes when shown again (only a banner in the shown view is watched); a banner that renders after the effect starts is picked up at the next burst or `update()`, so scrolling it away still pauses the effect. In the light theme, snow, snowflakes, space and aliens use a darker palette (`getLightThemeColors`) unless the note sets colours, and the modal's Colours row says so
  - Tests that could not fail were fixed or removed; new tests cover the mobile, reduced-motion and plugin metadata gates, a modal Apply round trip for every preset, and the slow-banner race guard
- **Banner persistence override hardened and optimized** (`bannerManager.js`): the `setChildrenInPlace` override that keeps the banner alive through Obsidian's render reconciliation now (1) wraps its body in a try/catch that falls back to the original method, so an error can never break a note's render; (2) feature-detects the undocumented `setChildrenInPlace` internal before patching; and (3) adds a fast-path early-out when no banner elements are present, keying re-injection off element class instead of the per-element `_isPersistent*` flags
- **Reduced MutationObserver scroll churn** (`domManager.js`): the global observer no longer calls `debouncedEnsureBanner()` on every `.markdown-preview-section` add (which fired on every scroll). It now re-ensures only on a genuine mode switch (`.cm-sizer` added) or actual banner removal. The proactive override keeps the banner in place during scrolling, so the per-section re-ensure was redundant. See `OBSIDIAN_DOM_LIFECYCLE.md` for the full rationale
- **Settings "Reset to default" buttons refactored to use Obsidian's component API**: replaced fragile direct DOM manipulation (`button.extraSettingsEl.parentElement.querySelector(...)` + manual `dispatchEvent`) with the recommended `Setting.components[0].setValue(...)` pattern across the settings tabs
  - Affected: General, API Settings, Custom Field Names, Folder Images, and Pixel Banner Plus tabs (sliders, text inputs, dropdowns, toggles, and color pickers)
  - Removes dependence on Obsidian's internal DOM structure / CSS class names, which could silently break across Obsidian versions
  - Eliminates redundant synthetic `input`/`change` events (and the duplicate saves they triggered)
  - Folder-path "Browse" buttons now update their text fields via `TextComponent.setValue()` instead of writing to `inputEl.value`
  - Test mock (`tests/mocks/obsidian.js`) updated so `Setting.components` tracks text/textarea/dropdown/slider/color-picker components, matching the real Obsidian API

#### 🐛 Fixed
- **Heading fold in reading view** (`src/core/bannerManager.js`, `src/core/domManager.js`): in long notes, collapsing H1 headings bottom-up made the heading above swallow the ones below, and expanded headings stayed hidden (issue #315). Obsidian's reading view measures a section's height against the next sibling's `offsetTop`; the `setChildrenInPlace` override kept our absolutely positioned icons (select flag, view, pin, refresh, banner icon overlay) after the note's sections, so a collapsed last section got a negative height and later sections were never drawn. All of our sizer children now sit in front of Obsidian's: the override passes `[banner, overlay, icons..., ...obsidianChildren]` (`installPersistentChildrenOverride`) and icons are inserted with `insertPersistentElement` instead of `appendChild`. The hide-embedded-banners rule now uses `.pixel-banner-image ~ .markdown-preview-pusher` so it still matches with an icon overlay between the banner and the pusher. Tests in `tests/unit/core/bannerManager.persistentChildren.test.js`
- **Settings pane width on Obsidian 1.13+** (`styles.css`): the 800px reading-width cap moved from `.pixel-banner-settings` (the settings tab's own `.vertical-tab-content`, which Obsidian 1.13+ centers with `padding-inline: max(32px, (100% - 700px) / 2)`) to the inner `.pixel-banner-main-content`, so wide settings windows no longer squeeze the settings into a narrow column (issue #337, PR #338 by @zx2021210538)
- **Banners in linked tabs** (`src/core/bannerManager.js`, `src/core/eventHandler.js`): with two tabs linked ("Link with tab..."), the linked tab never showed a banner when navigating between notes (issue #207). Only the active pane got an `active-leaf-change`, and a linked pane changes note without focus. `handleLayoutChange` now also updates visible non-active panes whose banner was rendered for a different note (tracked on `contentEl._pixelBannerFilePath`), which also covers a split pane opened without focus. `updateBanner`'s 250 ms repeat skip is keyed by pane and file instead of file path (linked tabs show the same file), and its 50 ms trailing debounce is per pane instead of shared (an update for one pane cancelled a pending one for another); the debounced call now logs a failed update instead of leaving an unhandled rejection, and calls for the same pane within the window merge (a content change is kept, and ENSURE_VISIBILITY never replaces a pending FULL_UPDATE or SHUFFLE_UPDATE). The refresh of unfocused panes uses ENSURE_VISIBILITY, so a keyword banner is not fetched again for the linked pane; a banner change now drops the note's cached image even when no pane shows it, so that refresh cannot reuse an outdated one. The debounced `updateBanner` returns a promise that resolves once the merged update has run (callers that awaited it, and the "refresh banner" command's `.then`, used to get `undefined`), and a failed update clears the pane's rendered-note marker so it is retried. Three integration tests counted that cancellation and now count calls for their own note; tests for the layout-change refresh in `tests/unit/core/eventHandler.test.js`
- **Unquoted banner links** (`src/utils/unquotedBannerLink.js`, `src/core/eventHandler.js`, `src/core/pixelBannerPlugin.js`, `README.md`): a banner link typed into frontmatter without quotes, such as `banner: [[image.jpg]]`, is read by YAML as a list inside a list, so the next properties save (by any plugin or Obsidian's Properties panel) rewrites it as `- - image.jpg` and Obsidian shows its type as `?`; an unquoted `banner: ![[image.jpg]]` can stop Obsidian parsing the properties at all (issue #289). Pixel Banner and the Properties panel always write quoted values, but the README taught the unquoted form. The README examples are now quoted with a prominent note, and a one-time notice per note shows the corrected line when an unquoted banner link is found: on open, and 3 s after an edit settles (`scheduleUnquotedBannerLinkCheck`), so a half-typed value is never reported. The settled check skips notes not open in a pane (sync or a re-index fires `changed` for many notes at once; a closed note is checked when it is opened) and keys its timer by the path at schedule time, so a rename while waiting is handled. The note text is read only when Obsidian lists a `yaml` section it could not parse. The re-serialization that drops unneeded quotes from other properties is Obsidian's, not the plugin's. Tests in `tests/unit/utils/unquotedBannerLink.test.js`
- **Markdown links as banner values** (`src/core/bannerUtils.js`, `src/core/pixelBannerPlugin.js`): a banner written as a Markdown link, such as `[](My%20Banner.jpg)` (what Obsidian writes when "Use [[Wikilinks]]" is off) or `[title](path.jpg)`, showed no image (issue #310). `getInputType` only recognised `![](path)` with empty alt text, so links, and images with alt text, fell through to `keyword` and were sent to the image search APIs. `isMarkdownLink` classifies any `![alt](target)` / `[text](target)` shape as a link, even with an empty target, so `![]()` shows no banner instead of running a keyword search. The new `getMarkdownLinkTarget` reads the target of `![alt](target)` and `[text](target)`, handling `<angle brackets>`, a trailing `"title"` and URL-encoded vault paths; `getInputType`, `getIconImageInputType` and `getPathFromMarkdownImage` use it, and the latter now tries the exact vault path first (a file only, so a folder with that path does not stop link resolution) and takes the note path for relative links, from both the banner and the banner icon callers. Tests in `tests/unit/core/bannerUtils.test.js`
- **Banner hidden by some themes** (`styles.css`): in themes such as Mocha, RetroNotes, Ukiyo Golden Book and Pastel Yumekawa the banner was invisible, mostly in reading view (issue #311). The banner sits at `z-index: -1` inside the isolated `.view-content`, under the layers between it and the note container; Obsidian leaves those transparent, but these themes paint `.markdown-source-view` / `.markdown-preview-view` (and `.cm-s-obsidian`) with `--background-primary`, which covered it. In banner notes, `.markdown-source-view`, `.cm-editor`, `.cm-scroller`, `.markdown-reading-view` and `.markdown-preview-view` (direct chain under `.view-content.pixel-banner`) now get `background-color: transparent !important`; `.view-content` still paints the note background below the banner. No change in the default theme, where those layers are already transparent
- **Repeating banner in hover popovers and Hover Editor** (`styles.css`, `src/core/pixelBannerPlugin.js`): with Image Display set to `contain` and Image Repeat off, the banner tiled in Hover Editor windows (issue #312). `.popover.hover-popover .pixel-banner-image` forced `background-repeat: repeat !important`, overriding the inline `no-repeat` from the setting; the rule is gone. The hover-popover post-processor in `pixelBannerPlugin.js` also never passed `imageDisplay` / `imageRepeat`, so page previews always used `cover`; it now resolves them like `updateBanner` (frontmatter, folder, global setting)
- **Banner flicker when switching notes** (`src/core/bannerManager.js`): switching between notes with banners could flash the banner empty for a moment, most visibly with large images and even between notes using the same image (issue #327). Each note gets its own blob URL for a vault image, and swapping `background-image` to a URL that is not decoded yet paints nothing until it is (4 to 7 frames for the reporter's 2 to 2.7 MB PNGs). The new `setBannerBackground` keeps the current image until the new one is decoded (`Image.decode()`), and sets it at once on a banner that shows nothing yet. Tests in `tests/unit/core/bannerManager.setBannerBackground.test.js`
- **Full image modal off center** (`src/modal/modals/imageViewModal.js`, `styles.css`): the full-size image view (the 🖼️ View Image icon, `ImageViewModal`) could open with its top-left corner at the screen center and the image spilling off the bottom right (issue #328). It forced `position: absolute` with inline `left`/`top` and relied on an injected `translate(-50%, -50%)` transform to center itself, so any other `transform` on `.modal` (themes, snippets) left it off center. The forced positioning is gone, so Obsidian's `.modal-container` centers it, and the modal's styles moved from an injected `<style>` element into `styles.css` under its own `pixel-banner-image-viewer` class, sized from Obsidian's `--dialog-max-width` / `--dialog-max-height` (the image leaves 220px for the modal header, the path row and the Close button, so even a tall portrait image fits without scrolling); the now-unused `.pixel-banner-image-modal` rules in the image selection modals were removed
- **Empty space under block and heading embeds** (`styles.css`): in a note with a banner, `![[note#^block]]` and `![[note#heading]]` embeds were padded to the height of a banner with blank space in live preview (issue #331). `applyBannerSettings` sets `--pixel-banner-embed-min-height` on the host note's `.markdown-source-view` / `.markdown-preview-view`, and the variable inherits into every embed; the `.markdown-embed-content .markdown-preview-view` min-height rule applied it to all of them. The rule is now scoped to `.internal-embed.pixel-banner > .markdown-embed-content > .markdown-preview-view`, the embeds that show a banner. This also covers a tab that moved from a banner note to one without, which kept the variable
- **Missing or unstyled banner on a note re-opened at startup** (`src/core/eventHandler.js`, `src/core/bannerManager.js`): with the Homepage plugin, the homepage note had no banner on launch, or a banner with default fade and the banner icon dropped into the text (issue #333). On startup the restored tab queues a debounced `updateBanner` for its view, then Homepage re-opens the note in a new view about 70ms later. `handleActiveLeafChange` skipped that second event because it debounced by file path, and the queued update then ran against the discarded view (`file` null) and exited. The skip is now keyed by view and file (a `WeakMap`, so closed views are not retained). `applyBannerSettings` is also no longer wrapped in the shared `debounceAndSwallow` throttle, which dropped the settings for any banner rendered within 350ms of another. Test in `tests/unit/core/eventHandler.test.js`
- **Banner position on phones** (`styles.css`): on iPhone and other phones (Obsidian 1.11+), the banner sat under the floating view header and content started about a header's height lower than `content-start` asked for (issue #335). Obsidian pads the phone scroller by `--view-top-spacing-markdown` so content clears the header, but our absolutely positioned banner, icon overlay and top-left buttons ignore that padding. A phone-only rule, scoped with the same selector Obsidian uses for the padding, shifts them by the same amount with the `translate` property, which composes with their existing `transform` and inline `top`
- **Follow-ups from reviewing the fixes above** (`src/core/bannerManager.js`, `src/core/bannerUtils.js`, `src/core/eventHandler.js`, `src/core/pixelBannerPlugin.js`, `src/core/cacheHelpers.js`, `src/core/domManager.js`, `src/utils/unquotedBannerLink.js`, `src/modal/modals/targetPositionModal.js`):
  - `applyBannerSettings` resolves a missing `bannerHeight`, `fade` or `borderRadius` from frontmatter, folder and global settings. The markdown post-processors called `addPixelBanner` without them, so hover popovers got `--pixel-banner-height: undefinedpx` (invalid at computed-value time, which drops the CSS fallback) and ignored the configured height, fade and radius; with the #333 throttle gone, the reading-view post-processor could leave the same values on a pane's banner
  - The plugin's reading-view post-processor passes the owning pane's `MarkdownView` to `updateBanner` instead of a stand-in whose `contentEl` is the `.markdown-preview-view`, so it shares the pane's per-pane debounce and repeat skip (#207) rather than running a second concurrent pass on the same sizer (two image fetches for a keyword banner). Embeds keep the stand-in, so they never merge with their host pane
  - The debounced `updateBanner` resolves `true` or `false` (`false` when the update threw or was skipped as a repeat), and the refresh command shows "Failed to refresh image" on failure; its `.catch` could no longer run since the debounced call never rejects
  - `updateBanner`'s 250 ms repeat skip lets a stronger call through: a content change after a run without one, or a full update after an `ENSURE_VISIBILITY` run. With the reading-view post-processor now sharing the pane's skip entry, its `ENSURE_VISIBILITY` run could draw the old cached image just before the metadata `changed` update, which was then skipped and left that pane on the old banner
  - `addPixelBanner`'s refresh icon sets a vault image through `setBannerBackground`, so a decode still pending for the old image cannot put it back, and a banner hidden for lack of an image drops its `background-image`, so it cannot flash while the next note's image decodes (#327)
  - On a banner field change, the first pane showing the note loads the new image and other panes (linked tabs) update with `ENSURE_VISIBILITY`, so a keyword banner is fetched once and every pane shows the same image; a pane whose update failed lets the next one load it
  - A Markdown link to a local file, `[a.jpg](file:///C:/a.jpg)`, is read by its target in `getImageUrl`'s `fileUrl` branch instead of slicing the whole link
  - `checkUnquotedBannerLink` claims the note before reading an unparseable properties block, so two overlapping checks (a note re-opened at startup) show the notice once; `scheduleUnquotedBannerLinkCheck` no longer returns early for a claimed note, so an edit made during that read still gets its own check
  - Removed the second markdown post-processor, `registerMarkdownPostProcessor` in `bannerManager.js`. It duplicated the plugin's own (which covers reading views, embeds and hover popovers) but called `addPixelBanner` with `FULL_UPDATE` on every render, outside the pane's debounce and repeat skip, so a keyword banner was fetched twice (possibly picking two different images), a shuffle note could flash its unshuffled image, and its promise was never caught
  - `addPixelBanner` claims the banner element for each render (`_pixelBannerRender`) and stops after each `await` once a newer render or a cleanup has taken it over. A slow image for the note a pane just left could otherwise paint over the next note, or show on a note without a banner. The refresh icon claims it the same way, and hiding a banner (`updateBanner`, `cleanupPreviousLeaf`) releases it
  - `updateAllBanners` (settings toggles) goes through the per-pane debounced `updateBanner`, so it merges with an update already pending for a pane and a failure is logged instead of becoming an unhandled rejection
  - Vault images use one blob URL per image file, shared by every note and pane that shows it (`getVaultImageUrl`), replaced when the file changes and revoked on unload (`releaseAllVaultImageUrls`). A new blob was created on every update and never revoked (the cache holds the `{ url }` object, which the string-only revoke sites skipped); the revoke sites in `cacheHelpers.js`, `domManager.js` and `eventHandler.js` now leave the shared URLs alone (`isVaultImageBlobUrl`). Notes that share an image also skip the decode (#327)
  - Markdown link banners (#310): a title after an angle-bracketed target, `![](<My Pic.jpg> "t")`, and `'title'` / `(title)` titles are stripped, and alt text with brackets, `[My [v2] banner.jpg](...)`, is read as a link instead of a keyword search
  - A linked pane refreshed on layout change (#207) also starts the confetti effect of the note it moved to, once its banner update resolves and the pane still shows that note
  - `TargetPositionModal.onOpen` catches a failure of its async `setupUI`, which surfaced as an unhandled rejection in `modalWorkflows.test.js` and failed the pre-commit run
  - Removed the unused `debounceFunction` and `debounceImmediate` imports from `bannerManager.js`
  - Tests for each, including the stale render, the single post-processor, the refresh icon decode, the shared blob URL, the link titles and linked-pane confetti, plus hover-popover Image Display/Repeat (#312), the content-change merge in the debounced `updateBanner`, and the cache drop when no pane shows the note (`tests/unit/core/bannerManager.applyBannerSettings.test.js`, `tests/integration/bannerWorkflow.test.js`, `tests/unit/core/bannerUtils.test.js`, `tests/unit/core/eventHandler.test.js`, `tests/unit/utils/unquotedBannerLink.test.js`, `tests/unit/core/pixelBannerPlugin.fileUrl.test.js`). `bannerWorkflow.test.js` wrapped `vi.advanceTimersByTimeAsync` again in every test without restoring it, so its mocked `Date.now` ran N times faster than the timers by test N; it now wraps the real function once
- **Fixes from the branch review** (`src/core/bannerManager.js`, `src/core/confettiManager.js`, `src/modal/modals/confettiModal.js`, `src/utils/handlePinIconClick.js`, `src/modal/modals/pixelBannerStoreModal.js`, `styles.css`):
  - `updateBanner` stops (resolving `false`) when the pane moved to another note while `addPixelBanner` loaded the image, so the old note's Y position is no longer stored under the new note's path and its banner icon is no longer drawn on the new note's banner
  - Saved banner file names keep non-Latin and accented characters: the new `sanitizeImageFileName` strips only path separators, characters Windows forbids, link syntax (`# ^ [ ]`) and control characters, so a note named "日記" saves as `日記.jpg` instead of `banner.jpg`. The Plus store's save flow uses the same helper
  - Confetti modal: reopening a preset with its own shape (leaves, snowflakes, rain, aliens, crystals) after picking Circle, Square or Star shows the picked shape instead of the preset's, matching what the note draws
  - Continuous confetti effects keep at most `LIVE_PARTICLE_BUDGET` (1500) particles alive per pane: `budgetParticleCount` lowers the per-burst count when count, interval and duration would pile up more (canvas-confetti keeps each particle for `ticks` frames). No built-in preset is reduced at its defaults; Snow raised to `count: 150` goes from about 17,500 live particles to 1,400
  - The confetti modal says why its preview is hidden ("Preview hidden: your system asks for reduced motion" or "... turned off on mobile") instead of showing nothing; `getConfettiBlockReason` backs both this line and `shouldRunConfetti`
  - Banner shuffle passes only a folder path to `getRandomImageFromFolder`: `banner-shuffle: true` (which names no folder) and a folder group's `enableImageShuffle` flag reached `getAbstractFileByPath` as a boolean and logged "Error getting random image: e.startsWith is not a function" on every render. A folder group now shuffles from its `shuffleFolder`, and `getRandomImageFromFolder` returns null for anything that is not a non-empty string
  - Removed `plugin.lastYPositions`: `updateBanner` wrote the folder or global default Y position into it and nothing read it
  - A one-shot (non-continuous) confetti effect releases its observers and shrinks its canvas to 0x0 once the burst has finished, instead of holding a pane-sized canvas until the note changes
  - Tests: the superseded update and the invalid-blob release (`tests/unit/core/bannerManager.updateBanner.test.js`), the shared vault blob URL guards in `cacheHelpers`, `domManager` and `handleLayoutChange`, the file name sanitizer, the confetti budget, block reasons, one-shot release and Shape dropdown. Two integration tests that asserted nothing were removed, and `targetPositionModal.test.js` uses fake timers (about 2.8 s to 0.15 s)

### v3.6.18 - 2026-03-08
#### 🐛 Fixed
- Fixed banner flickering on every keystroke when a note contains frontmatter and uses folder group banners (issue #318)

### v3.6.17 - 2026-03-08
#### 🐛 Fixed
- Fixed content start position not applying correctly when changed in settings (issue #297)

### v3.6.16 - 2025-11-15
#### 🐛 Fixed
- Fixed an occasional error that could prevent banners from displaying correctly

### v3.6.15 - 2025-10-14
#### 🐛 Fixed
- Resolved issue with plain paths not working for video files (`.mp4`, `.mov`)

### v3.6.14 - 2025-09-15
#### 🐛 Fixed
- Resolved issue with `.webp` images not being displayed

### v3.6.13 - 2025-09-11
#### ✨ Added
- Support for Multiple Image Reference for new AI Image Generation models
  - `Nano Banana`
  - `Seedream 4`

### v3.6.12 - 2025-08-27
#### 🐛 Fixed
- Resolved incorrect `Pixel Banner Plus Server` URL

### v3.6.11 - 2025-08-27
#### ✨ Added
- New toggle to turn on/off `Pixel Banner Plus` in the main Pixel Banner select modal
- **Plain image format support**: Added `image` option to Image Property Format setting (without brackets), improving compatibility with Make.md and other plugins

#### 📦 Updated
- Added unquoted wiki-link support for Image Icons paths (e.g. `[[path/icon.png]]`)

### v3.6.10 - 2025-08-25
#### 🐛 Fixed
- Icon images and emojis not being displayed properly

### v3.6.9 - 2025-08-22
#### ✨ Added
- New `Icon Image Size Multiplier` setting to the `General` settings tab to control the global size of banner icon images
- Check for version updates when opening `General` settings and show update button if available

#### 📦 Updated
- Moved `AI Model` selection from radio buttons to a dropdown for better organization
- Changed default banner fade value from `-70` to `-40`

### v3.6.8 - 2025-08-14
#### ✨ Added
- **Pin Choice Modal**: When pinning API images, users can now choose between saving locally or pinning the URL directly to frontmatter
  - New choice modal presents "Save Image Locally" vs "Pin Image URL" options
  - URL pinning saves no storage space in vault but requires internet connection
  - Local saving remains available for offline access and permanence
  - Choice only appears for user-initiated pin actions (pin icon, command palette)
  - AI generation and Pixel Banner Plus continue to save locally automatically
- **Auto-Focus Enhancement**: Folder selection modal now automatically focuses and selects the text input for improved workflow
- `Enter` button support for submitting the save image form in the `Save Image Modal`
- New `Pin Image URL` option to save API images directly as URL references in frontmatter without downloading to vault

#### 📦 Updated
- Replaced manual frontmatter string manipulation with Obsidian's native processFrontMatter API for more reliable metadata updates

### v3.6.7 - 2025-07-19
#### 🐛 Fixed
- Fixed ImageViewModal to properly display banner images and videos when clicking the "Show View Image Icon"
  - Added support for MP4 and MOV video files in the ImageViewModal with proper video player controls
  - Correctly display actual image URLs instead of keywords for 3rd party API banners in the ImageViewModal
  - Local images, videos, and file:/// paths maintain original display behavior

### v3.6.6 - 2025-07-17
#### 🐛 Fixed
- New folder group entries now inherit the user's default Content Start Position setting instead of being hardcoded to 150px

### v3.6.5 - 2025-07-17
#### 🐛 Fixed
- Fix refresh button to use original comma-separated keywords from frontmatter instead of the cached single keyword
- Resolved issue with the default x/y frontmatter fields not being hidden when the "Hide Pixel Banner Fields" option is enabled
- Updated API call for `Pexels` to conform to spec changes on their side

### v3.6.4 - 2025-07-13
#### ✨ Added
- Banner images now support local `file` protocol for images outside of your vault (e.g. `file:///C:\path\banner.jpg`)

#### 📦 Updated
- Allow commas in banner filenames

#### 🐛 Fixed
- When pinning an 3rd party API banner, use the current displayed image when saving
- Ensure banner icons are only rendered when a main banner image is present
- Banner Icon Image not always rendered until the note was clicked/focused

### v3.6.3 - 2025-06-30
#### ✨ Added
- Added `filesize` display to the store modal

### v3.6.2 - 2025-06-30
#### 📦 Updated
- Improved debounce logic to prevent multiple banner reloads when opening a note

### v3.6.1 - 2025-06-30
#### 🐛 Fixed
- Resolved issue with Icon Image selection modal not setting the selected icon image

### v3.6.0 - 2025-06-29
#### ✨ Added
- Support for 🎬 Video Banners!
  - Upload and choose Video files as banners from your vault
  - Downloadable 🎬 Video Banners from the `Pixel Banner Plus Collection`
- Added paging controls to the `Pixel Banner Plus Collection`
- New global `Banner Max Width` setting to control the default max width for all banners

#### 📦 Updated
- Moved `Default Saved Banners Folder` setting to the `General` tab
- Renamed `Pixel Banner Plus Store` to `Pixel Banner Plus Collection` as many items are free

### v3.5.6 - 2025-06-26
#### ✨ Added
- New `image property format` setting allows for specifying banner image format as `[[image]]` or `![[image]]`
- Introduced `pinnedImageFilename` setting for default filename when pinning 3rd party API images

### v3.5.5 - 2025-05-30
#### ✨ Added
- New AI Image Model, `FLUX Kontext (pro)`, allows for uploading images and editing them via text prompts
  - example: type in a prompt "Make this a Studio Ghible cartoon", select the "FLUX Kontext" model, upload an image, then click Generate

### v3.5.4 - 2025-05-27
#### 🐛 Fixed
- Resolve issue with not evaluating all defined custom field names for "banner" frontmatter
- Revert aggresive css change impacting the background color of some theme variations and plugins

### v3.5.3 - 2025-05-23
#### ✨ Added
- New `Icon Image Size Multiplier` control:
  allows for changing the icon image size relative to the Banner Icon elements size (perfect to when you want the image to be larger or smaller than any accompanying icon text)
- New `Icon Text Vertical Offset` control:
  allows for adjusting the vertical offset of the Icon Text relative to the Icon Image if set (perfect for fine-tuning center alignment of text)

#### 📦 Updated
- Updated some labels on the "Position, Size & Style" modal for clarity

### v3.5.2 - 2025-05-21
#### 🐛 Fixed
- Updated styles to remove overflow on images for mobile devices
- Resolved issue with icon image selection modal not using the correct extension for non-svg images

### v3.5.1 - 2025-05-19
#### ✨ Added
- Added Command Palette command for selecting a `Banner Icon Image`

### v3.5.0 - 2025-05-18
#### ✨ Added
- New "Banner Icon Rotation" option to rotate the banner icon from 0 to 360 degrees
- New "Icon Image" support to allow banner icons to contain both text/emojis and an image
- Added Banner Icon Image controls to the Position, Size & Style Modal (image source and alignment)
- Banner Icon Image sources include:
  - Local images
  - Web URL
  - Online Collections (FREE downloadable icons)
- Banner Icon Image alignment options include:
  - Left or Right (set the position of the icon image relative to the text/emojis)
- New Border Radius slider control available in the Position, Size & Style Modal
- Four new AI Models to choose from when generating an image for a banner

#### 📦 Updated
- Embedded notes now respect custom frontmatter settings (border radius, banner height, etc.)
- Any system action that sets the frontmatter value for a Banner or Icon Image now uses `![[image]]` format vs `[[image]]`
- Updated Token currency to allow for fractional tokens (e.g. 0.5 tokens) for better pricing where applicable

#### 🐛 Fixed
- Resolved issue with content being pushed down when banner was present in embedded notes
- Resolved issue with max-width slider being disabled even when a custom max-width was set in frontmatter
- Addressed background color preventing banner from showing in reading mode for some themes

### v3.4.5 - 2025-04-30
#### 📦 Updated
- Additional improvements to compatibility with `Better Search Views` plugin

### v3.4.4 - 2025-04-28
#### ✨ Added
- Add settings toggle to allow turning OFF all `Pixel Banner Plus` features, API calls and related content for those that don't want it

#### 🐛 Fixed
- Resolved conflict with Banner images showing in the hover popover preview for backlinks in the `Better Search Views` plugin

### v3.4.3 - 2025-04-24
#### ✨ Added
- New `Show Banner in Popover Previews` setting to control banner visibility in hover popovers (enabled by default)

### v3.4.2 - 2025-04-23
#### 📦 Updated
- Added an example section to the `3rd Party API Settings` tab for clarity
- Minor General Setting tab formatting improvements

### v3.4.1 - 2025-04-22
#### ✨ Added
- Added `Banner Fade` slider control to the Targeting & Positioning UI
- New `HiDream` AI Model support for Banner Image generation

#### 📦 Updated
- Set Banner Icon modal now has a "Remove Icon" button to claer the banner icon easily
- Updated emoji selection modal to handle cleaning up banner icon properties if the icon is removed

### v3.4.0 - 2025-04-19
#### ✨ Added
- New `Max Width` setting for banners to control the maximum width of the banner
- New `Banner Alignment` control to adjust placement when a banner doesn't fill the width of the note

### v3.3.4 - 2025-04-18
#### 📦 Updated
- Fixed background color on server connection retry button
- Enhanced "Next Category" button to be more visible
- Delay re-rendering of banner when resetting defaults in targeting modal
- Added retry logic to authentication process

### v3.3.3 - 2025-04-15
#### ✨ Added
- Added `🗑️ Remove Banner` button to the Targeting Modal for easy banner cleanup
- New `Copy Path` button to the Image View Modal for a convenient way to copy banner paths

### v3.3.2 - 2025-04-15
#### 🐛 Fixed
- Resolved authentication issues with the Pixel Banner Plus API

### v3.3.1 - 2025-04-15
#### 📦 Updated
- The `Daily Game` is `opt-in` and optional (must be enabled in the Pixel Banner Plus settings)

### v3.3.0 - 2025-04-15
#### ✨ Added
- Introducing the NEW `Daily Game` section!
- Users get three FREE plays per day; Highest score wins the jackpot of Tokens!
- Launch Game Library:
  - 🧱 Brick Breaker
  - 🐦 Flapping Bird
  - 🐸 Frog Jump
  - ⏹️ Pixel Stacker
  - 🐍 Snake

### v3.2.5 - 2025-04-10
#### 📦 Updated
- Refactored the banner selection modal's UI to initialize basic elements immediately while API-dependent sections load in the background.

### v3.2.4 - 2025-04-06
#### 🐛 Fixed
- Resolved issue with default custom filed values for x/y position (new users were unable to set x/y on notes)

#### 📦 Updated
- Added support for Markdown image syntax in Banner frontmatter: `"![](imgage-path|url)"`

### v3.2.3 - 2025-03-28
#### 📦 Updated
- Improved server connection check logic
- Remove unnecessary server calls for store banner voting

### v3.2.2 - 2025-03-26
#### 🐛 Fixed
- Fix alignment of the "prompt" text area on the `Generate with AI` modal

### v3.2.1 - 2025-03-26
#### 🐛 Fixed
- Resolved issue with the `content start` position of a Note without a banner

### v3.2.0 - 2025-03-25
#### ✨ Added
- Basic "Banner View" to hover previews
- New "Add Banner Icon" button will be displayed on the `Targeting Modal` if an icon doesn't already exist
- Added `NEW` and `HOT` metadata badges to banners in the store

#### 📦 Updated
- Addressed style conflicts with the `Border` theme and `Style Settings`
- Improved Performance: added `debounce` logic to internal rendering functions to prevent unnecessary subsequent calls
- Improved Performance: reduce `content` push flicker by immediately setting the content at its start position before rendering Banner assets

#### 🐛 Fixed
- Resolved issue with the "Set Banner Icon" & "Adjust Position, Size & Style" buttons being disabled if the note was set to use a `shuffle banner`
- Adjusted style to accommodate for mobile screen sizes

### v3.1.0 - 2025-03-22
#### ✨ Added
- Modal for setting banner source from a URL
- Add voting functionality to Pixel Banner Store
- Added clear instruction to the top of the "Set Banner Icon" modal
- Enhance the visibility of the "🌱 GROW YOUR IDEA" button on the AI Banner modal to make it more prominent, highlighting its usefulness
- Show a "Upgrade Available" message in the footer of the Pixel Banner Main Menu if a new version is available

#### 📦 Updated
- Added back ability to prevent the `🚩` select pixel banner icon from being displayed on notes (you can still set the opacity of the icon when enabled)
- Improved UX of dragging/selecting banner position when using the `crosshair` targeting control

### v3.0.0 - 2025-03-19
#### ✨ Added
- New `Pixel Banner Plus 🚩➕` premium features:
  > - Curated Store of Images to choose from
  > - Generate banners using custom "text to banner" prompts
  > - Get image prompt inspiration from the AI models
  > - Cloud Server endpoint for handling user accounts and AI interactions (https://pixel-banner.online/)
- When using the '📌 Pin Banner' action, you can specify to not use the saved image as a banner (good for just saving file)
- Targeting Modal now has controls for all Image Banner and Icons settings!
- Added support for `.avif` images
- Added extra calculation to ensure Banner Icon position is within the Note's visible bounds
- Added `repeat` option to the `contain` section of the Targeting Modal
- Support for embedded image format in the Banner frontmatter field: `![[image.jpg]]`
- YouTube promo video: https://www.youtube.com/watch?v=pJFsMfrWak4

#### 📦 Updated
- Complete restructuring of plugin codebase for better organization and maintainability
- The Targeting Modal slider controls won't unintentionally drag the modal

#### 🐛 Fixed
- Fixed issue with the `Folder` selection modal displaying the suggested directory twice when saving a banner image
- Resolved issue with cleaning up cached banner icons when loading notes without banner icons

### v2.21.2 - 2025-01-28
#### 📦 Updated
- The Targeting Modal is now draggable (can help move it out of the way to see the banner)
- Updated the padding and height of embedded notes without banners to shrink to their content
- Improved cache to include banner icons

#### 🐛 Fixed
- Fixed issue with select image icon being added to embedded notes

### [v2.21.1] - 2025-01-23
#### 🐛 Fixed
- Addressed issue with target icon button not being cleaned up when viewing a note without a banner
- Resolved custom inline title colors being applied to notes without banners
- Resolved issue with Pixel Banner plugin preventing notes from being exported to PDF

### [v2.21.0] - 2025-01-21
#### ✨ Added
- New Targeting Modal with controls to set zoom level, height, and position for your banner image
- Command palette option and icon button to quickly open the targeting modal

### [v2.20.4] - 2025-01-20
#### 🐛 Fixed
- fixed issue with banner not updating correctly when frontmatter changes
- improved banner refresh logic to prevent unnecessary updates
- optimized cache management for better performance

#### 📦 Updated
- improved banner width styling to combat the aggressive implementation of the `minimal` theme

### [v2.20.3] - 2025-01-18
#### ✨ Added
- added `font weight` option to the banner icon settings (general, folder images, and frontmatter)

#### 🐛 Fixed
- fixed issue with a large gap appearing between the banner and the note content when using the `hide embedded note banners` setting

### [v2.20.2] - 2025-01-17
#### ✨ Added
- added `banner-fade-in-animation-duration` general setting to control the duration of the fade in animation for the banner image

### [v2.20.1] - 2025-01-17
#### 📦 Updated
- replaced `icon-padding` with `icon-padding-x` and `icon-padding-y` for more granular control

#### 🐛 Fixed
- resolved issue with the banner updating while editing a note's content (causing the banner to flicker)
- resolved issue with the banner icon not being preserved when scrolling to the bottom of a note

### [v2.20.0] - 2025-01-16
#### ✨ Added the highly requested feature: `Banner Icons`!
- Add emoji overlays (⭐, 🎨, 📝, etc.) to your banners
- Customize icon appearance:
  > - Size (10-200px)
  > - Position (left/right alignment)
  > - Opacity (0-100%)
  > - Color (any CSS color)
  > - Background color (any CSS color or transparent)
  > - Padding (spacing around the icon)
  > - Border radius (rounded corners)
  > - Vertical offset (adjust up/down position)
- Set icons in multiple ways:
  > - Click the ⭐ button on any banner to choose an icon
  > - Set via frontmatter using banner-icon field (or your custom field name)
  > - Configure default icon settings globally  
  > - Set per-folder icon settings
  > - Icons persist across banner image changes and refreshes
  > - Icons work with all banner types (API images, local images, URLs)
  > - Icons appear in both edit and preview modes
  > - Icons maintain their position relative to banner height

#### 📦 Updated
- Removed the "fade-in" animation from banner images

### [v2.19.2] - 2025-01-09
#### 🐛 Fixed
- Fixed issue where content start position was not being applied from General settings

### [v2.19.1] - 2025-01-08
#### ✨ Added
- Show example frontmatter values for each field in "Custom Field Names" settings tab

#### 📦 Updated
- Updated CSS to address padding issue with `Bread Crumbs` and `Typwriter Mode` plugins

### [v2.19.0] - 2025-01-06
#### ✨ Added
- Horizontal image positioning with new X-Position slider
- X-Position support in General, Folder Image, and Frontmatter settings

### [v2.18.2] - 2025-01-02
#### ✨ Added
- Support for SVG images

#### 📦 Updated
- Pinning a Banner Image now uses internal link format (similar to the Select Banner Image modal)
- Set a max width for the Banner Image selection modal (1100px)

#### 🐛 Fixed
- The "Cleaned Orphaned Pins" button now correctly evaluates internal links in addition to plain paths

### [v2.18.1] - 2025-01-01
#### 📦 Updated
- Mobile layout improvements for Banner Image selection modal
- Quote paths when inserting a Banner Image from the Banner Image selection modal

### [v2.18.0] - 2025-01-01
#### ✨ Added
- Switch to internal image reference format when Selecting a Banner Image
- Option to use `short paths` for image references (e.g. `[[forest.jpg]]` instead of `[[path/forest.jpg]]`)
- New setting to set the gap between the banner and the window edges (0-50 pixels)

#### 📦 Updated
- Improved the Banner Image selection modal UI

### [v2.17.0] - 2024-12-30
#### ✨ Added
- Sorting and Pagination controls for the Banner Image selection modal  
  (great for finding images in a large vault with many images)

## [v2.16.3] - 2024-12-28
### ✨ Added
- Add support for render links for banners (e.g. `![[banner.jpg]]`)

## [v2.16.2] - 2024-12-23
### 🐛 Fixed
- Fixed an issue with "content start" padding being applied to embedded notes without a banner

## [v2.16.1] - 2024-12-22
### 🐛 Fixed
- Fixed an issue with "Banner Shuffle" not working when defined via frontmatter

## [v2.16.0] - 2024-12-22
### ✨ Added
- New setting to hide embedded note banners

### 🐛 Fixed
- Fixed an issue with embedded note banner's "content start" position not being obeyed

## [v2.15.2] - 2024-12-21
### 🐛 Fixed
- Fixed an issue with using the `Select Image` button to select an image with a `[` in the filename

## [v2.15.1] - 2024-12-20
### ✨ Added
- Option to select/upload images from your file system when using the `Select Image` button

## [v2.15.0] - 2024-12-20
### ✨ Added
- New 🏷️ `Select Image` button icon to streamline selecting banner images via an image search modal (enabled by default)
- Default path setting to pre-filter the image search modal to a specific folder in your vault
- New command palette option to quickly open the image search/selection modal
- These enhancements make applying Pixel Banners to your notes simpler and more intuitive than ever

## [v2.14.0] - 2024-12-19
### ✨ Added
- New setting to hide embedded note titles

## [v2.13.2] - 2024-12-17
### 📦 Updated
- Adjusted dynamic CSS calculations for banner positioning, padding, and scrollbar width

## [v2.13.1] - 2024-12-11
### 📦 Updated
- Banner width now updates when the window is resized
- Banner width is now compatible with the popular `minimal` theme

## [v2.13.0] - 2024-12-09
#### ✨ Added
- New `view image` button icon option to open the banner image in a full-screen modal  
  (works with plugins like `image toolkit`, etc.)

## [v2.12.0] - 2024-12-02
#### ✨ Added
- 🔀 Random Image Shuffle functionality
- Folder Images: You can enable random image selection from a specified folder in settings
- Frontmatter Support: Use `banner-shuffle` in frontmatter to specify a folder path for random image selection
- Images are randomly selected each time the note is opened
- This feature is perfect for adding variety to your notes with minimal setup using local images

## [v2.11.0] - 2024-11-29
#### ✨ Added
- Abity to 📌 Pin URL banners

## [v2.10.2] - 2024-11-25
#### 🐛 Fixed
- Banners were being applied to the background of embedded media (images, videos, etc.)

#### 📦 Updated
- Improved Pexels API key validation
- Removed old console logs entries

## [v2.10.1] - 2024-11-14
### ✨ Added
- Color Picker Reset button for Folder Images tab (only applies if Inline Titles are enabled in Obsidian Settings)

### 🐛 Fixed
- Display the correct color in the Color Picker for Inline Titles when the control is reset

## [v2.10.0] - 2024-11-13

### ✨ Added
- Color Picker for Inline Titles
  - Only applied if Inline Titles are enabled in Obsidian Settings:
    - `Appearance` > `Show inline title`
  - Can be defined on the General, Custom Field Names, and Folder Images tabs

## [2.9.1] - 2024-11-10

### 🐛 Fixed
- Fixed overaggressive banner API refresh when editor content changed
- Fixed Pexels API key test

## [2.9.0] - 2024-11-10

### ✨ Added
- Option to Hide Pixel Banner property fields from displaying when in Reading Mode
- Option to Hide the Property Section from displaying in Reading Mode if the only fields are Pixel Banner fields  

## [2.8.3] - 2024-11-09

### ✨ Added
- Event listener to update banner when note frontmatter is updated via Obsidian's Property Menu

## [2.8.2] - 2024-11-09

### 🐛 Fixed
- Banner image not updating when image is replaced

## [2.8.1] - 2024-11-07

### 🐛 Fixed
- Banner image overlapping with note content
- Banner image impacting absolute-positioned and floated elements

## [2.8.0] - 2024-11-04

### ✨ Added
- Unsplash API support

## [2.7.0] - 2024-11-03

### ✨ Added
- Flickr API support
- Random API provider selection

## [2.6.7] - 2024-11-03

### 🐛 Fixed
- fix Note properties z-index

## [2.6.6] - 2024-11-03

### 🐛 Fixed
- Fix z-index issue with banner image

## [2.6.5] - 2024-11-03

### 🐛 Fixed
- Fix issue when Note elements have "css float" applied (content being pushed down)

## [2.6.4] - 2024-10-30

### 🐛 Fixed
- Content Start and Y Position inheritance issues

## [2.6.3] - 2024-10-30

### 🐛 Fixed
- Fixed issue where the Pin and Refresh Icons would sometimes display on notes without banners
- Fixed caching issue where banners from notes viewed previously would display on new/other notes

## [2.6.2] - 2024-10-30

### ✨ Added
- Added command palette commands for Pin and Refresh actions
  - Commands are contextually available based on current note and settings
- Added Fuzzy Suggest Modal for Folder Selection when Pinning a Banner Image
- Pin and Refresh Icons are now semi-transparent unless hovered over as to not be too distracting

## [2.6.1] - 2024-10-29

### 🐛 Fixed
- Removed Pin and Refresh Icons from showing in Embedded Notes

## [2.6.0] - 2024-10-29

### ✨ Added
- Added a Refresh Icon that appears next to the pin icon for random API images
- Click the refresh icon (🔄) to instantly fetch a new random image
- Enable/Disable the Refresh Icon in Settings (dependent on Pin Icon being enabled)

## [2.5.6] - 2024-10-29

### ✨ Added
- Scroll the pin icon with note content

## [2.5.5] - 2024-10-29

### ✨ Added
- When "Pinning" an image, the plugin now waits for potential a rename/move of the file to the local vault before updating the note frontmatter

## [2.5.4] - 2024-10-29

### 🐛 Fixed
- "Pinnings" now correctly updates note frontmatter to use local image when saving if the note didn't already have a banner field

## [2.5.3] - 2024-10-29

### ✨ Added
- Note frontmatter now updated to allow for keywords separated by commas when using API (allowing for more random variety per note)

## [2.5.2] - 2024-10-29

### ✨ Added
- `Folder Images` keywords input now supports multiple keywords separated by commas (allowing for more random variety per folder)

### 🐛 Fixed
- Issue where a defined "Folder Images" path of root `/` was not being respected

## [2.5.1] - 2024-10-29

### 🐛 Fixed
- Description message in settings not appearing correctly

## [2.5.0] - 2024-10-28

### ✨ Added
- Pin Icon Feature: Save API images to your vault
  - Click the pin icon (📌) to save random banner images locally
  - Choose custom filenames when saving
  - Automatically updates note frontmatter to use local image
  - Configure save location in settings
- Orphaned Pins Cleanup: New utility to remove unused pinned images
  - Clean up button in settings
  - Safely moves unused images to trash
  - Checks all custom banner field names

## [2.4.0] - 2024-10-26

### ✨ Added
- API Test Buttons: Added "Test API" buttons for both Pexels and Pixabay API keys
  - Instantly verify if your API keys are valid
  - Visual feedback with success/failure notifications
  - Prevents invalid API key submissions

### 🐛 Fixed
- Settings UI: Fixed issue with callout text visibility when inputs have focus

## [2.3.0] - 2024-10-25

### ✨ Added
- Border Radius: Customize the corner radius of banner images (0-100 pixels; default 17)
  - Global default setting
  - Folder-specific override
  - Per-note override via frontmatter
- New custom field names for border radius
- Updated examples to showcase border radius options

## [2.2.5] - 2024-10-24

### ✨ Added
- Banner Height: Customize the height of banner images (100-2500 pixels; default 350)
  - Global default setting
  - Folder-specific override
  - Per-note override via frontmatter
- Banner Fade Effect: Control the fade transparency (-1500 to 100)
  - Global default setting
  - Folder-specific override
  - Per-note override via frontmatter
- New custom field names for banner height and fade effect
- Updated settings interface with slider controls for fade effect
- Direct Children Only option for Folder Images
  - Enable this option to apply the banner settings only to the _direct children_ of the specified folder, excluding subfolders.

### 📦 Changed
- Improved settings UI with better organization of controls
- Enhanced visual feedback for settings changes
- Updated examples to showcase new banner height and fade options

### 🐛 Fixed
- Fixed issue where banner image was not being displayed if it was an interal link not wrapped in quotes
- Fixed issue where the banner image z-index was overlapping the properties block
- Fixed issue with Obsidian's virtual DOM removing the banner image and causing image flicker

## [2.1.0] - 2024-10-22

### ✨ Added
- Multiple custom field names: Users can now define multiple names for each frontmatter field
- Comma-separated field name definitions in settings
- Validation to prevent duplicate field names across all settings
- Validation to prevent spaces within individual field names
- Enhanced settings UI with clearer instructions for multiple field names
- Updated examples in the settings tab to randomly showcase different field name options

### 📦 Changed
- Custom field names are now stored as arrays instead of single strings
- Improved validation feedback when entering invalid field names
- Updated documentation to reflect multiple field name support

## [2.0.0] - 2024-10-21

### ✨ Added
- Rebrand to Pixel Banner
- Add support for Pixabay API
- Save and switch between API providers in settings

## [1.5.0] - 2024-10-19

### ✨ Added
- Add Banner Image Display options: cover, contain, and auto
  - Allow Image Repeat when "contain" is selected
- Updated settings interface

## [1.4.1] - 2024-10-19

### 🐛 Fixed
- Fixed issue where banner images were not being displayed in embedded notes

## [1.4.0] - 2024-10-18

### ✨ Added
- Content Start Position: Allow users to set a custom start position for content below the banner image
- New setting in the plugin configuration for Content Start Position
- Frontmatter field `content-start-position` to override the global setting on a per-note basis
- Added compatibility with Obsidian's lasted version release 1.7.2+ (deferred views)

### 🐛 Known Issues
- Embedding notes with banner images is currently not supported, but will be in a future release

## [1.3.0] - 2024-10-12

### ✨ Added
- Folder-specific banner images: Set default banner images for entire folders
- Folder selection dialog: Improved UX for selecting folder paths in settings
- Automatic settings application: Changes in settings are now immediately applied to all open notes
- Reset button for default keywords: Added ability to reset default keywords to original values

### 📦 Changed
- Improved settings layout: Reorganized settings for better clarity and ease of use
- Enhanced API key description: Clarified when the Pexels API key is required
- Updated default keywords: Expanded the list of default keywords for more variety
- Improved input field layouts: API key and Default keywords inputs now span full width

### 🐛 Fixed
- Cache invalidation: Resolved issues with cached images not updating when settings changed

## [1.2.0] - 2024-10-11

### ✨ Added
- Custom field names feature: Users can now customize the frontmatter field names for the banner and Y-position.
- New settings in the plugin configuration to set custom field names.
- Reset buttons for each custom field name setting.
- Validation to ensure custom field names are unique.

### 📦 Changed
- Updated the `updateBanner` and `handleMetadataChange` methods to work with custom field names.
- Improved documentation in README.md to explain the new custom field names feature.

### 📝 Developer Notes
- Added new properties to the `DEFAULT_SETTINGS` object for custom field names.
- Modified the `PexelsBannerSettingTab` class to include new settings for custom field names.
- Implemented validation logic to prevent duplicate field names.

## [1.1.0] - 2023-10-09

### ✨ Added
- Support for local images from the vault.
- Support for Obsidian internal links to images.

### 📦 Changed
- Improved error handling and logging.

## [1.0.0] - 2024-09-23

### ✨ Added
- Initial release of the Pixel Banner plugin.
- Fetch and display banner images from Pexels based on keywords.
- Support for direct image URLs.
- Customizable image size and orientation.
- Adjustable vertical position of the banner image.
- Default keywords for when no specific keyword is provided.
