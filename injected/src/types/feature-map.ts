/**
 * These types are auto-generated from feature files.
 * scripts/types.mjs is responsible for type generation.
 * **DO NOT** edit this file directly as your changes will be lost.
 *
 * @internal
 * @module FeatureMap
 */

import type AdmiralStub from '../features/admiral-stub.js';
import type ApiManipulation from '../features/api-manipulation.js';
import type AutofillImport from '../features/autofill-import.js';
import type AutofillPasskeys from '../features/autofill-passkeys.js';
import type BreakageReporting from '../features/breakage-reporting.js';
import type BrokerProtection from '../features/broker-protection.js';
import type BrowserUiLock from '../features/browser-ui-lock.js';
import type ChromeWebstorePatching from '../features/chrome-webstore-patching.js';
import type ClickToLoad from '../features/click-to-load.js';
import type ContextMenu from '../features/context-menu.js';
import type Cookie from '../features/cookie.js';
import type DetectorPerf from '../features/detector-perf.js';
import type DuckAiChatHistory from '../features/duck-ai-chat-history.js';
import type DuckAiDataClearing from '../features/duck-ai-data-clearing.js';
import type DuckPlayer from '../features/duck-player.js';
import type DuckPlayerNative from '../features/duck-player-native.js';
import type ElementHiding from '../features/element-hiding.js';
import type ExceptionHandler from '../features/exception-handler.js';
import type Favicon from '../features/favicon.js';
import type FingerprintingAudio from '../features/fingerprinting-audio.js';
import type FingerprintingBattery from '../features/fingerprinting-battery.js';
import type FingerprintingCanvas from '../features/fingerprinting-canvas.js';
import type FingerprintingHardware from '../features/fingerprinting-hardware.js';
import type FingerprintingScreenSize from '../features/fingerprinting-screen-size.js';
import type FingerprintingTemporaryStorage from '../features/fingerprinting-temporary-storage.js';
import type GoogleRejected from '../features/google-rejected.js';
import type Gpc from '../features/gpc.js';
import type HarmfulApis from '../features/harmful-apis.js';
import type Hover from '../features/hover.js';
import type MessageBridge from '../features/message-bridge.js';
import type NavigatorInterface from '../features/navigator-interface.js';
import type PageContext from '../features/page-context.js';
import type PageObserver from '../features/page-observer.js';
import type PageTranslation from '../features/page-translation.js';
import type PerformanceMetrics from '../features/performance-metrics.js';
import type Print from '../features/print.js';
import type Referrer from '../features/referrer.js';
import type SegmentSkip from '../features/segment-skip.js';
import type SelectionTools from '../features/selection-tools.js';
import type SitePermissionsGeolocation from '../features/site-permissions-geolocation.js';
import type SitePermissionsGeolocationPolicy from '../features/site-permissions-geolocation-policy.js';
import type SitePermissionsMediaCapture from '../features/site-permissions-media-capture.js';
import type TabSuspension from '../features/tab-suspension.js';
import type TextSelection from '../features/text-selection.js';
import type TrackerProtection from '../features/tracker-protection.js';
import type UaChBrands from '../features/ua-ch-brands.js';
import type WebCompat from '../features/web-compat.js';
import type WebDetection from '../features/web-detection.js';
import type WebDetectionMainWorld from '../features/web-detection-main-world.js';
import type WebEvents from '../features/web-events.js';
import type WebInterferenceDetection from '../features/web-interference-detection.js';
import type WebTelemetry from '../features/web-telemetry.js';
import type WindowsPermissionUsage from '../features/windows-permission-usage.js';

/**
 * Map of feature names to feature class instances.
 * Auto-generated from src/features/*.js
 */
export interface FeatureMap {
    admiralStub: AdmiralStub;
    apiManipulation: ApiManipulation;
    autofillImport: AutofillImport;
    autofillPasskeys: AutofillPasskeys;
    breakageReporting: BreakageReporting;
    brokerProtection: BrokerProtection;
    browserUiLock: BrowserUiLock;
    chromeWebstorePatching: ChromeWebstorePatching;
    clickToLoad: ClickToLoad;
    contextMenu: ContextMenu;
    cookie: Cookie;
    detectorPerf: DetectorPerf;
    duckAiChatHistory: DuckAiChatHistory;
    duckAiDataClearing: DuckAiDataClearing;
    duckPlayer: DuckPlayer;
    duckPlayerNative: DuckPlayerNative;
    elementHiding: ElementHiding;
    exceptionHandler: ExceptionHandler;
    favicon: Favicon;
    fingerprintingAudio: FingerprintingAudio;
    fingerprintingBattery: FingerprintingBattery;
    fingerprintingCanvas: FingerprintingCanvas;
    fingerprintingHardware: FingerprintingHardware;
    fingerprintingScreenSize: FingerprintingScreenSize;
    fingerprintingTemporaryStorage: FingerprintingTemporaryStorage;
    googleRejected: GoogleRejected;
    gpc: Gpc;
    harmfulApis: HarmfulApis;
    hover: Hover;
    messageBridge: MessageBridge;
    navigatorInterface: NavigatorInterface;
    pageContext: PageContext;
    pageObserver: PageObserver;
    pageTranslation: PageTranslation;
    performanceMetrics: PerformanceMetrics;
    print: Print;
    referrer: Referrer;
    segmentSkip: SegmentSkip;
    selectionTools: SelectionTools;
    sitePermissionsGeolocation: SitePermissionsGeolocation;
    sitePermissionsGeolocationPolicy: SitePermissionsGeolocationPolicy;
    sitePermissionsMediaCapture: SitePermissionsMediaCapture;
    tabSuspension: TabSuspension;
    textSelection: TextSelection;
    trackerProtection: TrackerProtection;
    uaChBrands: UaChBrands;
    webCompat: WebCompat;
    webDetection: WebDetection;
    webDetectionMainWorld: WebDetectionMainWorld;
    webEvents: WebEvents;
    webInterferenceDetection: WebInterferenceDetection;
    webTelemetry: WebTelemetry;
    windowsPermissionUsage: WindowsPermissionUsage;
}

export type FeatureName = keyof FeatureMap;
