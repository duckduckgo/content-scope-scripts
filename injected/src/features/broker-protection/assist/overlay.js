import baseStyles from './overlay.css';

// Below reCAPTCHA's challenge popup (2000000000) and hCaptcha's (clamped to 2147483647), so a puzzle
// opened during the user's turn is never covered, while staying above nearly all page content.
const Z_INDEX = 1999999999;

/**
 * @typedef {{ left: number, top: number, width: number, height: number }} PageBox
 */

/**
 * Something drawn over the broker's page. Each instance is one `<ddg-pir-assist>` element, added to
 * the page when it's constructed and taken off by `remove()`. Subclasses pass their styles and
 * elements to the constructor and draw themselves in `position()`.
 *
 * Everything lives in a closed shadow root and ignores the pointer, so the page's own layout and the
 * user's clicks are unaffected. Positions are relative to the host and refreshed every frame,
 * which keeps them aligned through scrolling, resizes and reflows. Every state change should also
 * call `update()` straight away, because WebKit throttles animation frames in windows that are
 * hidden or occluded and the overlay should still be right in the next paint.
 */
export class Overlay {
    /** @type {number | null} */
    frame = null;
    removed = false;

    /**
     * @param {{ styles: string, contents: Node[] }} options
     */
    constructor({ styles, contents }) {
        const css = baseStyles + styles;
        this.host = document.createElement('ddg-pir-assist');
        this.host.style.cssText = `position: absolute !important; top: 0 !important; left: 0 !important; width: 0 !important; height: 0 !important; z-index: ${Z_INDEX} !important; pointer-events: none !important;`;
        this.root = this.host.attachShadow({ mode: 'closed' });
        const sheet = constructedStyleSheet(css);
        if (sheet) {
            this.root.adoptedStyleSheets = [sheet];
        }
        if (!sheet) {
            this.root.append(Object.assign(document.createElement('style'), { textContent: css }));
        }
        const layer = div('layer', contents);
        layer.setAttribute('aria-hidden', 'true');
        this.root.append(layer);
        document.documentElement.appendChild(this.host);
        const tick = () => {
            this.update();
            this.frame = requestAnimationFrame(tick);
        };
        this.frame = requestAnimationFrame(tick);
    }

    update() {
        if (this.removed) {
            return;
        }
        // Pages that rewrite the document can drop the host along with everything else.
        if (!this.host.isConnected) {
            document.documentElement.appendChild(this.host);
        }
        this.position();
    }

    /**
     * @param {Element} element
     */
    boxOf(element) {
        if (!element.isConnected) {
            return null;
        }
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) {
            return null;
        }
        const origin = this.host.getBoundingClientRect();
        return { left: rect.left - origin.left, top: rect.top - origin.top, width: rect.width, height: rect.height };
    }

    /**
     * @param {PageBox} box
     */
    boxAtPage(box) {
        const origin = this.host.getBoundingClientRect();
        return { ...box, left: box.left - window.scrollX - origin.left, top: box.top - window.scrollY - origin.top };
    }

    position() {}

    remove() {
        this.removed = true;
        if (this.frame !== null) {
            cancelAnimationFrame(this.frame);
        }
        this.frame = null;
        this.host.remove();
    }
}

/**
 * @param {string} className
 * @param {Node[]} [children]
 */
export function div(className, children = []) {
    const element = document.createElement('div');
    element.className = className;
    element.append(...children);
    return element;
}

/**
 * @param {string} className
 * @param {Node[]} [children]
 */
export function hiddenDiv(className, children = []) {
    const element = div(className, children);
    element.hidden = true;
    return element;
}

/**
 * A page's `style-src` CSP blocks a `<style>` element in our shadow root, but not a constructed stylesheet.
 *
 * @param {string} styles
 */
function constructedStyleSheet(styles) {
    try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(styles);
        return sheet;
    } catch {
        return null;
    }
}

/**
 * @param {Element} element
 * @returns {PageBox | null}
 */
export function pageBoxOf(element) {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
        return null;
    }
    return { left: rect.left + window.scrollX, top: rect.top + window.scrollY, width: rect.width, height: rect.height };
}

/**
 * Shows an element over the given box.
 *
 * @param {HTMLElement} el
 * @param {{ left: number, top: number, width: number, height: number }} box
 */
export function place(el, box) {
    el.hidden = false;
    Object.assign(el.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
}
