/**
 * Steps that ask native for something before they're shown. Kept free of Preact and JSON imports so unit tests can load it.
 *
 * @typedef {import('../types/onboarding.ts').AIModels} AIModels
 * @typedef {import('../types/onboarding.ts').AISearchSettings} AISearchSettings
 * @typedef {import('../types/onboarding.ts').AdBlockingSettings} AdBlockingSettings
 * @typedef {import('../types/onboarding.ts').SearchOrChatMode} SearchOrChatMode
 * @typedef {import('../src/index.js').OnboardingPage} OnboardingPage
 */

/**
 * What each step gets from its request.
 * @typedef {object} StepData
 * @property {{ existingFavorites?: string[] }} topSitesPicker
 * @property {AIModels} aiModel - only models in AI_MODEL_IDS, never empty
 * @property {AISearchSettings} aiSearchSettings
 * @property {AdBlockingSettings} adBlocking
 * @property {SearchOrChatMode} searchOrChat
 */

/**
 * @template {keyof StepData} Id
 * @typedef {{ show: false } | { show: true, data: StepData[Id] }} StepAnswer
 */

/**
 * @template {keyof StepData} Id
 * @typedef {object} StepRequest
 * @property {boolean} segmentedOnly - asked only once a download reason is set; control never sends it
 * @property {(messaging: OnboardingPage) => Promise<unknown>} ask
 * @property {(answer: any) => StepAnswer<Id> | null} parse - null when the answer isn't usable, so `fallback` applies
 * @property {StepAnswer<Id>} fallback - used when the request fails, times out or gives an unusable answer
 */

/** @type {{ show: false }} */
const SKIP = { show: false };

/**
 * The noAI and blockAds defaults the designs start from, shown when native's answer isn't usable.
 * @type {AISearchSettings}
 */
export const AI_SEARCH_SETTINGS_DEFAULTS = { searchAssist: false, hideAIImages: true };
/** @type {AdBlockingSettings} */
export const AD_BLOCKING_DEFAULTS = { youTubeAdBlocking: true, cookiePopUpProtection: true, acceptSomeCookies: false };

/** The models the page has an icon for (`assets/img/steps/v4/<id>.svg`). Native may offer others; the page leaves them out. */
const AI_MODEL_IDS = ['chatgpt', 'claude', 'gemma'];

/** @param {any} model */
const isKnownAIModel = (model) => AI_MODEL_IDS.includes(model?.id) && typeof model.name === 'string';

/** @param {unknown} value */
const isBoolean = (value) => typeof value === 'boolean';

/** @type {{ [Id in keyof StepData]: StepRequest<Id> }} */
export const STEP_REQUESTS = {
    topSitesPicker: {
        // native enrols the user in the picker experiment when asked
        segmentedOnly: false,
        ask: (messaging) => messaging.shouldShowTopSitesPicker(),
        parse: (answer) => {
            if (answer?.show !== true) return SKIP;
            return {
                show: true,
                data: { existingFavorites: Array.isArray(answer.existingFavorites) ? answer.existingFavorites : undefined },
            };
        },
        fallback: SKIP,
    },
    aiModel: {
        segmentedOnly: true,
        ask: (messaging) => messaging.requestAIModels(),
        // with no model left to pick, the fallback skips the step
        parse: (answer) => {
            const models = Array.isArray(answer?.models) ? answer.models.filter(isKnownAIModel) : [];
            return models.length > 0 ? { show: true, data: { models } } : null;
        },
        fallback: SKIP,
    },
    aiSearchSettings: {
        segmentedOnly: true,
        ask: (messaging) => messaging.requestAISearchSettings(),
        parse: (answer) => (isBoolean(answer?.searchAssist) && isBoolean(answer?.hideAIImages) ? { show: true, data: answer } : null),
        fallback: { show: true, data: AI_SEARCH_SETTINGS_DEFAULTS },
    },
    adBlocking: {
        segmentedOnly: true,
        ask: (messaging) => messaging.requestAdBlockingSettings(),
        parse: (answer) =>
            isBoolean(answer?.youTubeAdBlocking) && isBoolean(answer?.cookiePopUpProtection) && isBoolean(answer?.acceptSomeCookies)
                ? { show: true, data: answer }
                : null,
        fallback: { show: true, data: AD_BLOCKING_DEFAULTS },
    },
    searchOrChat: {
        segmentedOnly: true,
        ask: (messaging) => messaging.requestSearchOrChatMode(),
        parse: (answer) => (['search', 'duckAi', 'both'].includes(answer?.mode) ? { show: true, data: answer } : null),
        // the one mode that can't show AI to someone who just turned it off
        fallback: { show: true, data: { mode: 'search' } },
    },
};

