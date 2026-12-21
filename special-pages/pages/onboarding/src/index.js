/**
 * @module Onboarding Page
 */
import { createTypedMessages } from '@duckduckgo/messaging';
import { Environment } from '../../../shared/environment.js';
import { createSpecialPageMessaging } from '../../../shared/create-special-page-messaging.js';
import { init } from '../app/index.js';
import { mockTransport } from './mock-transport.js';
import '../../../shared/live-reload.js';

/**
 * This describes the messages that will be sent to the native layer,
 */
export class OnboardingPage {
    /**
     * @param {import("@duckduckgo/messaging").Messaging} messaging
     * @param {ImportMeta["injectName"]} injectName
     * @internal
     */
    constructor(messaging, injectName) {
        /**
         * @internal
         */
        this.messaging = createTypedMessages(this, messaging);
        this.injectName = injectName;
    }

    /**
     * Sends an initial message to the native layer. This is the opportunity for the native layer
     * to provide the initial state of the application or any configuration, for example:
     *
     * ```json
     * {
     *   "stepDefinitions": {
     *     "systemSettings": {
     *       "rows": ["dock", "import", "default-browser"]
     *     }
     *   },
     *   "steps": ["welcome", "getStarted", "makeDefaultSingle", "systemSettings", "customize", "addressBarMode", "searchOrChat"],
     *   "locale": "en"
     * }
     * ```
     *
     * In that example, the native layer is providing the list of rows that should be shown in the
     * systemSettings step, overriding the default list provided in `data.js`.
     *
     * Clients that don't send `steps` can still send `exclude` to remove steps from the default order.
     * It's ignored when `steps` is present, and will be removed once every platform sends `steps`.
     *
     * @returns {Promise<import('../types/onboarding.ts').InitResponse>}
     */
    async init() {
        return await this.messaging.request('init');
    }

    /**
     * Sends a notification to the native layer that the user has completed a step
     *
     * @param {import('../types/onboarding.ts').StepCompleted} params
     */
    stepCompleted(params) {
        this.messaging.notify('stepCompleted', params);
    }

    /**
     * Sent when the user wants to enable or disable the bookmarks bar
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     */
    setBookmarksBar(params) {
        this.messaging.notify('setBookmarksBar', params);
    }

    /**
     * Sent when the user wants to enable or disable the session restore setting
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     */
    setSessionRestore(params) {
        this.messaging.notify('setSessionRestore', params);
    }

    /**
     * Sent when the user wants to enable or disable the home button
     * Note: Although the home button can placed in multiple places in the browser taskbar, this
     * application will only ever send enabled/disabled to the native layer
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     */
    setShowHomeButton(params) {
        this.messaging.notify('setShowHomeButton', params);
    }

    /**
     * Sent each time the user picks a colour on the customize step's theme row, so the browser
     * previews it. Sent once more on Skip, with the starting colour, if the user changed it.
     *
     * @param {import('../types/onboarding.ts').SetThemeVariant} params
     */
    setThemeVariant(params) {
        this.messaging.notify('setThemeVariant', params);
    }

    /**
     * Sent when the user wants to keep the application in the dock/taskbar.
     *
     * Native side should respond when the operation is 'complete'.
     *
     * @returns {Promise<import('../types/onboarding.ts').RequestDockOptInRequest['result']>}
     */
    requestDockOptIn() {
        return this.messaging.request('requestDockOptIn');
    }

    /**
     * Sent when the user wants to import data. The UI will remain
     * in a loading state until the native layer sends a response.
     *
     * Native side should respond when the operation is 'complete'.
     *
     * @returns {Promise<import('../types/onboarding.ts').SystemValue>}
     */
    requestImport() {
        return this.messaging.request('requestImport');
    }

    /**
     * Native enrolls the user in the experiment if they're under the favorites threshold, then answers.
     * @returns {Promise<import('../types/onboarding.ts').ShouldShowTopSitesPickerRequest['result']>}
     */
    shouldShowTopSitesPicker() {
        return this.messaging.request('shouldShowTopSitesPicker');
    }

