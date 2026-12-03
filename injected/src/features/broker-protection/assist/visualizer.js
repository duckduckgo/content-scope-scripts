import { wait } from '../../../timer-utils.js';
import { AgentOverlay } from './agent-overlay.js';
import { pageBoxOf } from './overlay.js';

/**
 * @import { PirAction, UserAssistAction, ActionResponse } from '../types.js'
 * @import { PageBox } from './overlay.js'
 * @typedef {{ element: HTMLElement, box: PageBox | null }} ClickedControl
 */

const CLICK_PAUSE_MS = 200;
const MAX_PRESENTED_CLICKS = 3;
// Native's fillForm timeout also covers the replay, so a whole form shares one budget.
const FORM_BUDGET_MS = 2000;
const MAX_FIELD_MS = 800;
const TYPEABLE_INPUT_TYPES = new Set(['text', 'email', 'tel', 'search', 'url', 'number']);

/**
 * Shows a user who is watching what PIR does: a cursor for `click` actions and a typing replay for `fillForm`.
 */

/** @type {AgentOverlay | null} */
let overlay = null;
let drawing = 0;

/**
 * Created the first time something is drawn, so pages where nothing is drawn are left alone.
 */
function agent() {
    overlay ??= new AgentOverlay();
    return overlay;
}

/**
 * @param {HTMLElement} element
 * @returns {ClickedControl}
 */
export function recordClick(element) {
    try {
        return { element, box: pageBoxOf(element) };
    } catch {
        return { element, box: null };
    }
}

/**
 * @param {ClickedControl[]} clicked
 */
export async function presentClicks(clicked) {
    const run = ++drawing;
    await presentEach({ clicked: clicked.slice(0, MAX_PRESENTED_CLICKS), run });
    if (run === drawing) {
        clearHighlight();
    }
}

/**
 * @param {PirAction | UserAssistAction} action
 * @param {ActionResponse} response
 * @param {HTMLElement[]} filled
 */
export async function afterAction(action, response, filled) {
    if (action.actionType !== 'fillForm') {
        return;
    }
    const run = ++drawing;
    if ('success' in response) {
        await replayForm({ fields: filled, run });
    }
    // The cursor stays where the action left it so the next action glides on from there.
    clearHighlight();
}

export function hide() {
    ++drawing;
    overlay?.remove();
    overlay = null;
}

/**
 * @param {{ clicked: ClickedControl[], run: number }} options
 */
async function presentEach({ clicked, run }) {
    for (const { element, box } of clicked) {
        if (run !== drawing) {
            return;
        }
        const onScreen = onScreenBox({ element, box });
        if (!onScreen) {
            continue;
        }
        await presentClick({ element, box, dy: visibleMiddle(onScreen), run });
    }
}

/**
 * @param {{ element: HTMLElement, box: PageBox | null, dy: number, run: number }} options
 */
async function presentClick({ element, box, dy, run }) {
    await agent().moveCursor(element, {
        dx: 30,
        dy,
        label: clickLabel(element),
        scroll: false,
        lastBox: box,
    });
    if (run === drawing) {
        agent().highlightField(element);
        await wait(CLICK_PAUSE_MS);
    }
    if (box) {
        overlay?.forgetLastBox(box);
    }
}

/**
 * @param {ClickedControl} clicked
 * @returns {{ top: number, height: number } | null}
 */
function onScreenBox({ element, box }) {
    const where = (element.isConnected ? pageBoxOf(element) : null) ?? box;
    if (!where) {
        return null;
    }
    const left = where.left - window.scrollX;
    const top = where.top - window.scrollY;
    const onScreen = left < window.innerWidth && top < window.innerHeight && left + where.width > 0 && top + where.height > 0;
    return onScreen ? { top, height: where.height } : null;
}

/**
 * @param {{ top: number, height: number }} box
 */
function visibleMiddle({ top, height }) {
    const visibleTop = Math.max(top, 0);
    const visibleBottom = Math.min(top + height, window.innerHeight);
    return (visibleTop + visibleBottom) / 2 - top;
}

function clearHighlight() {
    overlay?.highlightField(null);
    overlay?.setCursorLabel(null);
}

/**
 * @param {{ fields: HTMLElement[], run: number }} form
 */
async function replayForm({ fields, run }) {
    const fieldMs = Math.min(MAX_FIELD_MS, FORM_BUDGET_MS / Math.max(fields.length, 1));
    const deadline = performance.now() + FORM_BUDGET_MS;
    for (const field of fields) {
        const leftMs = deadline - performance.now();
        if (run !== drawing || leftMs <= 0) {
            return;
        }
        if (field.isConnected) {
            await replayField({ field, budgetMs: Math.min(fieldMs, leftMs) });
        }
    }
}

/**
 * @param {{ field: HTMLElement, budgetMs: number }} options
 */
async function replayField({ field, budgetMs }) {
    if (!isTypeable(field)) {
        await agent().pointAt({ field, budgetMs });
        return;
    }
    await agent().typeInto({ field, budgetMs });
}

/**
 * @param {HTMLElement} element
 */
function clickLabel(element) {
    if ((element instanceof HTMLButtonElement || element instanceof HTMLInputElement) && element.type === 'submit') {
        return 'Submitting';
    }
    if (element instanceof HTMLOptionElement || element.getAttribute('role') === 'option') {
        return 'Selecting';
    }
    return 'Moving';
}

/**
 * @param {HTMLElement} field
 * @returns {field is HTMLInputElement | HTMLTextAreaElement}
 */
function isTypeable(field) {
    return field instanceof HTMLTextAreaElement || (field instanceof HTMLInputElement && TYPEABLE_INPUT_TYPES.has(field.type));
}
