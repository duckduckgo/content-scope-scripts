import styles from './agent-overlay.css';
import { logoImg } from '../../click-to-load/ctl-assets.js';
import { wait } from '../../../timer-utils.js';
import { Overlay, div, hiddenDiv, place } from './overlay.js';

const CURSOR_MOVE_MS = 520;
const FIELD_CURSOR_DX = 10;
const FIELD_MOVE_SHARE = 0.4;
const MAX_KEYSTROKE_MS = 60;

const SVG_NS = 'http://www.w3.org/2000/svg';
const CURSOR_PATH = 'M10.5 8.5 L10.5 25.5 L14.4 21.8 L17 27.6 L19.9 26.4 L17.3 20.6 L22.6 20.6 Z';

/**
 * @typedef {{ from: number, deadline: number, keystrokeMs: number }} TypingPace
 * @typedef {import('./overlay.js').PageBox} PageBox
 */

/**
 * PIR's agent drawn over the broker's page: a cursor, field highlights and a typing caret.
 */
export class AgentOverlay extends Overlay {
    /** @type {{ element: Element, dx: number, dy: number, lastBox: PageBox | null } | null} */
    cursorTarget = null;
    /** @type {Element | null} */
    fieldTarget = null;
    /** @type {Element | null} */
    typing = null;

    constructor() {
        const parts = createParts();
        super({ styles, contents: [parts.field, parts.typed, parts.cursor] });
        this.cursor = parts.cursor;
        this.cursorTag = parts.cursorTag;
        this.cursorLabel = parts.cursorLabel;
        this.field = parts.field;
        this.typed = parts.typed;
        this.typedText = parts.typedText;
    }

    /**
     * Moves the agent cursor to a point relative to an element's top-left corner, resolving once it gets there.
     *
     * @param {Element} element
     * @param {{ dx: number, dy: number, label?: string, durationMs?: number, scroll?: boolean, lastBox?: PageBox | null }} options
     */
    async moveCursor(element, options) {
        const durationMs = this.placeCursor(element, options);
        await wait(durationMs);
    }

    /**
     * Starts the cursor towards a point relative to an element and returns how long the move takes
     * (0 when the cursor appears there instead).
     *
     * @param {Element} element
     * @param {{ dx: number, dy: number, label?: string, durationMs?: number, scroll?: boolean, lastBox?: PageBox | null }} options
     */
    placeCursor(element, { dx, dy, label, durationMs = CURSOR_MOVE_MS, scroll = true, lastBox = null }) {
        if (label) {
            this.setCursorLabel(label);
        }
        this.cursor.style.setProperty('--move-ms', `${durationMs}ms`);
        this.cursorTarget = { element, dx, dy, lastBox };
        if (scroll && !isInViewport(element)) {
            element.scrollIntoView({ block: 'center', inline: 'nearest' });
        }
        if (this.cursor.classList.contains('hidden')) {
            // A hidden cursor doesn't transition left and top, so moving it before showing it makes it
            // appear at the destination rather than slide in from wherever it was last.
            this.update();
            if (!this.cursorTarget) {
                return 0;
            }
            void this.cursor.offsetWidth;
            this.cursor.classList.remove('hidden');
            return 0;
        }
        this.update();
        return durationMs;
    }

    /**
     * @param {string | null} label
     */
    setCursorLabel(label) {
        this.cursorTag.hidden = label === null;
        if (label !== null) {
            this.cursorLabel.textContent = label;
        }
    }

    /**
     * @param {PageBox} box
     */
    forgetLastBox(box) {
        if (this.cursorTarget?.lastBox === box) {
            this.cursorTarget.lastBox = null;
            this.update();
        }
    }

    hideCursor() {
        this.cursor.classList.add('hidden');
        this.cursorTarget = null;
    }

    /**
     * @param {Element | null} element
     */
    highlightField(element) {
        this.fieldTarget = element;
        this.field.style.borderRadius = element ? getComputedStyle(element).borderRadius : '';
        this.update();
    }

    /**
     * @param {{ field: HTMLElement, budgetMs: number }} options
     */
    async pointAt({ field, budgetMs }) {
        const deadline = performance.now() + budgetMs;
        const dy = field.getBoundingClientRect().height / 2;
        const label = field instanceof HTMLSelectElement ? 'Selecting' : 'Moving';
        await this.moveToField({ field, dy, label, budgetMs });
        await waitUntil(deadline);
    }

    /**
     * @param {{ field: HTMLInputElement | HTMLTextAreaElement, budgetMs: number }} options
     */
    async typeInto({ field, budgetMs }) {
        const deadline = performance.now() + budgetMs;
        const value = field.value;
        const dy = field.getBoundingClientRect().height / 2;
        await this.moveToField({ field, dy, label: 'Typing', budgetMs });
        const pace = typingPace({ length: value.length, deadline });
        this.startTyping(field);
        await this.typeOut({ field, value, dy, pace });
        this.stopTyping();
    }

    /**
     * @param {{ field: HTMLElement, dy: number, label: string, budgetMs: number }} options
     */
    async moveToField({ field, dy, label, budgetMs }) {
        this.highlightField(field);
        const durationMs = Math.round(budgetMs * FIELD_MOVE_SHARE);
        await this.moveCursor(field, { dx: FIELD_CURSOR_DX, dy, label, durationMs });
    }

