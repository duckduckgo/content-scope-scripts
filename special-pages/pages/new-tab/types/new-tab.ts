/**
 * These types are auto-generated from schema files.
 * scripts/build-types.mjs is responsible for type generation.
 * **DO NOT** edit this file directly as your changes will be lost.
 *
 * @module NewTab Messages
 */

export type OpenTarget = "same-tab" | "new-tab" | "new-window";
export type BackgroundVariant =
  DefaultBackground | SolidColorBackground | HexValueBackground | GradientBackground | UserImageBackground;
export type PredefinedColor =
  | "color01"
  | "color02"
  | "color03"
  | "color04"
  | "color05"
  | "color06"
  | "color07"
  | "color08"
  | "color09"
  | "color10"
  | "color11"
  | "color12"
  | "color13"
  | "color14"
  | "color15"
  | "color16"
  | "color17"
  | "color18"
  | "color19";
export type PredefinedGradient =
  | "gradient01"
  | "gradient02"
  | "gradient02.01"
  | "gradient03"
  | "gradient04"
  | "gradient05"
  | "gradient06"
  | "gradient07";
/**
 * Note: this is different to the Browser Theme
 */
export type BackgroundColorScheme = "light" | "dark";
export type BrowserTheme = "light" | "dark" | "system";
/**
 * Valid theme variant values for browser UI customization
 */
export type ThemeVariant = "default" | "coolGray" | "slateBlue" | "green" | "violet" | "rose" | "orange" | "desert";
/**
 * Represents the expansion state of a widget
 */
export type Expansion = "expanded" | "collapsed";
/**
 * Generic Animation configuration
 */
export type Animation = None | ViewTransitions | Auto;
export type Suggestion =
  | BookmarkSuggestion
  | OpenTabSuggestion
  | PhraseSuggestion
  | WebsiteSuggestion
  | HistoryEntrySuggestion
  | InternalPageSuggestion;
/**
 * Which `promptSuggestions` set a chip belongs to.
 */
export type PromptSuggestionSet = "image" | "file" | "createImage";
/**
 * Stable server key for a reasoning-effort option on a reasoning-capable model (e.g. 'none', 'medium', 'extended'). Server-controlled and round-tripped on submit.
 */
export type ReasoningEffort = string;
export type OmnibarMode = "search" | "ai";
/**
 * Whether the user is eligible for a free trial. When false, gated 'subscribe' upsells show 'Upgrade' instead of 'Try for free'. Missing/undefined is treated as true for backward compatibility.
 */
export type IsEligibleForFreeTrial = boolean;
export type EnableDuckAi = boolean;
export type ShowDuckAiSetting = boolean;
/**
 * Controls a popover that onboards users and points them towards how to disable the feature via the customizer
 */
export type ShowCustomizePopover = boolean;
export type EnableRecentAIChats = boolean;
/**
 * Feature flag to enable AI chat tools (model selector, image attachments)
 */
export type EnableAIChatTools = boolean;
/**
 * The user's currently selected AI model, persisted across tabs. With enablePerTabModelPick, the new-chat default instead.
 */
export type SelectedModelID = string;
/**
 * When true, selectedModelId and selectedReasoningEffort are the new-chat default. The page keeps each tab's model and effort pick, never writes them through omnibar_setConfig, and clears a tab's pick when it submits a chat.
 */
export type EnablePerTabModelPick = boolean;
/**
 * Used with enablePerTabModelPick and enableUpdatedCreateImage: the model a tab switches to when Create Image turns on and the tab's model can't create images.
 */
export type ImageGenerationModelID = string;
/**
 * Identifier for an AI chat tool.
 */
export type ToolId = "WebSearch" | "GenerateImage";
/**
 * Stable server key for a reasoning-effort option on a reasoning-capable model (e.g. 'none', 'medium', 'extended'). Server-controlled and round-tripped on submit.
 */
export type ReasoningEffort1 = string;
/**
 * Sections of AI models for the model selector.
 */
export type AIModelSections = AIModelSection[];
/**
 * When enabled, shows a 'View all chats' link at the bottom of the recent AI chats list
 */
export type ShowViewAllAIChats = boolean;
/**
 * Show 'Create Image' toggle in the AI chat toolbar.
 */
export type EnableImageGeneration = boolean;
/**
 * Use the native-driven Create Image model-switch flow. Native selects and persists an image-capable model and provides localized notice copy.
 */
export type EnableUpdatedCreateImage = boolean;
/**
 * Allow AI chat submissions to include web search tool.
 */
export type EnableWebSearch = boolean;
/**
 * Show a 1-click voice-chat button in place of the AI chat submit button when the input is empty.
 */
export type EnableVoiceChatAccess = boolean;
/**
 * Show the 'Customize responses' entry in the AI chat Tools menu. Selecting it opens the Customize Responses modal.
 */
export type EnableCustomizeResponses = boolean;
/**
 * Summary of the user's current response customization (e.g. 'Professional, Concise'), shown as the description under the 'Customize responses' Tools-menu row. Omitted when responses haven't been customized, in which case the default description is shown.
 */
export type CustomizeResponsesSubLabel = string;
/**
 * True once the user has customized their responses. Gates the on/off toggle shown alongside the 'Customize responses' Tools-menu row.
 */
export type HasCustomization = boolean;
/**
 * Whether the stored customization is currently applied. Drives the checked state of the toggle in the 'Customize responses' Tools-menu row.
 */
export type CustomizationActive = boolean;
/**
 * Controls whether the inline 'Ask Duck.ai: <query>' suggestion is rendered in the omnibar dropdown. Missing/undefined is treated as true for backward compatibility. Does not affect the Duck.ai mode pill or any other AI affordance — those remain governed by enableAi.
 */
export type EnableAskDuckAiSuggestion = boolean;
/**
 * Show the paperclip entry point and accept `@` mentions for attaching open tabs as context to a Duck.ai submission. When true, the omnibar can call `omnibar_getOpenTabs` and `omnibar_getTabContent`.
 */
export type EnableAttachTabs = boolean;
/**
 * Show the Duck.ai suggested-prompt chips (How Duck.ai Works, Chat Suggestions, Create & Edit Images) below the input in Duck.ai mode. Native decides who sees them, e.g. new Duck.ai users, and turns it off once enough Duck.ai prompts have been sent from the NTP.
 */
export type ShowSuggestedPrompts = boolean;
/**
 * The screenshot capture mode the user chose: `dragToSelect` (drag to select a region) or `selectWindowOrDisplay` (pick a window or a display).
 */
export type ScreenshotMode = "dragToSelect" | "selectWindowOrDisplay";
/**
 * Screenshot capture modes offered under 'Add Screenshot' in the attach menu, in display order. Absent or empty hides the screenshot UI. Choosing a mode calls `omnibar_captureScreenshot`.
 */
export type ScreenshotModes = ScreenshotMode[];
/**
 * When true, pasting into the Duck.ai prompt attaches copied images and files (unless the clipboard also carries text). When false or absent, paste is left to the browser (text only).
 */
export type EnablePastedAttachments = boolean;
/**
 * When true, a text paste into the Duck.ai prompt of at least `pastedTextLimits.pasteConversionThreshold` characters becomes a pasted-text attachment, sent as `textPasted` in `omnibar_submitChat`, and the prompt is capped at `pastedTextLimits.maxCharacters`. Not applied in image-generation mode. When false or absent, text pastes inline with no cap.
 */
export type EnablePastedText = boolean;
/**
 * Show a delete button on recent AI chat suggestions. When true, clicking the button prompts a native confirmation dialog before deleting the chat.
 */
export type EnableAIChatDeletion = boolean;
/**
 * Show a delete button on history entry suggestions. When true, clicking the button removes the entry from browsing history.
 */
export type EnableSearchSuggestionDeletion = boolean;
/**
 * True while the user hasn't accepted Duck.ai's Privacy Policy and Terms of Service. The Duck.ai tab then shows the terms disclaimer, labels the send button 'Ask' (or 'Create'), and sends `aiTermsAccepted: true` on `omnibar_submitChat`. Missing/false shows no disclaimer. After a submission with `aiTermsAccepted: true`, native should push `false` to every open NTP.
 */
export type RequiresAITermsAcceptance = boolean;
/**
 * Whether this surface may still show the file-upload privacy disclaimer. Native owns the device-wide display count and pushes an updated config whenever it changes, including when another surface spends a display. False or omitted means the omnibar renders nothing.
 */
export type ShowAttachmentPrivacyDisclaimer = boolean;
/**
 * Native-resolved presentation shown after Create Image switches away from an unsupported model. Non-null takes visual priority over usageLimits unless usageLimits.blocksPrompt is true; native owns model selection, localized copy, and lifecycle.
 */
export type CreateImageModelSwitchNotice = {
  /**
   * Primary notice copy, already localized by native (for example, 'Now using GPT-5.4').
   */
  message: string;
  /**
   * Optional explanation, already localized by native, including the OSS privacy variant when applicable.
   */
  secondaryText?: string;
  /**
   * When true or omitted, show a dismiss control. Dismiss notifies native via omnibar_dismissCreateImageModelSwitch.
   */
  dismissible?: boolean;
} | null;
/**
 * Chips shown under the Duck.ai input while the prompt is empty, one set per composer state: only images attached, only files attached, or Create Image on with nothing attached. The page picks the set; native supplies the copy. Null/omitted shows no chips.
 */
export type PromptSuggestions = {
  image: PromptSuggestion[];
  file: PromptSuggestion[];
  createImage: PromptSuggestion[];
} | null;
/**
 * Native-resolved Duck.ai launcher promo for the AI-mode drawer. Native owns eligibility, localized copy and what the CTA does; FE renders what it receives, below every other notice. Null/omitted shows nothing.
 */
export type LauncherPromo = {
  /**
   * Drawer copy, already localized, shown emphasized.
   */
  message: string;
  /**
   * Optional copy shown after message, already localized and including any leading separator (for example, ' • Add Duck.ai to your menu bar').
   */
  secondaryText?: string;
  /**
   * Button label, already localized. Omitted means no button. Selecting it notifies native via omnibar_selectLauncherPromoCta.
   */
  ctaLabel?: string;
  /**
   * When true, show a dismiss control. Dismiss notifies native via omnibar_dismissLauncherPromo.
   */
  dismissible?: boolean;
} | null;
/**
 * Native-resolved presentation for the AI-mode usage limits drawer under the omnibar pill. Non-null shows the drawer; null/omitted hides it. FE does not derive content.
 */
