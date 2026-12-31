import { MarkdownView } from 'obsidian';
import { debounce } from '../settings/settings.js';
import { isVaultImageBlobUrl } from './bannerUtils.js';
import { getAllFieldNames } from './fieldRegistry.js';

function setupMutationObserver() {
    // console.log('📝 Setting up mutation observer');
    // Prevent duplicate observers - disconnect existing one first
    if (this.observer && typeof this.observer.disconnect === 'function') {
        this.observer.disconnect();
    }
    
    // Create new mutation observer (this will use global mock in test environment)
    this.observer = new MutationObserver((mutations) => {
        for (let mutation of mutations) {
            if (mutation.type === 'childList') {
                const removedNodes = Array.from(mutation.removedNodes);
                const addedNodes = Array.from(mutation.addedNodes);

                // Only care about banner removal or structural changes
                const bannerRemoved = removedNodes.some(node =>
                    node.classList && node.classList.contains('pixel-banner-image')
                );

                // Icon-only notes have no banner element, so losing their icon overlay counts
                // as a banner removal. Only when it left a pixel-banner-icon-only view, so
                // banner notes do not re-ensure on overlay churn.
                const iconOverlayRemoved = removedNodes.some(node =>
                    node.classList && node.classList.contains('banner-icon-overlay')
                ) && !!(mutation.target && typeof mutation.target.closest === 'function' &&
                    mutation.target.closest('.pixel-banner-icon-only'));

                // Only care about mode switches (a new editor sizer appearing), NOT scroll.
                // The proactive setChildrenInPlace override (bannerManager.js) keeps the banner
                // in place during reconciliation, so we no longer re-ensure on every
                // `.markdown-preview-section` add (which fires on every scroll). See
                // OBSIDIAN_DOM_LIFECYCLE.md §6.5.
                const structuralChange = addedNodes.some(node =>
                    node.nodeType === Node.ELEMENT_NODE &&
                    node.classList.contains('cm-sizer')
                );

                if (bannerRemoved || iconOverlayRemoved || structuralChange) {
                    // console.log('🔄 Mutation observer detected change:', { bannerRemoved, iconOverlayRemoved, structuralChange });
                    // Clean up pixel-banner class if no banner is present
                    // (pixel-banner-icon-only is never removed here)
                    const activeLeaf = this.app.workspace.activeLeaf;
                    if (activeLeaf && activeLeaf.view instanceof MarkdownView) {
                        const contentEl = activeLeaf.view.contentEl;
                        const hasBanner = contentEl.querySelector('.pixel-banner-image[style*="display: block"]');
                        if (!hasBanner) {
                            contentEl.classList.remove('pixel-banner');
                        }
                        // Update banner when banner or icon-only overlay is removed or structural change occurs
                        if (bannerRemoved || iconOverlayRemoved || structuralChange) {
                            this.debouncedEnsureBanner();
                        }
                    }
                }
            }
        }
    });

    // Only observe if this is a real MutationObserver, not a mock (or a properly mocked one)
    if (this.observer && typeof this.observer.observe === 'function') {
        this.observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
}


// While backlinks show in the note, Obsidian 1.16.2+ positions the editing view's sizer, so the
// banner pieces inside it are placed from the text column instead of the scroller (issue #350).
// Measure the difference for the .cm-sizer.has-backlinks rules in styles.css, which undo it.
// Measured with backlinks off too (the sizer sits in the same place), so toggling them needs no
// event. Not debounced: the observer runs before the paint, so the banner never lags a resize.
// The observer comes from the pane's own window: the main window's never fires in a pop-out
function watchSizerOffset(viewContent) {
    const sizer = viewContent.querySelector(':scope > .markdown-source-view .cm-sizer');
    const scroller = sizer?.parentElement;
    if (!scroller) return;

    const Observer = sizer.ownerDocument.defaultView?.ResizeObserver ?? ResizeObserver;
    if (sizer._pixelBannerSizerObserver) {
        if (sizer._pixelBannerSizerObserverType === Observer) return;
        // the pane moved to another window
        sizer._pixelBannerSizerObserver.disconnect();
    }

    let last = '';
    const measure = () => {
        const width = scroller.clientWidth;
        // A hidden pane measures 0; showing it again fires the observer
        if (!width) return;

        const key = [sizer.offsetLeft, sizer.offsetTop, width].join();
        if (key === last) return;
        last = key;
        sizer.style.setProperty('--pixel-banner-sizer-left', `${sizer.offsetLeft}px`);
        sizer.style.setProperty('--pixel-banner-sizer-top', `${sizer.offsetTop}px`);
        sizer.style.setProperty('--pixel-banner-scroller-width', `${width}px`);
    };

    sizer._pixelBannerSizerObserverType = Observer;
    sizer._pixelBannerSizerObserver = new Observer(measure);
    sizer._pixelBannerSizerObserver.observe(sizer);
    sizer._pixelBannerSizerObserver.observe(scroller);
    measure();
}


// Update the resize observer setup to only observe the view-content element
function setupResizeObserver(viewContent) {
    if (!viewContent.classList.contains('view-content')) {
        return;
    }

    if (!viewContent._resizeObserver) {
        const debouncedResize = debounce(() => {
            this.applyBannerWidth(viewContent);
        }, 100);

        viewContent._resizeObserver = new ResizeObserver(debouncedResize);
        
        // In test environment, ensure observe method exists
        if (viewContent._resizeObserver && typeof viewContent._resizeObserver.observe === 'function') {
            viewContent._resizeObserver.observe(viewContent);
        }
    }
}


function updateFieldVisibility(view) {
    // Reading mode and Live Preview both show the properties editor (issue #346)
    if (!view || !view.contentEl) return;

    const fieldsToHide = getAllFieldNames(this);

    const propertiesContainer = view.contentEl.querySelector('.metadata-container');
    if (!propertiesContainer) {
        return;
    }

    // Get all property elements
    const propertyElements = propertiesContainer.querySelectorAll('.metadata-property');
    let visiblePropertiesCount = 0;
    let bannerPropertiesCount = 0;

    propertyElements.forEach(propertyEl => {
        const key = propertyEl.getAttribute('data-property-key');
        if (fieldsToHide.includes(key)) {
            propertyEl.classList.add('pixel-banner-hidden-field');
            bannerPropertiesCount++;
        } else {
            visiblePropertiesCount++;
        }
    });

    // If hidePropertiesSectionIfOnlyBanner is enabled and all properties are banner-related
    if (this.settings.hidePropertiesSectionIfOnlyBanner && 
        this.settings.hidePixelBannerFields && 
        visiblePropertiesCount === 0 && 
        bannerPropertiesCount > 0) {
        propertiesContainer.classList.add('pixel-banner-hidden-section');
    } else {
        propertiesContainer.classList.remove('pixel-banner-hidden-section');
    }
}

function updateEmbeddedTitlesVisibility() {
    const styleId = 'pixel-banner-embedded-titles';
    let styleEl = document.getElementById(styleId);
    
    if (this.settings.hideEmbeddedNoteTitles) {
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = styleId;
            document.head.appendChild(styleEl);
        }
        styleEl.textContent = '.embed-title.markdown-embed-title { display: none !important; }';
    } else if (styleEl) {
        styleEl.remove();
    }
}

