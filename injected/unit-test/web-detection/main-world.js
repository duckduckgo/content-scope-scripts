import WebDetectionMainWorld from '../../src/features/web-detection-main-world.js';
import { detects, inTopFrame, report } from './support.js';

/**
 * A `WebDetectionMainWorld` instance after `init`, with these feature settings.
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
    instance.init();
    return instance;
}

describe('WebDetectionMainWorld feature', () => {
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
