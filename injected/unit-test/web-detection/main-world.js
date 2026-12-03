import WebDetectionMainWorld from '../../src/features/web-detection-main-world.js';
import { detects, mockFrame, report } from './support.js';

/**
 * @typedef {import('../../src/features/web-detection/evaluate/breakage-entries.js').BreakageEntry} BreakageEntry
 */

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

/**
 * Mock a frame whose document URL has this protocol, until the returned function is called.
 *
 * @param {string} protocol
 * @param {boolean} isTopFrame
 * @returns {() => void}
 */
function mockDocument(protocol, isTopFrame) {
    const restore = mockFrame(isTopFrame);
    /** @type {any} */ (globalThis.window).location = { protocol };
    return restore;
}

describe('WebDetectionMainWorld feature', () => {
    /** @type {() => void} */
    let restore = () => {};
    afterEach(() => restore());

    /** @type {BreakageEntry[]} */
    const DETECTED = [{ detectorId: 'group.detector', detected: true }];

    describe('in an https: top frame', () => {
        beforeEach(() => {
            restore = mockDocument('https:', true);
        });

        const detectors = { group: { detector: detects(true) } };

        it('runs the detectors under its own key', () => {
            const instance = createMainWorldInstance({ webDetectionMainWorld: { detectors } });
            expect(report(instance)).toEqual(DETECTED);
        });

        it("doesn't run the detectors under `webDetection`", () => {
            const instance = createMainWorldInstance({ webDetection: { detectors } });
            expect(report(instance)).toEqual([]);
        });
    });

    describe('in `about:` documents', () => {
        const anyFrame = [{ context: { top: true } }, { context: { frame: true } }];
        const detectors = { group: { detector: detects(true, { triggers: { breakageReport: { runConditions: anyFrame } } }) } };

        /** @type {Array<[string, string, boolean, BreakageEntry[]]>} */
        const cases = [
            ["doesn't run in an `about:` top frame", 'about:', true, []],
            ["doesn't run in an `about:` subframe", 'about:', false, []],
            ['runs a detector allowed in frames in an `https:` subframe', 'https:', false, DETECTED],
        ];
        for (const [name, protocol, isTopFrame, expected] of cases) {
            it(name, () => {
                restore = mockDocument(protocol, isTopFrame);
                expect(report(createMainWorldInstance({ webDetectionMainWorld: { detectors } }))).toEqual(expected);
            });
        }
    });
});