export type UsageLimitsDrawer = {
  /**
   * Primary banner copy (already localized by native).
   */
  message: string;
  /**
   * Optional secondary copy (e.g. reset countdown), shown after the primary message.
   */
  secondaryText?: string;
  /**
   * When true, show a dismiss control. Dismiss notifies native via omnibar_dismissUsageLimits.
   */
  dismissible?: boolean;
  /**
   * Leading glyph. Omitted defaults to info.
   */
  icon?: "info" | "ring" | "alert";
  /**
   * Fill amount when icon=ring.
   */
  percent?: number;
  /**
   * Ring color when icon=ring. Omitted defaults to neutral.
   */
  severity?: "neutral" | "warning" | "critical";
  /**
   * When true, disable AI composer controls (input, voice, model picker, reasoning, tools, attach).
   */
  blocksPrompt?: boolean;
  /**
   * Optional action button. Native owns execution via omnibar_selectUsageLimitsCta.
   */
  cta?: {
    /**
     * Primary button label (already localized).
     */
    label: string;
    /**
     * Optional glyph before the label. convert = switch-model icon; none/omitted = text only.
     */
    leadingIcon?: "none" | "convert";
    /**
     * Opaque model id sent on primary click when set. Omit for non-model actions (bypass/subscribe).
     */
    primaryModelId?: string;
    /**
     * When true, show a chevron and alternatives menu. Native decides; FE does not infer.
     */
    showMenu: boolean;
    /**
     * Optional section header above the alternatives menu (e.g. 'Switch to a more efficient model'). Already localized. Omitted when the menu has no header (e.g. switch-to-free).
     */
    menuHeader?: string;
    /**
     * Model options for the chevron menu.
     */
    alternatives?: {
      id: string;
      name: string;
      variant?: string;
    }[];
  } | null;
} | null;
export type Favicon = null | {
  src: string;
  maxAvailableSize?: number;
};
export type FeedType = "privacy-stats" | "activity";
/**
 * What the user captured: a dragged region, a whole display, or a single window.
 */
export type ScreenshotKind = "selection" | "screen" | "window";
/**
 * How an image chip was added to the Duck.ai prompt: the file picker, a clipboard paste, or a screenshot capture.
 */
export type ImageAttachmentSource = "file" | "paste" | "screenshot";
/**
 * The visibility state of the widget, as configured by the user
 */
export type WidgetVisibility = "visible" | "hidden";
/**
 * Configuration settings for widgets
 */
export type WidgetConfigs = WidgetConfigItem[];
/**
 * An ordered list of supported Widgets. Use this to communicate what's supported
 */
export type Widgets = WidgetListItem[];
/**
 * Controls a popover that onboards users to the theme variant feature
 */
export type ShowThemeVariantPopover = boolean;
export type NextStepsCardTypes =
  | "bringStuff"
  | "defaultApp"
  | "blockCookies"
  | "emailProtection"
  | "duckplayer"
  | "addAppToDockMac"
  | "pinAppToTaskbarWindows"
  | "subscription"
  | "youtubeAdBlocking"
  | "passwordManagerDiscover"
  | "passwordManagerInstall";
export type NextStepsCards = {
  id: NextStepsCardTypes;
  /**
   * Values for the placeholders in the card's copy
   */
  replacements?: {
    [k: string]: string;
  };
  /**
   * An image to show in place of the card's own illustration
   */
  iconUri?: string;
}[];
/**
 * Canonical AI chat model identifiers Duck.ai treats specially.
 */
export type CustomModel = "voice-mode" | "image-generation";
export type InspectPDFResponse =
  | {
      status: "readable";
      pageCount: number;
    }
  | {
      status: "encrypted";
    }
  | {
      status: "unreadable";
    };
export type RMFMessage = SmallMessage | MediumMessage | BigSingleActionMessage | BigTwoActionMessage;
export type RMFIcon =
  | "Announce"
  | "AppUpdate"
  | "CriticalUpdate"
  | "DDGAnnounce"
  | "DuckAi"
  | "PIR"
  | "Preview"
  | "Radar"
  | "RadarCheckGreen"
  | "RadarCheckPurple"
  | "Subscription"
  | "VeryCriticalUpdate"
  | "YoutubeNew";

/**
 * Requests, Notifications and Subscriptions from the NewTab feature
 */
export interface NewTabMessages {
  notifications:
    | ActivityAddFavoriteNotification
    | ActivityOpenNotification
    | ActivityRemoveFavoriteNotification
    | ActivityRemoveItemNotification
    | ContextMenuNotification
    | CustomizerContextMenuNotification
    | CustomizerDeleteImageNotification
    | CustomizerDismissThemeVariantPopoverNotification
    | CustomizerSetBackgroundNotification
    | CustomizerSetThemeNotification
    | CustomizerUploadNotification
    | FavoritesAddNotification
    | FavoritesMoveNotification
    | FavoritesOpenNotification
    | FavoritesOpenContextMenuNotification
    | FavoritesSetConfigNotification
    | FreemiumPIRBannerActionNotification
    | FreemiumPIRBannerDismissNotification
    | NextStepsActionNotification
    | NextStepsDismissNotification
    | NextStepsSetConfigNotification
    | OmnibarAttachmentErrorShownNotification
    | OmnibarAttachmentPrivacyDisclaimerShownNotification
    | OmnibarDismissCreateImageModelSwitchNotification
    | OmnibarDismissLauncherPromoNotification
    | OmnibarDismissUsageLimitsNotification
    | OmnibarLauncherPromoShownNotification
    | OmnibarOpenAiChatNotification
    | OmnibarOpenAttachmentPrivacyLearnMoreNotification
    | OmnibarOpenCustomizeResponsesNotification
    | OmnibarOpenPrivacyTermsNotification
    | OmnibarOpenSuggestionNotification
    | OmnibarPromptSuggestionClickedNotification
    | OmnibarPromptSuggestionsShownNotification
    | OmnibarRemoveSuggestionNotification
    | OmnibarSelectLauncherPromoCtaNotification
    | OmnibarSelectModelNotification
    | OmnibarSelectReasoningEffortNotification
    | OmnibarSelectUsageLimitsCtaNotification
    | OmnibarSetConfigNotification
    | OmnibarSetCustomizeResponsesActiveNotification
    | OmnibarSetImageGenerationActiveNotification
    | OmnibarShowSubscriptionUpgradeNotification
    | OmnibarShowSubscriptionUpsellNotification
    | OmnibarSubmitChatNotification
    | OmnibarSubmitSearchNotification
    | OmnibarViewAllAIChatsNotification
    | OpenNotification
    | ProtectionsSetConfigNotification
    | ReportInitExceptionNotification
    | ReportPageExceptionNotification
    | RmfDismissNotification
    | RmfPrimaryActionNotification
    | RmfSecondaryActionNotification
    | StatsShowLessNotification
    | StatsShowMoreNotification
    | TelemetryEventNotification
    | UpdateNotificationDismissNotification
    | WidgetsSetConfigNotification
    | WinBackOfferActionNotification
    | WinBackOfferDismissNotification;
  requests:
    | ActivityConfirmBurnRequest
    | ActivityGetDataRequest
    | ActivityGetDataForUrlsRequest
    | ActivityGetUrlsRequest
    | FavoritesGetConfigRequest
    | FavoritesGetDataRequest
    | FreemiumPIRBannerGetDataRequest
    | InitialSetupRequest
    | NextStepsGetConfigRequest
    | NextStepsGetDataRequest
    | OmnibarCaptureScreenshotRequest
    | OmnibarConfirmDeleteAiChatRequest
    | OmnibarGetAiChatsRequest
    | OmnibarGetConfigRequest
    | OmnibarGetOpenTabsRequest
    | OmnibarGetSuggestionsRequest
    | OmnibarGetTabContentRequest
    | OmnibarInspectPdfRequest
    | ProtectionsGetConfigRequest
    | ProtectionsGetDataRequest
    | RmfGetDataRequest
    | StatsGetDataRequest
    | WinBackOfferGetDataRequest;
  subscriptions:
    | ActivityOnBurnCompleteSubscription
    | ActivityOnDataPatchSubscription
    | ActivityOnDataUpdateSubscription
    | CustomizerAutoOpenSubscription
    | CustomizerOnBackgroundUpdateSubscription
    | CustomizerOnColorUpdateSubscription
    | CustomizerOnImagesUpdateSubscription
    | CustomizerOnShowThemeVariantPopoverUpdateSubscription
    | CustomizerOnThemeUpdateSubscription
    | FavoritesOnConfigUpdateSubscription
    | FavoritesOnDataUpdateSubscription
    | FavoritesOnRefreshSubscription
    | FreemiumPIRBannerOnDataUpdateSubscription
    | NextStepsOnConfigUpdateSubscription
    | NextStepsOnDataUpdateSubscription
    | OmnibarOnConfigUpdateSubscription
    | OmnibarOnUserDefaultModelChangeSubscription
    | ProtectionsOnConfigUpdateSubscription
    | ProtectionsOnDataUpdateSubscription
    | ProtectionsScrollSubscription
    | RmfOnDataUpdateSubscription
    | StatsOnDataUpdateSubscription
    | TabsOnDataUpdateSubscription
    | UpdateNotificationOnDataUpdateSubscription
    | WidgetsOnConfigUpdatedSubscription
    | WinBackOfferOnDataUpdateSubscription;
}
/**
 * Generated from @see "../messages/activity_addFavorite.notify.json"
 */
export interface ActivityAddFavoriteNotification {
  method: "activity_addFavorite";
  params: ActivityAddFavoriteNotify;
}
export interface ActivityAddFavoriteNotify {
  /**
   * The History Entry url to be added to favorites
   */
  url: string;
}
/**
 * Generated from @see "../messages/activity_open.notify.json"
 */
export interface ActivityOpenNotification {
  method: "activity_open";
  params: ActivityOpenAction;
}
export interface ActivityOpenAction {
  /**
   * The url to open
   */
  url: string;
  target: OpenTarget;
}
/**
 * Generated from @see "../messages/activity_removeFavorite.notify.json"
 */
export interface ActivityRemoveFavoriteNotification {
  method: "activity_removeFavorite";
  params: ActivityRemoveFavoriteNotify;
}
export interface ActivityRemoveFavoriteNotify {
  /**
   * The History Entry url to be removed from favorites
   */
  url: string;
}
/**
 * Generated from @see "../messages/activity_removeItem.notify.json"
 */
