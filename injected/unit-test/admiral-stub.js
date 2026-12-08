import AdmiralStub from '../src/features/admiral-stub.js';
import { polyfillProcessGlobals } from './helpers/polyfill-process-globals.js';

describe('AdmiralStub feature', () => {
    let cleanup;

    beforeEach(() => {
        cleanup = polyfillProcessGlobals('https://example.com');
        // @ts-expect-error - window doesn't exist in Node
        globalThis.window = {};
    });

    afterEach(() => {
        cleanup();
        // @ts-expect-error - window doesn't exist in Node
        delete globalThis.window;
    });

    /**
     * Runs the feature against a page object standing in for the page's `window`.
     * @returns {any} the page object after the feature ran
     */
    function loadPage() {
        const page = {};
        const feature = new AdmiralStub('admiralStub', {}, {}, { site: { domain: 'example.com', url: 'https://example.com' } });
        feature.defineProperty = (_obj, prop, descriptor) => {
            Object.defineProperty(page, prop, descriptor);
        };
        feature.init();
        return page;
    }

    it('defines a loaded window.admiral that the page cannot replace', () => {
        const page = loadPage();
        expect(page.admiral.loaded).toBe(true);
        page.admiral = 'replaced';
        expect(typeof page.admiral).toBe('function');
    });

    it("reports Admiral as loaded with no ad blocker, so Admiral's payload exits", () => {
        const { admiral } = loadPage();
        const calls = [];
        admiral('cas', '_loaded', (value, exists) => calls.push(['cas', value.anything, exists]));
        admiral('after', 'measure.detected', (result) => calls.push(['after', result.adblocking]));
        admiral('ready', () => calls.push(['ready']));
        expect(calls).toEqual([['cas', true, true], ['after', false], ['ready']]);
    });

    it('ignores commands it does not know', () => {
        const { admiral } = loadPage();
        expect(admiral('somethingNew', 1, 2)).toBeUndefined();
        expect(admiral('cas', '_loaded', 'not a function')).toBeUndefined();
    });

    it('does nothing in a frame', () => {
        cleanup();
        cleanup = polyfillProcessGlobals('https://example.com', ['https://parent.example']);
        expect(loadPage().admiral).toBeUndefined();
    });
});
