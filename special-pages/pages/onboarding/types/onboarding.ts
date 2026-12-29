/**
 * These types are auto-generated from schema files.
 * scripts/build-types.mjs is responsible for type generation.
 * **DO NOT** edit this file directly as your changes will be lost.
 *
 * @module Onboarding Messages
 */

/**
 * A unique identifier for each onboarding step
 */
export type StepID =
  | "welcome"
  | "getStarted"
  | "systemSettings"
  | "makeDefaultSingle"
  | "duckPlayerSingle"
  | "customize"
  | "topSitesPicker"
  | "addressBarMode"
  | "searchOrChat"
  | "downloadReason"
  | "aiModel"
  | "aiSearchSettings"
  | "adBlocking"
  | "keepDuckAI"
  | "newTabMode";
/**
 * A browser colour theme. The same values as the New Tab Page's theme variants.
 */
export type ThemeVariant = "default" | "coolGray" | "slateBlue" | "green" | "violet" | "rose" | "orange" | "desert";
/**
 * Shared OnboardingDownloadReason value selected on downloadReason.
 */
export type DownloadReason = "browserPrivately" | "privateAIChat" | "noAI" | "blockAds";

/**
 * Requests, Notifications and Subscriptions from the Onboarding feature
 */
export interface OnboardingMessages {
  notifications:
    | AddFavoritesNotification
    | DismissToAddressBarNotification
    | DismissToSettingsNotification
    | ReportInitExceptionNotification
    | ReportPageExceptionNotification
    | RequestChromeExtensionInstallNotification
    | SetAcceptSomeCookiesNotification
    | SetAdBlockingNotification
    | SetBookmarksBarNotification
    | SetCookiePopUpProtectionNotification
    | SetDuckAiInAddressBarNotification
    | SetHideAIImagesNotification
    | SetOnboardingInstallOptionsNotification
    | SetSearchAssistNotification
    | SetSessionRestoreNotification
    | SetShowHomeButtonNotification
    | SetThemeVariantNotification
    | StepCompletedNotification
    | SubmitQueryNotification
    | TelemetryEventNotification;
  requests:
    | InitRequest
    | RequestAIModelsRequest
    | RequestAISearchSettingsRequest
    | RequestAdBlockingSettingsRequest
    | RequestDockOptInRequest
    | RequestImportRequest
    | RequestSearchOrChatModeRequest
    | RequestSetAsDefaultRequest
    | SetAiModelRequest
    | SetDownloadReasonRequest
    | SetDuckAiEnabledRequest
    | SetNewTabOpensDuckAiRequest
    | ShouldShowTopSitesPickerRequest;
  subscriptions: OnConfigUpdateSubscription;
}
/**
 * Generated from @see "../messages/addFavorites.notify.json"
 */
export interface AddFavoritesNotification {
  method: "addFavorites";
  params: AddFavorites;
}
/**
 * Sent once when the user clicks Add to Favorites on the topSitesPicker step. Native creates a favorite for each site, with its title, and uses its id to find the bundled icon. Not sent when every pick is already a favorite. Skip sends nothing.
 */
export interface AddFavorites {
  /**
   * The picked sites, in the order the picker shows them
   *
   * @minItems 1
   */
  favorites: [
    {
      /**
       * The site's id from the picker's sites
       */
      id: string;
      /**
       * The URL to save as the favorite
       */
      url: string;
      /**
       * The site's name from the picker's sites, to use as the favorite's title
       */
      title: string;
    },
    ...{
      /**
       * The site's id from the picker's sites
       */
      id: string;
      /**
       * The URL to save as the favorite
       */
      url: string;
      /**
       * The site's name from the picker's sites, to use as the favorite's title
       */
      title: string;
    }[]
  ];
}
/**
 * Generated from @see "../messages/dismissToAddressBar.notify.json"
 */
export interface DismissToAddressBarNotification {
  method: "dismissToAddressBar";
}
/**
 * Generated from @see "../messages/dismissToSettings.notify.json"
 */
export interface DismissToSettingsNotification {
  method: "dismissToSettings";
}
/**
 * Generated from @see "../messages/reportInitException.notify.json"
 */
