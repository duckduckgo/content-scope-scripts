import { EVERY_PAGE_ID, ORDER_V4, STEPS_ORDER } from './types';
import { stepDefinitions as defaultStepDefinitions } from './v4/data/data';
import { resolveSiteUrls } from './v4/data/site-urls';
import { knownReasons, parseReasonPaths } from './paths';

/**
 * Settings that affect the Application, such as running order
 */
export class Settings {
    /**
     * @param {object} params
     * @param {{name: 'macos' | 'windows'}} [params.platform]
     * @param {import('./types.js').Step['id'][]} [params.order] - determine the order of screens
     * @param {import('./types.js').Step['id'][]} [params.exclude] - a list of screens to exclude
     * @param {boolean} [params.hasSteps] - true once native chose the steps; `exclude` is then ignored
     * @param {import('./types.js').Step['id']} [params.first] - choose which screen to start on
     * @param {import('./types.js').StepDefinitions} [params.stepDefinitions] - individual data for each step, eg: which rows to show
     * @param {'title'|null} [params.typingEffect] - typing effect variant for titles
     * @param {import('./paths.js').ReasonPaths<import('./types.js').Step['id']>} [params.reasonPaths] - the known download reasons and their steps
     * @param {import('./types.js').DownloadReason | null} [params.downloadReason] - set when native sent a single reason
     * @param {import('./types.js').ThemeVariant} [params.themeVariant] - the browser's colour theme, where the theme row starts
     */
    constructor({
        platform = { name: 'macos' },
        order = ORDER_V4,
        stepDefinitions = defaultStepDefinitions,
        first = 'welcome',
        exclude = [],
        hasSteps = false,
        typingEffect = 'title',
        reasonPaths = {},
        downloadReason = null,
        themeVariant = 'default',
    } = {}) {
        this.platform = platform;
        this.order = order;
        this.stepDefinitions = stepDefinitions;
        this.first = first;
        this.exclude = exclude;
        this.hasSteps = hasSteps;
        this.typingEffect = typingEffect;
        this.reasonPaths = reasonPaths;
        this.downloadReason = downloadReason;
        this.themeVariant = themeVariant;
    }

    /**
     * @param {import('./types.js').ThemeVariant | undefined} themeVariant
     * @return {Settings}
     */
    withThemeVariant(themeVariant) {
        if (!themeVariant) return this;
        return new Settings({ ...this, themeVariant });
    }

    withPlatformName(name) {
        /** @type {ImportMeta['platform'][]} */
        const valid = ['windows', 'macos', 'ios', 'android'];
        if (valid.includes(/** @type {any} */ (name))) {
            return new Settings({
                ...this,
                platform: { name },
            });
        }
        return this;
    }

    /**
     * @param {string[]|null|undefined} order
     * @return {Settings}
     */
    withOrder(order) {
        if (!order) return this;
        if (Array.isArray(order) && order.length === 0) return this;

        const valid = order.filter((item) => EVERY_PAGE_ID.includes(/** @type {any} */ (item)));
        const invalid = order.filter((item) => !EVERY_PAGE_ID.includes(/** @type {any} */ (item)));
        if (invalid.length > 0) {
            console.error('ignoring screen order because of invalid entries:', invalid);
        } else {
            return new Settings({
                order: /** @type {any} */ (valid),
                stepDefinitions: this.stepDefinitions,
            });
        }
        return this;
    }

    /**
     * Show only the steps native asks for, in the page's own order (`STEPS_ORDER`).
     * Unknown entries are ignored one by one. Missing or empty `steps` keeps today's onboarding.
     *
     * @param {string[]|null|undefined} steps
     * @return {Settings}
     */
    withSteps(steps) {
        if (!Array.isArray(steps) || steps.length === 0) return this;
        const unknown = steps.filter((id) => !STEPS_ORDER.includes(/** @type {any} */ (id)));
        if (unknown.length > 0) console.warn('ignoring unknown steps:', unknown);
        const order = STEPS_ORDER.filter((id) => steps.includes(id));
        if (order.length === 0) return this;
        return new Settings({ ...this, order, exclude: [], hasSteps: true });
    }