export const STEP_REQUEST_TIMEOUT_MS = 2000;

/**
 * @param {string} id
 * @param {boolean} segmented
 * @return {StepRequest<keyof StepData> | null}
 */
export function stepRequestFor(id, segmented) {
    const request = STEP_REQUESTS[/** @type {keyof StepData} */ (id)];
    if (!request) return null;
    if (request.segmentedOnly && !segmented) return null;
    return request;
}

/**
 * Resolves with the promise's value, or with TIMED_OUT when it hasn't settled within timeoutMs.
 *
 * @template T
 * @param {Promise<T>} promise
 * @param {number} timeoutMs
 * @return {Promise<T | typeof TIMED_OUT>}
 */
async function withTimeout(promise, timeoutMs) {
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let timer;
    /** @type {Promise<typeof TIMED_OUT>} */
    const timeout = new Promise((resolve) => {
        timer = setTimeout(() => resolve(TIMED_OUT), timeoutMs);
    });
    try {
        return await Promise.race([promise, timeout]);
    } finally {
        clearTimeout(timer);
    }
}

/**
 * @template {keyof StepData} Id
 * @param {Id} id
 * @param {StepRequest<Id>} request
 * @param {OnboardingPage} messaging
 * @param {number} timeoutMs
 * @return {Promise<StepAnswer<Id>>}
 */
async function askStep(id, request, messaging, timeoutMs) {
    try {
        const answer = await withTimeout(request.ask(messaging), timeoutMs);
        if (answer === TIMED_OUT) {
            console.warn(`the ${id} request got no answer within ${timeoutMs}ms, using its fallback`);
            return request.fallback;
        }
        return request.parse(answer) ?? request.fallback;
    } catch (e) {
        console.warn(`the ${id} request failed, using its fallback`, e);
        return request.fallback;
    }
}

/**
 * Waits for native's reply to a setX request sent on the same click as the page's next message,
 * so native applies it before handling that message. Resolves when the reply comes, the request
 * fails, or timeoutMs passes, so the page always moves on.
 *
 * @param {string} name - the message name, for the warning
 * @param {() => Promise<unknown>} send
 * @param {number} [timeoutMs]
 * @return {Promise<void>}
 */
export async function awaitReply(name, send, timeoutMs = STEP_REQUEST_TIMEOUT_MS) {
    try {
        if ((await withTimeout(send(), timeoutMs)) === TIMED_OUT) {
            console.warn(`${name} got no reply within ${timeoutMs}ms, moving on`);
        }
    } catch (e) {
        console.warn(`${name} failed, moving on`, e);
    }
}

const TIMED_OUT = Symbol('timed out');

/**
 * @typedef {object} PreparedNext
 * @property {string[]} skipped - steps whose answer said not to show them, to drop from the order
 * @property {string | null} next - the step to show, or null when nothing is left
 * @property {Partial<StepData>} data - the answer for `next`, when it has a request
 */

/**
 * Finds the step to show after `from`. Each upcoming step with a request is asked first; a step whose
 * answer skips it is dropped, and the one after it is tried, until a step to show or the end of `order`.
 *
 * @param {object} params
 * @param {string[]} params.order
 * @param {ReadonlySet<string>} [params.excluded] - steps removed by config updates since preparation started
 * @param {string} params.from
 * @param {boolean} params.segmented - true once a download reason is set
 * @param {OnboardingPage} params.messaging
 * @param {number} [params.timeoutMs]
 * @return {Promise<PreparedNext>}
 */
export async function prepareNextStep({ order, from, segmented, messaging, excluded, timeoutMs = STEP_REQUEST_TIMEOUT_MS }) {
    /** @type {string[]} */
    const skipped = [];
    for (const id of order.slice(order.indexOf(from) + 1)) {
        if (excluded?.has(id)) continue;
        const request = stepRequestFor(id, segmented);
        if (!request) return { skipped, next: id, data: {} };
        const answer = await askStep(/** @type {keyof StepData} */ (id), request, messaging, timeoutMs);
        if (excluded?.has(id)) continue;
        if (answer.show) return { skipped, next: id, data: { [id]: answer.data } };
        skipped.push(id);
    }
    return { skipped, next: null, data: {} };
}
