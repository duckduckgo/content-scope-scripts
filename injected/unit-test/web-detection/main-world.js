import WebDetectionMainWorld from '../../src/features/web-detection-main-world.js';
import { detects, inTopFrame, mockFrame, report } from './support.js';

/**
 * A `WebDetectionMainWorld` instance after `load` and `init`, with these feature settings.
 *
 * @param {Record<string, unknown>} featureSettings - feature name -> settings
 */
function createMainWorldInstance(featureSettings) {
    const instance = new WebDetectionMainWorld(
        'webDetectionMainWorld',
        undefined,
        {},
        {
            site: { domain: 'example.com', url: 'https://example.com/page' },
            platform: {},
            featureSettings,
            bundledConfig: undefined,
            messagingContextName: 'test',
        },
    );
    instance.load();
    instance.init();
    return instance;
}

describe('WebDetectionMainWorld feature', () => {
    describe('in the top frame', () => {
        inTopFrame();

        const detectors = { group: { detector: detects(true) } };

        it('runs the detectors under its own key', () => {
            const instance = createMainWorldInstance({ webDetectionMainWorld: { detectors } });
            expect(report(instance)).toEqual([{ detectorId: 'group.detector', detected: true }]);
        });

        it("doesn't run the detectors under `webDetection`", () => {
            const instance = createMainWorldInstance({ webDetection: { detectors } });
            expect(report(instance)).toEqual([]);
        });
    });

    describe('in `about:` documents', () => {
        const anyFrame = [{ context: { top: true } }, { context: { frame: true } }];
        const detectors = { group: { detector: detects(true, { triggers: { breakageReport: { runConditions: anyFrame } } }) } };
        /** @type {import('../../src/features/web-detection/evaluate/breakage-entries.js').BreakageEntry[]} */
        const DETECTED = [{ detectorId: 'group.detector', detected: true }];

        /** @type {PropertyDescriptor | undefined} */
        let originalLocation;
        /** @type {() => void} */
        let restoreFrame = () => {};

        beforeEach(() => {
            originalLocation = Object.getOwnPropertyDescriptor(globalThis, 'location');
        });

        afterEach(() => {
            restoreFrame();
            if (originalLocation) Object.defineProperty(globalThis, 'location', originalLocation);
            else delete (/** @type {any} */ (globalThis).location);
        });

        /**
         * Report from a frame at a URL with this protocol.
         *
         * @param {string} protocol
         * @param {boolean} isTopFrame
         */
        function reportIn(protocol, isTopFrame) {
            Object.defineProperty(globalThis, 'location', { value: { protocol }, configurable: true, writable: true });
            restoreFrame = mockFrame(isTopFrame);
            return report(createMainWorldInstance({ webDetectionMainWorld: { detectors } }));
        }

        it("doesn't run in an `about:` subframe, even for a detector that runs in frames", () => {
            expect(reportIn('about:', false)).toEqual([]);
        });

        it('runs that detector in an `https:` subframe', () => {
            expect(reportIn('https:', false)).toEqual(DETECTED);
        });

        it('runs in a top-level `about:` document', () => {
            expect(reportIn('about:', true)).toEqual(DETECTED);
        });
    });
});