    /**
     * Sets up the segmented flow from `init.paths.downloadReason`, when `downloadReason` is in the order:
     * - no known reason: today's onboarding, without the reason screen
     * - one: no reason screen; that reason's steps follow straight on
     * - two or more: the reason screen ends the order, and picking a reason adds its steps
     *
     * @param {import('../types/onboarding.ts').Paths | null | undefined} paths
     * @return {Settings}
     */
    withPaths(paths) {
        const at = this.order.indexOf('downloadReason');
        if (at === -1) return this;
        const before = this.order.slice(0, at);
        const reasonPaths = parseReasonPaths(paths?.downloadReason, {
            order: STEPS_ORDER.slice(STEPS_ORDER.indexOf('downloadReason') + 1),
            before,
        });
        const reasons = knownReasons(reasonPaths);
        if (reasons.length === 0) {
            return new Settings({ ...this, order: this.order.filter((id) => id !== 'downloadReason') });
        }
        if (reasons.length === 1) {
            const [reason] = reasons;
            return new Settings({ ...this, order: [...before, ...(reasonPaths[reason] ?? [])], reasonPaths, downloadReason: reason });
        }
        return new Settings({ ...this, order: [...before, 'downloadReason'], reasonPaths });
    }

    /**
     * @param {string[]|null|undefined} exclude
     */
    withExcludedScreens(exclude) {
        if (this.hasSteps) return this;
        if (!exclude) return this;
        if (!Array.isArray(exclude) || exclude.length === 0) return this;
        if (!exclude.every((screen) => /** @type {string[]} */ (this.order).includes(screen))) return this;
        return new Settings({
            ...this,
            exclude,
            order: this.order.filter((screen) => !exclude.includes(screen)),
        });
    }

    /**
     * @param {string|undefined|null} first
     * @return {Settings}
     */
    withFirst(first) {
        if (!first) return this;
        // you can only set 'first' to an element in the running order
        if (/** @type {string[]} */ (this.order).includes(first)) {
            return new Settings({
                ...this,
                first,
            });
        }
        return this;
    }

    /**
     * @param {string|null|undefined} typingEffect
     * @return {Settings}
     */
    withTypingEffect(typingEffect) {
        if (typingEffect === 'none') return new Settings({ ...this, typingEffect: null });
        if (typingEffect === 'title') return new Settings({ ...this, typingEffect: 'title' });
        return this;
    }

    /**
     * @param {{ locale?: string | null, region?: string | null }} where
     * @return {Settings}
     */
    withResolvedSiteUrls(where) {
        const topSitesPicker = this.stepDefinitions.topSitesPicker;
        if (topSitesPicker?.id !== 'topSitesPicker' || !topSitesPicker.sites) return this;
        return new Settings({
            ...this,
            stepDefinitions: {
                ...this.stepDefinitions,
                topSitesPicker: { ...topSitesPicker, sites: resolveSiteUrls(topSitesPicker.sites, where) },
            },
        });
    }

    /**
     * @param {import('./types.js').StepDefinitions | Record<string, any> | null | undefined} stepDefinitions
     * @return {Settings}
     */
    withStepDefinitions(stepDefinitions) {
        if (!stepDefinitions) return this;
        if (!Object.keys(stepDefinitions)?.length) return this;

        const nextSteps = { ...this.stepDefinitions };

        const pathSteps = Object.values(this.reasonPaths).flat();
        for (const [key, value] of Object.entries(stepDefinitions || {})) {
            if (!this.order.includes(/** @type {any} */ (key)) && !pathSteps.includes(/** @type {any} */ (key))) {
                continue;
            }
            console.log('KV', key, value);
            nextSteps[key] = { ...nextSteps[key], ...value };
        }

        return new Settings({
            ...this,
            stepDefinitions: nextSteps,
        });
    }
}