export interface ActivityRemoveItemNotification {
  method: "activity_removeItem";
  params: ActivityRemoveItemNotify;
}
export interface ActivityRemoveItemNotify {
  /**
   * The History Entry url to be removed
   */
  url: string;
}
/**
 * Generated from @see "../messages/contextMenu.notify.json"
 */
export interface ContextMenuNotification {
  method: "contextMenu";
  params: ContextMenuNotify;
}
export interface ContextMenuNotify {
  /**
   * @deprecated
   * DEPRECATED: This property is deprecated and will be removed in a future version. Native apps should populate the context menu themselves instead of relying on frontend to tell it what widgets exist in the New Tab Page.
   */
  visibilityMenuItems: VisibilityMenuItem[];
}
export interface VisibilityMenuItem {
  id: string;
  /**
   * Translated name of the section
   */
  title: string;
}
/**
 * Generated from @see "../messages/customizer_contextMenu.notify.json"
 */
export interface CustomizerContextMenuNotification {
  method: "customizer_contextMenu";
  params: UserImageContextMenu;
}
export interface UserImageContextMenu {
  id: string;
  target: "userImage";
}
/**
 * Generated from @see "../messages/customizer_deleteImage.notify.json"
 */
export interface CustomizerDeleteImageNotification {
  method: "customizer_deleteImage";
  params: CustomizerDeleteImageNotify;
}
export interface CustomizerDeleteImageNotify {
  id: string;
}
/**
 * Generated from @see "../messages/customizer_dismissThemeVariantPopover.notify.json"
 */
export interface CustomizerDismissThemeVariantPopoverNotification {
  method: "customizer_dismissThemeVariantPopover";
}
/**
 * Generated from @see "../messages/customizer_setBackground.notify.json"
 */
export interface CustomizerSetBackgroundNotification {
  method: "customizer_setBackground";
  params: CustomizerSetBackgroundNotify;
}
export interface CustomizerSetBackgroundNotify {
  background: BackgroundVariant;
}
export interface DefaultBackground {
  kind: "default";
}
export interface SolidColorBackground {
  kind: "color";
  value: PredefinedColor;
}
export interface HexValueBackground {
  kind: "hex";
  value: string;
}
export interface GradientBackground {
  kind: "gradient";
  value: PredefinedGradient;
}
export interface UserImageBackground {
  kind: "userImage";
  value: UserImage;
}
export interface UserImage {
  id: string;
  src: string;
  thumb: string;
  colorScheme: BackgroundColorScheme;
}
/**
 * Generated from @see "../messages/customizer_setTheme.notify.json"
 */
export interface CustomizerSetThemeNotification {
  method: "customizer_setTheme";
  params: CustomizerSetThemeNotify;
}
export interface CustomizerSetThemeNotify {
  theme: BrowserTheme;
  themeVariant?: ThemeVariant;
}
/**
 * Generated from @see "../messages/customizer_upload.notify.json"
 */
export interface CustomizerUploadNotification {
  method: "customizer_upload";
}
/**
 * Generated from @see "../messages/favorites_add.notify.json"
 */
export interface FavoritesAddNotification {
  method: "favorites_add";
}
/**
 * Generated from @see "../messages/favorites_move.notify.json"
 */
export interface FavoritesMoveNotification {
  method: "favorites_move";
  params: FavoritesMoveAction;
}
export interface FavoritesMoveAction {
  /**
   * Entity ID
   */
  id: string;
  /**
   * zero-indexed target
   */
  targetIndex: number;
  /**
   * zero-indexed source
   */
  fromIndex: number;
}
/**
 * Generated from @see "../messages/favorites_open.notify.json"
 */
export interface FavoritesOpenNotification {
  method: "favorites_open";
  params: FavoritesOpenAction;
}
export interface FavoritesOpenAction {
  /**
   * Entity ID
   */
  id: string;
  /**
   * The url to open
   */
  url: string;
  target: OpenTarget;
}
/**
 * Generated from @see "../messages/favorites_openContextMenu.notify.json"
 */
export interface FavoritesOpenContextMenuNotification {
  method: "favorites_openContextMenu";
  params: FavoritesOpenContextMenuAction;
}
export interface FavoritesOpenContextMenuAction {
  /**
   * Entity ID
   */
  id: string;
}
/**
 * Generated from @see "../messages/favorites_setConfig.notify.json"
 */
export interface FavoritesSetConfigNotification {
  method: "favorites_setConfig";
  params: FavoritesConfig;
}
export interface FavoritesConfig {
  expansion: Expansion;
  animation?: Animation;
}
export interface None {
  kind: "none";
}
/**
 * Use CSS view transitions where available
 */
export interface ViewTransitions {
  kind: "view-transitions";
}
/**
 * Use the auto-animate library to provide default animation styles
 */
export interface Auto {
  kind: "auto-animate";
}
/**
 * Generated from @see "../messages/freemiumPIRBanner_action.notify.json"
 */
export interface FreemiumPIRBannerActionNotification {
  method: "freemiumPIRBanner_action";
  params: FreemiumPIRBannerAction;
}
export interface FreemiumPIRBannerAction {
  id: string;
}
/**
 * Generated from @see "../messages/freemiumPIRBanner_dismiss.notify.json"
 */
export interface FreemiumPIRBannerDismissNotification {
  method: "freemiumPIRBanner_dismiss";
  params: FreemiumPIRBannerDismissAction;
}
export interface FreemiumPIRBannerDismissAction {
  id: string;
}
/**
 * Generated from @see "../messages/nextSteps_action.notify.json"
 */
export interface NextStepsActionNotification {
  method: "nextSteps_action";
  params: NextStepsActionNotify;
}
export interface NextStepsActionNotify {
  id: string;
}
/**
 * Generated from @see "../messages/nextSteps_dismiss.notify.json"
 */
export interface NextStepsDismissNotification {
  method: "nextSteps_dismiss";
  params: NextStepsDismissNotify;
}
export interface NextStepsDismissNotify {
  id: string;
}
/**
 * Generated from @see "../messages/nextSteps_setConfig.notify.json"
 */
export interface NextStepsSetConfigNotification {
  method: "nextSteps_setConfig";
  params: NextStepsConfig;
}
export interface NextStepsConfig {
  expansion: Expansion;
  animation?: Animation;
}
/**
 * Generated from @see "../messages/omnibar_attachmentErrorShown.notify.json"
 */
export interface OmnibarAttachmentErrorShownNotification {
  method: "omnibar_attachmentErrorShown";
  params: AttachmentErrorShown;
}
/**
 * Sent when an attachment error becomes visible in the New Tab Page notice drawer.
 */
export interface AttachmentErrorShown {
  error:
    | "attachmentsUnavailable"
    | "characterLimit"
    | "fileLimit"
    | "fileTooLarge"
    | "fileTooManyPages"
    | "fileUnreadable"
    | "fileUnsupported"
    | "imageLimit"
    | "imageRead"
    | "messageTooLong"
    | "pageRead"
    | "promptLength"
    | "screenshot"
    | "tabLimit";
  reason:
    | "capture_failed"
    | "count_exceeded"
    | "length_exceeded"
    | "size_exceeded"
    | "unavailable"
    | "unreadable"
    | "unsupported_type";
}
/**
 * Generated from @see "../messages/omnibar_attachmentPrivacyDisclaimerShown.notify.json"
 */
export interface OmnibarAttachmentPrivacyDisclaimerShownNotification {
  method: "omnibar_attachmentPrivacyDisclaimerShown";
  params: AttachmentPrivacyDisclaimerShown;
}
/**
 * Sent once per continuous attachment session, when the omnibar renders the file-upload privacy disclaimer. Native increments the device-wide display count, fires the shown pixel, and pushes an updated OmnibarConfig once the count reaches the cap.
 */
export interface AttachmentPrivacyDisclaimerShown {
  /**
   * Which attachment triggered the disclaimer. Native never sees the attach, so it cannot infer this for the pixel.
   */
  kind: "image" | "file";
}
/**
 * Generated from @see "../messages/omnibar_dismissCreateImageModelSwitch.notify.json"
 */
export interface OmnibarDismissCreateImageModelSwitchNotification {
  method: "omnibar_dismissCreateImageModelSwitch";
  params: DismissCreateImageModelSwitch;
}
/**
 * Sent when the user dismisses the native-provided Create Image model-switch notice. Native owns notice lifecycle and should push an updated OmnibarConfig.
 */
export interface DismissCreateImageModelSwitch {}
/**
 * Generated from @see "../messages/omnibar_dismissLauncherPromo.notify.json"
 */
export interface OmnibarDismissLauncherPromoNotification {
  method: "omnibar_dismissLauncherPromo";
  params: DismissLauncherPromo;
}
/**
 * Sent when the user dismisses the launcher promo. Native persists the dismissal and pushes an updated OmnibarConfig.
 */
export interface DismissLauncherPromo {}
/**
 * Generated from @see "../messages/omnibar_dismissUsageLimits.notify.json"
 */
export interface OmnibarDismissUsageLimitsNotification {
  method: "omnibar_dismissUsageLimits";
  params: DismissUsageLimitsDrawer;
}
/**
 * Sent when the user dismisses the AI-mode usage limits drawer. Native owns dismiss persistence and should push an updated OmnibarConfig with usageLimits null/omitted.
 */
export interface DismissUsageLimitsDrawer {}
/**
 * Generated from @see "../messages/omnibar_launcherPromoShown.notify.json"
 */
export interface OmnibarLauncherPromoShownNotification {
  method: "omnibar_launcherPromoShown";
  params: LauncherPromoShown;
}
/**
 * Sent the first time per page load that the launcher promo drawer is revealed on composer focus.
 */
export interface LauncherPromoShown {}
/**
 * Generated from @see "../messages/omnibar_openAiChat.notify.json"
 */
export interface OmnibarOpenAiChatNotification {
  method: "omnibar_openAiChat";
  params: OpenAIChatAction;
}
export interface OpenAIChatAction {
  /**
   * The ID of the chat to open
   */
  chatId: string;
  target: OpenTarget;
  /**
   * Whether the chat was opened via mouse click or keyboard
   */
  trigger: "mouse" | "keyboard";
  /**
   * Whether the chat is pinned
   */
  isPinned: boolean;
}
/**
 * Generated from @see "../messages/omnibar_openAttachmentPrivacyLearnMore.notify.json"
 */
