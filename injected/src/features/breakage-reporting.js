import ContentFeature, { CallFeatureMethodError } from '../content-feature.js';
import { getExpandedPerformanceMetrics, getJsPerformanceMetrics } from './breakage-reporting/utils.js';
import { runBotDetection } from '../detectors/detections/bot-detection.js';
import { runFraudDetection } from '../detectors/detections/fraud-detection.js';
import { runYoutubeAdDetection } from '../detectors/detections/youtube-ad-detection.js';

/**
 * @typedef {{
 *   jsPerformance: number[];
 *   referrer: string;
 *   opener?: boolean;
 *   pageReloaded?: boolean;
 *   detectorData?: object;
 *   expandedPerformanceMetrics?: unknown;
 *   breakageData?: string;
 * }} BreakageReportResult
 */

export default class BreakageReporting extends ContentFeature {
    init() {
        const isExpandedPerformanceMetricsEnabled = this.getFeatureSettingEnabled('expandedPerformanceMetrics', 'enabled');

        this.messaging.subscribe('getBreakageReportValues', async () => {
            // Payload that will be URL-encoded and passed directly through to breakage reports.
            const breakageDataPayload = /** @type {Record<string, unknown>} */ ({});

            const jsPerformance = getJsPerformanceMetrics();
            const referrer = document.referrer;

            /** @type {BreakageReportResult} */
            const result = {
                jsPerformance,
                referrer,
            };

            const getOpener = this.getFeatureSettingEnabled('opener', 'enabled');
            if (getOpener) {
                result.opener = !!window.opener;
            }
            const getReloaded = this.getFeatureSettingEnabled('reloaded', 'enabled');
            if (getReloaded) {
                result.pageReloaded =
                    (window.performance.navigation && window.performance.navigation.type === 1) ||
                    /** @type {PerformanceNavigationTiming[]} */
                    (window.performance.getEntriesByType('navigation')).map((nav) => nav.type).includes('reload');
            }

            // Run webDetection detectors for the breakageReport trigger
            try {
                await this.callFeatureMethod('webDetection', 'runDetectors', { trigger: 'breakageReport' });
            } catch {
                // A throw from the report run still leaves the entries earlier runs wrote
            }
            try {
                const webDetectionResults = await this.callFeatureMethod('webDetection', 'getBreakageReportData');
                if (!(webDetectionResults instanceof CallFeatureMethodError) && webDetectionResults.length > 0) {
                    breakageDataPayload.webDetection = webDetectionResults;
                }
            } catch {
                // A throw from webDetection leaves its results out, and the rest of the report is still sent
            }

            // Runs detector functions directly using webInterferenceDetection's config.
            // This means detectors execute in breakageReporting's world (apple-isolated),
            // not in webInterferenceDetection's world — so DOM checks work but window
            // property checks won't see page-script globals on Apple platforms.
            const detectorSettings = this.getFeatureSetting('interferenceTypes', 'webInterferenceDetection');
            if (detectorSettings) {
                result.detectorData = {
                    botDetection: runBotDetection(detectorSettings.botDetection),
                    fraudDetection: runFraudDetection(detectorSettings.fraudDetection),
                    // youtubeAds is intentionally not timed: the YouTube detector is
                    // excluded from detectorPerf and keeps its own internal metrics.
                    youtubeAds: runYoutubeAdDetection(detectorSettings.youtubeAds),
                };
            }

            if (isExpandedPerformanceMetricsEnabled) {
                const expandedPerformanceMetrics = await getExpandedPerformanceMetrics();
                if (expandedPerformanceMetrics.success) {
                    result.expandedPerformanceMetrics = expandedPerformanceMetrics.metrics;
                }
            }

            if (result.detectorData) {
                breakageDataPayload.detectorData = result.detectorData;
            }

            // Exact webDetection timing accumulated in this frame for the slowest and failed
            // detectors (detectorPerf events are bucketed; the report carries exact values).
            const detectorPerfStats = await this.callFeatureMethod('detectorPerf', 'getBreakageReportStats');
            if (!(detectorPerfStats instanceof CallFeatureMethodError) && detectorPerfStats != null) {
                breakageDataPayload.detectorPerf = detectorPerfStats;
            }
            if (Object.keys(breakageDataPayload).length > 0) {
                try {
                    result.breakageData = encodeURIComponent(JSON.stringify(breakageDataPayload));
                } catch (e) {
                    // Send error indicator so we know encoding failed
                    result.breakageData = encodeURIComponent(JSON.stringify({ error: 'encoding_failed' }));
                }
            }

            this.messaging.notify('breakageReportResult', result);
        });
    }
}
