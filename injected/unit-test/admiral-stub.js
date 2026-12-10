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
        expect(() => Object.defineProperty(page, 'admiral', { value: 'replaced' })).toThrowError(TypeError);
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

    it("answers the payload's other commands through admiral.a", async () => {
        const { a } = loadPage().admiral;
        const calls = [];
        a.get('_loaded', (value, exists) => calls.push(['get', value.anything, exists]));
        a.get('missing', (value, exists) => calls.push(['get', value, exists]));
        a.getOrSet('_loaded', 5, (value, exists) => calls.push(['getOrSet', value.anything, exists]));
        a.getOrSet('missing', 5, (value, exists) => calls.push(['getOrSet', value, exists]));
        a.once('targeting.ready', (result) => calls.push(['once', result]));
        a.after('somethingElse', () => calls.push(['after']));
        expect(calls).toEqual([
            ['get', true, true],
            ['get', undefined, false],
            ['getOrSet', true, true],
            ['getOrSet', 5, false],
            ['once', {}],
        ]);
        expect(a.flushUsed()).toEqual([]);
        await expectAsync(a.triggerEvent()).toBeResolvedTo([]);
    });

    it('skips callbacks that are not functions through admiral.a', () => {
        const { a } = loadPage().admiral;
        expect(() => a.get('_loaded', 'not a function')).not.toThrow();
        expect(() => a.getOrSet('_loaded', 5, 'not a function')).not.toThrow();
        expect(() => a.after('measure.detected', 'not a function')).not.toThrow();
        expect(() => a.ready('not a function')).not.toThrow();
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
