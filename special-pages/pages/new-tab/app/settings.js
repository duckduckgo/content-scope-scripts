/**
 * @return {'macos' | 'windows'}
 */
function detectPlatform() {
    if (globalThis.navigator?.userAgent?.includes('Windows')) return 'windows';
    return 'macos';
}

export class Settings {
    /**
     * @param {object} params
     * @param {{name: 'macos' | 'windows'}} [params.platform]
     * @param {{state: 'enabled' | 'disabled', autoOpen: boolean}} [params.customizerDrawer]
     * @param {{state: 'enabled' | 'disabled'}} [params.adBlocking]
     * @param {{state: 'enabled' | 'disabled'}} [params.newTabPageRebranding]
     */
    constructor({
        platform = { name: detectPlatform() },
        customizerDrawer = { state: 'enabled', autoOpen: false },
        adBlocking = { state: 'disabled' },
        // native apps are dropping this setting, so only an explicit 'disabled' keeps the legacy page
        newTabPageRebranding = { state: 'enabled' },
    }) {
        this.platform = platform;
        this.customizerDrawer = customizerDrawer;
        this.adBlocking = adBlocking;
        this.newTabPageRebranding = newTabPageRebranding;
    }

    withPlatformName(name) {
        /** @type {ImportMeta['platform'][]} */
        const valid = ['windows', 'macos'];
        if (valid.includes(/** @type {any} */ (name))) {
            return new Settings({
                ...this,
                platform: { name },
            });
        }
        return this;
    }

    /**
     * @param {keyof import("../types/new-tab.js").NewTabPageSettings} named
     * @param {{state: 'enabled' | 'disabled'} | null | undefined} settings
     * @return {Settings}
     */
    withFeatureState(named, settings) {
        if (!settings) return this;
        /** @type {(keyof import("../types/new-tab.js").NewTabPageSettings)[]} */
        const valid = ['customizerDrawer', 'adBlocking', 'newTabPageRebranding'];
        if (!valid.includes(named)) {
            console.warn(`Excluding invalid feature key ${named}`);
            return this;
        }

        if (settings.state === 'enabled' || settings.state === 'disabled') {
            return new Settings({
                ...this,
                [named]: settings,
            });
        }
        return this;
    }

    get batchedActivityApi() {
        if (this.platform.name === 'windows') return { state: 'enabled' };
        return { state: 'disabled' };
    }
}