export interface OmnibarOpenAttachmentPrivacyLearnMoreNotification {
  method: "omnibar_openAttachmentPrivacyLearnMore";
  params: OpenAttachmentPrivacyLearnMore;
}
/**
 * Sent when the user selects 'Learn more' in the file-upload privacy disclaimer. Native opens the help page in a new tab and fires the learn_more_tapped pixel; the staged attachment is left untouched.
 */
export interface OpenAttachmentPrivacyLearnMore {
  /**
   * Which attachment the disclaimer was about. Native never sees the attach, so it cannot infer this for the pixel.
   */
  kind: "image" | "file";
}
/**
 * Generated from @see "../messages/omnibar_openCustomizeResponses.notify.json"
 */
export interface OmnibarOpenCustomizeResponsesNotification {
  method: "omnibar_openCustomizeResponses";
  params: OpenCustomizeResponsesAction;
}
/**
 * Sent when the user selects 'Customize responses' in the omnibar Tools menu. Native opens the Customize Responses modal for the active New Tab Page tab; no parameters are required.
 */
export interface OpenCustomizeResponsesAction {}
/**
 * Generated from @see "../messages/omnibar_openPrivacyTerms.notify.json"
 */
export interface OmnibarOpenPrivacyTermsNotification {
  method: "omnibar_openPrivacyTerms";
  params: OpenPrivacyTermsAction;
}
/**
 * Sent when the user clicks the link in the Duck.ai terms disclaimer. Native opens the Duck.ai Privacy Policy and Terms of Service page in a new tab; no parameters are required.
 */
export interface OpenPrivacyTermsAction {}
/**
 * Generated from @see "../messages/omnibar_openSuggestion.notify.json"
 */
export interface OmnibarOpenSuggestionNotification {
  method: "omnibar_openSuggestion";
  params: OpenSuggestionAction;
}
export interface OpenSuggestionAction {
  suggestion: Suggestion;
  target: OpenTarget;
}
export interface BookmarkSuggestion {
  kind: "bookmark";
  title: string;
  url: string;
  isFavorite: boolean;
  score: number;
}
export interface OpenTabSuggestion {
  kind: "openTab";
  title: string;
  tabId: string;
  score: number;
}
export interface PhraseSuggestion {
  kind: "phrase";
  phrase: string;
}
export interface WebsiteSuggestion {
  kind: "website";
  url: string;
}
export interface HistoryEntrySuggestion {
  kind: "historyEntry";
  title: string;
  url: string;
  score: number;
}
export interface InternalPageSuggestion {
  kind: "internalPage";
  title: string;
  url: string;
  score: number;
}
/**
 * Generated from @see "../messages/omnibar_promptSuggestionClicked.notify.json"
 */
export interface OmnibarPromptSuggestionClickedNotification {
  method: "omnibar_promptSuggestionClicked";
  params: PromptSuggestionClicked;
}
/**
 * Sent when the user clicks a prompt suggestion chip, which fills the input without sending.
 */
export interface PromptSuggestionClicked {
  set: PromptSuggestionSet;
  id: string;
}
/**
 * Generated from @see "../messages/omnibar_promptSuggestionsShown.notify.json"
 */
export interface OmnibarPromptSuggestionsShownNotification {
  method: "omnibar_promptSuggestionsShown";
  params: PromptSuggestionsShown;
}
/**
 * Sent each time a row of prompt suggestion chips appears under the Duck.ai input.
 */
export interface PromptSuggestionsShown {
  set: PromptSuggestionSet;
}
/**
 * Generated from @see "../messages/omnibar_removeSuggestion.notify.json"
 */
export interface OmnibarRemoveSuggestionNotification {
  method: "omnibar_removeSuggestion";
  params: RemoveSuggestion;
}
/**
 * Notifies the native app to remove a history entry from the user's browsing history.
 */
export interface RemoveSuggestion {
  /**
   * The URL of the history entry to remove
   */
  url: string;
}
/**
 * Generated from @see "../messages/omnibar_selectLauncherPromoCta.notify.json"
 */
export interface OmnibarSelectLauncherPromoCtaNotification {
  method: "omnibar_selectLauncherPromoCta";
  params: SelectLauncherPromoCTA;
}
/**
 * Sent when the user activates the launcher promo button. Native runs the action and pushes an updated OmnibarConfig.
 */
export interface SelectLauncherPromoCTA {}
/**
 * Generated from @see "../messages/omnibar_selectModel.notify.json"
 */
export interface OmnibarSelectModelNotification {
  method: "omnibar_selectModel";
  params: SelectModel;
}
/**
 * Sent with enablePerTabModelPick when the user picks a model in a tab. Native doesn't keep the pick; it only reacts to it (for example, settling a usage-limits message).
 */
export interface SelectModel {
  /**
   * The model the user picked.
   */
  modelId: string;
  /**
   * The model the tab was on before the pick.
   */
  previousModelId?: string;
}
/**
 * Generated from @see "../messages/omnibar_selectReasoningEffort.notify.json"
 */
export interface OmnibarSelectReasoningEffortNotification {
  method: "omnibar_selectReasoningEffort";
  params: SelectReasoningEffort;
}
/**
 * Sent with enablePerTabModelPick when the user picks a reasoning effort in a tab. Native doesn't keep the pick.
 */
export interface SelectReasoningEffort {
  reasoningEffort: ReasoningEffort;
}
/**
 * Generated from @see "../messages/omnibar_selectUsageLimitsCta.notify.json"
 */
export interface OmnibarSelectUsageLimitsCtaNotification {
  method: "omnibar_selectUsageLimitsCta";
  params: SelectUsageLimitsCTA;
}
/**
 * Sent when the user activates the usage-limits drawer CTA (primary button or a menu alternative). Native executes the current CTA; FE only reports the selection.
 */
export interface SelectUsageLimitsCTA {
  /**
   * Set when the user picks a model (primaryModelId or menu item). Omitted for non-model primary actions (bypass/subscribe).
   */
  modelId?: string;
}
/**
 * Generated from @see "../messages/omnibar_setConfig.notify.json"
 */
export interface OmnibarSetConfigNotification {
  method: "omnibar_setConfig";
  params: OmnibarConfig;
}
export interface OmnibarConfig {
  /**
   * Whether the server is temporarily unable to accept file attachments.
   */
  fileAttachmentsUnavailable?: boolean;
  /**
   * Enables native PDF inspection before attachment. The omnibar sends inspection requests only when this is true.
   */
  enablePdfInspection?: boolean;
  mode: OmnibarMode;
  isEligibleForFreeTrial?: IsEligibleForFreeTrial;
  enableAi?: EnableDuckAi;
  showAiSetting?: ShowDuckAiSetting;
  showCustomizePopover?: ShowCustomizePopover;
  enableRecentAiChats?: EnableRecentAIChats;
  enableAiChatTools?: EnableAIChatTools;
  selectedModelId?: SelectedModelID;
  selectedReasoningEffort?: ReasoningEffort;
  enablePerTabModelPick?: EnablePerTabModelPick;
  imageGenerationModelId?: ImageGenerationModelID;
  aiModelSections?: AIModelSections;
  attachmentLimits?: AttachmentLimits;
  showViewAllAiChats?: ShowViewAllAIChats;
  enableImageGeneration?: EnableImageGeneration;
  enableUpdatedCreateImage?: EnableUpdatedCreateImage;
  enableWebSearch?: EnableWebSearch;
  enableVoiceChatAccess?: EnableVoiceChatAccess;
  enableCustomizeResponses?: EnableCustomizeResponses;
  customizeSubLabel?: CustomizeResponsesSubLabel;
  hasCustomization?: HasCustomization;
  customizationActive?: CustomizationActive;
  enableAskAiSuggestion?: EnableAskDuckAiSuggestion;
  enableAttachTabs?: EnableAttachTabs;
  showSuggestedPrompts?: ShowSuggestedPrompts;
  screenshotModes?: ScreenshotModes;
  enablePastedAttachments?: EnablePastedAttachments;
  enablePastedText?: EnablePastedText;
  pastedTextLimits?: PastedTextLimits;
  enableAiChatDeletion?: EnableAIChatDeletion;
  enableSearchSuggestionDeletion?: EnableSearchSuggestionDeletion;
  requiresAiTermsAcceptance?: RequiresAITermsAcceptance;
  showAttachmentPrivacyDisclaimer?: ShowAttachmentPrivacyDisclaimer;
  createImageModelSwitch?: CreateImageModelSwitchNotice;
  promptSuggestions?: PromptSuggestions;
  launcherPromo?: LauncherPromo;
  usageLimits?: UsageLimitsDrawer;
}
/**
 * A section of AI models with an optional header and a list of model items.
 */
export interface AIModelSection {
  /**
   * Optional section header text (e.g. 'Subscriber Exclusive')
   */
  header?: string;
  /**
   * Optional additional section action. Individual model availability and upsell actions are unchanged.
   */
  cta?: {
    /**
     * Localized label for the section action.
     */
    label: string;
    /**
     * Which subscription flow the action opens: 'subscribe' for non-subscribers or 'upgrade' for existing subscribers who need a higher tier.
     */
    upsell: "subscribe" | "upgrade";
  };
  /**
   * List of AI models in this section
   */
  items: AIModelItem[];
}
/**
 * An individual AI model available for selection.
 */
export interface AIModelItem {
  /**
   * Model identifier
   */
  id: string;
  /**
   * Full display name
   */
  name: string;
  /**
   * Short display name for the model selector button
   */
  shortName: string;
  /**
   * Optional short description shown beneath the model name in the selector.
   */
  description?: string;
  /**
   * Whether the model is available and selectable
   */
  isAvailable: boolean;
  /**
   * Access tier that grants this model (e.g. 'internal', 'free', 'plus', 'pro'). Drives the tier badge (Plus/Pro/Internal) in the model selector.
   */
  accessTier?: "internal" | "free" | "plus" | "pro";
  /**
   * Whether this model supports image attachments
   */
  supportsImageUpload: boolean;
  /**
   * MIME types this model accepts as file attachments; empty or omitted means it accepts no files. Drives the file picker's `accept` attribute and clears attached files the newly-selected model doesn't support.
   */
  supportedFileTypes?: string[];
  /**
   * Tools this model supports.
   */
  supportedTools?: ToolId[];
  /**
   * Reasoning-effort options this model supports, each with localized copy and availability. Empty or omitted means the reasoning picker is hidden for this model.
   */
  reasoningEfforts?: ReasoningEffortOption[];
  /**
   * Which subscription flow the action opens: 'subscribe' for non-subscribers or 'upgrade' for existing subscribers who need a higher tier.
   */
  upsell?: "subscribe" | "upgrade";
}
/**
 * A reasoning-effort option for a reasoning-capable model, including its localized display copy and availability.
 */
