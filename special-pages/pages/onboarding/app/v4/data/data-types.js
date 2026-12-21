/**
 * @typedef {import('../../types').ORDER_V4[number]} StepsV4
 */

/**
 * Icons available to settings rows. Paths are relative to `public/assets/img/steps/`.
 *
 * @typedef {'v3/Ads-Blocked-Color-24.svg'
 *   | 'v3/Ai-Chat-Color-24.svg'
 *   | 'v3/Browser-Default-Color-24.svg'
 *   | 'v4/bookmark.svg'
 *   | 'v4/cookie-accept.svg'
 *   | 'v4/cookie-reject.svg'
 *   | 'v4/dock.svg'
 *   | 'v4/hide-ai-images.svg'
 *   | 'v4/home.svg'
 *   | 'v4/import.svg'
 *   | 'v4/search-assist.svg'
 *   | 'v4/session-restore.svg'
 *   | 'v4/theme.svg'
 *   | 'v4/youtube-ad-blocking.svg'
 * } RowIcon
 */

/**
 * @typedef {object} Progress
 * @property {number} current - Current step position within total number of steps
 * @property {number} total - Total number of steps
 */

/** @typedef {object} BubbleConfig
 * @property {import('preact').ComponentChild} content
 * @property {'bottom-left' | 'right'} [tail]
 */

/**
 * @typedef {object} StepConfig
 * @property {import('preact').ComponentChild} [content] - Content rendered outside bubbles (e.g., welcome step logo + title)
 * @property {BubbleConfig} [topBubble] - Top speech bubble config
 * @property {BubbleConfig} [bottomBubble] - Bottom speech bubble config (optional)
 * @property {{background?: import('preact').ComponentChild, foreground?: import('preact').ComponentChild}} [illustration] - Layered illustration behind/in front of the bottom bubble
 * @property {boolean} [showProgress] - Whether to show the progress indicator in the top bubble
 * @property {'narrow' | 'wide' | 'chromeExtension' | 'topSitesPicker'} [bubbleWidth] - Bubble width mode (default: 'wide'). Only getStarted uses 'narrow' or 'chromeExtension'.
 * @property {string} [bounceKey] - Key that triggers a bounce animation when it changes. Steps that cycle through rows should include the active row.
 */

/**
 * @typedef {object} StepConfigParams
 * @property {ReturnType<typeof import('../../types')['useTypedTranslation']>['t']} t
 * @property {ImportMeta['platform']} platformName - Current platform
 * @property {import('../../types').GlobalState} globalState - Application state
 * @property {Progress} progress - Step progress
 * @property {() => void} advance - Function that advances to the next step (immediate, no exit animation)
 * @property {() => void} enqueueNext - Function that triggers exit animation, then advances
 * @property {() => void} dismiss - Function that dismisses onboarding completely
 * @property {(params: import('../../types').SubmitQueryParams) => void} submitQuery - Ends onboarding with a search or Duck.ai prompt
 * @property {(params: import('../../types').AddFavoritesParams) => void} addFavorites - Sends the picker's picks to native
 * @property {() => void} onTitleComplete - Signals that the title typing effect has finished
 * @property {(reason: import('../../types').DownloadReason) => void} chooseDownloadReason - Picks the path to follow after the reason screen
 * @property {(id: import('../../types').SystemValueId, payload: import('../../types').SystemValue, current: boolean) => void} updateSystemValue - Dispatches a system value update
 * @property {(method: import('../../types').SettingMethod, enabled: boolean) => void} setSetting - Sends a toggle's new value to native
 * @property {(model: string) => void} setAiModel - Sends the model picked on aiModel to native
 * @property {boolean} isShortViewport - True when viewport height is below 550px
 */

/**
 * @typedef {StepConfigParams & StepConfig} StepData
 */

export {};
