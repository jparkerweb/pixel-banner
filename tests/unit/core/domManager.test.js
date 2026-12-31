import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import {
    setupMutationObserver,
    setupResizeObserver,
    watchSizerOffset,
    updateFieldVisibility,
    updateEmbeddedTitlesVisibility,
    updateEmbeddedBannersVisibility,
    cleanupPreviousLeaf
} from '@/core/domManager.js';
import { createMockApp, MarkdownView, TFile } from 'obsidian';
import { getVaultImageUrl, releaseAllVaultImageUrls } from '@/core/bannerUtils.js';

// Mock DOM globals
global.MutationObserver = vi.fn(function () { return {
    observe: vi.fn(),
    disconnect: vi.fn(),
    takeRecords: vi.fn(() => [])
}; });
global.ResizeObserver = vi.fn(function () { return {
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn()
}; });

describe('domManager', () => {
    let mockPlugin;
    let mockApp;
    let mockView;
    let mockLeaf;
    let mockContentEl;

    beforeEach(() => {
        // Reset DOM
        document.body.innerHTML = '';
        document.head.innerHTML = '';
        
        // Create mock content elements
        mockContentEl = document.createElement('div');
        mockContentEl.className = 'view-content';
        
        // Create mock view
        mockView = new MarkdownView();
        mockView.contentEl = mockContentEl;
        mockView.file = { path: 'test.md' };
        
        // Create mock leaf
        mockLeaf = {
            id: 'test-leaf-id',
            view: mockView
        };
        
        // Create mock app
        mockApp = createMockApp();
        mockApp.workspace.activeLeaf = mockLeaf;
        
        // Create mock plugin with required methods and properties
        mockPlugin = {
            app: mockApp,
            settings: {
                customBannerField: ['banner'],
                customYPositionField: ['y-position'],
                customXPositionField: ['x-position'],
                customContentStartField: ['content-start'],
                customImageDisplayField: ['image-display'],
                customImageRepeatField: ['image-repeat'],
                customBannerMaxWidthField: ['banner-max-width'],
                customBannerHeightField: ['banner-height'],
                customBannerAlignmentField: ['banner-alignment'],
                customFadeField: ['fade'],
                customBorderRadiusField: ['border-radius'],
                customTitleColorField: ['title-color'],
                customBannerShuffleField: ['banner-shuffle'],
                customBannerIconField: ['banner-icon'],
                customBannerIconImageField: ['icon-image'],
                customBannerIconImageAlignmentField: ['icon-image-alignment'],
                customBannerIconSizeField: ['icon-size'],
                customBannerIconImageSizeMultiplierField: ['icon-image-size-multiplier'],
                customBannerIconTextVerticalOffsetField: ['icon-text-vertical-offset'],
                customBannerIconRotateField: ['icon-rotate'],
                customBannerIconXPositionField: ['icon-x-position'],
                customBannerIconOpacityField: ['icon-opacity'],
                customBannerIconColorField: ['icon-color'],
                customBannerIconFontWeightField: ['icon-font-weight'],
                customBannerIconBackgroundColorField: ['icon-bg-color'],
                customBannerIconPaddingXField: ['icon-padding-x'],
                customBannerIconPaddingYField: ['icon-padding-y'],
                customBannerIconBorderRadiusField: ['icon-border-radius'],
                customBannerIconVerticalOffsetField: ['icon-vertical-offset'],
                customFlagColorField: ['flag-color'],
                customBannerConfettiField: ['banner-confetti'],
                hidePixelBannerFields: true,
                hidePropertiesSectionIfOnlyBanner: false,
                hideEmbeddedNoteTitles: false,
                hideEmbeddedNoteBanners: false
            },
            observer: null,
            loadedImages: new Map(),
            lastFrontmatter: new Map(),
            debouncedEnsureBanner: vi.fn(),
            applyBannerWidth: vi.fn(),
            returnIconOverlay: vi.fn(),
            updateFieldVisibility: vi.fn(),
            updateEmbeddedTitlesVisibility: vi.fn(),
            updateEmbeddedBannersVisibility: vi.fn(),
            cleanupPreviousLeaf: vi.fn()
        };

        // Mock MutationObserver
        const mockMutationObserver = vi.fn(function (callback) {
            return {
                observe: vi.fn(),
                disconnect: vi.fn(),
                takeRecords: vi.fn(() => [])
            };
        });
        global.MutationObserver = mockMutationObserver;

        // Mock ResizeObserver
        const mockResizeObserver = vi.fn(function (callback) {
            return {
                observe: vi.fn(),
                disconnect: vi.fn(),
                unobserve: vi.fn()
            };
        });
        global.ResizeObserver = mockResizeObserver;
    });

    afterEach(() => {
        vi.clearAllMocks();
        // Clean up DOM
        document.body.innerHTML = '';
        document.head.innerHTML = '';
    });

    describe('setupMutationObserver', () => {
        it('should create and configure MutationObserver', () => {
            setupMutationObserver.call(mockPlugin);
            
            expect(MutationObserver).toHaveBeenCalledTimes(1);
            expect(mockPlugin.observer).toBeDefined();
            expect(mockPlugin.observer.observe).toHaveBeenCalledWith(document.body, {
                childList: true,
                subtree: true
            });
        });

        it('should handle banner removal mutations', () => {
            const callback = vi.fn();
            MutationObserver.mockImplementation(function (cb) {
                callback.mockImplementation(cb);
                return {
                    observe: vi.fn(),
                    disconnect: vi.fn(),
                    takeRecords: vi.fn(() => [])
                };
            });

            setupMutationObserver.call(mockPlugin);

            // Create mock removed node with banner class
            const removedNode = document.createElement('div');
            removedNode.className = 'pixel-banner-image';
            
            const mutations = [{
                type: 'childList',
                removedNodes: [removedNode],
                addedNodes: []
            }];

            callback(mutations);
            expect(mockPlugin.debouncedEnsureBanner).toHaveBeenCalled();
        });

        // Icon-only notes (issues #322, #238) have no banner element: losing the icon
        // overlay re-ensures them, but only there, so banner notes never loop on overlay churn
        describe('icon overlay removal', () => {
            let callback;

            beforeEach(() => {
                callback = vi.fn();
                MutationObserver.mockImplementation(function (cb) {
                    callback.mockImplementation(cb);
                    return { observe: vi.fn(), disconnect: vi.fn(), takeRecords: vi.fn(() => []) };
                });
                setupMutationObserver.call(mockPlugin);
            });

            function removeOverlayFrom(viewClass) {
                mockContentEl.className = `view-content ${viewClass}`;
                const sizer = document.createElement('div');
                sizer.className = 'cm-sizer';
                mockContentEl.appendChild(sizer);
                const overlay = document.createElement('div');
                overlay.className = 'banner-icon-overlay';
                callback([{ type: 'childList', target: sizer, removedNodes: [overlay], addedNodes: [] }]);
            }

            it('re-ensures when the overlay leaves an icon-only view', () => {
                removeOverlayFrom('pixel-banner-icon-only');

                expect(mockPlugin.debouncedEnsureBanner).toHaveBeenCalled();
            });

            it('ignores an overlay leaving a banner view', () => {
                removeOverlayFrom('pixel-banner');

                expect(mockPlugin.debouncedEnsureBanner).not.toHaveBeenCalled();
            });

            it('keeps the icon-only class when no banner element is present', () => {
                removeOverlayFrom('pixel-banner-icon-only');

                expect(mockContentEl.classList.contains('pixel-banner-icon-only')).toBe(true);
            });
        });

        it('should re-ensure on mode-switch structural change (cm-sizer added)', () => {
            const callback = vi.fn();
            MutationObserver.mockImplementation(function (cb) {
                callback.mockImplementation(cb);
                return {
                    observe: vi.fn(),
                    disconnect: vi.fn(),
                    takeRecords: vi.fn(() => [])
                };
            });

            setupMutationObserver.call(mockPlugin);

            // A new editor sizer appearing signals a mode switch (edit <-> preview)
            const addedNode = document.createElement('div');
            addedNode.className = 'cm-sizer';

            const mutations = [{
                type: 'childList',
                removedNodes: [],
                addedNodes: [addedNode]
            }];

            // Add existing banner to content
            const banner = document.createElement('div');
            banner.className = 'pixel-banner-image';
            banner.style.display = 'block';
            mockContentEl.appendChild(banner);

            callback(mutations);
            expect(mockPlugin.debouncedEnsureBanner).toHaveBeenCalled();
        });

        it('should NOT re-ensure on scroll section adds (markdown-preview-section)', () => {
            const callback = vi.fn();
            MutationObserver.mockImplementation(function (cb) {
                callback.mockImplementation(cb);
                return {
                    observe: vi.fn(),
                    disconnect: vi.fn(),
                    takeRecords: vi.fn(() => [])
                };
            });

            setupMutationObserver.call(mockPlugin);

            // markdown-preview-section nodes are added on every scroll; with the proactive
            // setChildrenInPlace override keeping the banner in place, these must NOT trigger
            // a re-ensure (that was the old scroll-churn firehose).
            const addedNode = document.createElement('div');
            addedNode.className = 'markdown-preview-section';

            const mutations = [{
                type: 'childList',
                removedNodes: [],
                addedNodes: [addedNode]
            }];

            // Banner is present and untouched
            const banner = document.createElement('div');
            banner.className = 'pixel-banner-image';
            banner.style.display = 'block';
            mockContentEl.appendChild(banner);

            callback(mutations);
            expect(mockPlugin.debouncedEnsureBanner).not.toHaveBeenCalled();
        });

        it('should remove pixel-banner class when no banner present', () => {
            const callback = vi.fn();
            MutationObserver.mockImplementation(function (cb) {
                callback.mockImplementation(cb);
                return {
                    observe: vi.fn(),
                    disconnect: vi.fn(),
                    takeRecords: vi.fn(() => [])
                };
            });

            setupMutationObserver.call(mockPlugin);
            mockContentEl.classList.add('pixel-banner');

            const removedNode = document.createElement('div');
            removedNode.className = 'pixel-banner-image';
            
            const mutations = [{
                type: 'childList',
                removedNodes: [removedNode],
                addedNodes: []
            }];

            callback(mutations);
            expect(mockContentEl.classList.contains('pixel-banner')).toBe(false);
        });

        it('should ignore non-childList mutations', () => {
            const callback = vi.fn();
            MutationObserver.mockImplementation(function (cb) {
                callback.mockImplementation(cb);
                return {
                    observe: vi.fn(),
                    disconnect: vi.fn(),
                    takeRecords: vi.fn(() => [])
                };
            });

            setupMutationObserver.call(mockPlugin);

            const mutations = [{
                type: 'attributes',
                removedNodes: [],
                addedNodes: []
            }];

            callback(mutations);
            expect(mockPlugin.debouncedEnsureBanner).not.toHaveBeenCalled();
        });
    });

    // Obsidian 1.16.2 positions the sizer while backlinks show in the note (issue #350)
    describe('sizer offset', () => {
        let callbacks;

        const size = (el, values) => Object.entries(values).forEach(([name, value]) =>
            Object.defineProperty(el, name, { value, configurable: true }));

        const buildPane = (scrollerWidth = 1351) => {
            const viewContent = document.createElement('div');
            viewContent.className = 'view-content';
            viewContent.innerHTML = '<div class="markdown-source-view"><div class="cm-editor"><div class="cm-scroller"><div class="cm-sizer"></div></div></div></div>';
            const scroller = viewContent.querySelector('.cm-scroller');
            const sizer = viewContent.querySelector('.cm-sizer');
            size(scroller, { clientWidth: scrollerWidth });
            size(sizer, { offsetLeft: 326, offsetTop: 32 });
            return { viewContent, scroller, sizer };
        };

        const vars = sizer => ['left', 'top'].map(side => sizer.style.getPropertyValue(`--pixel-banner-sizer-${side}`))
            .concat(sizer.style.getPropertyValue('--pixel-banner-scroller-width'));

        beforeEach(() => {
            callbacks = [];
            ResizeObserver.mockImplementation(function (callback) {
                callbacks.push(callback);
                return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
            });
        });

        it('measures where the sizer sits in its scroller and watches both', () => {
            const { viewContent, scroller, sizer } = buildPane();

            watchSizerOffset(viewContent);

            expect(vars(sizer)).toEqual(['326px', '32px', '1351px']);
            expect(sizer._pixelBannerSizerObserver.observe).toHaveBeenCalledWith(sizer);
            expect(sizer._pixelBannerSizerObserver.observe).toHaveBeenCalledWith(scroller);
        });

        it('measures again when either one resizes', () => {
            const { viewContent, scroller, sizer } = buildPane();
            watchSizerOffset(viewContent);

            size(scroller, { clientWidth: 900 });
            size(sizer, { offsetLeft: 100, offsetTop: 40 });
            callbacks.forEach(callback => callback());

            expect(vars(sizer)).toEqual(['100px', '40px', '900px']);
        });

        it('keeps the last values while the pane is hidden', () => {
            const { viewContent, scroller, sizer } = buildPane();
            watchSizerOffset(viewContent);

            size(scroller, { clientWidth: 0 });
            size(sizer, { offsetLeft: 0, offsetTop: 0 });
            callbacks.forEach(callback => callback());

            expect(vars(sizer)).toEqual(['326px', '32px', '1351px']);
        });

        it('watches a sizer once, and a new sizer in a pane it already watches', () => {
            const { viewContent, scroller, sizer } = buildPane();
            watchSizerOffset(viewContent);
            const first = sizer._pixelBannerSizerObserver;
            watchSizerOffset(viewContent);
            expect(sizer._pixelBannerSizerObserver).toBe(first);

            const next = document.createElement('div');
            next.className = 'cm-sizer';
            size(next, { offsetLeft: 32, offsetTop: 32 });
            scroller.replaceChildren(next);
            watchSizerOffset(viewContent);

            expect(vars(next)).toEqual(['32px', '32px', '1351px']);
        });

        // the main window's observer never fires for an element in a pop-out window
        it('uses the observer of the window the pane is in, also after a move', () => {
            const { viewContent, sizer } = buildPane();
            watchSizerOffset(viewContent);
            const first = sizer._pixelBannerSizerObserver;
            const popoutObserver = { observe: vi.fn(), disconnect: vi.fn() };
            const PopoutResizeObserver = vi.fn(function () { return popoutObserver; });
            Object.defineProperty(sizer, 'ownerDocument', {
                value: { defaultView: { ResizeObserver: PopoutResizeObserver } }, configurable: true
            });

            watchSizerOffset(viewContent);

            expect(first.disconnect).toHaveBeenCalled();
            expect(sizer._pixelBannerSizerObserver).toBe(popoutObserver);
            expect(popoutObserver.observe).toHaveBeenCalledWith(sizer);
        });
    });

    describe('setupResizeObserver', () => {
        it('should create ResizeObserver for view-content elements', () => {
            const viewContent = document.createElement('div');
            viewContent.className = 'view-content';

            setupResizeObserver.call(mockPlugin, viewContent);

            expect(ResizeObserver).toHaveBeenCalledTimes(1);
            expect(viewContent._resizeObserver).toBeDefined();
            expect(viewContent._resizeObserver.observe).toHaveBeenCalledWith(viewContent);
        });

        it('should not create ResizeObserver for non-view-content elements', () => {
            const regularDiv = document.createElement('div');
            regularDiv.className = 'regular-div';

            setupResizeObserver.call(mockPlugin, regularDiv);

            expect(ResizeObserver).not.toHaveBeenCalled();
            expect(regularDiv._resizeObserver).toBeUndefined();
        });

        it('should not create duplicate ResizeObserver', () => {
            const viewContent = document.createElement('div');
            viewContent.className = 'view-content';
            viewContent._resizeObserver = { existing: true };

            setupResizeObserver.call(mockPlugin, viewContent);

            expect(ResizeObserver).not.toHaveBeenCalled();
        });

        it('should call applyBannerWidth on resize with debounce', () => {
            vi.useFakeTimers();
            
            let resizeCallback;
            ResizeObserver.mockImplementation(function (callback) {
                resizeCallback = callback;
                return {
                    observe: vi.fn(),
                    disconnect: vi.fn(),
                    unobserve: vi.fn()
                };
            });

            const viewContent = document.createElement('div');
            viewContent.className = 'view-content';

            setupResizeObserver.call(mockPlugin, viewContent);

            // Trigger resize
            resizeCallback();
            
            // Fast-forward past debounce delay
            vi.advanceTimersByTime(100);
            
            expect(mockPlugin.applyBannerWidth).toHaveBeenCalledWith(viewContent);
            
            vi.useRealTimers();
        });
    });

    describe('updateFieldVisibility', () => {
        beforeEach(() => {
            // Bind the method to mockPlugin context
            mockPlugin.updateFieldVisibility = updateFieldVisibility.bind(mockPlugin);
        });

        it('should hide banner fields in preview mode', () => {
            mockView.getMode = vi.fn(() => 'preview');
            
            // Create metadata container with properties
            const metadataContainer = document.createElement('div');
            metadataContainer.className = 'metadata-container';
            
            const property1 = document.createElement('div');
            property1.className = 'metadata-property';
            property1.setAttribute('data-property-key', 'banner');
            
            const property2 = document.createElement('div');
            property2.className = 'metadata-property';
            property2.setAttribute('data-property-key', 'regular-property');
            
            metadataContainer.appendChild(property1);
            metadataContainer.appendChild(property2);
            mockContentEl.appendChild(metadataContainer);

            mockPlugin.updateFieldVisibility(mockView);

            expect(property1.classList.contains('pixel-banner-hidden-field')).toBe(true);
            expect(property2.classList.contains('pixel-banner-hidden-field')).toBe(false);
        });

        it('should hide properties section when only banner fields present', () => {
            mockView.getMode = vi.fn(() => 'preview');
            mockPlugin.settings.hidePropertiesSectionIfOnlyBanner = true;
            
            const metadataContainer = document.createElement('div');
            metadataContainer.className = 'metadata-container';
            
            const bannerProperty = document.createElement('div');
            bannerProperty.className = 'metadata-property';
            bannerProperty.setAttribute('data-property-key', 'banner');
            
            metadataContainer.appendChild(bannerProperty);
            mockContentEl.appendChild(metadataContainer);

            mockPlugin.updateFieldVisibility(mockView);

            expect(metadataContainer.classList.contains('pixel-banner-hidden-section')).toBe(true);
        });

        it('should not hide properties section when mixed fields present', () => {
            mockView.getMode = vi.fn(() => 'preview');
            mockPlugin.settings.hidePropertiesSectionIfOnlyBanner = true;
            
            const metadataContainer = document.createElement('div');
            metadataContainer.className = 'metadata-container';
            
            const bannerProperty = document.createElement('div');
            bannerProperty.className = 'metadata-property';
            bannerProperty.setAttribute('data-property-key', 'banner');
            
            const regularProperty = document.createElement('div');
            regularProperty.className = 'metadata-property';
            regularProperty.setAttribute('data-property-key', 'regular-field');
            
            metadataContainer.appendChild(bannerProperty);
            metadataContainer.appendChild(regularProperty);
            mockContentEl.appendChild(metadataContainer);

            mockPlugin.updateFieldVisibility(mockView);

            expect(metadataContainer.classList.contains('pixel-banner-hidden-section')).toBe(false);
        });

        it('should not hide properties section when hidePixelBannerFields is false', () => {
            mockView.getMode = vi.fn(() => 'preview');
            mockPlugin.settings.hidePropertiesSectionIfOnlyBanner = true;
            mockPlugin.settings.hidePixelBannerFields = false; // This should prevent hiding
            
            const metadataContainer = document.createElement('div');
            metadataContainer.className = 'metadata-container';
            
            const bannerProperty = document.createElement('div');
            bannerProperty.className = 'metadata-property';
            bannerProperty.setAttribute('data-property-key', 'banner');
            
            metadataContainer.appendChild(bannerProperty);
            mockContentEl.appendChild(metadataContainer);

            mockPlugin.updateFieldVisibility(mockView);

            expect(metadataContainer.classList.contains('pixel-banner-hidden-section')).toBe(false);
        });

        // Issue #346: Live Preview reports getMode() === 'source' and shows the same
        // properties editor, so the hide must apply there too
        it('should hide banner fields and the section in Live Preview (source mode)', () => {
            mockView.getMode = vi.fn(() => 'source');
            mockPlugin.settings.hidePropertiesSectionIfOnlyBanner = true;

            const metadataContainer = document.createElement('div');
            metadataContainer.className = 'metadata-container';

            ['banner', 'x-position', 'y-position'].forEach(key => {
                const property = document.createElement('div');
                property.className = 'metadata-property';
                property.setAttribute('data-property-key', key);
                metadataContainer.appendChild(property);
            });
            mockContentEl.appendChild(metadataContainer);

            mockPlugin.updateFieldVisibility(mockView);

            expect(metadataContainer.querySelectorAll('.pixel-banner-hidden-field').length).toBe(3);
            expect(metadataContainer.classList.contains('pixel-banner-hidden-section')).toBe(true);
        });

        it('should leave a missing view alone', () => {
            expect(() => mockPlugin.updateFieldVisibility(null)).not.toThrow();
        });

        it('should handle missing metadata container gracefully', () => {
            mockView.getMode = vi.fn(() => 'preview');

            expect(() => {
                mockPlugin.updateFieldVisibility(mockView);
            }).not.toThrow();
        });

        it('should handle empty metadata container gracefully', () => {
            mockView.getMode = vi.fn(() => 'preview');
            
            const metadataContainer = document.createElement('div');
            metadataContainer.className = 'metadata-container';
            mockContentEl.appendChild(metadataContainer);

            expect(() => {
                mockPlugin.updateFieldVisibility(mockView);
            }).not.toThrow();
            
            // Should not add hidden section class when no properties exist
            expect(metadataContainer.classList.contains('pixel-banner-hidden-section')).toBe(false);
        });
    });

    describe('updateEmbeddedTitlesVisibility', () => {
        beforeEach(() => {
            mockPlugin.updateEmbeddedTitlesVisibility = updateEmbeddedTitlesVisibility.bind(mockPlugin);
        });

        it('should add style to hide embedded titles when enabled', () => {
            mockPlugin.settings.hideEmbeddedNoteTitles = true;

            mockPlugin.updateEmbeddedTitlesVisibility();

            const styleEl = document.getElementById('pixel-banner-embedded-titles');
            expect(styleEl).toBeTruthy();
            expect(styleEl.textContent).toContain('.embed-title.markdown-embed-title { display: none !important; }');
        });

        it('should remove style when disabled', () => {
            // First add the style
            const existingStyle = document.createElement('style');
            existingStyle.id = 'pixel-banner-embedded-titles';
            document.head.appendChild(existingStyle);

            mockPlugin.settings.hideEmbeddedNoteTitles = false;

            mockPlugin.updateEmbeddedTitlesVisibility();

            const styleEl = document.getElementById('pixel-banner-embedded-titles');
            expect(styleEl).toBeFalsy();
        });

        it('should not create duplicate styles', () => {
            mockPlugin.settings.hideEmbeddedNoteTitles = true;

            // Call twice
            mockPlugin.updateEmbeddedTitlesVisibility();
            mockPlugin.updateEmbeddedTitlesVisibility();

            const styleEls = document.querySelectorAll('#pixel-banner-embedded-titles');
            expect(styleEls.length).toBe(1);
        });
    });

    describe('updateEmbeddedBannersVisibility', () => {
        beforeEach(() => {
            mockPlugin.updateEmbeddedBannersVisibility = updateEmbeddedBannersVisibility.bind(mockPlugin);
        });

        it('should add style to hide embedded banners when enabled', () => {
            mockPlugin.settings.hideEmbeddedNoteBanners = true;

            mockPlugin.updateEmbeddedBannersVisibility();

            const styleEl = document.getElementById('pixel-banner-embedded-banners');
            expect(styleEl).toBeTruthy();
            expect(styleEl.textContent).toContain('.internal-embed .pixel-banner-image');
            expect(styleEl.textContent).toContain('display: none !important');
        });

        it('should remove style when disabled', () => {
            // First add the style
            const existingStyle = document.createElement('style');
            existingStyle.id = 'pixel-banner-embedded-banners';
            document.head.appendChild(existingStyle);

            mockPlugin.settings.hideEmbeddedNoteBanners = false;

            mockPlugin.updateEmbeddedBannersVisibility();

            const styleEl = document.getElementById('pixel-banner-embedded-banners');
            expect(styleEl).toBeFalsy();
        });
    });

    describe('cleanupPreviousLeaf', () => {
        beforeEach(() => {
            mockPlugin.cleanupPreviousLeaf = cleanupPreviousLeaf.bind(mockPlugin);
        });

        it('should remove pixel-banner class from content element', () => {
            mockContentEl.classList.add('pixel-banner');
            
            mockPlugin.cleanupPreviousLeaf(mockLeaf);

            expect(mockContentEl.classList.contains('pixel-banner')).toBe(false);
        });

        it('should clean up banner in cm-sizer container', () => {
            const container = document.createElement('div');
            container.className = 'cm-sizer';
            
            const banner = document.createElement('div');
            banner.className = 'pixel-banner-image';
            banner.style.backgroundImage = 'url(test.jpg)';
            banner.style.display = 'block';
            
            container.appendChild(banner);
            mockContentEl.appendChild(container);
            
            // Mock file path for cleanup
            mockLeaf.view.file = { path: 'test.md' };
            mockPlugin.loadedImages.set('test.md', 'blob:test-url');

            mockPlugin.cleanupPreviousLeaf(mockLeaf);

            expect(banner.style.backgroundImage).toBe('');
            expect(banner.style.display).toBe('none');
        });

        it('should clean up banner in markdown-preview-sizer container', () => {
            const container = document.createElement('div');
            container.className = 'markdown-preview-sizer';
            
            const banner = document.createElement('div');
            banner.className = 'pixel-banner-image';
            banner.style.backgroundImage = 'url(test.jpg)';
            banner.style.display = 'block';
            
            container.appendChild(banner);
            mockContentEl.appendChild(container);

            mockPlugin.cleanupPreviousLeaf(mockLeaf);

            expect(banner.style.backgroundImage).toBe('');
            expect(banner.style.display).toBe('none');
        });

        it('should clean up icon overlays', () => {
            const container = document.createElement('div');
            container.className = 'cm-sizer';
            
            const overlay1 = document.createElement('div');
            overlay1.className = 'banner-icon-overlay';
            
            const overlay2 = document.createElement('div');
            overlay2.className = 'banner-icon-overlay';
            overlay2.dataset.persistent = 'true';
            
            container.appendChild(overlay1);
            container.appendChild(overlay2);
            mockContentEl.appendChild(container);

            mockPlugin.cleanupPreviousLeaf(mockLeaf);

            expect(mockPlugin.returnIconOverlay).toHaveBeenCalledWith(overlay1);
            expect(mockPlugin.returnIconOverlay).not.toHaveBeenCalledWith(overlay2);
        });

        it('should revoke blob URLs from loadedImages', () => {
            const container = document.createElement('div');
            container.className = 'cm-sizer';
            
            const banner = document.createElement('div');
            banner.className = 'pixel-banner-image';
            container.appendChild(banner);
            mockContentEl.appendChild(container);
            
            // Mock blob URL
            const mockBlobUrl = 'blob:http://localhost/test-uuid';
            mockPlugin.loadedImages.set('test.md', mockBlobUrl);
            
            // Mock URL.revokeObjectURL
            global.URL = {
                revokeObjectURL: vi.fn()
            };

            mockPlugin.cleanupPreviousLeaf(mockLeaf);

            expect(global.URL.revokeObjectURL).toHaveBeenCalledWith(mockBlobUrl);
            expect(mockPlugin.loadedImages.has('test.md')).toBe(false);
        });

        // Other panes may still show a shared vault image, so only its own cache revokes it
        it('should not revoke a shared vault image blob URL', async () => {
            const container = document.createElement('div');
            container.className = 'cm-sizer';
            container.appendChild(Object.assign(document.createElement('div'), { className: 'pixel-banner-image' }));
            mockContentEl.appendChild(container);

            global.URL = {
                createObjectURL: vi.fn(() => 'blob:shared-vault-image'),
                revokeObjectURL: vi.fn()
            };
            releaseAllVaultImageUrls();
            const imageFile = new TFile('shared.png');
            imageFile.extension = 'png';
            const vaultContext = { app: createMockApp() };
            vaultContext.app.vault.getAbstractFileByPath = vi.fn(() => imageFile);
            vaultContext.app.vault.readBinary = vi.fn().mockResolvedValue(new ArrayBuffer(4));
            const { url: sharedUrl } = await getVaultImageUrl.call(vaultContext, 'shared.png');
            mockPlugin.loadedImages.set('test.md', sharedUrl);

            try {
                mockPlugin.cleanupPreviousLeaf(mockLeaf);

                expect(global.URL.revokeObjectURL).not.toHaveBeenCalled();
                expect(mockPlugin.loadedImages.has('test.md')).toBe(false);
            } finally {
                releaseAllVaultImageUrls();
            }
        });

        it('should handle missing file gracefully', () => {
            mockLeaf.view.file = null;
            
            expect(() => {
                mockPlugin.cleanupPreviousLeaf(mockLeaf);
            }).not.toThrow();
        });

        it('should handle missing containers gracefully', () => {
            // No containers in contentEl
            expect(() => {
                mockPlugin.cleanupPreviousLeaf(mockLeaf);
            }).not.toThrow();
        });
    });

    describe('edge cases and error handling', () => {
        it('should handle null view in updateFieldVisibility', () => {
            mockPlugin.updateFieldVisibility = updateFieldVisibility.bind(mockPlugin);
            
            expect(() => {
                mockPlugin.updateFieldVisibility(null);
            }).not.toThrow();
        });

        it('should handle missing contentEl in cleanupPreviousLeaf', () => {
            mockPlugin.cleanupPreviousLeaf = cleanupPreviousLeaf.bind(mockPlugin);
            mockLeaf.view.contentEl = null;
            
            expect(() => {
                mockPlugin.cleanupPreviousLeaf(mockLeaf);
            }).not.toThrow();
        });

        it('should handle observer being null in setupMutationObserver', () => {
            mockPlugin.observer = null;
            
            expect(() => {
                setupMutationObserver.call(mockPlugin);
            }).not.toThrow();
        });
    });
});