export interface ReasoningEffortOption {
  id: ReasoningEffort1;
  /**
   * Localized display name for this reasoning-effort option.
   */
  name: string;
  /**
   * Optional localized subtitle shown beneath the name.
   */
  description?: string;
  /**
   * Whether this option is selectable (true) or gated behind a subscription upsell (false).
   */
  isAvailable: boolean;
  /**
   * Which subscription flow the action opens: 'subscribe' for non-subscribers or 'upgrade' for existing subscribers who need a higher tier.
   */
  upsell?: "subscribe" | "upgrade";
  /**
   * Localized header for the gated section this option starts (e.g. 'Try for Free', 'Pro Plan Exclusive'). Set on the first gated option only; absent means no divider and no header for that option.
   */
  gatedSectionHeader?: string;
}
/**
 * Limits the omnibar applies to attachments. All fields are optional. `files`/`images` are backend-sourced; the omnibar falls back to its built-in defaults for whichever is absent. `tabs` is a hardcoded native cap; when omitted (kill switch off) no tab limit is applied.
 */
export interface AttachmentLimits {
  /**
   * Limits for attached open tabs. Omitted when the tab-limit kill switch is off, meaning no tab limit.
   */
  tabs?: {
    /**
     * Maximum number of open tabs that can be attached at once.
     */
    maxAttached: number;
  };
  /**
   * Limits for file attachments (e.g. PDFs).
   */
  files?: {
    /**
     * Maximum number of file attachments allowed.
     */
    maxPerConversation: number;
    /**
     * Maximum size of a single file attachment, in megabytes.
     */
    maxFileSizeMB: number;
    /**
     * Maximum combined size of all file attachments, in bytes.
     */
    maxTotalFileSizeBytes: number;
    /**
     * Maximum number of pages allowed in a single file (e.g. PDF).
     */
    maxPagesPerFile: number;
  };
  /**
   * Limits for image attachments.
   */
  images?: {
    /**
     * Maximum number of images allowed in a single submission.
     */
    maxPerTurn: number;
    /**
     * Maximum number of images allowed across an entire conversation.
     */
    maxPerConversation: number;
    /**
     * Maximum prompt length (characters) when attachments are present.
     */
    maxInputCharsWithAttachments: number;
  };
}
/**
 * Pasted-text settings, in UTF-16 code units, applied only when `enablePastedText` is on: the paste length that becomes a pasted-text chip, and the cap on typed text plus pastes. Native reads them from remote config. When absent, the omnibar uses 4000 and 16000.
 */
export interface PastedTextLimits {
  /**
   * Shortest text paste that becomes a pasted-text attachment.
   */
  pasteConversionThreshold: number;
  /**
   * Most characters a prompt may have: the typed text plus every pasted-text attachment.
   */
  maxCharacters: number;
}
/**
 * A chip that fills the Duck.ai prompt with its text when clicked. It never sends the prompt.
 */
export interface PromptSuggestion {
  /**
   * Stable ID, sent back in omnibar_promptSuggestionClicked and omnibar_submitChat.
   */
  id: string;
  /**
   * Chip label, already localized.
   */
  label: string;
  /**
   * Prompt text placed in the input, already localized.
   */
  text: string;
  /**
   * UTF-16 range in `text` selected after the click, so typing replaces it. Omitted means the caret goes to the end.
   */
  selection?: {
    start: number;
    length: number;
  };
}
/**
 * Generated from @see "../messages/omnibar_setCustomizeResponsesActive.notify.json"
 */
export interface OmnibarSetCustomizeResponsesActiveNotification {
  method: "omnibar_setCustomizeResponsesActive";
  params: SetCustomizeResponsesActiveAction;
}
/**
 * Sent when the user toggles the on/off switch on the 'Customize responses' Tools-menu row. Native persists the new active state for the current window's stored customization.
 */
export interface SetCustomizeResponsesActiveAction {
  /**
   * Whether the stored customization should be applied.
   */
  active: boolean;
}
/**
 * Generated from @see "../messages/omnibar_setImageGenerationActive.notify.json"
 */
export interface OmnibarSetImageGenerationActiveNotification {
  method: "omnibar_setImageGenerationActive";
  params: SetImageGenerationActive;
}
/**
 * Sent when Create Image is activated or deactivated under the updated native-driven flow. Native owns fallback model selection, persistence, and notice presentation.
 */
export interface SetImageGenerationActive {
  /**
   * Whether Create Image is now active in this New Tab Page omnibar.
   */
  active: boolean;
  /**
   * The model the tab was on when Create Image turned on. Native builds the model-switch notice from it.
   */
  modelId?: string;
}
/**
 * Generated from @see "../messages/omnibar_showSubscriptionUpgrade.notify.json"
 */
export interface OmnibarShowSubscriptionUpgradeNotification {
  method: "omnibar_showSubscriptionUpgrade";
  params: ShowSubscriptionUpgradeAction;
}
/**
 * Ask native to present the subscription upgrade flow (e.g. when a subscriber taps 'Upgrade' on a model or reasoning-effort option gated behind a higher tier).
 */
export interface ShowSubscriptionUpgradeAction {
  /**
   * Which omnibar picker triggered the upsell.
   */
  source: "model" | "reasoning";
}
/**
 * Generated from @see "../messages/omnibar_showSubscriptionUpsell.notify.json"
 */
export interface OmnibarShowSubscriptionUpsellNotification {
  method: "omnibar_showSubscriptionUpsell";
  params: ShowSubscriptionUpsellAction;
}
/**
 * Ask native to present the subscription upsell (e.g. when the user taps 'Try for free' on a gated model or reasoning-effort option).
 */
export interface ShowSubscriptionUpsellAction {
  /**
   * Which omnibar picker triggered the upsell.
   */
  source: "model" | "reasoning";
}
/**
 * Generated from @see "../messages/omnibar_submitChat.notify.json"
 */
export interface OmnibarSubmitChatNotification {
  method: "omnibar_submitChat";
  params: SubmitChatAction;
}
export interface SubmitChatAction {
  /**
   * The chat message to submit to Duck.ai
   */
  chat: string;
  target: OpenTarget;
  /**
   * The selected AI model identifier. Optional - if not provided, the backend will use the default model.
   */
  modelId?: string;
  reasoningEffort?: ReasoningEffort;
  /**
   * Duck.ai mode. If omitted, defaults to 'chat'. Use 'voice-mode' for 1-click voice-chat handoff (no chat content needed — Duck.ai routes to the voice flow on mode alone).
   */
  mode?: "chat" | "image-generation" | "voice-mode";
  /**
   * Tools to enable for this chat session.
   */
  toolChoice?: ToolId[];
  /**
   * Images to attach to the chat. Optional - maximum 3 images. Images are resized to 512px max dimension; encoded output is capped at 10MB per image. WebP images are converted to PNG.
   */
  images?: {
    /**
     * Base64-encoded image data (without data URL prefix)
     */
    data: string;
    /**
     * Image format after processing. Only 'jpeg' or 'png' are sent. JPEG is preserved for .jpg/.jpeg files, all others (including WebP) are converted to PNG.
     */
    format: "jpeg" | "png";
  }[];
  /**
   * Page contexts attached from open tabs via the attach-tabs picker. Each entry is the same PageContext shape returned by `omnibar_getTabContent` and is guaranteed by NTP to carry a `tabId` so native can attribute attachments back to their source tab. Omitted when no tabs are attached so existing native handlers continue to work unchanged.
   */
  pageContext?: PageContext[];
  /**
   * True when the user explicitly accepted Duck.ai's Privacy Policy and Terms of Service with this submission. Native passes it to Duck.ai with the prompt. Omitted otherwise.
   */
  aiTermsAccepted?: boolean;
  /**
   * Files (PDFs in v1) attached via the paperclip menu. Each entry mirrors Duck.ai's `NativePromptFile` shape so native forwards them through unchanged. Omitted when no files are attached.
   */
  files?: NativePromptFile[];
  /**
   * Long text pastes attached as pasted-text parts (see `enablePastedText`), in attach order. Each entry mirrors Duck.ai's `NativePromptTextPasted` shape so native forwards them through unchanged. Omitted when there are none.
   */
  textPasted?: {
    /**
     * The pasted text, verbatim.
     */
    content: string;
  }[];
  /**
   * True when the launcherPromo drawer was on screen as the prompt was sent, so native can treat the prompt as passing over it. Omitted otherwise.
   */
  launcherPromoVisible?: boolean;
  /**
   * The prompt suggestion chip whose text was placed in the input, even if the user then edited it. Omitted for typed prompts.
   */
  promptSuggestion?: {
    set: PromptSuggestionSet;
    id: string;
  };
  /**
   * Fixed catalog ID of the suggested-prompt chip the prompt came from (e.g. 'jobapplication', 'createcomic'), so native can attribute the submission. Omitted for typed prompts.
   */
  suggestedPromptId?: string;
}
/**
 * Extracted page content for a specific tab, used as a Duck.ai chat attachment. Mirrors the shape produced by the Duck.ai sidebar's page-context extraction.
 */
export interface PageContext {
  /**
   * Identifier of the source tab. Optional on responses from native (NTP maps responses back to the requested tab); always populated by NTP when echoed on submit.
   */
  tabId?: string;
  /**
   * Title of the source tab
   */
  title: string;
  /**
   * URL of the source tab
   */
  url: string;
  favicon: Favicon;
  /**
   * Markdown-formatted extracted page content. Empty string is allowed for pages with no extractable content.
   */
  content?: string;
  /**
   * True when the returned content was truncated to fit within native-imposed limits.
   */
  truncated?: boolean;
  /**
   * The unbounded length of the source content, before any truncation. Useful for surfacing truncation indicators in the UI.
   */
  fullContentLength?: number;
  /**
   * MIME type of the tab's document when the tab shows a file, such as "application/pdf". Sent together with `data`.
   */
  mimeType?: string;
  /**
   * Base64-encoded bytes of the tab's document when the tab shows a file. Sent together with `mimeType`.
   */
  data?: string;
}
/**
 * File attached to a Duck.ai prompt. Shape mirrors Duck.ai's `NativePromptFile` input so native forwards entries unchanged.
 */
