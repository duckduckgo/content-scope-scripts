import WebDetection from './web-detection.js';

/**
 * Web detection detectors that run in the page's main world, configured under the
 * `webDetectionMainWorld` key. They're for fixes that need to act on the page's own globals, which
 * `webDetection` can't reach on Apple, where it runs in the isolated world.
 *
 * Their `fireEvent` and `breakageReportData` actions don't report anything: breakage reports only
 * collect `webDetection`'s entries, and the Apple page world has no `webEvents`.
 */
export default class WebDetectionMainWorld extends WebDetection {}