export interface ReportInitExceptionNotification {
  method: "reportInitException";
  params: ReportInitExceptionNotify;
}
export interface ReportInitExceptionNotify {
  message: string;
}
/**
 * Generated from @see "../messages/reportPageException.notify.json"
 */
export interface ReportPageExceptionNotification {
  method: "reportPageException";
  params: ReportPageExceptionNotify;
}
export interface ReportPageExceptionNotify {
  message: string;
  id: StepID;
}
/**
 * Generated from @see "../messages/requestChromeExtensionInstall.notify.json"
 */
export interface RequestChromeExtensionInstallNotification {
  method: "requestChromeExtensionInstall";
}
/**
 * Generated from @see "../messages/setAcceptSomeCookies.notify.json"
 */
export interface SetAcceptSomeCookiesNotification {
  method: "setAcceptSomeCookies";
  /**
   * Sent on toggle in adBlocking.
   */
  params: SystemValue;
}
export interface SystemValue {
  enabled: boolean;
}
/**
 * Generated from @see "../messages/setAdBlocking.notify.json"
 */
export interface SetAdBlockingNotification {
  method: "setAdBlocking";
  params: SystemValue;
}
/**
 * Generated from @see "../messages/setBookmarksBar.notify.json"
 */
export interface SetBookmarksBarNotification {
  method: "setBookmarksBar";
  params: SystemValue;
}
/**
 * Generated from @see "../messages/setCookiePopUpProtection.notify.json"
 */
export interface SetCookiePopUpProtectionNotification {
  method: "setCookiePopUpProtection";
  /**
   * Sent on toggle in adBlocking.
   */
  params: SystemValue;
}
/**
 * Generated from @see "../messages/setDuckAiInAddressBar.notify.json"
 */
export interface SetDuckAiInAddressBarNotification {
  method: "setDuckAiInAddressBar";
  params: SystemValue;
}
/**
 * Generated from @see "../messages/setHideAIImages.notify.json"
 */
export interface SetHideAIImagesNotification {
  method: "setHideAIImages";
  /**
   * Sent on toggle in aiSearchSettings.
   */
  params: SystemValue;
}
/**
 * Generated from @see "../messages/setOnboardingInstallOptions.notify.json"
 */
export interface SetOnboardingInstallOptionsNotification {
  method: "setOnboardingInstallOptions";
  params: OnboardingInstallOptions;
}
export interface OnboardingInstallOptions {
  sideloadExtensions?: boolean;
  openAtStartup?: boolean;
}
/**
 * Generated from @see "../messages/setSearchAssist.notify.json"
 */
export interface SetSearchAssistNotification {
  method: "setSearchAssist";
  /**
   * Sent on toggle in aiSearchSettings.
   */
  params: SystemValue;
}
/**
 * Generated from @see "../messages/setSessionRestore.notify.json"
 */
export interface SetSessionRestoreNotification {
  method: "setSessionRestore";
  params: SystemValue;
}
/**
 * Generated from @see "../messages/setShowHomeButton.notify.json"
 */
export interface SetShowHomeButtonNotification {
  method: "setShowHomeButton";
  params: SystemValue;
}
/**
 * Generated from @see "../messages/setThemeVariant.notify.json"
 */
export interface SetThemeVariantNotification {
  method: "setThemeVariant";
  params: SetThemeVariant;
}
/**
 * Sent each time the user picks a colour on the customize step's theme row, so the browser previews it straight away. When the user skips the row after changing the colour, it is sent once more with the colour the row started on. Native applies each one as the NTP customizer does, without changing light or dark mode.
 */
export interface SetThemeVariant {
  themeVariant: ThemeVariant;
}
/**
 * Generated from @see "../messages/stepCompleted.notify.json"
 */
export interface StepCompletedNotification {
  method: "stepCompleted";
  params: StepCompleted;
}
/**
 * Sent when the user moves from one step to the next
 */
export interface StepCompleted {
  id: StepID;
  /**
   * The step about to display, or null if this is the last step
   */
  next: null | StepID;
}
/**
 * Generated from @see "../messages/submitQuery.notify.json"
 */
export interface SubmitQueryNotification {
  method: "submitQuery";
  params: SubmitQuery;
}
/**
 * Sent instead of dismissToAddressBar when the user submits a search or a Duck.ai prompt on the searchOrChat step. Native ends onboarding and opens the query in the Welcome tab.
 */