    /**
     * Native stores the reason and applies its defaults, then replies {}.
     * @param {import('../types/onboarding.ts').SetDownloadReason} params
     * @returns {Promise<import('../types/onboarding.ts').SetDownloadReasonRequest['result']>}
     */
    setDownloadReason(params) {
        return this.messaging.request('setDownloadReason', params);
    }

    /** @returns {Promise<import('../types/onboarding.ts').AIModels>} */
    requestAIModels() {
        return this.messaging.request('requestAIModels');
    }

    /** @returns {Promise<import('../types/onboarding.ts').AISearchSettings>} */
    requestAISearchSettings() {
        return this.messaging.request('requestAISearchSettings');
    }

    /** @returns {Promise<import('../types/onboarding.ts').AdBlockingSettings>} */
    requestAdBlockingSettings() {
        return this.messaging.request('requestAdBlockingSettings');
    }

    /** @returns {Promise<import('../types/onboarding.ts').SearchOrChatMode>} */
    requestSearchOrChatMode() {
        return this.messaging.request('requestSearchOrChatMode');
    }

    /**
     * Sent when the user wants to set DuckDuckGo as their default browser. The UI will remain
     * in a loading state until the native layer sends a response.
     *
     * Native side should respond when the operation is 'complete'.
     *
     * @returns {Promise<import('../types/onboarding.ts').RequestSetAsDefaultRequest['result']>}
     */
    requestSetAsDefault() {
        return this.messaging.request('requestSetAsDefault');
    }

    /**
     * Sent to allow native to fire a pixel for UI interactions.
     *
     * @param {import('../types/onboarding.ts').TelemetryEvent} event
     */
    telemetryEvent(event) {
        this.messaging.notify('telemetryEvent', event);
    }

    /**
     * Sent when onboarding is complete and the user has chosen to go to settings
     */
    dismissToSettings() {
        this.messaging.notify('dismissToSettings');
    }

    /**
     * Sent when the "Start Browsing" button has been clicked.
     */
    dismissToAddressBar() {
        this.messaging.notify('dismissToAddressBar');
    }

    /**
     * Sent instead of `dismissToAddressBar` when the user submits a search or a Duck.ai prompt
     * on the searchOrChat step. Native ends onboarding and opens the query in the Welcome tab.
     * @param {import('../types/onboarding.ts').SubmitQuery} params
     */
    submitQuery(params) {
        this.messaging.notify('submitQuery', params);
    }

    /**
     * Sent when the user clicks Add on the topSitesPicker step.
     * @param {import('../types/onboarding.ts').AddFavorites} params
     */
    addFavorites(params) {
        this.messaging.notify('addFavorites', params);
    }

    /**
     * This will be sent if the application has loaded, but a client-side error
     * has occurred that cannot be recovered from
     * @param {import('../types/onboarding.ts').ReportPageExceptionNotify} params
     */
    reportPageException(params) {
        this.messaging.notify('reportPageException', params);
    }

    /**
     * This will be sent if the application fails to load.
     * @param {import('../types/onboarding.ts').ReportInitExceptionNotify} params
     */
    reportInitException(params) {
        this.messaging.notify('reportInitException', params);
    }

    /**
     * Subscribe to config updates pushed by native (e.g. customize step rows).
     * @param {(data: import('../types/onboarding.ts').ConfigUpdate) => void} params
     * @returns {() => void}
     */
    onConfigUpdate(params) {
        return this.messaging.subscribe('onConfigUpdate', params);
    }

    /**
     * Sent when the user wants to enable or disable ad blocking.
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     */
    setAdBlocking(params) {
        this.messaging.notify('setAdBlocking', params);
    }

    /**
     * Sent when the user toggles Search Assist on the aiSearchSettings step.
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     */
    setSearchAssist(params) {
        this.messaging.notify('setSearchAssist', params);
    }

