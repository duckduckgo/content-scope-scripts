import { JSDOM } from 'jsdom';
import { HCaptchaProvider } from '../src/features/broker-protection/captcha-services/providers/hcaptcha.js';
import { PirError } from '../src/features/broker-protection/types.js';

const SITE_KEY = '10000000-ffff-ffff-ffff-000000000001';
const TOKEN = 'P1_hcaptcha-token';

/**
 * @param {string} body
 */
function createDom(body) {
    return new JSDOM(`<!DOCTYPE html><html><body>${body}</body></html>`, { runScripts: 'outside-only' });
}

/**
 * @param {JSDOM} dom
 * @param {string} selector
 * @return {HTMLElement}
 */
function getContainer(dom, selector) {
    const element = dom.window.document.querySelector(selector);
    if (!(element instanceof dom.window.HTMLElement)) {
        throw new Error(`missing test element ${selector}`);
    }
    return element;
}

/**
 * @param {JSDOM} dom
 * @param {string} name
 * @return {string}
 */
function getResponseValue(dom, name) {
    const element = dom.window.document.querySelector(`[name="${name}"]`);
    if (!(element instanceof dom.window.HTMLTextAreaElement)) {
        throw new Error(`missing response element ${name}`);
    }
    return element.value;
}

/**
 * @param {string} src
 */
function iframe(src) {
    return `<iframe src="${src}"></iframe>`;
}

const responseTextarea = '<textarea name="h-captcha-response"></textarea>';
const recaptchaResponseTextarea = '<textarea name="g-recaptcha-response"></textarea>';