export interface NativePromptFile {
  /**
   * Base64-encoded file bytes, without the `data:` URL prefix.
   */
  data: string;
  /**
   * Original filename, forwarded to Duck.ai.
   */
  fileName: string;
  /**
   * MIME type of the file. An open string (not an enum) to match Duck.ai's input shape. v1 only sends `application/pdf`.
   */
  mimeType: string;
}
/**
 * Generated from @see "../messages/omnibar_submitSearch.notify.json"
 */
export interface OmnibarSubmitSearchNotification {
  method: "omnibar_submitSearch";
  params: SubmitSearchAction;
}
export interface SubmitSearchAction {
  /**
   * The search term to submit
   */
  term: string;
  target: OpenTarget;
}
/**
 * Generated from @see "../messages/omnibar_viewAllAIChats.notify.json"
 */
export interface OmnibarViewAllAIChatsNotification {
  method: "omnibar_viewAllAIChats";
  params: ViewAllAIChatsAction;
}
export interface ViewAllAIChatsAction {
  target: OpenTarget;
}
/**
 * Generated from @see "../messages/open.notify.json"
 */
export interface OpenNotification {
  method: "open";
  params: OpenAction;
}
export interface OpenAction {
  target: "settings";
}
/**
 * Generated from @see "../messages/protections_setConfig.notify.json"
 */
export interface ProtectionsSetConfigNotification {
  method: "protections_setConfig";
  params: ProtectionsConfig;
}
export interface ProtectionsConfig {
  expansion: Expansion;
  feed: FeedType;
  /**
   * Boolean flag to explicitly enable or disable the burn animations
   */
  showBurnAnimation?: boolean;
  /**
   * Display or hide the 'New' badge (label) on the protections report
   */
  showProtectionsReportNewLabel?: boolean;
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
}
/**
 * Generated from @see "../messages/rmf_dismiss.notify.json"
 */
export interface RmfDismissNotification {
  method: "rmf_dismiss";
  params: RMFDismissAction;
}
export interface RMFDismissAction {
  id: string;
}
/**
 * Generated from @see "../messages/rmf_primaryAction.notify.json"
 */
export interface RmfPrimaryActionNotification {
  method: "rmf_primaryAction";
  params: RMFPrimaryAction;
}
export interface RMFPrimaryAction {
  id: string;
}
/**
 * Generated from @see "../messages/rmf_secondaryAction.notify.json"
 */
export interface RmfSecondaryActionNotification {
  method: "rmf_secondaryAction";
  params: RMFSecondaryAction;
}
export interface RMFSecondaryAction {
  id: string;
}
/**
 * Generated from @see "../messages/stats_showLess.notify.json"
 */
export interface StatsShowLessNotification {
  method: "stats_showLess";
}
/**
 * Generated from @see "../messages/stats_showMore.notify.json"
 */
export interface StatsShowMoreNotification {
  method: "stats_showMore";
}
/**
 * Generated from @see "../messages/telemetryEvent.notify.json"
 */
export interface TelemetryEventNotification {
  method: "telemetryEvent";
  params: NTPTelemetryEvent;
}
export interface NTPTelemetryEvent {
  attributes:
    | StatsShowMore
    | ExampleTelemetryEvent
    | CustomizerDrawerState
    | OmnibarModelPickerShown
    | OmnibarModelPickerTryForFreeShown
    | OmnibarModelPickerUpgradeShown
    | OmnibarReasoningPickerShown
    | OmnibarReasoningPickerTryForFreeShown
    | OmnibarReasoningPickerUpgradeShown
    | OmnibarScreenshotTaken
    | OmnibarScreenshotRemoved
    | OmnibarScreenshotFailed
    | OmnibarImageAttached
    | OmnibarImageRemoved
    | OmnibarPastedTextAttached
    | OmnibarPastedTextRemoved
    | OmnibarPastedTextEdited
    | OmnibarPastedTextDialogOpened;
}
export interface StatsShowMore {
  name: "stats_toggle";
  value: "show_more" | "show_less";
}
export interface ExampleTelemetryEvent {
  name: "ntp_example";
}
export interface CustomizerDrawerState {
  name: "customizer_drawer";
  value: {
    state: "opened" | "closed";
    /**
     * True if the theme variant popover was visible when the drawer was opened
     */
    themeVariantPopoverWasOpen?: boolean;
  };
}
/**
 * Fired once when the user opens the omnibar model picker. This is a picker impression; it does not imply that the user activated a model or an upsell.
 */
export interface OmnibarModelPickerShown {
  name: "omnibar_model_picker_shown";
}
/**
 * Fired when the user activates a gated model row whose displayed CTA is 'Try for free', immediately before the web UI requests the native subscription upsell. Despite the historical '_shown' suffix, this is an activation event, not an impression.
 */
export interface OmnibarModelPickerTryForFreeShown {
  name: "omnibar_model_picker_tryforfree_shown";
}
/**
 * Fired when the user activates a gated model row whose resolved upsell presentation is 'Upgrade'. This activation bucket is derived from the item's upsell type and free-trial eligibility; the following native route is still determined by the item's upsell value, so this event can precede a subscription-upsell request. Despite the historical '_shown' suffix, this is an activation event, not an impression.
 */
export interface OmnibarModelPickerUpgradeShown {
  name: "omnibar_model_picker_upgrade_shown";
}
/**
 * Fired once when the user opens the omnibar reasoning picker. This is a picker impression; it does not imply that the user activated a reasoning effort or an upsell.
 */
export interface OmnibarReasoningPickerShown {
  name: "omnibar_reasoning_picker_shown";
}
/**
 * Fired when the user activates a gated reasoning-effort row whose displayed CTA is 'Try for free', immediately before the web UI requests the native subscription upsell. Despite the historical '_shown' suffix, this is an activation event, not an impression.
 */
export interface OmnibarReasoningPickerTryForFreeShown {
  name: "omnibar_reasoning_picker_tryforfree_shown";
}
/**
 * Fired when the user activates a gated reasoning-effort row whose resolved upsell presentation is 'Upgrade'. This activation bucket is derived from the item's upsell type and free-trial eligibility; the following native route is still determined by the item's upsell value, so this event can precede a subscription-upsell request. Despite the historical '_shown' suffix, this is an activation event, not an impression.
 */
export interface OmnibarReasoningPickerUpgradeShown {
  name: "omnibar_reasoning_picker_upgrade_shown";
}
/**
 * Fired once a screenshot returned by `omnibar_captureScreenshot` has been added to the prompt as an image chip.
 */
export interface OmnibarScreenshotTaken {
  name: "omnibar_screenshot_taken";
  value: {
    kind: ScreenshotKind;
  };
}
/**
 * Fired when the user removes a screenshot image chip.
 */
export interface OmnibarScreenshotRemoved {
  name: "omnibar_screenshot_removed";
}
/**
 * Fired when the page could not process a screenshot returned by `omnibar_captureScreenshot`. `error` replies do not fire this event.
 */
export interface OmnibarScreenshotFailed {
  name: "omnibar_screenshot_failed";
  value: {
    reason: "failed";
  };
}
/**
 * Fired for every image chip added to the prompt, from the file picker, a paste, or a screenshot.
 */
export interface OmnibarImageAttached {
  name: "omnibar_image_attached";
  value: {
    source: ImageAttachmentSource;
  };
}
/**
 * Fired for every image chip the user removes.
 */
export interface OmnibarImageRemoved {
  name: "omnibar_image_removed";
  value: {
    source: ImageAttachmentSource;
  };
}
/**
 * Fired when a long text paste is attached to the prompt as a pasted-text chip.
 */
export interface OmnibarPastedTextAttached {
  name: "omnibar_pasted_text_attached";
}
/**
 * Fired when the user removes a pasted-text chip. Chips cleared by submitting the prompt don't fire it.
 */
export interface OmnibarPastedTextRemoved {
  name: "omnibar_pasted_text_removed";
}
/**
 * Fired when the user saves changed text in the Pasted Text dialog. Saving unchanged text doesn't fire it.
 */
export interface OmnibarPastedTextEdited {
  name: "omnibar_pasted_text_edited";
}
/**
 * Fired when the user opens the Pasted Text dialog from a pasted-text chip.
 */
export interface OmnibarPastedTextDialogOpened {
  name: "omnibar_pasted_text_dialog_opened";
}
/**
 * Generated from @see "../messages/updateNotification_dismiss.notify.json"
 */
export interface UpdateNotificationDismissNotification {
  method: "updateNotification_dismiss";
}
/**
 * Generated from @see "../messages/widgets_setConfig.notify.json"
 */
export interface WidgetsSetConfigNotification {
  method: "widgets_setConfig";
  params: WidgetConfigs;
}
export interface WidgetConfigItem {
  /**
   * A unique identifier for the widget.
   */
  id: string;
  visibility: WidgetVisibility;
}
/**
 * Generated from @see "../messages/winBackOffer_action.notify.json"
 */
export interface WinBackOfferActionNotification {
  method: "winBackOffer_action";
  params: SubscriptionWinBackBannerAction;
}
export interface SubscriptionWinBackBannerAction {
  id: string;
}
/**
 * Generated from @see "../messages/winBackOffer_dismiss.notify.json"
 */
export interface WinBackOfferDismissNotification {
  method: "winBackOffer_dismiss";
  params: SubscriptionWinBackBannerDismissAction;
}
export interface SubscriptionWinBackBannerDismissAction {
  id: string;
}
/**
 * Generated from @see "../messages/activity_confirmBurn.request.json"
 */
export interface ActivityConfirmBurnRequest {
  method: "activity_confirmBurn";
  params: ConfirmBurnParams;
  result: ConfirmBurnResponse;
}
export interface ConfirmBurnParams {
  /**
   * The History Entry url that will be burned
   */
  url: string;
}
export interface ConfirmBurnResponse {
  action: "burn" | "none";
}
/**
 * Generated from @see "../messages/activity_getData.request.json"
 */
