import WebDetection from './web-detection.js';

/**
 * Web detection detectors that run in the Apple page world, configured under the
 * `webDetectionMainWorld` key. They're for fixes that need to act on the page's own globals,
 * which `webDetection` can't reach on Apple, where it runs in the isolated world. Other
 * platforms already run `webDetection` in the page world.
 *
 * Their actions can't report: the page-world bundle has no `webEvents` for `fireEvent`, and
 * breakage reports only collect `webDetection`'s entries.
 */
export default class WebDetectionMainWorld extends WebDetection {
    load() {
        if (!inAboutSubframe()) super.load();
    }

    init() {
        if (!inAboutSubframe()) super.init();
    }
}

/**
 * Whether this is an `about:` subframe, such as `about:blank` or `about:srcdoc`. The page-world bundle
 * runs in those so its protections reach them. This feature skips them, as the iOS isolated bundle
 * does, so pages with many blank frames don't pay for it.
 *
 * @returns {boolean}
 */
function inAboutSubframe() {
    return globalThis.location?.protocol === 'about:' && window.self !== window.top;
}
