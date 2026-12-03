import { JSDOM } from 'jsdom';
import { AgentOverlay } from '../src/features/broker-protection/assist/agent-overlay.js';

const GLOBALS = [
    'window',
    'document',
    'Node',
    'Element',
    'HTMLElement',
    'HTMLInputElement',
    'HTMLTextAreaElement',
    'HTMLButtonElement',
    'HTMLSelectElement',
    'HTMLOptionElement',
    'getComputedStyle',
    'requestAnimationFrame',
    'cancelAnimationFrame',
];

describe('broker protection assist overlays', () => {
    /** @type {JSDOM} */
    let dom;
    /** @type {Map<string, PropertyDescriptor | undefined>} */
    let saved;
    /** @type {AgentOverlay[]} */
    let overlays;

    /**
     * @param {string} html
     */
    function installDom(html) {
        dom = new JSDOM(html, { pretendToBeVisual: true });
        const win = /** @type {any} */ (dom.window);
        saved = new Map();
        for (const name of GLOBALS) {
            saved.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
            const value =
                name === 'window' ? win : typeof win[name] === 'function' && !/^[A-Z]/.test(name) ? win[name].bind(win) : win[name];
            Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
        }
    }

    function restoreGlobals() {
        for (const [name, descriptor] of saved) {
            if (descriptor) {
                Object.defineProperty(globalThis, name, descriptor);
            } else {
                delete (/** @type {any} */ (globalThis)[name]);
            }
        }
    }

    /**
     * @param {string} id
     */
    function byId(id) {
        const element = dom.window.document.getElementById(id);
        if (!element) {
            throw new Error(`missing #${id}`);
        }
        return element;
    }

    function agentOverlay() {
        const overlay = new AgentOverlay();
        overlays.push(overlay);
        return overlay;
    }

    beforeEach(() => {
        overlays = [];
        installDom('<button id="go">Remove</button>');
    });

    afterEach(() => {
        for (const overlay of overlays) {
            overlay.remove();
        }
        restoreGlobals();
    });

    describe('AgentOverlay', () => {
        it('keeps the cursor hidden when its target has no box', () => {
            const overlay = agentOverlay();

            overlay.placeCursor(byId('go'), { dx: 30, dy: 10 });

            expect(overlay.cursor.classList.contains('hidden')).toBe(true);
            expect(overlay.cursorTarget).toBeNull();
        });
    });
});