export interface ActivityGetDataRequest {
  method: "activity_getData";
  result: ActivityData;
}
export interface ActivityData {
  activity: DomainActivity[];
}
export interface DomainActivity {
  /**
   * Current page title
   */
  title: string;
  /**
   * The full URL to be used for the favicon + title link. This is normally just the domain, but a fully qualified URL.
   */
  url: string;
  /**
   * Effective top-level domain plus one (eTLD+1) of the URL. Used to infer colors/fallbacks
   */
  etldPlusOne: string;
  favicon: Favicon;
  trackingStatus: TrackingStatus;
  /**
   * Indicates whether trackers were found
   */
  trackersFound: boolean;
  history: HistoryEntry[];
  favorite: boolean;
  /**
   * A cookie pop-up has been blocked for the specific domain
   */
  cookiePopUpBlocked?: null | boolean;
}
export interface TrackingStatus {
  trackerCompanies: {
    /**
     * Name of the tracking company (e.g., 'Google', 'Microsoft')
     */
    displayName: string;
  }[];
  totalCount: number;
}
export interface HistoryEntry {
  /**
   * Platform-dependent page identifier - could be HTML title, URL pathname, or other identifier. Examples: 'YouTube - Homepage', '/users/settings', 'Netflix', '/v2/api/analytics'
   */
  title: string;
  /**
   * Full page URL
   */
  url: string;
  /**
   * Human readable relative time
   */
  relativeTime: string;
}
/**
 * Generated from @see "../messages/activity_getDataForUrls.request.json"
 */
export interface ActivityGetDataForUrlsRequest {
  method: "activity_getDataForUrls";
  params: DataForUrlsParams;
  result: ActivityData;
}
export interface DataForUrlsParams {
  urls: string[];
}
/**
 * Generated from @see "../messages/activity_getUrls.request.json"
 */
export interface ActivityGetUrlsRequest {
  method: "activity_getUrls";
  result: UrlInfo;
}
export interface UrlInfo {
  urls: string[];
  totalTrackersBlocked: number;
}
/**
 * Generated from @see "../messages/favorites_getConfig.request.json"
 */
export interface FavoritesGetConfigRequest {
  method: "favorites_getConfig";
  result: FavoritesConfig;
}
/**
 * Generated from @see "../messages/favorites_getData.request.json"
 */
export interface FavoritesGetDataRequest {
  method: "favorites_getData";
  result: FavoritesData;
}
export interface FavoritesData {
  favorites: Favorite[];
}
export interface Favorite {
  /**
   * The full url that will be navigated to (including path, query params and hash)
   */
  url: string;
  /**
   * The eTLD+1 of the URL, representing the effective top-level domain and one second-level domain
   */
  etldPlusOne: null | string;
  id: string;
  title: string;
  favicon: Favicon;
}
/**
 * Generated from @see "../messages/freemiumPIRBanner_getData.request.json"
 */
export interface FreemiumPIRBannerGetDataRequest {
  method: "freemiumPIRBanner_getData";
  result: FreemiumPIRBannerData;
}
export interface FreemiumPIRBannerData {
  content: null | FreemiumPIRBannerMessage;
}
export interface FreemiumPIRBannerMessage {
  messageType: "big_single_action";
  id: "onboarding" | "scan_results";
  titleText: string | null;
  descriptionText: string;
  actionText: string;
}
/**
 * Generated from @see "../messages/initialSetup.request.json"
 */
export interface InitialSetupRequest {
  method: "initialSetup";
  result: InitialSetupResponse;
}
export interface InitialSetupResponse {
  widgets: Widgets;
  settings?: NewTabPageSettings;
  widgetConfigs: WidgetConfigs;
  locale: string;
  env: "development" | "production";
  platform: {
    name: "macos" | "windows" | "android" | "ios" | "integration";
  };
  customizer?: CustomizerData;
  updateNotification: null | UpdateNotificationData;
  tabs?: null | Tabs;
  omnibar?: OmnibarInitialSetup;
}
export interface WidgetListItem {
  /**
   * A unique identifier for the widget.
   */
  id: string;
}
export interface NewTabPageSettings {
  customizerDrawer?: {
    state: "enabled";
    /**
     * Should the customizer drawer be opened on page load?
     */
    autoOpen?: boolean;
  };
  adBlocking?: {
    state: "enabled" | "disabled";
  };
  newTabPageRebranding?: {
    state: "enabled" | "disabled";
  };
}
export interface CustomizerData {
  background: BackgroundVariant;
  theme: BrowserTheme;
  themeVariant?: ThemeVariant;
  userImages: UserImage[];
  userColor: null | HexValueBackground;
  /**
   * @deprecated
   */
  defaultStyles?: null | DefaultStyles;
  showThemeVariantPopover?: ShowThemeVariantPopover;
}
export interface DefaultStyles {
  /**
   * Optional default dark background color. Any HEX value is permitted
   */
  darkBackgroundColor?: string;
  /**
   * Optional default light background color. Any HEX value is permitted
   */
  lightBackgroundColor?: string;
}
export interface UpdateNotificationData {
  content: null | UpdateNotification;
}
export interface UpdateNotification {
  version: string;
  notes: string[];
}
export interface Tabs {
  tabId: string;
  tabIds: string[];
}
/**
 * The subset of omnibar config that affects its height, sent up front so the loading placeholder reserves the right space. Same meaning as the matching `omnibar_getConfig` fields.
 */
export interface OmnibarInitialSetup {
  mode: OmnibarMode;
  enableAi: boolean;
  showAiSetting: boolean;
}
/**
 * Generated from @see "../messages/nextSteps_getConfig.request.json"
 */
export interface NextStepsGetConfigRequest {
  method: "nextSteps_getConfig";
  result: NextStepsConfig;
}
/**
 * Generated from @see "../messages/nextSteps_getData.request.json"
 */
export interface NextStepsGetDataRequest {
  method: "nextSteps_getData";
  result: NextStepsData;
}
export interface NextStepsData {
  content: null | NextStepsCards;
}
/**
 * Generated from @see "../messages/omnibar_captureScreenshot.request.json"
 */
export interface OmnibarCaptureScreenshotRequest {
  method: "omnibar_captureScreenshot";
  params: CaptureScreenshotParams;
  result: CaptureScreenshotResponse;
}
/**
 * Asks native to capture a screenshot for the Duck.ai prompt. The reply comes once the capture is taken, fails or is cancelled, so the request can stay pending for as long as the user takes.
 */
export interface CaptureScreenshotParams {
  mode: ScreenshotMode;
}
/**
 * Result of a screenshot capture. `image` when a capture was taken, `error` when it failed; neither means the user cancelled, and the page shows nothing. The page sends no telemetry for `error` replies.
 */
export interface CaptureScreenshotResponse {
  image?: CapturedScreenshot;
  error?: "screenshotFailed";
}
export interface CapturedScreenshot {
  /**
   * Base64-encoded image bytes, without a data-URL prefix, at most 1024px on the long side.
   */
  data: string;
  format: "png" | "jpeg";
  kind: ScreenshotKind;
}
/**
 * Generated from @see "../messages/omnibar_confirmDeleteAiChat.request.json"
 */
export interface OmnibarConfirmDeleteAiChatRequest {
  method: "omnibar_confirmDeleteAiChat";
  params: ConfirmDeleteAIChatParams;
  result: ConfirmDeleteAIChatResponse;
}
/**
 * Requests a native confirmation dialog for deleting an AI chat. Native shows the dialog and responds with the user's choice.
 */
export interface ConfirmDeleteAIChatParams {
  /**
   * Unique identifier of the chat to delete
   */
  chatId: string;
  /**
   * The chat title, displayed in the native confirmation dialog
   */
  title: string;
}
/**
 * Response from native after the user interacts with the confirmation dialog.
 */
export interface ConfirmDeleteAIChatResponse {
  action: "delete" | "none";
}
/**
 * Generated from @see "../messages/omnibar_getAiChats.request.json"
 */
export interface OmnibarGetAiChatsRequest {
  method: "omnibar_getAiChats";
  params: GetAIChatsRequest;
  result: AiChatsData;
}
export interface GetAIChatsRequest {
  /**
   * Search query to filter chats.
   */
  query: string;
}
export interface AiChatsData {
  /**
   * List of AI chats
   */
  chats: AiChat[];
}
export interface AiChat {
  /**
   * Unique identifier for the chat
   */
  chatId: string;
  /**
   * Display title of the chat
   */
  title: string;
  /**
   * Whether the chat is pinned
   */
  pinned?: boolean;
  /**
   * ISO timestamp of last edit
   */
  lastEdit?: string;
  /**
   * The AI model the chat was conducted with.
   */
  model?: CustomModel | string;
}
/**
 * Generated from @see "../messages/omnibar_getConfig.request.json"
 */
export interface OmnibarGetConfigRequest {
  method: "omnibar_getConfig";
  result: OmnibarConfig;
}
/**
 * Generated from @see "../messages/omnibar_getOpenTabs.request.json"
 */
export interface OmnibarGetOpenTabsRequest {
  method: "omnibar_getOpenTabs";
  result: GetOpenTabsResponse;
}
export interface GetOpenTabsResponse {
  /**
   * Metadata for the user's open tabs, excluding the requesting NTP tab, in recency order.
   */
  tabs: TabMetadata[];
}
/**
 * Metadata for an open browser tab.
 */
export interface TabMetadata {
  /**
   * Stable identifier for the tab. Used to request content via `omnibar_getTabContent`.
   */
  tabId: string;
  /**
   * Tab title
   */
  title: string;
  /**
   * Tab URL
   */
  url: string;
  favicon: Favicon;
}
/**
 * Generated from @see "../messages/omnibar_getSuggestions.request.json"
 */
export interface OmnibarGetSuggestionsRequest {
  method: "omnibar_getSuggestions";
  params: GetSuggestionsRequest;
  result: SuggestionsData;
}
export interface GetSuggestionsRequest {
  /**
   * The search term to get suggestions for
   */
  term: string;
}
export interface SuggestionsData {
  suggestions: {
    topHits: Suggestion[];
    duckduckgoSuggestions: Suggestion[];
    localSuggestions: Suggestion[];
  };
}
/**
 * Generated from @see "../messages/omnibar_getTabContent.request.json"
 */
export interface OmnibarGetTabContentRequest {
  method: "omnibar_getTabContent";
  params: GetTabContentRequest;
  result: GetTabContentResponse;
}
/**
 * Asks native to extract the page content for a specific open tab.
 */
export interface GetTabContentRequest {
  /**
   * Identifier of the tab to extract content from, as returned by `omnibar_getOpenTabs`.
   */
  tabId: string;
}
export interface GetTabContentResponse {
  /**
   * Why native rejected the tab. Older native versions may send a null pageContext without an error.
   */
  error?: "fileTooLarge";
  /**
   * Extracted page context for the requested tab, or null if the tab has issues (closed, restricted page, extraction failure, etc).
   */
  pageContext: null | PageContext;
}
/**
 * Generated from @see "../messages/omnibar_inspectPdf.request.json"
 */
export interface OmnibarInspectPdfRequest {
  method: "omnibar_inspectPdf";
  params: InspectPDFRequest;
  result: InspectPDFResponse;
}
/**
 * Asks native to inspect a PDF attachment.
 */
