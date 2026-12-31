# Tests
Paths: tests/**

### Add a new settings key to both `DEFAULT_SETTINGS` copies in `settingsTabGeneral.test.js`, and pin its default in a test that imports the real `src/settings/settings.js`.
- Kind: correction
- About: tests/unit/settings/settingsTabGeneral.test.js, src/settings/settings.js
- Why: That file's tests never read the real defaults, so a flipped default passes them.
- Noted: 2026-12-30, Failure log

### Catch the promise of any async function you call from a timer or debounce wrapper (issue #207).
- Kind: correction
- About: vitest.config.mjs
- Why: The pre-commit hook fails on unhandled rejections even when every test passes (issue #207).
- Noted: 2026-12-30, Failure log

### Check the `Errors` line of a Vitest run, not just `Tests` passed: the pre-commit hook fails on unhandled rejections even when every test passes.
- Kind: correction
- About: vitest.config.mjs
- Why: The pre-commit hook fails on unhandled rejections even when every test passes (issue #207).
- Noted: 2026-12-30, Failure log

### Expect happy-dom to ignore a complex `:not()` such as `:not(.internal-embed .markdown-preview-sizer)`, and assert what holds in both it and Obsidian.
- Kind: correction
- About: src/core/bannerManager.js
- Why: It matches anyway, so a test sees the banner in a different element than Obsidian puts it in.
- Noted: 2026-12-30, Failure log

### Fake `Date` and step it past 350 ms between calls when a test calls the exported `addPixelBanner` more than once.
- Kind: correction
- About: src/core/bannerManager.js, tests/unit/core/bannerManager.embed.test.js
- Why: It is exported through a leading throttle on `Date.now()`, so a second call within 350 ms returns `undefined` without rendering.
- Noted: 2026-12-30, Failure log

### Restore only the spies a nested `afterEach` created, never `vi.restoreAllMocks()`, when an outer `afterEach` asserts on another spy.
- Kind: correction
- About: tests/unit/core/printBanner.test.js
- Why: `mockRestore()` clears its calls first, so the outer check passes without testing anything.
- Noted: 2026-12-30, Failure log

### Treat an empty `getComputedStyle(el).position` as `static` in code that checks for an unpositioned container.
- Kind: correction
- About: src/core/confettiManager.js
- Why: happy-dom returns `''`, not `static`, so a `=== 'static'` check silently never fires in tests.
- Noted: 2026-12-30, Failure log

### Write a mock that source code calls with `new` (`MutationObserver`, `Blob`, `Notice`, modals) as `vi.fn(function () { return {...}; })`, never an arrow.
- Kind: correction
- About: tests/mocks/obsidian.js
- Why: Vitest 4+ throws `is not a constructor` for arrow implementations.
- Noted: 2026-12-30, Failure log
