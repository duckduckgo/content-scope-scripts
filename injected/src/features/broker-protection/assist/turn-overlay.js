import styles from './turn-overlay.css';
import { Overlay, hiddenDiv, place } from './overlay.js';

const BADGE_GAP = 8;
const BADGE_BESIDE_GAP = 16;
// 16px line height plus 3px padding top and bottom (.badge).
const BADGE_HEIGHT = 22;

/**
 * The "Your turn" ring and badge around a widget the user has to solve.
 */
class TurnOverlay extends Overlay {
    /**
     * @param {Element} widget
     * @param {{ scroll: boolean }} options
     */
    constructor(widget, { scroll }) {
        if (scroll) {
            widget.scrollIntoView({ block: 'center', inline: 'nearest' });
        }
        const badgeBesideWidget = hasContentAbove(widget);
        const ring = hiddenDiv('ring');
        const badge = hiddenDiv('badge');
        badge.textContent = 'Your turn';
        super({ styles, contents: [ring, badge] });
        this.widget = widget;
        this.badgeBesideWidget = badgeBesideWidget;
        this.ring = ring;
        this.ring.style.borderRadius = getComputedStyle(widget).borderRadius;
        this.badge = badge;
        this.update();
    }

    position() {
        const widget = this.boxOf(this.widget);
        if (!widget) {
            this.ring.hidden = true;
            this.badge.hidden = true;
            return;
        }
        place(this.ring, widget);
        this.badge.hidden = false;
        const { left, top } = this.badgePosition(widget);
        this.badge.style.left = `${left}px`;
        this.badge.style.top = `${top}px`;
    }

    /**
     * @param {{ left: number, top: number, width: number, height: number }} widget
     */
    badgePosition(widget) {
        const origin = this.host.getBoundingClientRect();
        const besideLeft = widget.left + widget.width + BADGE_BESIDE_GAP;
        const visibleRight = document.documentElement.clientWidth - origin.left;
        if (this.badgeBesideWidget && besideLeft + this.badge.offsetWidth <= visibleRight) {
            return { left: besideLeft, top: widget.top + (widget.height - BADGE_HEIGHT) / 2 };
        }
        const above = widget.top - BADGE_HEIGHT - BADGE_GAP;
        if (!this.badgeBesideWidget && above >= -origin.top) {
            return { left: widget.left, top: above };
        }
        return { left: widget.left, top: widget.top + widget.height + BADGE_GAP };
    }
}

/** @type {TurnOverlay | null} */
let current = null;

/**
 * @param {Element} widget
 * @param {{ scroll: boolean }} options
 */
export function show(widget, { scroll }) {
    current?.remove();
    current = new TurnOverlay(widget, { scroll });
}

/**
 * @param {Element} widget
 */
export function isTracking(widget) {
    return current?.widget === widget;
}

export function clear() {
    current?.remove();
    current = null;
}

/**
 * The badge sits above the widget by default, but pages often have a label or field there, so check
 * before covering it.
 *
 * @param {Element} widget
 */
function hasContentAbove(widget) {
    const rect = widget.getBoundingClientRect();
    const badgeSpace = BADGE_HEIGHT + BADGE_GAP;
    if (rect.top < badgeSpace) {
        return false;
    }
    // Sample a small grid of points across where the badge would go.
    const xs = [4, 40, 80].map((dx) => rect.left + Math.min(dx, rect.width));
    const ys = [2, badgeSpace / 2, badgeSpace - 2].map((dy) => rect.top - dy);
    return ys.some((y) =>
        xs.some((x) => {
            const hit = document.elementFromPoint(x, y);
            return hit !== null && !hit.contains(widget);
        }),
    );
}