export interface InspectPDFRequest {
  /**
   * Base64-encoded PDF bytes without a data URL prefix.
   */
  data: string;
}
/**
 * Generated from @see "../messages/protections_getConfig.request.json"
 */
export interface ProtectionsGetConfigRequest {
  method: "protections_getConfig";
  result: ProtectionsConfig;
}
/**
 * Generated from @see "../messages/protections_getData.request.json"
 */
export interface ProtectionsGetDataRequest {
  method: "protections_getData";
  result: ProtectionsData;
}
export interface ProtectionsData {
  /**
   * Total number of trackers or ads blocked since install
   */
  totalCount: number;
  /**
   * Total number of cookie pop-ups blocked since install
   */
  totalCookiePopUpsBlocked?: null | number;
}
/**
 * Generated from @see "../messages/rmf_getData.request.json"
 */
export interface RmfGetDataRequest {
  method: "rmf_getData";
  result: RMFData;
}
/**
 * The 'content' field is optional. Use that fact to show/hide messages
 */
export interface RMFData {
  content?: RMFMessage;
}
export interface SmallMessage {
  messageType: "small";
  id: string;
  titleText: string;
  descriptionText: string;
}
export interface MediumMessage {
  messageType: "medium";
  id: string;
  titleText: string;
  descriptionText: string;
  icon: RMFIcon;
}
export interface BigSingleActionMessage {
  messageType: "big_single_action";
  id: string;
  titleText: string;
  descriptionText: string;
  icon: RMFIcon;
  primaryActionText: string;
}
export interface BigTwoActionMessage {
  messageType: "big_two_action";
  id: string;
  titleText: string;
  descriptionText: string;
  icon: RMFIcon;
  primaryActionText: string;
  secondaryActionText: string;
}
/**
 * Generated from @see "../messages/stats_getData.request.json"
 */
export interface StatsGetDataRequest {
  method: "stats_getData";
  result: PrivacyStatsData;
}
export interface PrivacyStatsData {
  trackerCompanies: TrackerCompany[];
}
export interface TrackerCompany {
  displayName: string;
  count: number;
}
/**
 * Generated from @see "../messages/winBackOffer_getData.request.json"
 */
export interface WinBackOfferGetDataRequest {
  method: "winBackOffer_getData";
  result: SubscriptionWinBackBannerData;
}
export interface SubscriptionWinBackBannerData {
  content: null | SubscriptionWinBackBannerMessage;
}
export interface SubscriptionWinBackBannerMessage {
  messageType: "big_single_action";
  id: "winback_last_day";
  titleText: string | null;
  descriptionText: string;
  actionText: string;
}
/**
 * Generated from @see "../messages/activity_onBurnComplete.subscribe.json"
 */
export interface ActivityOnBurnCompleteSubscription {
  subscriptionEvent: "activity_onBurnComplete";
}
/**
 * Generated from @see "../messages/activity_onDataPatch.subscribe.json"
 */
export interface ActivityOnDataPatchSubscription {
  subscriptionEvent: "activity_onDataPatch";
  params: UrlInfo & PatchData;
}
export interface PatchData {
  patch?: DomainActivity;
}
/**
 * Generated from @see "../messages/activity_onDataUpdate.subscribe.json"
 */
export interface ActivityOnDataUpdateSubscription {
  subscriptionEvent: "activity_onDataUpdate";
  params: ActivityData;
}
/**
 * Generated from @see "../messages/customizer_autoOpen.subscribe.json"
 */
export interface CustomizerAutoOpenSubscription {
  subscriptionEvent: "customizer_autoOpen";
}
/**
 * Generated from @see "../messages/customizer_onBackgroundUpdate.subscribe.json"
 */
export interface CustomizerOnBackgroundUpdateSubscription {
  subscriptionEvent: "customizer_onBackgroundUpdate";
  params: BackgroundData;
}
export interface BackgroundData {
  background: BackgroundVariant;
}
/**
 * Generated from @see "../messages/customizer_onColorUpdate.subscribe.json"
 */
export interface CustomizerOnColorUpdateSubscription {
  subscriptionEvent: "customizer_onColorUpdate";
  params: UserColorData;
}
export interface UserColorData {
  userColor: null | HexValueBackground;
}
/**
 * Generated from @see "../messages/customizer_onImagesUpdate.subscribe.json"
 */
export interface CustomizerOnImagesUpdateSubscription {
  subscriptionEvent: "customizer_onImagesUpdate";
  params: UserImageData;
}
export interface UserImageData {
  userImages: UserImage[];
}
/**
 * Generated from @see "../messages/customizer_onShowThemeVariantPopoverUpdate.subscribe.json"
 */
export interface CustomizerOnShowThemeVariantPopoverUpdateSubscription {
  subscriptionEvent: "customizer_onShowThemeVariantPopoverUpdate";
  params: ShowThemeVariantPopoverData;
}
export interface ShowThemeVariantPopoverData {
  /**
   * Controls a popover that onboards users to the theme variant feature
   */
  showThemeVariantPopover: boolean;
}
/**
 * Generated from @see "../messages/customizer_onThemeUpdate.subscribe.json"
 */
export interface CustomizerOnThemeUpdateSubscription {
  subscriptionEvent: "customizer_onThemeUpdate";
  params: ThemeData;
}
export interface ThemeData {
  theme: BrowserTheme;
  themeVariant?: ThemeVariant;
  /**
   * @deprecated
   */
  defaultStyles?: null | DefaultStyles;
}
/**
 * Generated from @see "../messages/favorites_onConfigUpdate.subscribe.json"
 */
export interface FavoritesOnConfigUpdateSubscription {
  subscriptionEvent: "favorites_onConfigUpdate";
  params: FavoritesConfig;
}
/**
 * Generated from @see "../messages/favorites_onDataUpdate.subscribe.json"
 */
export interface FavoritesOnDataUpdateSubscription {
  subscriptionEvent: "favorites_onDataUpdate";
  params: FavoritesData;
}
/**
 * Generated from @see "../messages/favorites_onRefresh.subscribe.json"
 */
export interface FavoritesOnRefreshSubscription {
  subscriptionEvent: "favorites_onRefresh";
  params: FavoritesRefresh;
}
export interface FavoritesRefresh {
  items: {
    kind: "favicons";
  }[];
}
/**
 * Generated from @see "../messages/freemiumPIRBanner_onDataUpdate.subscribe.json"
 */
export interface FreemiumPIRBannerOnDataUpdateSubscription {
  subscriptionEvent: "freemiumPIRBanner_onDataUpdate";
  params: FreemiumPIRBannerData;
}
/**
 * Generated from @see "../messages/nextSteps_onConfigUpdate.subscribe.json"
 */
export interface NextStepsOnConfigUpdateSubscription {
  subscriptionEvent: "nextSteps_onConfigUpdate";
  params: NextStepsConfig;
}
/**
 * Generated from @see "../messages/nextSteps_onDataUpdate.subscribe.json"
 */
export interface NextStepsOnDataUpdateSubscription {
  subscriptionEvent: "nextSteps_onDataUpdate";
  params: NextStepsData;
}
/**
 * Generated from @see "../messages/omnibar_onConfigUpdate.subscribe.json"
 */
export interface OmnibarOnConfigUpdateSubscription {
  subscriptionEvent: "omnibar_onConfigUpdate";
  params: OmnibarConfig;
}
/**
 * Generated from @see "../messages/omnibar_onUserDefaultModelChange.subscribe.json"
 */
export interface OmnibarOnUserDefaultModelChangeSubscription {
  subscriptionEvent: "omnibar_onUserDefaultModelChange";
  params: UserDefaultModelChange;
}
/**
 * Sent with enablePerTabModelPick when the user changes their default model in Duck.ai settings. Every tab drops its pick and starts on the new default.
 */
export interface UserDefaultModelChange {
  [k: string]: unknown;
}
/**
 * Generated from @see "../messages/protections_onConfigUpdate.subscribe.json"
 */
export interface ProtectionsOnConfigUpdateSubscription {
  subscriptionEvent: "protections_onConfigUpdate";
  params: ProtectionsConfig;
}
/**
 * Generated from @see "../messages/protections_onDataUpdate.subscribe.json"
 */
export interface ProtectionsOnDataUpdateSubscription {
  subscriptionEvent: "protections_onDataUpdate";
  params: ProtectionsData;
}
/**
 * Generated from @see "../messages/protections_scroll.subscribe.json"
 */
export interface ProtectionsScrollSubscription {
  subscriptionEvent: "protections_scroll";
}
/**
 * Generated from @see "../messages/rmf_onDataUpdate.subscribe.json"
 */
export interface RmfOnDataUpdateSubscription {
  subscriptionEvent: "rmf_onDataUpdate";
  params: RMFData;
}
/**
 * Generated from @see "../messages/stats_onDataUpdate.subscribe.json"
 */
export interface StatsOnDataUpdateSubscription {
  subscriptionEvent: "stats_onDataUpdate";
  params: PrivacyStatsData;
}
/**
 * Generated from @see "../messages/tabs_onDataUpdate.subscribe.json"
 */
export interface TabsOnDataUpdateSubscription {
  subscriptionEvent: "tabs_onDataUpdate";
  params: Tabs;
}
/**
 * Generated from @see "../messages/updateNotification_onDataUpdate.subscribe.json"
 */
export interface UpdateNotificationOnDataUpdateSubscription {
  subscriptionEvent: "updateNotification_onDataUpdate";
  params: UpdateNotificationData;
}
/**
 * Generated from @see "../messages/widgets_onConfigUpdated.subscribe.json"
 */
export interface WidgetsOnConfigUpdatedSubscription {
  subscriptionEvent: "widgets_onConfigUpdated";
  params: WidgetConfigs;
}
/**
 * Generated from @see "../messages/winBackOffer_onDataUpdate.subscribe.json"
 */
export interface WinBackOfferOnDataUpdateSubscription {
  subscriptionEvent: "winBackOffer_onDataUpdate";
  params: SubscriptionWinBackBannerData;
}

declare module "../src/index.js" {
  export interface NewTabPage {
    notify: import("@duckduckgo/messaging/lib/shared-types").MessagingBase<NewTabMessages>['notify'],
    request: import("@duckduckgo/messaging/lib/shared-types").MessagingBase<NewTabMessages>['request'],
    subscribe: import("@duckduckgo/messaging/lib/shared-types").MessagingBase<NewTabMessages>['subscribe']
  }
}