// eslint-disable-next-line @typescript-eslint/no-unused-vars
import json from '../public/locales/en/onboarding.json';
import { TranslationContext } from '../../../shared/components/TranslationsProvider';
import { useContext } from 'preact/hooks';

/**
 * @typedef {'dock'
 *   | 'import'
 *   | 'default-browser'
 *   | 'bookmarks'
 *   | 'session-restore'
 *   | 'home-shortcut'
 *   | 'placebo-ad-blocking'
 *   | 'aggressive-ad-blocking'
 *   | 'youtube-ad-blocking'
 *   | 'address-bar-mode'
 *   | 'dock-instructions'
 *   | 'chrome-extension-install'
 *   | 'theme'
 * } SystemValueId - Each setting that can be updated should have a unique ID listed here.
 */

/**
 * @typedef {'dock-instructions'} OverlayId
 */

/**
 * @typedef {WelcomeStep
 *   | GetStartedStep
 *   | SystemSettingsStep
 *   | CustomizeStep
 *   | MakeDefaultSingleStep
 *   | DuckPlayerSingleStep
 *   | AddressBarModeStep
 *   | SearchOrChatStep
 *   | TopSitesPickerStep
 *   | DownloadReasonStep
 *   | AISearchSettingsStep
 *   | AdBlockingStep
 *   | KeepDuckAIStep
 *   | NewTabModeStep
 *   | AIModelStep
 * } Step
 * @typedef {Record<Step['id'], Step>} StepDefinitions
 * @typedef {{ kind: 'info'; id: 'welcome' }} WelcomeStep
 * @typedef {SystemValueId | 'sideload-extensions' | 'open-at-startup'} GetStartedOption
 * @typedef {{ kind: 'info'; id: 'getStarted'; options?: GetStartedOption[] }} GetStartedStep
 * @typedef {{ kind: 'settings'; id: 'systemSettings'; rows: SystemValueId[]; }} SystemSettingsStep
 * @typedef {{ kind: 'settings'; id: 'customize'; rows: SystemValueId[]; themeVariant?: ThemeVariant }} CustomizeStep
 * @typedef {{ kind: 'settings'; id: 'makeDefaultSingle'; rows: SystemValueId[]; }} MakeDefaultSingleStep
 * @typedef {{ kind: 'info'; id: 'duckPlayerSingle'; variant?: 'ad-free' }} DuckPlayerSingleStep
 * @typedef {{ kind: 'info'; id: 'addressBarMode' }} AddressBarModeStep
 * @typedef {{ kind: 'info'; id: 'searchOrChat' }} SearchOrChatStep
 * @typedef {{ kind: 'info'; id: 'topSitesPicker'; sites: TopSitesPickerSite[]; existingFavorites: string[] }} TopSitesPickerStep
 * @typedef {{ kind: 'info'; id: 'downloadReason' }} DownloadReasonStep
 * @typedef {{ kind: 'info'; id: 'aiSearchSettings' }} AISearchSettingsStep
 * @typedef {{ kind: 'info'; id: 'adBlocking' }} AdBlockingStep
 * @typedef {{ kind: 'info'; id: 'keepDuckAI' }} KeepDuckAIStep
 * @typedef {{ kind: 'info'; id: 'newTabMode' }} NewTabModeStep
 * @typedef {{ kind: 'info'; id: 'aiModel' }} AIModelStep
 * @typedef {import('../types/onboarding.ts').TopSitesPickerSite} TopSitesPickerSite
 * @typedef {import('../types/onboarding.ts').DownloadReason} DownloadReason
 */

/** @type {Step['id'][]} */
export const EVERY_PAGE_ID = [
    'welcome',
    'getStarted',
    'downloadReason',
    'systemSettings',
    'makeDefaultSingle',
    'aiModel',
    'aiSearchSettings',
    'adBlocking',
    'duckPlayerSingle',
    'customize',
    'newTabMode',
    'topSitesPicker',
    'addressBarMode',
    'keepDuckAI',
    'searchOrChat',
];

