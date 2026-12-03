import { SuccessResponse } from '../types.js';
import { getElements } from '../utils/utils.js';
import { expectMany } from '../utils/expectations.js';
import { wait } from '../../../timer-utils.js';
import * as turnOverlay from '../assist/turn-overlay.js';
import * as visualizer from '../assist/visualizer.js';

const POLL_MS = 250;

/**
 * Waits until `completeWhen` passes, handing the step to the user if it hasn't after `handOffAfterMs`.
 * Native sends nothing else while it waits and owns the timeout.
 *
 * @param {import('../types.js').UserAssistAction} action
 * @param {Document} root
 * @param {(actionID: string) => void} onHandOff
 * @return {Promise<import('../types.js').ActionResponse>}
 */
export async function userAssist(action, root, onHandOff) {
    const handOffAt = Date.now() + (action.handOffAfterMs ?? 0);
    let handedOff = false;
    let scrolled = false;
    while (!expectMany(action.completeWhen, root, { scrollParent: false }).every((x) => x.result)) {
        if (!handedOff && Date.now() >= handOffAt) {
            handedOff = true;
            onHandOff(action.id);
            visualizer.hide();
        }
        const widget = handedOff && action.highlight ? visibleMatch(root, action.highlight) : null;
        const scroll = widget ? !scrolled && hasBox(widget) : false;
        if (widget && (scroll || !turnOverlay.isTracking(widget))) {
            turnOverlay.show(widget, { scroll });
        }
        if (scroll) {
            scrolled = true;
        }
        await wait(POLL_MS);
    }
    if (handedOff) {
        turnOverlay.clear();
    }
    return new SuccessResponse({ actionID: action.id, actionType: action.actionType, response: null });
}

/**
 * @param {Document} root
 * @param {string} selector
 */
function visibleMatch(root, selector) {
    const matches = Array.from(getElements(root, selector) ?? []);
    return matches.find(hasBox) ?? matches[0];
}

/**
 * @param {Element} element
 */
function hasBox(element) {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 || rect.height > 0;
}