    /**
     * @param {{ field: HTMLInputElement | HTMLTextAreaElement, value: string, dy: number, pace: TypingPace }} options
     */
    async typeOut({ field, value, dy, pace }) {
        let shown = 0;
        while (field.value === value) {
            const x = this.setTypedText(value.slice(0, shown));
            this.placeCursor(field, { dx: x, dy, durationMs: pace.keystrokeMs });
            const leftMs = pace.deadline - performance.now();
            if (leftMs <= 0) {
                break;
            }
            await wait(Math.min(pace.keystrokeMs, leftMs));
            if (shown === value.length) {
                break;
            }
            shown = nextShown({ shown, length: value.length, pace });
        }
    }

    /**
     * Covers the field's text so `setTypedText` can draw what's being typed in its place, followed by a caret.
     *
     * @param {HTMLElement} field
     */
    startTyping(field) {
        const style = getComputedStyle(field);
        this.typing = field;
        Object.assign(this.typed.style, {
            borderWidth: `${style.borderTopWidth} ${style.borderRightWidth} ${style.borderBottomWidth} ${style.borderLeftWidth}`,
            padding: `${style.paddingTop} ${style.paddingRight} ${style.paddingBottom} ${style.paddingLeft}`,
            fontFamily: style.fontFamily,
            fontSize: style.fontSize,
            fontStyle: style.fontStyle,
            fontWeight: style.fontWeight,
            letterSpacing: style.letterSpacing,
            lineHeight: style.lineHeight,
            color: style.color,
            backgroundColor: opaqueBackground(field),
            alignItems: field instanceof HTMLTextAreaElement ? 'flex-start' : 'center',
        });
        this.typedText.textContent = '';
        this.update();
    }

    /**
     * @param {string} text
     * @returns {number} offset of the end of the text from the field's left edge
     */
    setTypedText(text) {
        this.typedText.textContent = text;
        return this.typing ? this.typedText.getBoundingClientRect().right - this.typing.getBoundingClientRect().left : 0;
    }

    stopTyping() {
        this.typing = null;
        this.update();
    }

    position() {
        this.positionCursor();
        this.positionField();
    }

    positionCursor() {
        const target = this.cursorTarget;
        if (!target) {
            return;
        }
        const box = this.boxOf(target.element) ?? (target.lastBox && this.boxAtPage(target.lastBox));
        if (!box) {
            this.hideCursor();
            return;
        }
        // Keep the cursor inside the element, even when it's narrower than the requested offset.
        const dx = Math.min(Math.max(target.dx, 0), Math.max(box.width - 12, 0));
        this.cursor.style.left = `${box.left + dx}px`;
        this.cursor.style.top = `${box.top + this.visibleDy(box, target.dy)}px`;
    }

    /**
     * @param {{ top: number, height: number }} box
     * @param {number} dy
     */
    visibleDy(box, dy) {
        const viewportTop = -this.host.getBoundingClientRect().top;
        const top = Math.max(box.top, viewportTop);
        const bottom = Math.min(box.top + box.height, viewportTop + window.innerHeight);
        const y = box.top + dy;
        if (top >= bottom || (y >= top && y <= bottom)) {
            return dy;
        }
        return (top + bottom) / 2 - box.top;
    }

    /**
     * The field highlight, and the typed text covering the field's own text.
     */
    positionField() {
        const field = this.fieldTarget && this.boxOf(this.fieldTarget);
        if (field) {
            place(this.field, field);
        } else {
            this.field.hidden = true;
        }

        const typing = this.typing && this.boxOf(this.typing);
        if (typing) {
            place(this.typed, typing);
        } else {
            this.typed.hidden = true;
        }
    }
}

function createParts() {
    const cursorLabel = document.createElement('span');
    cursorLabel.textContent = 'Moving';
    const cursorTag = div('tag', [cursorLogo(), cursorLabel]);
    const typedText = document.createElement('span');
    return {
        cursor: div('cursor hidden', [cursorArrow(), cursorTag]),
        cursorTag,
        cursorLabel,
        field: hiddenDiv('field'),
        typed: hiddenDiv('typed', [typedText]),
        typedText,
    };
}

function cursorArrow() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', '32');
    svg.setAttribute('height', '32');
    svg.setAttribute('viewBox', '0 0 32 32');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', CURSOR_PATH);
    svg.append(path);
    return svg;
}

function cursorLogo() {
    const logo = document.createElement('img');
    // A page's img-src CSP can block the data: URI; drop the logo rather than show a broken image.
    logo.addEventListener('error', () => logo.remove());
    logo.src = logoImg;
    logo.alt = '';
    return logo;
}

/**
 * @param {{ length: number, deadline: number }} options
 */
function typingPace({ length, deadline }) {
    const from = performance.now();
    return { from, deadline, keystrokeMs: Math.min(MAX_KEYSTROKE_MS, (deadline - from) / Math.max(length, 1)) };
}

/**
 * @param {{ shown: number, length: number, pace: TypingPace }} options
 */
function nextShown({ shown, length, pace }) {
    const due = Math.floor((performance.now() - pace.from) / pace.keystrokeMs);
    return Math.min(length, Math.max(shown + 1, due));
}

/**
 * @param {number} deadline
 */
async function waitUntil(deadline) {
    const leftMs = deadline - performance.now();
    if (leftMs > 0) {
        await wait(leftMs);
    }
}

/**
 * @param {Element} element
 */
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return rect.top >= 0 && rect.left >= 0 && rect.bottom <= window.innerHeight && rect.right <= window.innerWidth;
}

/**
 * The colour behind a field's text: its own background, or the nearest ancestor's if it's transparent.
 *
 * @param {Element} field
 */
function opaqueBackground(field) {
    for (let el = /** @type {Element | null} */ (field); el; el = el.parentElement) {
        const color = getComputedStyle(el).backgroundColor;
        if (color !== 'transparent' && !/^rgba\(.*,\s*0\)$/.test(color)) {
            return color;
        }
    }
    return '#fff';
}