/**
 * The page's own order for every step it can show. When native sends `steps`, the page shows only those, in this order.
 * @type {Step['id'][]}
 */
export const STEPS_ORDER = [
    'welcome',
    'getStarted',
    'downloadReason',
    'makeDefaultSingle',
    'aiModel',
    'aiSearchSettings',
    'adBlocking',
    'systemSettings',
    'duckPlayerSingle',
    'customize',
    'newTabMode',
    'topSitesPicker',
    'addressBarMode',
    'keepDuckAI',
    'searchOrChat',
];

/** @type {ThemeVariant[]} */
export const THEME_VARIANTS = ['default', 'coolGray', 'slateBlue', 'green', 'violet', 'rose', 'orange', 'desert'];

/** @type {Step['id'][]} */
const OPT_IN_STEPS = [
    'downloadReason',
    'aiModel',
    'aiSearchSettings',
    'adBlocking',
    'newTabMode',
    'topSitesPicker',
    'keepDuckAI',
    'searchOrChat',
];

/**
 * Today's onboarding. Used when native doesn't send `steps`, so it never includes steps a client must opt into.
 * @type {Step['id'][]}
 */
export const ORDER_V4 = STEPS_ORDER.filter((id) => !OPT_IN_STEPS.includes(id));

/**
 * @typedef {BooleanSystemValue} SystemValue - values sent in messages to the host
 * @typedef {import('../types/onboarding.ts').ThemeVariant} ThemeVariant
 * @typedef {import('../types/onboarding.ts').SystemValue} BooleanSystemValue
 * @typedef {'idle' | 'accepted' | 'skipped'} UIValue
 */

/**
 * @typedef {{ kind: 'idle', error?: string } |
 *   { kind: 'executing', action: GlobalEvents } |
 *   { kind: 'fatal'; action: ErrorBoundaryEvent }
 * } Status - types to represent the state of the system
 */

/**
 * @typedef {Object} GlobalState
 * @property {StepDefinitions} stepDefinitions
 * @property {Step} step
 * @property {Step['id'][]} order
 * @property {Step['id']} activeStep
 * @property {Step['id'] | undefined} nextStep
 * @property {number} activeRow
 * @property {boolean} activeStepVisible
 * @property {boolean} exiting
 * @property {Status} status
 * @property {Partial<Record<SystemValueId, SystemValue>>} values
 * @property {Record<SystemValueId, UIValue>} UIValues
 * @property {OverlayId|null} overlay
 * @property {import('./paths.js').ReasonPaths<Step['id']>} reasonPaths - the known reasons and their steps; empty outside the segmented flow
 * @property {DownloadReason | null} downloadReason - the reason picked, or the only one native sent
 * @property {Partial<import('./step-requests.js').StepData>} stepData - answers to the requests sent before showing a step
 * @property {ThemeVariant | null} themeVariant - the colour last previewed on the theme row, which the page takes on
 */