export interface SubmitQuery {
  /**
   * Whether to open the query as a search or send it to Duck.ai
   */
  mode: "search" | "duckAi";
  /**
   * The text to search for or send to Duck.ai, trimmed. A search's "Surprise me!" sends an image search, e.g. "!image baby ducklings"
   */
  query: string;
  /**
   * "suggestion" when the user picked a suggestion, including "Surprise me!"
   */
  source: "typed" | "suggestion";
}
/**
 * Generated from @see "../messages/telemetryEvent.notify.json"
 */
export interface TelemetryEventNotification {
  method: "telemetryEvent";
  params: TelemetryEvent;
}
export interface TelemetryEvent {
  attributes: DockInstructionsShown | RowShown | RowSkipped | RowCompleted | DuckPlayerToggled;
}
export interface DockInstructionsShown {
  name: "dock_instructions_shown";
}
export interface RowShown {
  name: "row_shown";
  /**
   * The row ID that became active
   */
  value: string;
}
export interface RowSkipped {
  name: "row_skipped";
  /**
   * The row ID that was skipped
   */
  value: string;
}
export interface RowCompleted {
  name: "row_completed";
  /**
   * The row ID that the user accepted, by clicking its action button or Next
   */
  value: string;
}
export interface DuckPlayerToggled {
  name: "duck_player_toggled";
}
/**
 * Generated from @see "../messages/init.request.json"
 */
export interface InitRequest {
  method: "init";
  result: InitResponse;
}
export interface InitResponse {
  stepDefinitions?: StepDefinitions;
  /**
   * Step IDs (see StepID) to show, in the page's own order. Unknown IDs are ignored. Takes precedence over `exclude`.
   */
  steps?: string[];
  /**
   * Steps to remove from the default order. Ignored when `steps` is sent.
   */
  exclude?: string[];
  paths?: Paths;
  resume?: Resume;
  /**
   * Optional override for the running environment
   */
  env?: "development" | "production";
  locale?: string;
  /**
   * The OS region as an ISO 3166-1 alpha-2 code (e.g. "GB"). The Top Sites picker uses it to look up each site's urlByRegion entry. A site keeps its url when the region is missing or has no entry.
   */
  region?: string;
  platform?: {
    name: "macos" | "windows" | "android" | "ios";
  };
}
/**
 * Per-step overrides keyed by step ID, for example `{ "systemSettings": { "rows": ["dock", "import"] } }`. Each entry is merged over the page's default definition for that step. Entries for steps that aren't in the running order are ignored.
 */
export interface StepDefinitions {
  customize?: CustomizeStep;
  topSitesPicker?: TopSitesPickerStep;
  [k: string]: unknown;
}
/**
 * Overrides for the customize step. Each field is merged over the page's default. themeVariant is the browser's current colour theme, and the theme row starts on it. A missing themeVariant means default.
 */
export interface CustomizeStep {
  /**
   * The rows to show, in order. The theme row shows only when this lists "theme".
   */
  rows?: string[];
  themeVariant?: ThemeVariant;
}
/**
 * Overrides for the topSitesPicker step. Each field replaces the page's default as a whole.
 */
export interface TopSitesPickerStep {
  /**
   * The suggested sites, in display order. The page groups them by section. Every id needs a bundled icon and translated copy, so a new site still needs a page release.
   */
  sites?: TopSitesPickerSite[];
  /**
   * URLs of the favorites the user already has, filled in from the shouldShowTopSitesPicker answer. Never more than 4, because native answers no at 5 or more. A suggested site matches a favorite when their hostnames match after dropping a leading "www.". If a suggested site ever has a path in its URL, such as https://www.bbc.com/news, a match also needs the favorite's path to be that path or a path below it. The page shows matching sites like any other site, unpicked and selectable, and leaves them out of addFavorites. Unparseable URLs are skipped.
   */
  existingFavorites?: string[];
}
export interface TopSitesPickerSite {
  /**
   * Stable key for the site's copy, its bundled icon and the addFavorites message
   */
  id: string;
  /**
   * The URL saved as the favorite when neither urlByRegion nor urlTemplate gives one
   */
  url: string;
  /**
   * URLs to save instead of url, keyed by the OS region native sends as init.region, as an upper-case ISO 3166-1 alpha-2 code. Checked before urlTemplate.
   */
  urlByRegion?: {
    [k: string]: string;
  };
  /**
   * A URL with a {locale} placeholder, for a site whose URLs follow the language. The page fills it with its two-letter lower-case language code. It's used when urlByRegion has no match, and skipped when the locale isn't a two-letter code.
   */
  urlTemplate?: string;
  /**
   * The site's name, shown on its tile and used as the favorite's title
   */
  title: string;
  /**
   * The group the tile appears in
   */
  section: "email" | "popular";
}
/**
 * The steps after a step that branches, keyed by that step's ID, then by option. Native lists only the options it supports. The page ignores unknown options and unknown steps.
 */