describe('HCaptchaProvider', () => {
    const provider = new HCaptchaProvider();

    it('reports the hcaptcha type', () => {
        expect(provider.getType()).toBe('hcaptcha');
    });

    it('has no supporting code to inject', () => {
        expect(provider.getSupportingCodeToInject()).toBeNull();
    });

    describe('isSupportedForElement', () => {
        it('supports a container with an hCaptcha iframe', () => {
            const dom = createDom(
                `<div id="captcha">${iframe('https://newassets.hcaptcha.com/captcha/v1/abc/static/hcaptcha.html')}</div>`,
            );

            expect(provider.isSupportedForElement(dom.window.document, getContainer(dom, '#captcha'))).toBeTrue();
        });

        it('does not support a container with a reCAPTCHA iframe', () => {
            const dom = createDom(`<div id="captcha">${iframe('https://www.google.com/recaptcha/api2/anchor?k=abc')}</div>`);

            expect(provider.isSupportedForElement(dom.window.document, getContainer(dom, '#captcha'))).toBeFalse();
        });

        it('does not support an iframe that only mentions hCaptcha in its query', () => {
            const dom = createDom(`<div id="captcha">${iframe('https://example.com/widget?ref=hcaptcha.com')}</div>`);

            expect(provider.isSupportedForElement(dom.window.document, getContainer(dom, '#captcha'))).toBeFalse();
        });

        it('does not support a container without an iframe', () => {
            const dom = createDom(`<div id="captcha" data-sitekey="${SITE_KEY}"></div>`);

            expect(provider.isSupportedForElement(dom.window.document, getContainer(dom, '#captcha'))).toBeFalse();
        });
    });

    describe('getCaptchaIdentifier', () => {
        it('reads the site key from the container attribute first', async () => {
            const dom = createDom(
                `<div id="captcha" data-sitekey="${SITE_KEY}">${iframe('https://newassets.hcaptcha.com/captcha/v1/abc?sitekey=other-key')}</div>`,
            );

            expect(await provider.getCaptchaIdentifier(getContainer(dom, '#captcha'))).toBe(SITE_KEY);
        });

        it('reads the site key from the iframe query', async () => {
            const dom = createDom(`<div id="captcha">${iframe(`https://newassets.hcaptcha.com/captcha/v1/abc?sitekey=${SITE_KEY}`)}</div>`);

            expect(await provider.getCaptchaIdentifier(getContainer(dom, '#captcha'))).toBe(SITE_KEY);
        });

        it('reads the site key from the iframe hash', async () => {
            const dom = createDom(
                `<div id="captcha">${iframe(`https://newassets.hcaptcha.com/captcha/v1/abc/static/hcaptcha.html#frame=checkbox&sitekey=${SITE_KEY}`)}</div>`,
            );

            expect(await provider.getCaptchaIdentifier(getContainer(dom, '#captcha'))).toBe(SITE_KEY);
        });

        it('returns null when the iframe carries no site key', async () => {
            const dom = createDom(
                `<div id="captcha">${iframe('https://newassets.hcaptcha.com/captcha/v1/abc/static/hcaptcha.html')}</div>`,
            );

            expect(await provider.getCaptchaIdentifier(getContainer(dom, '#captcha'))).toBeNull();
        });

        it('returns an error when there is no site key attribute and no iframe', async () => {
            const dom = createDom('<div id="captcha"></div>');

            const identifier = await provider.getCaptchaIdentifier(getContainer(dom, '#captcha'));

            expect(PirError.isError(identifier)).toBeTrue();
        });
    });

    describe('canSolve', () => {
        it('can solve a container with the hCaptcha response element', () => {
            const dom = createDom(`<div id="captcha">${responseTextarea}</div>`);

            expect(provider.canSolve(getContainer(dom, '#captcha'))).toBeTrue();
        });

        it('cannot solve a container without the hCaptcha response element', () => {
            const dom = createDom(`<div id="captcha">${recaptchaResponseTextarea}</div>`);

            expect(provider.canSolve(getContainer(dom, '#captcha'))).toBeFalse();
        });
    });

    describe('injectToken', () => {
        it('writes the token into the hCaptcha response element', () => {
            const dom = createDom(`<div id="captcha">${responseTextarea}</div>`);

            const result = provider.injectToken(getContainer(dom, '#captcha'), TOKEN);

            expect(PirError.isError(result)).toBeFalse();
            expect(getResponseValue(dom, 'h-captcha-response')).toBe(TOKEN);
        });

        it('also writes the token into the reCAPTCHA-compatible response element when present', () => {
            const dom = createDom(`<div id="captcha">${responseTextarea}${recaptchaResponseTextarea}</div>`);

            const result = provider.injectToken(getContainer(dom, '#captcha'), TOKEN);

            expect(PirError.isError(result)).toBeFalse();
            expect(getResponseValue(dom, 'h-captcha-response')).toBe(TOKEN);
            expect(getResponseValue(dom, 'g-recaptcha-response')).toBe(TOKEN);
        });

        it('keeps the hCaptcha token when the reCAPTCHA-compatible element cannot take it', () => {
            const dom = createDom(`<div id="captcha">${responseTextarea}<div name="g-recaptcha-response"></div></div>`);

            const result = provider.injectToken(getContainer(dom, '#captcha'), TOKEN);

            expect(PirError.isError(result)).toBeFalse();
            expect(getResponseValue(dom, 'h-captcha-response')).toBe(TOKEN);
        });

        it('returns an error when the hCaptcha response element is missing', () => {
            const dom = createDom('<div id="captcha"></div>');

            expect(PirError.isError(provider.injectToken(getContainer(dom, '#captcha'), TOKEN))).toBeTrue();
        });
    });

    describe('getSolveCallback', () => {
        it('calls the page callback named in data-callback with the token', () => {
            const dom = createDom(`<div id="captcha" data-callback="onHCaptchaSolved">${responseTextarea}</div>`);
            /** @type {string[]} */
            const received = [];
            Reflect.set(dom.window, 'onHCaptchaSolved', (/** @type {string} */ token) => received.push(token));

            const callback = provider.getSolveCallback(getContainer(dom, '#captcha'), TOKEN);

            expect(typeof callback).toBe('string');
            dom.window.eval(String(callback));
            expect(received).toEqual([TOKEN]);
        });

        it('does nothing when the named callback is not a function on the page', () => {
            const dom = createDom(`<div id="captcha" data-callback="missingCallback">${responseTextarea}</div>`);

            const callback = provider.getSolveCallback(getContainer(dom, '#captcha'), TOKEN);

            expect(() => dom.window.eval(String(callback))).not.toThrow();
        });

        it('returns a callback that runs without error when the container names no callback', () => {
            const dom = createDom(`<div id="captcha">${responseTextarea}</div>`);

            const callback = provider.getSolveCallback(getContainer(dom, '#captcha'), TOKEN);

            expect(typeof callback).toBe('string');
            expect(() => dom.window.eval(String(callback))).not.toThrow();
        });
    });
});
