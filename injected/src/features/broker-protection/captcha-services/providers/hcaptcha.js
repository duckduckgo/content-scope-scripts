import { getElement, getElementByTagName } from '../../utils/utils.js';
import { getUrlHashParameter, getUrlParameter } from '../../utils/url.js';
import { injectTokenIntoElement } from '../utils/token.js';
import { stringifyFunction } from '../utils/stringify-function.js';
import { PirError } from '../../types.js';

/**
 * @typedef {Object} HCaptchaProviderConfig
 * @property {string} iframeSelector
 * @property {string} responseElementName
 * @property {string} recaptchaResponseElementName
 * @property {string} siteKeyAttribute
 * @property {string} callbackAttribute
 */

/**
 * @import { CaptchaProvider } from './provider.interface.js';
 * @implements {CaptchaProvider}
 */
export class HCaptchaProvider {
    /**
     * @type {HCaptchaProviderConfig}
     */
    #config;

    constructor() {
        this.#config = {
            iframeSelector: 'iframe[src*="hcaptcha.com/captcha"]',
            responseElementName: 'h-captcha-response',
            recaptchaResponseElementName: 'g-recaptcha-response',
            siteKeyAttribute: 'data-sitekey',
            callbackAttribute: 'data-callback',
        };
    }

    getType() {
        return 'hcaptcha';
    }

    /**
     * @param {Document | HTMLElement} _root
     * @param {HTMLElement} captchaContainerElement
     */
    isSupportedForElement(_root, captchaContainerElement) {
        return !!this._getCaptchaElement(captchaContainerElement);
    }

    /**
     * @param {HTMLElement} captchaContainerElement
     */
    getCaptchaIdentifier(captchaContainerElement) {
        const attributeSiteKey = captchaContainerElement.getAttribute(this.#config.siteKeyAttribute);
        if (attributeSiteKey) {
            return Promise.resolve(attributeSiteKey);
        }

        const captchaElement = this._getCaptchaElement(captchaContainerElement);
        if (!captchaElement || !('src' in captchaElement)) {
            return Promise.resolve(PirError.create('[HCaptchaProvider.getCaptchaIdentifier] could not find the hCaptcha iframe'));
        }

        const src = String(captchaElement.src);
        return Promise.resolve(getUrlParameter(src, 'sitekey') ?? getUrlHashParameter(src, 'sitekey'));
    }

    getSupportingCodeToInject() {
        return null;
    }

    /**
     * @param {HTMLElement} captchaContainerElement
     */
    canSolve(captchaContainerElement) {
        return !!getElementByTagName(captchaContainerElement, this.#config.responseElementName);
    }

    /**
     * @param {HTMLElement} captchaContainerElement
     * @param {string} token
     */
    injectToken(captchaContainerElement, token) {
        const response = injectTokenIntoElement({ captchaContainerElement, elementName: this.#config.responseElementName, token });
        if (PirError.isError(response)) {
            return response;
        }

        injectTokenIntoElement({ captchaContainerElement, elementName: this.#config.recaptchaResponseElementName, token });
        return response;
    }

    /**
     * @param {HTMLElement} captchaContainerElement
     * @param {string} token
     */
    getSolveCallback(captchaContainerElement, token) {
        const callbackFunctionName = captchaContainerElement.getAttribute(this.#config.callbackAttribute);
        if (!callbackFunctionName) {
            return stringifyFunction({
                functionBody: function callbackNoop() {},
                functionName: 'callbackNoop',
                args: {},
            });
        }

        return stringifyFunction({
            /**
             * @param {Object} args
             * @param {string} args.callbackFunctionName
             * @param {string} args.token
             */
            functionBody: function hcaptchaCallback(args) {
                const callback = Reflect.get(window, args.callbackFunctionName);
                if (typeof callback === 'function') {
                    callback(args.token);
                }
            },
            functionName: 'hcaptchaCallback',
            args: { callbackFunctionName, token },
        });
    }

    /**
     * @private
     * @param {HTMLElement} captchaContainerElement
     */
    _getCaptchaElement(captchaContainerElement) {
        return getElement(captchaContainerElement, this.#config.iframeSelector);
    }
}