    /**
     * Sent when the user toggles hiding AI-generated images on the aiSearchSettings step.
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     */
    setHideAIImages(params) {
        this.messaging.notify('setHideAIImages', params);
    }

    /**
     * Sent when the user toggles rejecting optional cookies on the adBlocking step.
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     */
    setCookiePopUpProtection(params) {
        this.messaging.notify('setCookiePopUpProtection', params);
    }

    /**
     * Sent when the user toggles accepting some cookies on the adBlocking step.
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     */
    setAcceptSomeCookies(params) {
        this.messaging.notify('setAcceptSomeCookies', params);
    }

    /**
     * Sent when the user presses a button on the keepDuckAI step: false for "Keep Duck.ai Off", true for "Turn Duck.ai On".
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     * @returns {Promise<import('../types/onboarding.ts').SetDuckAiEnabledRequest['result']>}
     */
    setDuckAiEnabled(params) {
        return this.messaging.request('setDuckAiEnabled', params);
    }

    /**
     * Sent when the user presses a button on the newTabMode step: false for "Not Now", true for "Open tabs with AI chat".
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     * @returns {Promise<import('../types/onboarding.ts').SetNewTabOpensDuckAiRequest['result']>}
     */
    setNewTabOpensDuckAi(params) {
        return this.messaging.request('setNewTabOpensDuckAi', params);
    }

    /**
     * Sent when the user presses Next on the aiModel step, with the starting pick too.
     *
     * @param {import('../types/onboarding.ts').SetAIModel} params
     * @returns {Promise<import('../types/onboarding.ts').SetAiModelRequest['result']>}
     */
    setAiModel(params) {
        return this.messaging.request('setAiModel', params);
    }

    /**
     * Sent when the user selects their Address Bar Mode preference -- Search only or Search & Duck.ai
     *
     * @param {import('../types/onboarding.ts').SystemValue} params
     */
    setDuckAiInAddressBar(params) {
        this.messaging.notify('setDuckAiInAddressBar', params);
    }

    /**
     * Sent when the user opts in to installing the Chrome search extension during onboarding.
     * The UI advances immediately without waiting for the install to complete.
     */
    requestChromeExtensionInstall() {
        this.messaging.notify('requestChromeExtensionInstall');
    }

    /**
     * Sends the selected Windows onboarding options to native.
     * @param {import('../types/onboarding.ts').OnboardingInstallOptions} params
     */
    setOnboardingInstallOptions(params) {
        this.messaging.notify('setOnboardingInstallOptions', params);
    }
}

const baseEnvironment = new Environment().withInjectName(document.documentElement.dataset.platform).withEnv(import.meta.env);

// share this in the app, it's an instance of `OnboardingPage` where all your native comms should be
const messaging = createSpecialPageMessaging({
    injectName: baseEnvironment.injectName,
    env: baseEnvironment.env,
    pageName: 'onboarding',
    mockTransport: () => {
        // only in integration environments
        if (baseEnvironment.injectName !== 'integration') return null;
        let mock = null;

        mock = mockTransport();
        return mock;
    },
});

const onboarding = new OnboardingPage(messaging, baseEnvironment.injectName);

window.addEventListener('error', (event) => {
    let message = 'unknown error';
    if (event.error?.message) {
        message = event.error.message;
    } else if (event.error) {
        message = String(event.error);
    } else if (event.message) {
        message = event.message;
    }
    onboarding.reportInitException({ message: `[uncaught] ${message}` });
});

window.addEventListener('unhandledrejection', (event) => {
    const message = event.reason?.message || String(event.reason);
    onboarding.reportInitException({ message: `[unhandledrejection] ${message}` });
});

init(onboarding, baseEnvironment).catch((e) => {
    console.error(e);
    const msg = typeof e?.message === 'string' ? e.message : 'unknown init error';
    onboarding.reportInitException({ message: msg });
});
