import { JSDOM } from 'jsdom';
import { AgentOverlay } from '../src/features/broker-protection/assist/agent-overlay.js';
import * as visualizer from '../src/features/broker-protection/assist/visualizer.js';
import * as turnOverlay from '../src/features/broker-protection/assist/turn-overlay.js';
import { userAssist } from '../src/features/broker-protection/actions/user-assist.js';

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
        dom.window.document.elementFromPoint = () => null;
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

    /**
     * @param {Element} element
     * @param {{ left: number, top: number, width: number, height: number }} box
     */
    function placeAt(element, { left, top, width, height }) {
        element.getBoundingClientRect = () =>
            /** @type {DOMRect} */ ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });
    }

    /**
     * @param {Element} element
     */
    function spyOnScroll(element) {
        const scrollIntoView = jasmine.createSpy('scrollIntoView');
        element.scrollIntoView = scrollIntoView;
        return scrollIntoView;
    }

    /**
     * @param {number} ms
     */
    function sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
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
        visualizer.hide();
        turnOverlay.clear();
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

        it('says Selecting while it points at a dropdown', async () => {
            const select = dom.window.document.createElement('select');
            dom.window.document.body.append(select);
            const labels = spyOn(AgentOverlay.prototype, 'setCursorLabel').and.callThrough();

            await agentOverlay().pointAt({ field: select, budgetMs: 0 });

            expect(labels).toHaveBeenCalledWith('Selecting');
            expect(labels).not.toHaveBeenCalledWith('Moving');
        });

        it('does not scroll to a target outside the viewport when asked not to', () => {
            const go = byId('go');
            placeAt(go, { left: 10, top: 5000, width: 80, height: 20 });
            const scrollIntoView = spyOnScroll(go);

            agentOverlay().placeCursor(go, { dx: 30, dy: 10, scroll: false });

            expect(scrollIntoView).not.toHaveBeenCalled();
        });
    });

    describe('presentClicks', () => {
        it('does not scroll back to a clicked control the page has scrolled away from', async () => {
            const go = byId('go');
            placeAt(go, { left: 10, top: 5000, width: 80, height: 20 });
            const scrollIntoView = spyOnScroll(go);
            const moveCursor = spyOn(AgentOverlay.prototype, 'moveCursor').and.callThrough();

            await visualizer.presentClicks([visualizer.recordClick(go)]);

            expect(scrollIntoView).not.toHaveBeenCalled();
            expect(moveCursor).not.toHaveBeenCalled();
        });

        it('draws a clicked control that is partly on screen', async () => {
            const go = byId('go');
            placeAt(go, { left: 10, top: dom.window.innerHeight - 10, width: 80, height: 40 });
            const moveCursor = spyOn(AgentOverlay.prototype, 'moveCursor').and.callThrough();
            /** @type {string[]} */
            const cursorTops = [];
            spyOn(AgentOverlay.prototype, 'highlightField').and.callFake(function (/** @type {Element | null} */ element) {
                if (element) {
                    cursorTops.push(/** @type {AgentOverlay} */ (this).cursor.style.top);
                }
            });

            await visualizer.presentClicks([visualizer.recordClick(go)]);

            expect(moveCursor).toHaveBeenCalledOnceWith(go, jasmine.objectContaining({ scroll: false }));
            expect(cursorTops).toEqual([`${dom.window.innerHeight - 5}px`]);
        });

        it('keeps the click cursor on the visible part of its control when the page scrolls during the draw', async () => {
            const go = byId('go');
            const height = dom.window.innerHeight;
            placeAt(go, { left: 10, top: height - 10, width: 80, height: 80 });
            /** @type {string[]} */
            const cursorTops = [];
            /**
             * @param {AgentOverlay} overlay
             */
            function scrollDuringDraw(overlay) {
                cursorTops.push(overlay.cursor.style.top);
                for (const box of [
                    { top: -10, height: 80 },
                    { top: -1000, height: 3000 },
                    { top: height - 30, height: 80 },
                ]) {
                    placeAt(go, { left: 10, width: 80, ...box });
                    overlay.update();
                    cursorTops.push(overlay.cursor.style.top);
                }
            }
            spyOn(AgentOverlay.prototype, 'highlightField').and.callFake(function (/** @type {Element | null} */ element) {
                if (element) {
                    scrollDuringDraw(/** @type {AgentOverlay} */ (this));
                }
            });

            await visualizer.presentClicks([visualizer.recordClick(go)]);

            expect(cursorTops).toEqual([`${height - 5}px`, '30px', `${height / 2}px`, `${height - 15}px`]);
        });

        it('does not draw a removed control whose saved spot is off screen', async () => {
            const go = byId('go');
            placeAt(go, { left: 10, top: 5000, width: 80, height: 20 });
            const clicked = visualizer.recordClick(go);
            go.remove();
            const moveCursor = spyOn(AgentOverlay.prototype, 'moveCursor').and.callThrough();

            await visualizer.presentClicks([clicked]);

            expect(moveCursor).not.toHaveBeenCalled();
        });

        it('says Selecting while it clicks a dropdown option', async () => {
            const doc = dom.window.document;
            doc.body.insertAdjacentHTML('beforeend', '<ul><li id="ca" role="option">California</li></ul>');
            const option = byId('ca');
            placeAt(option, { left: 10, top: 100, width: 80, height: 20 });
            const labels = spyOn(AgentOverlay.prototype, 'setCursorLabel').and.callThrough();

            await visualizer.presentClicks([visualizer.recordClick(option)]);

            expect(labels).toHaveBeenCalledWith('Selecting');
            expect(labels).not.toHaveBeenCalledWith('Moving');
        });

        it('draws a clicked control the page removed where it was clicked', async () => {
            const go = byId('go');
            placeAt(go, { left: 10, top: 100, width: 80, height: 20 });
            const clicked = visualizer.recordClick(go);
            go.remove();
            /** @type {{ hidden: boolean, left: string, top: string }[]} */
            const drawn = [];
            spyOn(AgentOverlay.prototype, 'highlightField').and.callFake(function (/** @type {Element | null} */ element) {
                if (element) {
                    const { cursor } = /** @type {AgentOverlay} */ (this);
                    drawn.push({ hidden: cursor.classList.contains('hidden'), left: cursor.style.left, top: cursor.style.top });
                }
            });

            await visualizer.presentClicks([clicked]);

            expect(drawn).toEqual([{ hidden: false, left: '40px', top: '110px' }]);
        });

        it('stops pointing at a removed control once its click is drawn', async () => {
            const go = byId('go');
            placeAt(go, { left: 10, top: 100, width: 80, height: 20 });
            const clicked = visualizer.recordClick(go);
            go.remove();
            const moveCursor = spyOn(AgentOverlay.prototype, 'moveCursor').and.callThrough();

            await visualizer.presentClicks([clicked]);

            const overlay = /** @type {AgentOverlay} */ (moveCursor.calls.mostRecent().object);
            overlay.update();
            expect(overlay.cursor.classList.contains('hidden')).toBe(true);
            expect(overlay.cursorTarget).toBeNull();
        });

        it('stops pointing at a removed control when a later click draw skips its off-screen control', async () => {
            const go = byId('go');
            placeAt(go, { left: 10, top: 100, width: 80, height: 20 });
            const clicked = visualizer.recordClick(go);
            go.remove();
            dom.window.document.body.insertAdjacentHTML('beforeend', '<button id="next">Next</button>');
            const next = byId('next');
            placeAt(next, { left: 10, top: 5000, width: 80, height: 20 });
            const moveCursor = spyOn(AgentOverlay.prototype, 'moveCursor').and.callThrough();

            const first = visualizer.presentClicks([clicked]);
            const second = visualizer.presentClicks([visualizer.recordClick(next)]);
            await Promise.all([first, second]);

            const overlay = /** @type {AgentOverlay} */ (moveCursor.calls.mostRecent().object);
            overlay.update();
            expect(overlay.cursor.classList.contains('hidden')).toBe(true);
            expect(overlay.cursorTarget).toBeNull();
        });
    });

    describe('userAssist', () => {
        it('scrolls to the widget once, even when the page replaces it', async () => {
            const doc = dom.window.document;
            doc.body.insertAdjacentHTML('beforeend', '<div class="widget"></div><input id="token">');
            const scrollIntoView = jasmine.createSpy('scrollIntoView');
            dom.window.Element.prototype.scrollIntoView = scrollIntoView;
            /** @type {import('../src/features/broker-protection/types.js').UserAssistAction} */
            const action = {
                id: 'ua',
                actionType: 'userAssist',
                highlight: '.widget',
                completeWhen: [{ type: 'element', selector: '#token[value]' }],
            };

            const original = /** @type {Element} */ (doc.querySelector('.widget'));
            placeAt(original, { left: 10, top: 100, width: 300, height: 80 });

            const pending = userAssist(action, doc, () => {});
            const replacement = doc.createElement('div');
            replacement.className = 'widget';
            placeAt(replacement, { left: 10, top: 100, width: 300, height: 80 });
            original.replaceWith(replacement);
            await sleep(300);
            const reshown = turnOverlay.isTracking(replacement);
            doc.getElementById('token')?.setAttribute('value', 'x');
            await pending;

            expect(reshown).toBe(true);
            expect(scrollIntoView).toHaveBeenCalledTimes(1);
        });

        it('keeps the scroll for the real widget when a hidden placeholder matches first', async () => {
            const doc = dom.window.document;
            doc.body.insertAdjacentHTML('beforeend', '<div class="widget"></div><input id="token">');
            const scrollIntoView = jasmine.createSpy('scrollIntoView');
            dom.window.Element.prototype.scrollIntoView = scrollIntoView;
            /** @type {import('../src/features/broker-protection/types.js').UserAssistAction} */
            const action = {
                id: 'ua',
                actionType: 'userAssist',
                highlight: '.widget',
                completeWhen: [{ type: 'element', selector: '#token[value]' }],
            };

            const pending = userAssist(action, doc, () => {});
            const widget = doc.createElement('div');
            widget.className = 'widget';
            placeAt(widget, { left: 10, top: 2000, width: 300, height: 80 });
            doc.querySelector('.widget')?.replaceWith(widget);
            await sleep(300);
            doc.getElementById('token')?.setAttribute('value', 'x');
            await pending;

            expect(scrollIntoView).toHaveBeenCalledTimes(1);
            expect(scrollIntoView.calls.mostRecent().object).toBe(widget);
        });

        it('scrolls to a hidden widget once it gets a box', async () => {
            const doc = dom.window.document;
            doc.body.insertAdjacentHTML('beforeend', '<div class="widget"></div><input id="token">');
            const scrollIntoView = jasmine.createSpy('scrollIntoView');
            dom.window.Element.prototype.scrollIntoView = scrollIntoView;
            /** @type {import('../src/features/broker-protection/types.js').UserAssistAction} */
            const action = {
                id: 'ua',
                actionType: 'userAssist',
                highlight: '.widget',
                completeWhen: [{ type: 'element', selector: '#token[value]' }],
            };
            const widget = /** @type {Element} */ (doc.querySelector('.widget'));

            const pending = userAssist(action, doc, () => {});
            const scrolledWhileHidden = scrollIntoView.calls.count();
            placeAt(widget, { left: 10, top: 2000, width: 300, height: 80 });
            await sleep(300);
            doc.getElementById('token')?.setAttribute('value', 'x');
            await pending;

            expect(scrolledWhileHidden).toBe(0);
            expect(scrollIntoView).toHaveBeenCalledTimes(1);
            expect(scrollIntoView.calls.mostRecent().object).toBe(widget);
        });
    });
});
