import WebCompat from '../src/features/web-compat.js';

describe('WebCompat captionBackdrop', () => {
    const originals = {
        document: Object.getOwnPropertyDescriptor(globalThis, 'document'),
        CSSStyleSheet: Object.getOwnPropertyDescriptor(globalThis, 'CSSStyleSheet'),
    };
    const pageSheet = {};
    /** @type {any} */
    let doc;

    beforeEach(() => {
        doc = { adoptedStyleSheets: [pageSheet] };
        set('document', doc);
        set(
            'CSSStyleSheet',
            class {
                /** @param {string} css */
                replaceSync(css) {
                    this.css = css;
                }
            },
        );
    });

    afterEach(() => {
        for (const [name, descriptor] of Object.entries(originals)) {
            if (descriptor) Object.defineProperty(globalThis, name, descriptor);
            else Reflect.deleteProperty(globalThis, name);
        }
    });

    /**
     * @param {string} name
     * @param {any} value
     */
    function set(name, value) {
        Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
    }

    /** @param {string} [state] */
    function init(state) {
        const args = {
            site: { domain: 'example.com', url: 'https://example.com/' },
            platform: { name: 'macos' },
            featureSettings: { webCompat: state ? { captionBackdrop: state } : {} },
            bundledConfig: undefined,
            messagingContextName: 'test',
        };
        new WebCompat('webCompat', undefined, {}, args).init();
    }

    it('adds its rule after the page stylesheets when enabled', () => {
        init('enabled');
        expect(doc.adoptedStyleSheets.length).toBe(2);
        expect(doc.adoptedStyleSheets[0]).toBe(pageSheet);
        expect(doc.adoptedStyleSheets[1].css).toContain('::-webkit-media-text-track-display-backdrop { display: block !important; }');
    });

    it('does nothing unless the config enables it', () => {
        init();
        init('disabled');
        expect(doc.adoptedStyleSheets).toEqual([pageSheet]);
    });

    it('does not throw without constructed stylesheets', () => {
        set('CSSStyleSheet', undefined);
        expect(() => init('enabled')).not.toThrow();
        expect(doc.adoptedStyleSheets).toEqual([pageSheet]);
    });
});