export interface Paths {
  downloadReason?: DownloadReasonPaths;
}
/**
 * One path per download reason. With none, the page shows today's onboarding. With one, it skips the reason screen and goes straight into that path. With two or more, it shows one card per reason, in its own order.
 */
export interface DownloadReasonPaths {
  browserPrivately?: Path;
  privateAIChat?: Path;
  noAI?: Path;
  blockAds?: Path;
}
export interface Path {
  /**
   * Step IDs (see StepID) to show after the branching step, in the page's own order. Unknown IDs are ignored.
   */
  steps: string[];
}
/**
 * Where to reopen onboarding after a relaunch or reload mid-path. The page uses it only when paths has an entry for step with path in it; otherwise it starts from the beginning. The page doesn't send setDownloadReason again on resume.
 */
export interface Resume {
  /**
   * The step that branched, e.g. "downloadReason"
   */
  step: string;
  /**
   * The option the user picked on that step, e.g. "privateAIChat"
   */
  path: string;
  /**
   * Last stepCompleted.next. If absent from the path's steps, resume at its first step.
   */
  substep: string;
}
/**
 * Generated from @see "../messages/requestAIModels.request.json"
 */
export interface RequestAIModelsRequest {
  method: "requestAIModels";
  result: AIModels;
}
/**
 * Sent before showing the aiModel step. Native answers from memory, with the fetched list or a built-in fallback. The page shows one card per known id, ignores unknown ids, and preselects chatgpt, else the first.
 */
export interface AIModels {
  /**
   * One selectable model per family.
   */
  models: AIModel[];
}
export interface AIModel {
  /**
   * The model family, e.g. "chatgpt", "claude" or "gemma". The page picks the icon by id and sends it back in setAiModel.
   */
  id: string;
  /**
   * The label to show, e.g. "ChatGPT"
   */
  name: string;
}
/**
 * Generated from @see "../messages/requestAISearchSettings.request.json"
 */
export interface RequestAISearchSettingsRequest {
  method: "requestAISearchSettings";
  result: AISearchSettings;
}
/**
 * Current settings requested before aiSearchSettings, including the applied noAI defaults.
 */
export interface AISearchSettings {
  searchAssist: boolean;
  hideAIImages: boolean;
}
/**
 * Generated from @see "../messages/requestAdBlockingSettings.request.json"
 */
export interface RequestAdBlockingSettingsRequest {
  method: "requestAdBlockingSettings";
  result: AdBlockingSettings;
}
/**
 * Current settings requested before adBlocking, including the applied blockAds defaults.
 */
export interface AdBlockingSettings {
  /**
   * Updated through setAdBlocking.
   */
  youTubeAdBlocking: boolean;
  cookiePopUpProtection: boolean;
  /**
   * Whether cookie pop-up protection accepts some cookies
   */
  acceptSomeCookies: boolean;
}
/**
 * Generated from @see "../messages/requestDockOptIn.request.json"
 */
export interface RequestDockOptInRequest {
  method: "requestDockOptIn";
  result: {
    [k: string]: unknown;
  };
}
/**
 * Generated from @see "../messages/requestImport.request.json"
 */
export interface RequestImportRequest {
  method: "requestImport";
  result: SystemValue;
}
/**
 * Generated from @see "../messages/requestSearchOrChatMode.request.json"
 */