function updateEmbeddedBannersVisibility() {
    const styleId = 'pixel-banner-embedded-banners';
    let styleEl = document.getElementById(styleId);
    
    if (this.settings.hideEmbeddedNoteBanners) {
        if (!styleEl) {
            styleEl = document.createElement('style');
            styleEl.id = styleId;
            document.head.appendChild(styleEl);
        }
        // Canvas note cards (.canvas-node-content.markdown-embed) count as embeds (issue #329)
        styleEl.textContent = `
            .internal-embed .pixel-banner-image,
            .internal-embed .banner-icon-overlay,
            .canvas-node-content.markdown-embed .pixel-banner-image,
            .canvas-node-content.markdown-embed .banner-icon-overlay {
                display: none !important;
            }
            .internal-embed > .markdown-embed-content .cm-sizer:first-of-type,
            .internal-embed > .markdown-embed-content .markdown-preview-sizer:first-of-type,
            .canvas-node-content.markdown-embed > .markdown-embed-content .cm-sizer:first-of-type,
            .canvas-node-content.markdown-embed > .markdown-embed-content .markdown-preview-sizer:first-of-type {
                padding-top: unset !important;
            }
            /* hide pusher to prevent content from being pushed down */
            .internal-embed > .markdown-embed-content .cm-sizer:first-of-type > .pixel-banner-image ~ .markdown-preview-pusher,
            .internal-embed > .markdown-embed-content .markdown-preview-sizer:first-of-type > .pixel-banner-image ~ .markdown-preview-pusher,
            .canvas-node-content.markdown-embed > .markdown-embed-content .cm-sizer:first-of-type > .pixel-banner-image ~ .markdown-preview-pusher,
            .canvas-node-content.markdown-embed > .markdown-embed-content .markdown-preview-sizer:first-of-type > .pixel-banner-image ~ .markdown-preview-pusher {
                display: none !important;
            }
        `;
    } else if (styleEl) {
        styleEl.remove();
    }
}


function cleanupPreviousLeaf(previousLeaf) {
    const previousContentEl = previousLeaf.view.contentEl;
    if (!previousContentEl) {
        return; // Handle missing contentEl gracefully
    }
    
    // Remove pixel-banner class
    previousContentEl.classList.remove('pixel-banner');
    
    // Clean up banner in both edit and preview modes
    ['cm-sizer', 'markdown-preview-sizer'].forEach(selector => {
        const container = previousContentEl.querySelector(`div.${selector}`);
        if (container) {
            const previousBanner = container.querySelector('.pixel-banner-image');
            if (previousBanner) {
                // Clean up any existing blob URLs first
                if (previousLeaf.view.file) {
                    const existingUrl = this.loadedImages.get(previousLeaf.view.file.path);
                    if (existingUrl && typeof existingUrl === 'string' && existingUrl.startsWith('blob:') && !isVaultImageBlobUrl(existingUrl)) {
                        URL.revokeObjectURL(existingUrl);
                    }
                    this.loadedImages.delete(previousLeaf.view.file.path);
                }
                
                // Then clear the banner properties, and drop any render still
                // fetching for it (addPixelBanner checks _pixelBannerRender)
                previousBanner._pixelBannerRender = null;
                previousBanner.style.backgroundImage = '';
                previousBanner.style.display = 'none';
            }

            // Clean up banner icon overlays - but only non-persistent ones
            const iconOverlays = container.querySelectorAll('.banner-icon-overlay');
            iconOverlays.forEach(overlay => {
                if (!overlay.dataset.persistent) {
                    this.returnIconOverlay(overlay);
                }
            });
        }
    });
}


export {
    setupMutationObserver, 
    setupResizeObserver, 
    watchSizerOffset, 
    updateFieldVisibility, 
    updateEmbeddedTitlesVisibility, 
    updateEmbeddedBannersVisibility, 
    cleanupPreviousLeaf 
};