/**
 * @typedef {AdvanceEvent
 *   | TitleCompleteEvent
 *   | NextEvent
 *   | UpdateSystemValueEvent
 *   | ExecCompleteEvent
 *   | ExecErrorEvent
 *   | DismissEvent
 *   | DismisstoSettingsEvent
 *   | ErrorBoundaryEvent
 *   | ShowOverlayEvent
 *   | DismissOverlayEvent
 *   | ConfigUpdateEvent
 *   | PrepareNextEvent
 *   | NextPreparedEvent
 *   | ChooseDownloadReasonEvent
 *   | TelemetryEvent
 *   | RequestChromeExtensionEvent
 *   | SetOnboardingInstallOptionsEvent
 *   | SubmitQueryEvent
 *   | AddFavoritesEvent
 *   | PreviewThemeEvent
 *   | SetSettingEvent
 *   | SetAIModelEvent} GlobalEvents
 *  All the events that the UI can dispatch
 * @typedef {{ kind: "enqueue-next"; }} NextEvent
 * @typedef {{ kind: "advance" }} AdvanceEvent
 * @typedef {{ kind: "update-system-value"; id: SystemValueId; payload: SystemValue; current: boolean;}} UpdateSystemValueEvent
 * @typedef {{ kind: "exec-complete"; id: SystemValueId; payload: SystemValue }} ExecCompleteEvent
 * @typedef {{ kind: "exec-error"; id: SystemValueId; message: string }} ExecErrorEvent
 * @typedef {{ kind: "dismiss" }} DismissEvent
 * @typedef {{ kind: "dismiss-to-settings" }} DismisstoSettingsEvent
 * @typedef {{ kind: "error-boundary"; error: { message: string; id: Step['id'] }}} ErrorBoundaryEvent
 * @typedef {{ kind: "title-complete"; }} TitleCompleteEvent
 * @typedef {{ kind: "show-overlay"; overlay: OverlayId }} ShowOverlayEvent
 * @typedef {{ kind: "dismiss-overlay" }} DismissOverlayEvent
 * @typedef {{ kind: "config-update"; stepDefinitions?: Record<string, any>; exclude?: Step['id'][] }} ConfigUpdateEvent
 * @typedef {{ kind: "prepare-next" }} PrepareNextEvent - the next step's request is in flight
 * @typedef {{ kind: "next-prepared" } & import('./step-requests.js').PreparedNext} NextPreparedEvent
 * @typedef {{ kind: "choose-download-reason"; reason: DownloadReason }} ChooseDownloadReasonEvent
 * @typedef {{ kind: "telemetry"; attributes: import('../types/onboarding.ts').TelemetryEvent['attributes'] }} TelemetryEvent
 * @typedef {{ kind: "request-chrome-extension" }} RequestChromeExtensionEvent
 * @typedef {{ kind: "set-onboarding-install-options"; payload: import('../types/onboarding.ts').OnboardingInstallOptions }} SetOnboardingInstallOptionsEvent
 * @typedef {{ kind: "submit-query"; params: SubmitQueryParams }} SubmitQueryEvent
 * @typedef {{ kind: "add-favorites"; params: AddFavoritesParams }} AddFavoritesEvent
 * @typedef {{ kind: "preview-theme"; themeVariant: ThemeVariant }} PreviewThemeEvent
 * @typedef {{ kind: "set-setting"; method: SettingMethod; enabled: boolean }} SetSettingEvent - a toggle that native applies at once
 * @typedef {{ kind: "set-ai-model"; model: string }} SetAIModelEvent - the model picked on aiModel
 * @typedef {'setSearchAssist' | 'setHideAIImages' | 'setAdBlocking' | 'setCookiePopUpProtection' | 'setAcceptSomeCookies' | 'setDuckAiEnabled' | 'setNewTabOpensDuckAi'} SettingMethod
 */

/**
 * What the searchOrChat step offers: native's answer in the segmented flow, else the user's choice on addressBarMode.
 * @typedef {'searchAndDuckAi' | 'searchOnly' | 'duckAiOnly'} SearchOrChatVariant
 *
 * @typedef {import('../types/onboarding.ts').SubmitQuery} SubmitQueryParams
 * @typedef {import('../types/onboarding.ts').AddFavorites} AddFavoritesParams
 */

/** @type {ImportMeta['injectName'][]} */
export const PLATFORMS = ['apple', 'windows'];

export {};

/**
 * @typedef {ReturnType<useTypedTranslation>['t']} TranslationFn
 */

/**
 * This is a wrapper to only allow keys from the default translation file
 * @type {() => { t: (key: keyof json, replacements?: Record<string, string>) => string }}
 */
export function useTypedTranslation() {
    return {
        t: useContext(TranslationContext).t,
    };
}
