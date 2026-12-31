# Pixel Banner Plugin Inventory

**Last Updated:** June 10, 2026

Below is a comprehensive overview of all files and their primary functions or methods. This document helps developers quickly locate and understand the key components in the codebase.

## Overview

Pixel Banner is a comprehensive Obsidian plugin that adds customizable banner images to notes. It supports AI-generated banners via Pixel Banner Plus, local images/videos, and integrations with multiple image APIs (Pexels, Pixabay, Flickr, Unsplash).

**Target Obsidian Version:** 1.6.0+
**Language:** JavaScript (no TypeScript)
**Total Source Files:** ~50 JavaScript files

---

## Root Files

### `manifest.json`
**Description**:  
- Plugin manifest containing metadata like ID, name, version, minimum app version, description, author info, and funding URL.
- Current Version: 3.7.0

### `package.json`
**Description**:  
- Node.js package definition with build scripts and dependencies.
- Key scripts: `test-build`, `build`, `clean`
- Key development dependencies: esbuild, marked, emojilib

### `build.mjs`
**Description**:  
- Build script that uses esbuild to compile the project and copy necessary files to the target directory.
- Core function: `copyFiles()` - Copies styles.css, main.js, and manifest.json to the target directory.

### `styles.css`
**Description**:  
- Global styles for the plugin, including banner appearance, controls, modals, and UI components.
- Settings tab: `.pixel-banner-settings` lays out the pane, and the 800px reading-width cap sits on the inner `.pixel-banner-main-content` (centered), never on the pane itself, which Obsidian 1.13+ pads to center its settings column.
- Theme compatibility: in banner notes the wrapper layers between `.view-content` and the banner (`.markdown-source-view` > `.cm-editor` > `.cm-scroller`, `.markdown-reading-view` > `.markdown-preview-view`) are forced transparent, because the banner sits at `z-index: -1` under them and some themes paint them opaque (issue #311). `.view-content` keeps the note background.
- Image View Modal: `.modal.pixel-banner-image-viewer` (size only from Obsidian's `--dialog-max-width` / `--dialog-max-height`, never position) and `.pixel-banner-image-view-modal` (image, path, Copy Path and Close layout).
- Embed min-height: `--pixel-banner-embed-min-height` applies only to `.internal-embed.pixel-banner > .markdown-embed-content > .markdown-preview-view` (embeds that show a banner); the variable also sits on the host note's view and inherits into every embed, so an unscoped rule padded block and heading embeds (issue #331).
- Canvas note cards: the embed min-height rule and the embed padding and pusher rules are repeated for `.canvas-node-content.markdown-embed`, the root of a Canvas note card, which carries `markdown-embed` but not `internal-embed` (issue #329). The overflow rule for `.internal-embed:not(.image-embed)` is not repeated: a card scrolls its own preview view.
- Phone layout: banner pieces that are direct children of a root pane's sizer move down under `.is-phone .mod-root` by `--view-top-spacing-markdown`, matching the top padding Obsidian gives the scroller to clear its floating header (issue #335). The banner image uses `top: var(--view-top-spacing-markdown, 0px)`, because themes such as Baseline set that same `top` on it and a `translate` doubled the gap (issue #347); `.banner-icon-overlay` and the top-left icon buttons use `translate: 0 var(--view-top-spacing-markdown, 0px)`, which adds to their own `top`.
- PDF export banner: `.print`-scoped rules for `.pixel-banner-print` (normal flow, height capped at `min(banner height, 40vh)`, the pane's crop, radius and fade, `pixel-banner-print-contain`, the icon straddling the bottom edge with `has-icon` padding) and the title color for the file name title (*Include file name as title*, a bare `h1` after the print banner) (issue #323).
- Theme line widths: `.markdown-preview-view .markdown-preview-sizer > div.pixel-banner-image.pixel-banner-image` (and the same under `.markdown-source-view .cm-sizer`) restores the banner's `width`, `max-width` and margin, because themes such as Minimal size every direct `div` child of the sizer to the text column with an `!important` margin (issue #334).
- `!important` policy: 29 declarations remain, each one fighting an Obsidian rule, an inline style set by `bannerManager.js` (icon overlay `display`) or a theme, or not yet proven removable by a live measurement (video banners, hover and pane states); remove one only after a live before/after measurement of the banner in reading view, live preview, embeds and a hover popover. The helper classes at the end of the file (`.margin-top-0`, `.margin-left-5`, `.margin-bottom-0`, `.cursor-pointer`) are scoped to `.modal` or `.vertical-tab-content` rather than using `!important`.
- Confetti: the overlay canvas (`.pixel-banner-confetti-canvas`), the pane host class (`.pixel-banner-confetti-host`), the confetti modal (scoped under `.confetti-modal`, dynamic values read from CSS variables such as `--confetti-swatch-color`), its fixed preview layer, and the Target Position modal's confetti row (`.confetti-effect-section`, `.confetti-status-active` / `-none` / `-unknown`).

### `README.md`
**Description**:  
- Project documentation with installation instructions, features overview, and usage examples.

### `CHANGELOG.md`
**Description**:  
- Detailed version history and release notes for all plugin versions.

### `UPDATE.md`
**Description**:  
- Release notes for the current version, used by the plugin to display update notifications.

### `.gitignore`
**Description**:  
- Git ignore rules for excluding build artifacts, dependencies, and temporary files.

### `main.js`
**Description**:  
- Compiled/bundled main plugin file generated by the build process.

---

## `/img` Directory
**Description**:  
- Contains plugin logos, screenshots, and promotional images used in documentation and releases.
- Includes banner examples and third-party API demonstration images.

---

## `/scripts` Directory

### `/scripts/esbuild.config.mjs`
**Description**:  
- Configures esbuild for bundling the plugin
- Creates a virtual module for release notes from UPDATE.md
- Sets up build options including minification, sourcemaps, and external dependencies
- Handles both production and development builds

### `/scripts/copy-build.mjs`
**Description**:  
- Helper script to copy built files to the test vault location
- Ensures the plugin can be tested in a local Obsidian environment

---

## `/src` Directory Files

## `/src/main.js`
**Exports**:  
- **default (PixelBannerPlugin)**  
  This file simply exports the main plugin class (from `src/core/pixelBannerPlugin`) as the default export.

---

## `/src/core/pixelBannerPlugin.js`
**Class**: `PixelBannerPlugin` (extends Obsidian's `Plugin`)  
**Key Responsibilities**:  
- Main entry point for the plugin, handling initialization, command registration, event listening, and cleanup.  
- Coordinates banner logic and API calls, caching, and updating banners across open notes.

**Notable Methods**:
1. **onload()**  
   Initializes the plugin: loads settings, checks version, registers commands/events, sets up watchers.
2. **onunload()**  
   Cleans up observers, frees resources, and clears the icon overlay pool.
3. **verifyPixelBannerPlusCredentials()**  
   Confirms credentials with the external "Pixel Banner Plus" service.
4. **checkVersion()**  
   Shows release notes if the plugin has been updated to a new version.
5. **getReleaseNotes(version)**  
   Retrieves or returns release notes content for the given version.
6. **debouncedEnsureBanner()**  
   Debounced function that re-checks and updates the banner display if needed.
7. Plus many "bound" methods that delegate to helpers (e.g. `updateBanner()`, `cleanupCache()`, etc.) after binding them to `this`, including `handleConfettiForNote(leaf, frontmatter)` and `runConfettiPass()` from `eventHandler.js`.

**Confetti wiring**:
- `onload()` calls `confettiManager.init(this)`, so the effects' document listener and intervals are registered through the plugin and released on unload.
- `onload()` runs `runConfettiPass()` from `app.workspace.onLayoutReady()`, so notes already open when the plugin loads get their effect.
- `onload()` registers a `change` listener (via `registerDomEvent`) on the `(prefers-reduced-motion: reduce)` media query, when `window.matchMedia` is available, that re-runs `runConfettiPass()`.
- The `metadataCache` `changed` handler calls `handleConfettiMetadataChange()` for every frontmatter change, including frontmatter removal.
- `onunload()` calls `confettiManager.destroy()` (every effect disposed immediately, no fade) and `clearShapeCache()`.

**Banner wiring**:
- The `metadataCache` `changed` handler calls `scheduleUnquotedBannerLinkCheck()` for every change (issue #289). A banner field is any registry field outside the confetti group (`getAllFieldNames(this, { excludeGroups: ['confetti'] })` from `fieldRegistry.js`), and the `resolved` handler uses the same list. On a banner field change it drops the note's cached image even when no pane shows it, then updates the first pane showing the note with a content change and any other panes (linked tabs) with `ENSURE_VISIBILITY`, so they reuse that image; a pane whose update failed lets the next one load it (issue #207). Tests in `tests/unit/core/pixelBannerPlugin.refresh.test.js`.
- Its markdown post-processor, the only one registered, resolves Image Display and Image Repeat for hover popovers like `updateBanner` does (issue #312). For a reading view it passes the owning pane's `MarkdownView` to `updateBanner`, so the call shares that pane's debounce; embeds get a stand-in view. A Canvas note card hands the processor its `.markdown-preview-sizer`, not its preview view, so when the nearest embed root (`EMBED_ROOT_SELECTOR`) is a card (`.canvas-node-content`) the processor calls `updateBanner` with a stand-in whose `contentEl` is the card root, taking the embed path (issue #329). Tests in `tests/integration/bannerWorkflow.test.js` (Preview Mode Integration).
- `onunload()` revokes the shared vault image blob URLs (`releaseAllVaultImageUrls()`).
- `getImageUrl()` passes the note path to `getPathFromMarkdownImage()` so relative Markdown links resolve (issue #310), and its `fileUrl` branch reads a Markdown link's target, `[a.jpg](file:///C:/a.jpg)`. Tests in `tests/unit/core/pixelBannerPlugin.fileUrl.test.js`.
- The "refresh banner image" command reports a failed or skipped refresh (the debounced `updateBanner` resolves `false`); tested in `tests/integration/bannerWorkflow.test.js`.

---

## `/src/core/headerMode.js`
Pure decisions for banner and icon headers (issues #322, #238, #267): each helper takes plain values (the plugin's settings, a note's frontmatter) and returns a value, with no DOM access.

**Methods**:
1. **getHeaderMode({ hasBannerSource, imageFailed, icon, iconImage })**  
   `banner`, `icon-only` or `none`. A banner wins unless its image failed and the note has an icon; an icon with no banner is `icon-only`.
2. **getIconLayoutVars(plugin, frontmatter, folderSpecific, { mode, bannerHeight })**  
   The `--pixel-banner-icon-*` variables the overlay reads: straddling the banner's bottom edge in `banner` mode, `ICON_ONLY_INSET_PX` below the top in `icon-only` mode. `--pixel-banner-icon-x-ratio` is the x position without a unit, for the backlinks rules (issue #350).
3. **getIconOnlyContentStart(plugin, frontmatter, folderSpecific)**  
   Where an icon-only note's content starts, in pixels: the note's own content start, else inset + icon height + padding and offsets + `ICON_ONLY_GAP_PX`.
4. **resolveMaxWidth(plugin, frontmatter)** and **maxWidthCssValue(resolved)**  
   A note's `readable`, `unset` or pixel value, else the Match readable line length toggle, else the Banner Max Width slider; and its CSS value (`var(--pixel-banner-readable-width, none)` for `readable`).
5. **resolveHideEmbeddedBanners(plugin, frontmatter, folderSpecific)**  
   Whether embedded notes drop their banner and icon header. Canvas note cards follow it too.
6. **EMBED_ROOT_SELECTOR**, **isEmbedRoot(el)** and **isCanvasCardRoot(el)**  
   The element an embedded note's header is built on: `.internal-embed.markdown-embed` (an embed in a note) or `.canvas-node-content.markdown-embed` (a Canvas note card, issue #329); `isCanvasCardRoot()` tells a card from an embed. `addPixelBanner`, `updateBanner` and `applyBannerSettings` in `bannerManager.js` and the post processor use them instead of checking the classes themselves.

Tests in `tests/unit/core/headerMode.test.js`.

---

## `/src/core/fieldRegistry.js`
The banner field registry: one hand-written entry per `custom*Field` setting, and the functions that read a field's names, resolve its value and write or clear it.

**Exports**:
1. **FIELDS** - Frozen table, one entry per field: `id`, `namesKey` (the `custom*Field` setting), `settingKey` and `folderKey` where the field has them (the icon fields the folder icon controls save have one), `default` where no setting exists or it may be empty by design, and `group` (`banner`, `icon`, `confetti`)
2. **getFieldNames(plugin, id)** - Every configured name, read live from the settings, comma-separated entries split and trimmed
3. **getPrimaryName(plugin, id)** - The first configured name
4. **getAllFieldNames(plugin, { excludeGroups })** - Every field's names, de-duplicated, optionally leaving out groups (`['confetti']` for banner refresh checks)
5. **resolveField(plugin, id, frontmatter, folderSpecific)** - Frontmatter, folder override, setting, then registry default; `null`, `undefined` and `''` fall through, `0` is real, `'true'`/`'false'` become booleans
6. **writeField(frontmatter, plugin, id, value)** - Inside a `processFrontMatter` callback: writes to the name the note already uses (else the primary name) and removes the field's other names
7. **clearField(frontmatter, plugin, id)** - Removes every configured name of the field

An unknown field id throws. Tests in `tests/unit/core/fieldRegistry.test.js`, including a guard that fails when a `custom*Field` in `DEFAULT_SETTINGS` has no entry.

---

## `/src/core/bannerIconHelpers.js`
Provides utility methods for managing the "icon overlay" feature on banners.

**Methods**:
1. **normalizeColor(color)**  
   Returns a normalized/cleaned color string (lowercase, no spaces) for consistency.
2. **getIconOverlay(plugin)**  
   Obtains a banner icon overlay from the pool or creates a new overlay `<div>` if none are available.
3. **returnIconOverlay(plugin, overlay)**  
   Resets and returns an icon overlay to the pool for later reuse.
4. **shouldUpdateIconOverlay(plugin, existingOverlay, newIconState, viewType)**  
   Checks whether the existing icon overlay's styling or state differs from the desired icon state and thus needs an update.
5. **handleSetBannerIcon(plugin)**  
   Opens an emoji selection modal and updates frontmatter with the chosen banner icon through `writeField(frontmatter, plugin, 'icon', emoji)`; removing the emoji clears it under every configured name (`clearField`).
6. **handleSetBannerIconImage(plugin)**  
   Opens the Icon Image Selection modal for adding images to banner icons, supporting local images, web URLs, and online collections. The pick is written with `writeField(frontmatter, plugin, 'iconImage', value)` (`fieldRegistry.js`): the name the note already uses, else the primary name, and the field's other names are removed. The banner refresh waits until the metadata cache holds that written value (link formats included). Tests in `tests/unit/core/bannerIconHelpers.simple.test.js`.
7. **applyIconRotation(iconElement, rotationDegrees)**  
   Applies rotation transformation to the banner icon based on user-defined degree values (0-360 degrees).
8. **cleanupIconOverlay(plugin, view)**  
   Removes any non-persistent icon overlays from the specified view.

---

## `/src/core/bannerManager.js`
Handles adding and updating "pixel banners" (the large images at the top of notes).

**Methods**:
1. **addPixelBanner(plugin, el, ctx)**  
   Creates or updates a banner `<div>` in the specified element, adds icons (e.g. view, pin, refresh, set icon). Claims the banner for each render (`bannerDiv._pixelBannerRender`) and stops after each `await` once a newer render or a cleanup has taken it over, so a slow image for a note the pane has left is never painted; the refresh icon claims it the same way, and hiding a banner sets it to `null`. Field values (the embedded-note CSS variables, Image Display and repeat, the select-image flag colour) come from `resolveField` in `fieldRegistry.js`, so embeds honour `banner-fade` and `0` sticks. Both video paths, the first render and the keyword refresh icon, build the `<video>` through one inner `buildBannerVideo(bannerDiv, fileUrl, imageDisplay)`, so a refreshed video keeps Image Display. Tests in `tests/unit/core/bannerManager.embed.test.js` and `tests/unit/core/bannerManager.keywordRefresh.test.js`.
2. **updateBanner(plugin, view, isContentChange, updateMode)**  
   Core method to apply or refresh a banner in a particular MarkdownView, with various modes for partial or full updates. Decides the header mode of a main pane (banner, icon-only or none; `clearHeaderLayout()`, `applyIconOnlyLayout()`) and of each embedded note (`applyEmbedIconOnlyLayout()`, skipped when embedded note banners are hidden); the icon overlay needs no banner element and carries no inline styles. A Canvas note card root counts as an embed (`isEmbedRoot()`), and unlike other embeds it also renders the headers of the notes embedded in it, since no pane pass reaches them (issue #329). Tests in `tests/unit/core/bannerManager.updateBanner.test.js` and `tests/unit/core/bannerManager.embed.test.js`. Exported with a trailing 50 ms debounce per pane (keyed by `view.contentEl`; calls within the window merge, and ENSURE_VISIBILITY never replaces a stronger pending mode; returns a promise that resolves once the merged update has run, to `false` when it threw or was skipped as a repeat and `true` otherwise (it never rejects), and a failed update clears the pane's marker so `handleLayoutChange` retries it), and skips a repeat for the same pane and file within 250 ms unless the new call is stronger (a content change after a run without one, or a full update after an `ENSURE_VISIBILITY` run, such as the reading-view post-processor's); both used to be global or per file path, which dropped the update of a second pane showing the same note (issue #207). Records the rendered note on `contentEl._pixelBannerFilePath`. Reads every field value (image display and repeat, height, fade, radius, max width, the icon overlay state) through `resolveField`.
3. **applyBannerSettings(plugin, bannerDiv, ctx, isEmbedded)**  
   Applies style-based settings: fade, size, border radius, max-width, alignment, etc., to the banner `<div>`. Exported without a throttle: a shared one dropped the call for a second banner rendered within 350ms (issue #333). A `ctx` without `bannerHeight`, `fade` or `borderRadius` (the markdown post-processors pass none) gets them from frontmatter, folder and global settings instead of writing `undefinedpx`. Every field value comes from `resolveField` (`0` is a real value, `''` falls through to the next step). A banner inside `.hover-popover` is capped at `popoverBannerMaxHeight` by `capPopoverBannerHeight` (issue #342). Tests in `tests/unit/core/bannerManager.applyBannerSettings.test.js`.
4. **applyContentStartPosition(plugin, el, contentStartPosition)**  
   Sets the vertical offset at which the note content begins below the banner.
5. **applyBannerWidth(plugin, el)**  
   Ensures the banner matches the width of the note's container.
6. **updateAllBanners(plugin)**  
   Iterates through all workspace leaves and updates banners in each markdown view, through the per-pane debounced `updateBanner` (merges with a pending update, never rejects).
7. **updateBannerPosition(plugin, file, position)**  
   Updates the note's frontmatter for custom X/Y positions (used by "Target Position" modals).
8. **insertPersistentElement(container, el)**
   Inserts one of our elements (icons) after our other front elements and before Obsidian's own children. Our elements must never trail the note's sections, or heading fold in reading view breaks (issue #315).
9. **installPersistentChildrenOverride(container)**
   Installs the `setChildrenInPlace` override (feature-detected, once per container, fail-safe) that keeps the banner, icon overlay and icons in front of the children Obsidian passes in.
10. **setBannerBackground(bannerDiv, fileUrl)**
   Sets the banner's `background-image`, waiting for the new image to decode when one is already showing, so switching notes never paints the banner empty (issue #327). The latest call wins; a banner cleared meanwhile stays cleared. Also used by the refresh icon for vault images, and `addPixelBanner` clears `background-image` when it hides a banner that has no image, so the old one cannot flash back. Tests in `tests/unit/core/bannerManager.setBannerBackground.test.js` and `tests/integration/bannerWorkflow.test.js`.
11. **setBannerVideoSource(videoEl, fileUrl)**  
   Sets a banner video's `src`, first putting `app://` (vault) videos in CORS mode (`crossOrigin = 'anonymous'`): they come from another origin than `app://obsidian.md`, so otherwise they taint the canvas Export to PDF draws their frame on (issue #323). Remote videos are left alone. Used by `addPixelBanner`'s shared video builder. Tests in `tests/unit/core/bannerManager.setBannerVideoSource.test.js`.

---

## `/src/core/printBanner.js`
Adds the banner to Obsidian's Export to PDF render (`.print > .markdown-preview-view`) synchronously from the markdown post processor, since the async `updateBanner()` path finishes after the print (issue #323). No fetch, no timers, no writes to the pane's caches.

**Methods**:
1. **isPrintRender(containerEl)**  
   True for the top level preview of a print render; false for notes embedded in it, normal reading views and hover popovers.
2. **resolvePrintImageSource(plugin, file, bannerImage)**  
   Returns `{ src }` from the image the open pane cached, else a direct URL or a vault image's resource path, else `null` (keywords, `file://` and uncached `mp4`/`mov` files print nothing). A cached video (an `isVideo` entry or a `/media-attachment/` `.mp4`/`.mov` URL) prints the frame from `grabVideoFrame()`, or nothing without one.
3. **addPrintBanner(plugin, containerEl, { file, frontmatter, bannerImage })**  
   Inserts `div.pixel-banner-print` with an `<img>` (plus the pane's icon when it has one, with `has-icon` on the wrapper) as the container's first child, once per render, built from the print document, and applies the banner settings to it. Image Display `contain` adds `pixel-banner-print-contain`. Without a banner value or a printable image it prints the pane's icon alone (`pixel-banner-print-icon-only`, in normal flow), or nothing without a pane icon. The icon variables are written on the wrapper in both cases, because the cloned overlay has no inline styles. Errors are caught and logged; the export always completes.
4. **clonePaneIcon(plugin, file)**  
   Returns a copy of the `.banner-icon-overlay` the open pane showing the note already rendered (without `data-persistent`, skipping icons of embedded notes), or `null`.
5. **grabVideoFrame(plugin, file)**  
   Draws the frame the pane's `video.pixel-banner-video` is showing on a canvas in the main document and returns it as a JPEG data URL; `null` when no frame is ready or a cross-origin video has tainted the canvas. Panes are found with `findPaneForFile()`, which skips leaves that are not a `MarkdownView` (deferred tabs).

---

## `/src/core/bannerUtils.js`
General-purpose utilities for processing banner-related inputs and folder-based overrides.

**Methods**:
1. **getInputType(input)**  
   Figures out if the banner input is a local vault path, an Obsidian link, a Markdown image or link (`markdownImage`), a direct URL, or a keyword for API usage.
2. **getPathFromObsidianLink(link)**  
   Resolves an internal link `[[...]]` to the corresponding file in the vault.
3. **getMarkdownLinkTarget(input)**  
   Returns the target of `![alt](target)` or `[text](target)` (the form Obsidian writes when "Use [[Wikilinks]]" is off), handling `<angle brackets>`, a trailing `"title"`, `'title'` or `(title)` (also after angle brackets), one level of brackets in the alt text, and URL-encoded vault paths; `null` for anything else (issue #310). Used by `getPathFromMarkdownImage` and by the `fileUrl` branch of `getImageUrl` in `pixelBannerPlugin.js`; `getInputType` and `getIconImageInputType` only need the shape test, `isMarkdownLink`.
4. **getPathFromMarkdownImage(link, sourcePath)**  
   Resolves a Markdown image or link to a URL or a vault file (an exact-path file first, then link resolution relative to the note). Both the banner (`getImageUrl`) and banner icon callers pass the note path.
5. **getVaultImageUrl(path)**  
   Reads an image from the vault, returns a `blob:` URL to display in the banner. One URL per image file is shared by every note and pane (keyed by vault path and `stat.mtime`), replaced and revoked when the file changes; concurrent requests get the same URL. Videos use the resource path. **isVaultImageBlobUrl(url)** tells the revoke sites (`cacheHelpers.js`, `domManager.js`, `eventHandler.js`) to leave a shared URL alone, **releaseVaultImageBlobUrl(url)** drops one that failed to load, and **releaseAllVaultImageUrls()** revokes them all on unload. Tests in `tests/unit/core/bannerUtils.test.js`.
6. **preloadImage(url)**  
   Preloads or "fetches" an image so it can be cached or validated.
7. **getFolderPath(filePath)**  
   Returns just the folder portion (directory path) from a file path.
8. **getFolderSpecificImage(filePath)**  
   Checks the plugin's folder-based overrides for a matching path and merges any configured image settings.
9. **getRandomImageFromFolder(folderPath)**  
   Picks a random image from the specified vault folder; null for a missing or empty folder, or a value that is not a folder path (`updateBanner` passes the `banner-shuffle` folder or a folder group's `shuffleFolder`).
10. **getActiveApiProvider()**  
   Chooses an image-hosting provider, or picks one randomly if the user has selected "all".
11. **hasBannerFrontmatter(file)**  
   Checks the file's frontmatter for the presence of a banner field.
   **hasBannerSource(file)** and **hasBannerOrIcon(file)** (bound on the plugin): whether the note gets a banner from a banner field, a shuffle field or a folder entry; and whether it has that or an icon. The second gates the Position, Size, & Style button and command now that a note can show an icon without a banner. Tests in `tests/unit/core/bannerUtils.test.js`.
12. **createFolderImageSettings(folderImage)**  
   Creates or merges the folder-specific image settings, optionally randomizing if shuffle is enabled.
13. **isMarkdownLink(input)**  
   Whether the value has the `![alt](target)` / `[text](target)` shape, even with an empty target; `getInputType` and `getIconImageInputType` classify it as `markdownImage` (an empty link shows no banner instead of running a keyword search).

---

## `/src/core/cacheHelpers.js`
Implements caching logic to speed up banner loads and reduce repeated API calls.

**Methods**:
1. **generateCacheKey(filePath, leafId, isShuffled)**  
   Produces a unique cache key for a note and leaf, plus shuffle state if relevant.
2. **getCacheEntriesForFile(filePath)**  
   Fetches all cache objects associated with a given file path.
3. **cleanupCache(force = false)**  
   Removes stale or excessive entries from the banner cache, optionally forced.
4. **invalidateLeafCache(leafId)**  
   Finds and removes any cache entries related to the specified leaf.

None of them revokes a shared vault image blob URL (`isVaultImageBlobUrl`), which other panes may still show.

---

## `/src/core/domManager.js`
Manages DOM observers and watchers to keep banners in sync when Obsidian reflows or modifies the document.

**Methods**:
1. **setupMutationObserver()**  
   Watches `document.body` for banner removal (safety net to re-ensure the banner) and editor mode switches (a new `.cm-sizer`). Also re-ensures an icon overlay removed from a `pixel-banner-icon-only` view (an icon-only note has no banner to watch). Intentionally ignores `.markdown-preview-section` adds (scroll churn), since the `setChildrenInPlace` override keeps the banner in place during reconciliation.
2. **setupResizeObserver(viewContent)**  
   Attaches a `ResizeObserver` to adjust banner width dynamically when the container changes size.
3. **watchSizerOffset(viewContent)**  
   Measures where the editing view's `.cm-sizer` sits in its scroller into `--pixel-banner-sizer-left`, `--pixel-banner-sizer-top` and `--pixel-banner-scroller-width`, and keeps them current with a `ResizeObserver` from the pane's own window (recreated when the pane moves to another window). The `.cm-sizer.has-backlinks` rules in `styles.css` use them to keep the banner, icon and buttons in place while backlinks show in the note (issue #350). `updateBanner()` calls it for every main pane, and `handleLayoutChange()` for every open note, so a pane moved to a pop-out window gets that window's observer.
4. **updateFieldVisibility(view)**  
   Hides banner-related frontmatter fields in Reading mode and Live Preview if plugin settings require it (issue #346). The fields are every name in the field registry (`getAllFieldNames` from `fieldRegistry.js`).
5. **updateEmbeddedTitlesVisibility()**  
   Toggles whether embedded note titles are displayed or hidden in embeds.
6. **updateEmbeddedBannersVisibility()**  
   Toggles whether embedded banners are displayed in embedded notes. The rule that hides an embed's pusher uses `.pixel-banner-image ~ .markdown-preview-pusher`, so it still matches with the icon overlay between them (issue #315). Every rule also covers Canvas note cards (`.canvas-node-content.markdown-embed`, issue #329).
7. **cleanupPreviousLeaf(previousLeaf)**  
   Removes pixel banner elements, pinned overlays, and blob URLs from a leaf that the user navigated away from. It leaves shared vault image blob URLs alone and releases the banner's render claim (`_pixelBannerRender = null`), so a fetch still running for that leaf cannot paint it.

---

## `/src/core/eventHandler.js`
Defines major event callbacks for Obsidian's workspace (e.g., leaf changes, mode changes).

**Methods**:
1. **handleActiveLeafChange(leaf)**  
   Cleans up the previous leaf's banner resources, updates or shuffles the new leaf's banner, and caches state. Skips a repeat within 300ms only for the same view and file (a `WeakMap` keyed by view), so a note re-opened in a new view, as the Homepage plugin does on startup, still gets its banner (issue #333). With a cached state it refreshes when a registry field outside the confetti group changed (`getAllFieldNames`). The cached icon state is built with `resolveField`, so an `icon-opacity` of `0` sticks.
2. **handleLayoutChange()**  
   Called when Obsidian's layout is reorganized; cleans up orphaned cache, re-updates any banners if needed, and drops confetti effects of closed or re-targeted panes. Also updates visible non-active panes whose banner was rendered for a different note (`contentEl._pixelBannerFilePath`), such as linked tabs, which change note without an `active-leaf-change` (issue #207). Once that update resolves and the pane still shows the note, it starts the note's confetti effect (`handleConfettiForNote`).
3. **handleModeChange(leaf)**  
   Re-renders or hides frontmatter fields if the user toggles between preview/edit modes.
4. **handleSelectImage()**  
   Opens a modal to select or upload a new banner image from the vault, then writes it with `processFrontMatter` and `writeField(fm, plugin, 'banner', value)` (`fieldRegistry.js`): the name the note already uses, else the primary name, and the other banner names are removed. Tests in `tests/unit/core/eventHandler.test.js`.
5. **handleBannerIconClick()**  
   Opens the Select Pixel Banner modal for choosing between different banner selection methods.
6. **handleConfettiForNote(leaf, frontmatter)**  
   Starts, updates or stops the confetti effect of one pane (keyed by `leaf.id`), after the mobile and reduced-motion gates.
7. **handleConfettiCleanup(previousLeaf)** / **handleConfettiMetadataChange(file, cache)**  
   Stop a pane's effect when it leaves its note; route a frontmatter change to every pane showing the file.
8. **runConfettiPass()** / **reconcileConfettiEffects()**  
   Apply confetti to every open markdown pane (startup, settings save, reduced-motion change); drop effects whose pane is gone.

---

## `/src/core/settings.js`
Functions for loading and saving plugin settings to disk.

**Functions**:
1. **loadSettings(plugin)**
   Reads the plugin's data, merges with defaults, ensures array-based fields.
2. **saveSettings(plugin)**
   Persists setting changes, then triggers a re-check of banners to apply updates and re-runs the confetti pass.

---

## `/src/core/confettiManager.js`
Manages the lifecycle and rendering of confetti/particle effects, one effect per pane (keyed by leaf id) plus the modal preview.

**Exports**: `confettiManager` (singleton), `ConfettiManager`, `ConfettiEffect`, `PREVIEW_EFFECT_ID`, `CONFETTI_HOST_CLASS`, `isLightTheme()`, `getConfettiBlockReason(plugin, overrides)` (`'mobile'`, `'reduced-motion'` or null), `shouldRunConfetti(plugin, overrides)` (true when there is no block reason), `LIVE_PARTICLE_BUDGET` (1500) and `budgetParticleCount(config)` (lowers a continuous effect's per-burst count so particles alive at once, count x `ticks` frames / interval, stay under the budget; one-shot effects and configs under budget keep their count)

**Class**: `ConfettiEffect` - one pane's canvas, main-thread canvas-confetti instance (`useWorker: false`), timers and observers. Runs only while the document is visible, the pane has a size and its banner is on screen (it watches the banner inside the shown scroller, otherwise the pane container against the viewport, re-targeting the banner once the pane is shown, at each burst while it still watches the container, and on a matching `update()`); adds `pixel-banner-confetti-host` to a static container and removes it when the last effect there is disposed. A one-shot effect calls `releaseAfterBurst()` when its burst's animation promise resolves: it disconnects both observers and shrinks the canvas to 0x0 but keeps the effect, so `update()` still skips an unchanged config. Methods: `start()`, `handleResize()`, `observeVisibility()`, `reconcile()`, `releaseAfterBurst()`, `pause()` / `resume()`, `stop(fadeMs)`, `dispose()`, `removeHostClass()`.

**Class**: `ConfettiManager` (singleton)

Icon-only mode (`isIconOnly`, a note with an icon and no banner): the modal gets `pixel-banner-target-icon-only` and the banner controls carry `pixel-banner-banner-only`, which `styles.css` hides, leaving content start and the icon controls. Max width has a `readable` checkbox, exclusive with the pixel value (issue #267).

**Key Methods**:
1. **init(plugin)** / **destroy()** - Registers the visibility listener and an unload cleanup through the plugin; disposes every effect
2. **mapPosition(position)** - Maps position strings ('top', 'center', etc.) to canvas coordinates
3. **getEdgePosition(position, index, total, yOffset)** / **getRandomEdgePosition(position)** - Positions along edges
4. **createEmojiShapes(emojiString, scalar)** - Converts emoji strings to canvas-confetti shapes
5. **buildOptions(presetName, overrides)** - Merges preset config with user overrides; in the light theme, presets with a light palette use it unless the note sets colours
6. **start(effectId, containerEl, presetName, overrides, opts)** - Starts an effect in a container
7. **update(effectId, containerEl, presetName, overrides, opts)** - Starts, or restarts only when the config really changed
8. **fireBurst(confettiInstance, config, baseOptions)** - Executes particle bursts with different spread modes, using the budgeted `particleCount` from `buildOptions`; returns the canvas-confetti animation promise
9. **stop(effectId, fadeOutDuration)** / **stopAll(immediate)** - Stops effects with a fade-out
10. **pause(effectId)** / **resume(effectId)** - Pause or resume one effect by id; nothing in `src/` calls them outside `confettiManager.js` (the modal stops the note's effect while it is open and restarts it on Cancel)
11. **hasActiveEffect(effectId)** / **getEffect(effectId)** / **getNoteEffectIds()** / **refreshVisibility()**

---

## `/src/core/confettiPresets.js`
Defines preset configurations for different confetti visual effects.

**Exports**:
- **REQUIRED_PRESET_KEYS** - Keys every preset must define, so the modal, `diffFromPreset` and the renderer see the same baseline
- **CONFETTI_PRESETS** - Object containing 14 preset configurations:
  - snow, snowflakes, leaves, rain_light, rain_heavy, space, aliens
  - fireworks, confetti, hearts, sparkles, pop_rocks, crystals, bubbles

**Functions**:
1. **getPresetNames()** - Returns array of available preset names
2. **getPreset(name)** - Gets a preset by name
3. **getPresetCopy(name)** - Gets a deep clone of a preset
4. **getLightThemeColors(name)** - The light-theme palette for presets drawn mostly in white (snow, snowflakes, space, aliens), or null

---

## `/src/core/confettiShapes.js`
Defines custom SVG path shapes for confetti particles.

**Constants**:
- **SHAPE_PATHS** - Object with 13 SVG path definitions: diamond, snowflake, alien, ufo, raindrop, triangle, heart, leaf, gem, gem2, gem3, gem4, gem5
- **SHAPE_MATRICES** - Precomputed `shapeFromPath` transform matrix for each `SHAPE_PATHS` entry, so compiling a shape does not sample the path on the main thread

**Functions**:
1. **getPathShape(shapeName)** - Compiles and caches SVG paths into canvas-confetti shapes (null for an unknown name, which falls back to the default shapes)
2. **isCustomPathShape(shapeName)** - Checks if a shape name is a custom path
3. **getCustomShapeNames()** - Returns all available custom shape names
4. **clearShapeCache()** - Clears the compiled shape cache

---

## `/src/modal/modals/emojiSelectionModal.js`
**Class**: `EmojiSelectionModal` (extends `Modal`)  
Lets users pick from an emoji list to set the banner icon. After an icon is saved on a note with no banner it opens Position, Size, & Style in its icon-only mode (`savedIcon`).

**Key Methods**:
- **onOpen()**: Renders the modal's search box, emoji grid, and "Set Banner Icon" button.  
- **updateEmojiGrid()**: Filters and shows emojis in a grid by category.  
- **getEmojiDescription(emoji)**: Retrieves a textual description from an internal map.  
- **onClose()**: Cleans up.
- Removing the icon clears each icon field with `clearField` (`fieldRegistry.js`), so a value set under any configured name goes; whether an icon image is set (which keeps its image settings) is read under every configured name with `resolveField`; the current icon's name comes from `getPrimaryName`. Tests in `tests/unit/modal/emojiSelectionModal.simple.test.js`.

---

## `/src/modal/modals/folderSelectionModal.js`
**Class**: `FolderSelectionModal` (extends `FuzzySuggestModal`)  
Prompts the user to pick a folder from the vault.

**Key Methods**:
- **getItems()**, **getItemText()**, **onChooseItem()**: Standard fuzzy search overrides.  
- **onOpen()**: Pre-populates the input with a default folder.

---

## `/src/modal/modals/generateAIBannerModal.js`
**Class**: `GenerateAIBannerModal`  
Provides an interface to call "Pixel Banner Plus" AI to generate a banner image.

**Key Methods**:
1. **generateImage()**  
   Sends the prompt and desired size to the AI endpoint, updates the UI upon success or failure.  
2. **checkDownloadHistory(img)**  
   Checks if the user already downloaded that image previously.  
3. **onOpen()**  
   Builds the entire form (prompt, width/height sliders, "Generate Image" button, plus a "Recently Generated" history).  
4. **getPromptInspiration() & getPromptInspirationFromSeed()**  
   Calls an endpoint for random or seed-based new prompt suggestions.  
5. **refreshHistoryContainer()**  
   Reloads the recent images from the service.  
6. **updateHistoryContent()**  
   Updates the history container with images using pagination.  
7. **updatePaginationUI()**  
   Updates the pagination UI with buttons for navigating through the history.  
8. **onClose()**  
   Clears the modal content.

Both banner writes made in its own `processFrontMatter` callbacks (the history image click and the generated image click) go through `writeField(frontmatter, plugin, 'banner', value)` (`fieldRegistry.js`), so comma-separated banner names and the name a note already uses are respected. Tests in `tests/unit/modal/generateAIBannerModal.test.js`.

---

## `/src/modal/modals/imageSelectionModal.js`
**Class**: `ImageSelectionModal`  
Lists user's images from the vault to pick from, or to upload a new one.

**Key Methods**:
1. **confirmDelete(file)** and **deleteImage(file)**  
   Confirms and performs deletion of an image from the vault.  
2. **onOpen()**  
   Renders search box, upload button, sorting/pagination, image grid.  
3. **updateImageGrid()**  
   Filters, sorts, and paginates the displayed image files.  
4. **sortFiles(files)**, **formatFileSize(bytes)**, **formatDate(time)**  
   Utility methods for sorting and pretty-displaying file data.  
5. **onClose()**  
   Clears UI.

Its injected `.pixel-banner-image-modal` rules were removed with the image view modal's move into `styles.css` (issue #328).

---

## `/src/modal/modals/iconImageSelectionModal.js`
**Class**: `IconImageSelectionModal` (extends `Modal`)  
Picks an image for the banner icon from two tabs: **💾 Local Image** (vault images with search, sorting, paging and delete) and **📑 Collections** (Pixel Banner Plus icon categories, paged and searchable, shown only when the API is reachable).

**Key Methods**:
1. **onOpen()**  
   Builds both tabs, the local image grid and the tab switching.
2. **checkServerStatus()**  
   Pings the Pixel Banner Plus API to decide whether the Collections tab is offered.
3. **fetchIconCategories()** / **fetchIconsByCategory()**  
   Load icon categories and one page of a category's icons.
4. **initializeCollectionsTab(contentEl)** / **renderIcons(icons, totalPages, totalCount)**  
   Build the Collections UI and draw a page of icons.
5. **searchIcons()**  
   Searches Collections icons by keyword.
6. **onChooseIcon(icon)**  
   Downloads a chosen Collections icon into the vault and hands its path to the callback.
7. **updateImageGrid()**, **sortFiles(files)**, **getShortPath(path)**, **confirmDelete(file)** / **deleteImage(file)**  
   Local tab grid, ordering, path display and deletion.
8. **onClose()**  
   Empties the modal.

Choosing an image writes nothing itself: the path goes to the callback. Removing the icon clears each icon field with `clearField` (`fieldRegistry.js`), under every configured name; with a text or emoji icon set (checked under every configured icon name, with `getFieldNames`) only the icon image, its size multiplier and its alignment are cleared. Tests in `tests/unit/modal/iconImageSelectionModal.test.js`.

Its injected `.pixel-banner-image-modal` rules were removed with the image view modal's move into `styles.css` (issue #328).

---

## `/src/modal/modals/pixelBannerStoreModal.js`
**Class**: `PixelBannerStoreModal` (extends `Modal`)  
Provides interface to browse and select banners from the Pixel Banner Plus collection, with full support for both image and video banners.

**Key Methods**:
1. **onOpen()**  
   Renders the store interface with category dropdown, search functionality, and pagination.
2. **loadCategoryImages(categoryId, page)**  
   Fetches images/videos for the selected category with pagination support.
3. **displayImages(items)**  
   Renders items in a responsive grid with video badges, thumbnails, and voting UI.
4. **createImageCard(item)**  
   Creates individual cards for images/videos with play overlays for videos.
5. **showPreview(item)**  
   Opens purchase confirmation modal with image/video preview capabilities.
6. **downloadAndSaveBanner(item)**  
   Handles downloading and saving both images and videos with proper file extensions.
7. **saveVideoFileWithPrompts(videoData, filename)**  
   Manages video file saving workflow with folder and filename prompts.
8. **saveVideoLocally(videoData, folderPath, filename)**  
   Performs actual video file saving from base64 data.
9. **searchImages(query, page)**  
   Implements search functionality across all banner types.
10. **loadVoteStats(items)**  
    Loads voting statistics for banners when voting is enabled.
11. **addStyle()**  
    Injects comprehensive styling including video badges and modal layouts.

The modal now supports video banners with thumbnails, play icons, proper file extension handling, and maintains the same user experience for both images and videos. Video files are saved with correct extensions (.mp4/.mov) and users can select save locations. Its banner writes go through `handlePinIconClick` (images) and `updateNoteFrontmatter` (videos), both on `writeField`. Tests in `tests/unit/modal/pixelBannerStoreModal.test.js`.

---

## `/src/modal/modals/selectPixelBannerModal.js`
**Class**: `SelectPixelBannerModal` (extends `Modal`)  
**Description**:  
- The main selection modal for choosing the banner source type or modification method.
- Presents different options for banner images based on available features and API status.
- The icon buttons (Icon Image, Icon Emoji & Text) and their commands work on any note; Position, Size, & Style needs a banner source or an icon (`hasBannerOrIcon()`).

**Key Methods**:
1. **onOpen()**  
   Initializes the UI and begins API verification if necessary.
2. **initializeBasicUI()**  
   Sets up the core UI elements that don't depend on API status.
3. **initializeAPIDependentSections()**  
   Configures UI sections that require API access.
4. **updateAPIStatusUI()**  
   Updates the UI to reflect current API connection status.
5. **createBannerSelectionOptions()**  
   Generates clickable options for different banner sources.
- Every frontmatter write and clear (the vault pick's banner, the icon image, the emoji icon) goes through `writeField` / `clearField` in `fieldRegistry.js`, so comma-separated names and the name a note already uses are respected. Tests in `tests/unit/modal/selectPixelBannerModal.test.js`.

---

## `/src/modal/modals/webAddressModal.js`
**Class**: `WebAddressModal` (extends `Modal`)  
Allows users to enter a URL for a banner image, validates it, and sets it in the frontmatter.

**Key Methods**:
1. **onOpen()**  
   Renders the URL input field, error container, and buttons for setting the banner or returning to the main menu.
2. **validateImageUrl(url)**  
   Validates that the provided URL leads to a valid image by attempting to load it.
3. **showError(message)** and **clearError()**  
   Utility methods to display or remove validation error messages.
4. **addStyle()**  
   Injects custom styling for the URL modal layout.
5. **onClose()**  
   Cleans up the modal content and styles.
- **Set Banner** writes the URL with `writeField(frontmatter, plugin, 'banner', url)` (`fieldRegistry.js`), respecting comma-separated banner names and the name a note already uses. Tests in `tests/unit/modal/webAddressModal.test.js`.

The modal handles validation of image URLs, provides user feedback for errors, and updates note frontmatter with the validated URL as a banner image source.

---

## `/src/modal/modals/imageViewModal.js`
**Class**: `ImageViewModal`  
Shows banners at larger size in a centered modal, now supporting both images and videos. The modal gets the `pixel-banner-image-viewer` class and is styled from `styles.css` (no injected `<style>`, no inline positioning); Obsidian's `.modal-container` centers it (issue #328).

**Key Methods**:
- **onOpen()**: Embeds images or videos in the modal with appropriate controls. Automatically detects video files (MP4, MOV) and displays with video player controls.
- **isVideoUrl(url)**: Detects video file types for proper rendering.
- **getActualUrl(imageUrl)**: Handles both string and object format URLs (for API responses).
- **onClose()**: Cleans up.

---

## `/src/modal/modals/releaseNotesModal.js`
**Class**: `ReleaseNotesModal`  
Displays release notes (when the plugin updates).

**Key Methods**:
- **onOpen()**: Builds the release notes UI.  
- **onClose()**: Empties the modal.

---

## `/src/modal/modals/saveImageModal.js`
**Class**: `SaveImageModal`  
Lets the user specify a file name for a new image being saved to the vault.

## `/src/modal/modals/pinChoiceModal.js`
**Class**: `PinChoiceModal`  
Presents user with choice to either save API image locally or pin the URL directly to frontmatter.

**Key Methods**:
- **onOpen()**: Shows a text field for the file name and a toggle for "use as banner."  
- **onClose()**: Empties out the modal.

---

## `/src/modal/modals/targetPositionModal.js`
**Class**: `TargetPositionModal` (extends `Modal`)  
Interactive editor for a note's banner: a draggable or clickable target box for X/Y, plus controls for display mode and zoom, height, max width, content start, alignment, fade, repeat, border radius, title colour, and the banner icon (size, image size, rotation, colours, font weight, padding, border radius, offsets, alignment). `onOpen()` catches a failure of its async `setupUI()`, so it cannot become an unhandled rejection.

**Key Methods**:
1. **onOpen()** / **setupUI()**  
   Read the current frontmatter and build the target box and every control.
2. **updateDisplayMode(mode, zoom?)**  
   Writes the display type (cover, contain, auto or a custom zoom).
3. **updateBanner...()** setters (`updateBannerHeight`, `updateBannerMaxWidth`, `updateBannerContentStartPosition`, `updateBannerAlignment`, `updateBannerFade`, `updateBannerBorderRadius`, `updateRepeatMode`, `updateTitleColor`)  
   Write one banner frontmatter field each.
4. **updateBannerIcon...()** setters (`XPosition`, `Size`, `ImageSizeMultiplier`, `Rotate`, `Color`, `FontWeight`, `BgColor`, `PaddingX`/`PaddingY`, `BorderRadius`, `VerticalOffset`, `TextVerticalOffset`, `ImageAlignment`)  
   Write one banner icon frontmatter field each.
5. **addStyle()** / **onClose()**  
   Inject the crosshair styles and remove them on close. `addStyle()` keeps its element on `this.styleEl` and `onClose()` removes exactly that one, never another plugin's `<style>`.
- Field names come from `getPrimaryName`, values from `resolveField`, and every write or reset inside its `processFrontMatter` calls goes through `writeField` / `clearField` (`fieldRegistry.js`).
- Confetti row (`.confetti-effect-section`): shows the note's effect as active, none or unknown preset (status classes in `styles.css`) and opens `ConfettiModal`.

---

## `/src/modal/modals/confettiModal.js`
**Class**: `ConfettiModal` (extends `Modal`)
Provides a comprehensive UI for configuring confetti particle effects per note.

**Key Methods**:
1. **onOpen()** - Builds the modal interface with sections for particles, appearance, timing; starts the live preview
2. **buildParticleSection()** - Creates controls for count, size, speed, gravity, drift, duration
3. **buildAppearanceSection()** - Creates controls for position, colors, shapes, emoji, 3D wobble
4. **buildTimingSection()** - Creates controls for continuous effects and burst intervals
5. **buildAccessibilitySection()** - Creates controls for reduced motion preference
6. **createSliderWithInput()** - Creates paired slider + text input for numeric values
7. **createRangeSlider()** - Creates dual-thumb range sliders with visual feedback
8. **renderColorSwatches()** - Renders interactive color picker interface
   - **updateColorHint()** - In the light theme, notes on the Colours row that a white preset draws in darker colours until a colour is changed
9. **updatePreview()** / **setPreviewNotice(reason)** - When `getConfettiBlockReason` blocks the preview, shows why on the `.confetti-preview-notice` line (reduced motion, mobile) instead of nothing; otherwise renders the live preview over the modal via `confettiManager` under `PREVIEW_EFFECT_ID` (same render path as the on-note effect), on a fixed layer positioned through CSS variables
10. **schedulePreviewUpdate()** - Debounced (100ms) preview refresh; hooked into `checkIfModified()` so every control change refreshes the preview
11. **cleanupPreview()** - Stops the preview effect and cancels pending debounced refreshes (called from `onClose()`)
12. **suppressNoteEffect()** / **restoreNoteEffect()** - Pauses the note's own active effect while the modal previews (so the two don't compete visually); restores it on Cancel, no-op on Apply
13. **applySettings()** - Saves confetti configuration to note frontmatter
14. **resetToDefaults()** - Resets settings to preset defaults
- **initializeSettings()** merges the preset defaults with the note's overrides; a built-in shape the note picked (`shapes` without `customShapes`) clears the preset's custom shape so the Shape dropdown shows what is drawn
15. **triggerConfettiOnNote()** - Fires the real effect on the active note after Apply
- Styles live in `styles.css` under `.confetti-modal`; the modal sets classes (`is-hidden`, `confetti-setting-disabled`, `confetti-number-input`) and CSS variables (`setCssProps`) instead of inline styles

---

## `/src/modal/modals/iconFolderSelectionModal.js`
**Class**: `IconFolderSelectionModal` (extends `FuzzySuggestModal`)  
Allows selection of a folder containing images to use as banner icons.

**Key Methods**:
1. **getItems()**  
   Returns a list of folders from the vault.
2. **onChooseItem(folder)**  
   Sets the selected folder as the source for banner icons.

---

## `/src/modal/modals/dailyGame.js`
**Class**: `DailyGameModal` (extends `Modal`)  
Provides a daily game or challenge feature within the plugin.

**Key Methods**:
1. **onOpen()**  
   Renders the daily game interface with game elements and instructions.
2. **initializeGame()**  
   Sets up the game state, rules, and initial layout for the player.
3. **handleUserInteraction()**  
   Processes user inputs and updates the game state accordingly.
4. **updateGameUI()**  
   Refreshes the UI based on current game state and progress.
5. **onClose()**  
   Cleans up the game state and modal content.

---

## `/src/modal/modals.js`
Exports all modals from the `modal/modals` directory.

**Exports**:
- `ReleaseNotesModal`
- `ImageViewModal`
- `ImageSelectionModal`
- `FolderSelectionModal`
- `GenerateAIBannerModal`
- `SaveImageModal`
- `EmojiSelectionModal`
- `TargetPositionModal`
- `SelectPixelBannerModal`
- `PixelBannerStoreModal`
- `WebAddressModal`
- `DailyGameModal`
- `IconImageSelectionModal`
- `IconFolderSelectionModal`

---

## `/src/resources/constants.js`
**Exports**:  
- `PIXEL_BANNER_PLUS`: Holds API-related URL endpoints and defaults for the optional advanced service.

---

## `/src/resources/emojis.js`
**Exports**:  
- `emojiList`: Organized categories of emojis, used in `EmojiSelectionModal`.  
- `emojiDescriptions`: Mappings of emoji to descriptive text for search.

---

## `/src/resources/flags.js`
**Exports**:
- `flags`: Variouls colored flags to be used as the Pixel Banner icon.

---

## `/src/services/apiPIxelBannerPlus.js`
**Methods**:
1. **verifyPixelBannerPlusCredentials(plugin)**  
   Performs an HTTP GET to validate the user's email/API key with the Pixel Banner Plus service.

---

## `/src/services/apiService.js`
Provides helper functions for fetching random images from various image provider APIs.

**Methods**:
1. **makeRequest(url, options)**  
   A low-level request function with a simple rate limiter.  
2. **fetchPexelsImage(plugin, keyword)**  
   Pulls a random image from Pexels by keyword, falling back to default keywords.  
3. **fetchPixabayImage(plugin, keyword)**  
   Pulls images from Pixabay, attempts multiple times/fallback keywords.  
4. **fetchFlickrImage(plugin, keyword)**  
   Pulls images from Flickr, randomly picks from the results.  
5. **fetchUnsplashImage(plugin, keyword)**  
   Pulls from Unsplash, also tries fallback keywords if no results.

---

## `/src/settings/settings.js`
Contains global **DEFAULT_SETTINGS** object, plus a settings tab class.

**Key Exports**:
1. **DEFAULT_SETTINGS**  
   An object holding all default plugin options (banner fields, API keys, flags).  
2. **FolderSuggestModal**  
   A fuzzy folder selector for user-chosen folder settings.  
3. **PixelBannerSettingTab** (extends `PluginSettingTab`)  
   Builds the plugin's settings UI with various categories/tabs.  
4. **debounce(func, wait)** and **random20characters()**  
   Utility functions for delayed calls and random string generation.

---

## `/src/settings/tabs/`
Contains multiple small modules for organizing plugin settings sub-UI, mostly used by the main `PixelBannerSettingTab`.

- **settingsTabAPISettings.js**  
  Creates or loads API-related fields (API keys, test buttons).  
- **settingsTabCustomFieldNames.js**  
  Lets users define custom frontmatter field names for banners, X/Y positions, and more. Each reset button stores a copy of the defaults and clears the invalid state and tooltip.  
- **settingsTabFolderImages.js**  
  Manages settings for folder-specific banner overrides. A folder entry without a saved fade starts its fade slider at `DEFAULT_SETTINGS.fade` (-40).  
- **settingsTabGeneral.js**  
  Configures general plugin options, including Popover Banner Max Height (`popoverBannerMaxHeight`, issue #342), Match readable line length (`bannerMaxWidthReadable`, greys out the Banner Max Width slider, issue #267) and Animate banner position changes (`bannerPositionTransition`, issue #226).  
- **settingsTabPixelBannerPlus.js**  
  Contains settings for Pixel Banner Plus authentication and API connection.

---

## `/src/utils/`
Various helper scripts:

## `/src/utils/handlePinIconClick.js`
Handles the process of "pinning" a banner image by downloading and saving it to the vault.

**Methods**:
1. **handlePinIconClick(imageUrl, plugin, usedField, suggestedFilename, showChoiceModal)**  
   Main function that downloads an image, prompts for save location and filename, and optionally sets it as banner.
2. **fetchImage(url)**  
   Downloads an image from a URL and returns the array buffer.
3. **saveImageLocally(arrayBuffer, plugin, suggestedFilename)**  
   Saves image data to the vault with user-selected folder and filename.
4. **detectImageFormat(arrayBuffer)**  
   Detects image format (JPEG, PNG, GIF, WebP) from binary data headers.
5. **waitForFileRename(file, plugin)**  
   Waits for potential file rename operations to complete before returning final path.
6. **sanitizeImageFileName(name)** (exported)  
   Strips only what a file name or an Obsidian link cannot hold (`\ / : * ? " < > | # ^ [ ]` and control characters), so non-Latin and accented note names survive; falls back to `banner`. Also used by the Plus store's save flow (`pixelBannerStoreModal.js`).

## `/src/utils/downloadHistory.js`
**Class**: `DownloadHistory`  
Manages history of downloaded AI-generated images to prevent duplicates.

**Methods**:
1. **constructor()**  
   Initializes with max history of 50 items and loads existing history from localStorage.
2. **loadHistory()**  
   Loads download history from localStorage.
3. **saveHistory()**  
   Persists current history to localStorage.
4. **addImage(imageId)**  
   Adds a new image ID to history, maintaining max limit with FIFO removal.
5. **hasImage(imageId)**  
   Checks if an image ID already exists in download history.

## `/src/utils/unquotedBannerLink.js`
Warns when a banner link was typed into frontmatter without quotes (issue #289). YAML reads an unquoted `[[image.jpg]]` as a list inside a list (`[["image.jpg"]]`, which the next properties save writes back as `- - image.jpg` with type `?`), and an unquoted `![[image.jpg]]` can stop Obsidian parsing the properties at all.

**Functions**:
- **findUnquotedBannerLink(frontmatter, fieldNames)**: a banner field parsed as `[["x"]]`; returns `{ field, value }` with the quoted value to suggest.
- **findUnquotedBannerLinkInText(text, fieldNames)**: an unquoted `[[...]]` / `![[...]]` banner line in the raw frontmatter block, for notes Obsidian could not parse.
- **checkUnquotedBannerLink(plugin, file)**: shows a 12 s `Notice` with the corrected line, once per note per session (`plugin.unquotedBannerLinkWarned`). Called from `handleActiveLeafChange`; reads the note only when its first section is a `yaml` block Obsidian could not parse, and claims the note before that read so overlapping checks show one notice.
- **scheduleUnquotedBannerLinkCheck(plugin, file)**: called from the metadata `changed` handler; runs the check once the note has not changed for 3 s (`UNQUOTED_BANNER_LINK_SETTLE_MS`), so a half-typed value is never reported, and only for notes open in a markdown pane (sync or a re-index fires `changed` for many notes). Timers are keyed by the path at schedule time (a rename changes `file.path`) and cleared on plugin unload. A note already warned is still scheduled: a check that is reading the note claims it in `unquotedBannerLinkWarned`, and an edit made during that read must keep its own check.
- Tests in `tests/unit/utils/unquotedBannerLink.test.js`.

---

## `/src/utils/frontmatterUtils.js`
Utilities for working with note frontmatter in Obsidian.

**Methods**:
1. **getFrontmatterValue(frontmatter, fieldNames)**  
   Retrieves frontmatter values by field name(s), handling arrays and comma-separated fields, with proper zero value handling.
2. **updateNoteFrontmatter(imagePath, plugin, usedField)**  
   Updates the active note's frontmatter with a banner image reference, handling existing frontmatter and custom field names.
3. **updateNoteFrontmatterWithUrl(imageUrl, plugin, usedField)**
   Updates the active note's frontmatter with a direct image URL reference, used when pinning API images without saving locally.
- Both writers go through the internal `writeBannerField`: `writeField` from `src/core/fieldRegistry.js` (the name the note already uses, else the comma-split primary name), or the explicit `usedField` with the field's other names removed. Tests in `tests/unit/utils/frontmatterUtils.test.js`.

## `/src/utils/confettiConfig.js`
Single codec for the `banner-confetti` frontmatter value: field schema, parsing, normalizing, comparing and writing.

**Exports**:
1. **CONFETTI_SCHEMA** - Every override key with its type, bounds, step and allowed values; `RANGE_KEYS` and `ARRAY_KEYS` list the range and array keys
2. **sanitizeHexColors(colors)** - Keeps only hex colours canvas-confetti can draw: `#rgb` expanded to `#rrggbb`, `#rrggbbaa` loses its alpha, lowercased, anything else dropped
3. **resolvePresetName(name)** - Case-insensitive, own-property preset lookup (rejects `toString`, `__proto__`)
4. **parseValue(key, raw)** - Parses one value to its schema type (numbers, ranges, colour/shape arrays, booleans, enums, emoji)
5. **readPresetName(value)** - The preset name as written in a `banner-confetti` value (string, legacy array or YAML object), whether or not it resolves, so callers can name an unknown preset; null when there is none
6. **parse(value)** - Parses the string form (spaced, unspaced, bare preset), YAML objects and the legacy array form to `{ presetName, overrides }` or null
7. **normalize(config)** - Coerces, clamps and rounds every known key; drops invalid values; never throws
8. **roundForKey(key, value)** - Rounds a number to its key's precision (removes float noise)
9. **diffFromPreset(presetName, config)** - Returns only the keys that really differ from the preset
10. **serialize(presetName, overrides)** - Writes `type: preset, key: value` (pipes for arrays, never `null`)
11. **writeConfettiField(frontmatter, settings, value)** - Writes to the alias the note already uses and removes the others; null removes all. Delegates to `writeField` / `clearField` in `src/core/fieldRegistry.js`, falling back to `banner-confetti` when no names are configured

## `/src/utils/confettiUtils.js`
Utility functions for confetti configurations. The parse, build and sanitize exports are thin wrappers over `confettiConfig.js`.

**Methods**:
1. **parseConfettiConfig(value)** - Parses frontmatter confetti values (wraps `parse`)
2. **buildConfettiFrontmatter(presetName, overrides)** - Serializes config to frontmatter string (wraps `serialize`)
3. **parseEmojiString(str)** - Sophisticated emoji parsing handling multi-codepoint sequences
4. **isValidPreset(presetName)** - Validates preset names (case-insensitive, own-property)
5. **getPresetDefaults(presetName)** - Retrieves default config for a preset
6. **getFullConfig(presetName, overrides)** - Merges preset defaults with overrides
7. **sanitizeConfig(config)** - Coerces and clamps values to valid ranges (wraps `normalize`)
8. **hasOverrides(presetName, config)** - Checks if config differs from preset defaults (uses `diffFromPreset`)
9. **getPresetNames()** - Re-exports preset names for convenience

## `/src/utils/debounce.js`
Provides utility functions for debouncing function calls.

**Methods**:
1. **debounceFunction(func, wait)**  
   Standard debounce utility that delays function execution until wait time has passed.
2. **debounceImmediate(func, wait)**  
   Executes first call immediately, then debounces subsequent calls.
3. **debounceAndSwallow(func, wait)**  
   Executes first call, ignores subsequent calls within wait time.

## `/src/utils/openSettings.js`
Opens Obsidian settings on a given tab, including when settings live in their own window.

**Methods**:
1. **openPluginSettings(app, { plusTab })**  
   Opens the Pixel Banner settings tab (`openTabById`, with a sidebar-click fallback); `plusTab` also opens the Plus sub-tab.
2. **openCommunityPluginsSettings(app, { checkForUpdates })**  
   Opens Community plugins; `checkForUpdates` clicks the Check for updates button.

## `/src/utils/getCurrentTheme.js`
Utility for detecting the current Obsidian theme.

**Methods**:
1. **getCurrentTheme()**  
   Returns the active theme in Obsidian (light or dark) for theme-aware rendering.

## `/src/utils/fractionTextDisplay.js`
Utility for converting decimal numbers to fractional string representations.

**Methods**:
1. **decimalToFractionString(num)**  
   Converts decimal numbers like 0.25, 0.5, 0.75, 1.25 to fraction strings like ¼, ½, ¾, 1¼. Used in modals for displaying fractional values in a more readable format.

## `/src/utils/semver.js`
Provides semantic versioning utilities for the plugin.

**Exports**:
- **semver**: Object containing version parsing and comparison utilities

**Methods**:
1. **semver.parse(versionString)**  
   Parses a version string (e.g., "3.5.2") into an object with major, minor, and patch numbers.
2. **semver.gt(v1, v2)**  
   Compares two version strings and returns true if v1 is greater than v2.

---

## `/tests` Directory
Vitest with happy-dom (`vitest.config.mjs`); `obsidian` and `virtual:release-notes` are aliased to the mocks below. Run with `npx vitest run`.

**Support files**:
- `tests/setup.js`: global setup (happy-dom extras, `setCssProps` polyfill)
- `tests/mocks/obsidian.js`: the `obsidian` module mock (App, Vault, Workspace, Modal, Setting with `components`, Notice, Platform, ...)
- `tests/mocks/virtual-release-notes.js`: stands in for the build-time release notes module
- `tests/fixtures/mockData.js`, `tests/helpers/testHelpers.js`: shared fixtures and helpers
- `tests/unit/services/apiService.slow.test.js.backup`: an old slow API suite, not run (the extension keeps it out of the test glob)

**Integration** (`tests/integration/`):
- `apiIntegration.test.js`: image provider APIs end to end against mocked `fetch`
- `bannerWorkflow.test.js`: banner loading, updates, post-processors, embeds, hover popovers and linked panes through the plugin
- `cacheIntegration.test.js`: banner cache behaviour across notes and leaves
- `confettiWorkflow.test.js`: confetti from frontmatter through the per-pane engine, gates and pane lifecycle
- `modalWorkflows.test.js`: opening and driving the plugin modals
- `pluginLifecycle.test.js`: plugin load, settings and unload

**Unit** (`tests/unit/`):
- `core/bannerIconHelpers.simple.test.js`: banner icon helpers
- `core/bannerManager.applyBannerSettings.test.js`: `applyBannerSettings` resolving height, fade and radius, `0` and empty values through the resolver, folder icon settings; the shape of the phone header offset rules in `styles.css` (banner by `top`, icon and buttons by `translate`, issue #347)
- `core/bannerManager.embed.test.js`: the embedded-note branch of `addPixelBanner` applying `banner-fade`, folder and setting positions and folder icon settings
- `core/bannerManager.keywordRefresh.test.js`: the keyword refresh icon fitting a video with Image Display
- `core/bannerManager.persistentChildren.test.js`: the `setChildrenInPlace` override and element order (issue #315)
- `core/bannerManager.setBannerBackground.test.js`: decode-before-swap backgrounds (issue #327)
- `core/bannerManager.setBannerVideoSource.test.js`: CORS mode for vault banner videos (issue #323)
- `core/bannerManager.updateBanner.test.js`: `updateBanner` when the pane moves to another note mid-load, banner shuffle sources (a named folder, `banner-shuffle: true`, a folder group), and the invalid-blob release
- `core/headerMode.test.js`: header modes, icon layout variables, icon-only content start, max width resolution and the hide-embedded lookup
- `core/bannerUtils.test.js`: `getInputType`, Markdown links, vault blob URLs and folder helpers
- `core/cacheHelpers.test.js`: cache keys, cleanup, leaf invalidation and the shared blob URL guards
- `core/confettiManager.test.js`: the per-pane engine, gates, block reasons, particle budget and one-shot release
- `core/confettiPresets.test.js`, `core/confettiShapes.test.js`: preset completeness and custom shapes
- `core/domManager.test.js`: observers, field visibility and `cleanupPreviousLeaf`
- `core/eventHandler.test.js`: leaf, layout and metadata handlers, including linked panes (#207) and startup (#333), and the Select image command's banner write
- `core/fieldRegistry.test.js`: the field table against `DEFAULT_SETTINGS`, names, the value resolver and the write and clear rule
- `core/pixelBannerPlugin.fileUrl.test.js`: `getImageUrl` with a local `file://` link
- `core/pixelBannerPlugin.refresh.test.js`: the `metadataCache` `changed` refresh check reading the registry, confetti left out
- `core/printBanner.test.js`: print render detection, the PDF image source, the print banner element, the pane icon copy, the video frame grab and the no-controls guard (issue #323)
- `core/settings.simple.test.js`: default settings
- `modal/confettiModal.test.js`: the confetti modal, live preview, Apply round trips and the Shape dropdown
- `modal/emojiSelectionModal.simple.test.js`, `modal/selectPixelBannerModal.test.js`: those modals
- `modal/generateAIBannerModal.test.js`, `modal/pixelBannerStoreModal.test.js`: the banner writes of the generate AI and store modals (API calls stubbed), including comma-separated and second configured banner names
- `modal/iconImageSelectionModal.test.js`: what choosing an icon image hands back and which icon fields its remove action clears, under every configured name
- `modal/targetPositionModal.test.js`: the Target Position confetti status row (fake timers) and `onClose()` removing only its own style element
- `modal/webAddressModal.test.js`: the Set Banner write with comma-separated and second configured banner names
- `services/apiPixelBannerPlus.test.js`, `services/apiService.test.js`: Pixel Banner Plus and image provider services
- `settings/settingsTabGeneral.test.js`: the General settings tab
- `utils/confettiConfig.test.js`, `utils/confettiUtils.test.js`, `utils/readPresetName.test.js`: the confetti config codec and helpers
- `utils/handlePinIconClick.test.js`: saving a banner, note file names and `sanitizeImageFileName`
- `utils/unquotedBannerLink.test.js`: unquoted banner link detection (issue #289)
- `utils/imagePropertyFormat.test.js`: Image Property Format output
- `utils/constants.test.js`, `utils/emojis.test.js`, `utils/flags.test.js`: resource modules
- `utils/debounce.test.js`, `utils/downloadHistory.test.js`, `utils/fractionTextDisplay.test.js`, `utils/frontmatterUtils.test.js`, `utils/getCurrentTheme.test.js`, `utils/semver.test.js`: small utilities

---

## Other Notes

- frontmatter fields are hidden in reading mode if hidePixelBannerFields is enabled. Update these files:
   - `src/core/fieldRegistry.js` (`FIELDS`: the hidden list is every registry field, read by `updateFieldVisibility` in `src/core/domManager.js`)