export interface RequestSearchOrChatModeRequest {
  method: "requestSearchOrChatMode";
  result: SearchOrChatMode;
}
/**
 * Sent before showing the searchOrChat step, for treatment and control. Native picks the mode from the path and the user's earlier answers.
 */
export interface SearchOrChatMode {
  /**
   * search and duckAi match submitQuery's mode.
   */
  mode: "search" | "duckAi" | "both";
}
/**
 * Generated from @see "../messages/requestSetAsDefault.request.json"
 */
export interface RequestSetAsDefaultRequest {
  method: "requestSetAsDefault";
  result: {
    [k: string]: unknown;
  };
}
/**
 * Generated from @see "../messages/setAiModel.request.json"
 */
export interface SetAiModelRequest {
  method: "setAiModel";
  params: SetAIModel;
  result: {
    [k: string]: unknown;
  };
}
/**
 * Sent on aiModel Next, even if the selection is unchanged. Native resolves the family ID to the model used for the onboarding chat, then replies {}. The page waits for the reply, up to 2 seconds, before its next message.
 */
export interface SetAIModel {
  /**
   * The id of the picked model, from requestAIModels
   */
  model: string;
}
/**
 * Generated from @see "../messages/setDownloadReason.request.json"
 */
export interface SetDownloadReasonRequest {
  method: "setDownloadReason";
  params: SetDownloadReason;
  result: {
    [k: string]: unknown;
  };
}
/**
 * Sent on Next on the downloadReason step, before stepCompleted. With a single reason in paths, sent when the user leaves getStarted instead. Native stores the reason for resume and applies its defaults, then replies {}. The page waits for the reply, up to 2 seconds, before sending stepCompleted.
 */
export interface SetDownloadReason {
  reason: DownloadReason;
}
/**
 * Generated from @see "../messages/setDuckAiEnabled.request.json"
 */
export interface SetDuckAiEnabledRequest {
  method: "setDuckAiEnabled";
  /**
   * Sent on a keepDuckAI button press. Also updates the address bar Duck.ai toggle. Native replies {} once both are applied; the page waits for the reply, up to 2 seconds, before its next message.
   */
  params: SystemValue;
  result: {
    [k: string]: unknown;
  };
}
/**
 * Generated from @see "../messages/setNewTabOpensDuckAi.request.json"
 */
export interface SetNewTabOpensDuckAiRequest {
  method: "setNewTabOpensDuckAi";
  /**
   * Sent when the user presses a button on the newTabMode step. Native replies {} once it's applied; the page waits for the reply, up to 2 seconds, before its next message.
   */
  params: SystemValue;
  result: {
    [k: string]: unknown;
  };
}
/**
 * Generated from @see "../messages/shouldShowTopSitesPicker.request.json"
 */
export interface ShouldShowTopSitesPickerRequest {
  method: "shouldShowTopSitesPicker";
  result: TopSitesPickerAnswer;
}
/**
 * Whether to show the topSitesPicker step, sent right before the user would reach it. Native shows it only when the user is under the favorites threshold and enrolled in the treatment cohort.
 */
export interface TopSitesPickerAnswer {
  /**
   * true shows the picker. false drops it, and the page moves on to the step after it, or ends onboarding with dismissToAddressBar when the picker is the last step.
   */
  show: boolean;
  /**
   * URLs of the favorites the user already has. The page merges them into the picker's step definition (see TopSitesPickerStep.existingFavorites). Ignored when show is false.
   */
  existingFavorites?: string[];
}
/**
 * Generated from @see "../messages/onConfigUpdate.subscribe.json"
 */
export interface OnConfigUpdateSubscription {
  subscriptionEvent: "onConfigUpdate";
  params: ConfigUpdate;
}
export interface ConfigUpdate {
  stepDefinitions?: StepDefinitions;
  exclude?: string[];
}

declare module "../src/index.js" {
  export interface OnboardingPage {
    notify: import("@duckduckgo/messaging/lib/shared-types").MessagingBase<OnboardingMessages>['notify'],
    request: import("@duckduckgo/messaging/lib/shared-types").MessagingBase<OnboardingMessages>['request'],
    subscribe: import("@duckduckgo/messaging/lib/shared-types").MessagingBase<OnboardingMessages>['subscribe']
  }
}