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
export default class WebDetectionMainWorld extends WebDetection {}
