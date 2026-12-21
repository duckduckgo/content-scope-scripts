import { h } from 'preact';
import { MakeDefaultContent } from '../components/MakeDefaultContent';
import { SettingsContent } from '../components/SettingsContent';
import { StepHeader } from '../components/StepHeader';
import { DuckPlayerContent } from '../components/DuckPlayerContent';
import { AddressBarContent } from '../components/AddressBarContent';
import { WelcomeContent } from '../components/WelcomeContent';
import { GetStartedContent } from '../components/GetStartedContent';
import { GetStartedAnimation } from '../components/GetStartedAnimation';
import { SystemSettingsBackground, SystemSettingsForeground } from '../components/SystemSettingsAnimation';
import { FadeTransition } from '../components/FadeTransition';
import { DockInstructionsContent } from '../components/DockInstructionsContent';
import { SearchOrChatContent } from '../components/SearchOrChatContent';
import { TopSitesPickerContent } from '../components/TopSitesPickerContent';
import { DownloadReasonContent } from '../components/DownloadReasonContent';
import { ToggleListContent } from '../components/ToggleListContent';
import { ChoiceContent } from '../components/ChoiceContent';
import { DuckAIModelsIllustration } from '../components/DuckAIModelsIllustration';
import { AddressBarPreview } from '../components/AddressBarPreview';
import { AIModelContent } from '../components/AIModelContent';
import { Trans } from '../../../../../shared/components/TranslationsProvider';
import { useEnv } from '../../../../../shared/components/EnvironmentProvider';
import { AD_BLOCKING_DEFAULTS, AI_SEARCH_SETTINGS_DEFAULTS } from '../../step-requests.js';

/**
 * This sets up individual steps in the v4 (bubbles) version of onboarding
 *
 * See `./data-types.js` for documentation on parameters {StepConfigParams}
 * and return values {StepConfig}
 */

/** @type {Record<import('./data-types').StepsV4, (params: import('./data-types').StepConfigParams) => import('./data-types').StepConfig>} */
export const stepsConfig = {
    welcome: ({ advance }) => {
        return {
            content: <WelcomeContent onComplete={advance} />,
        };
    },
    getStarted: ({ enqueueNext, onTitleComplete, isShortViewport, globalState }) => {
        const showInstallOptions = /** @type {import('../../types').GetStartedStep} */ (globalState.step).options?.some(
            (option) => option === 'chrome-extension-install' || option === 'sideload-extensions' || option === 'open-at-startup',
        );
        return {
            bottomBubble: {
                content: <GetStartedContent advance={enqueueNext} onTitleComplete={onTitleComplete} />,
                tail: isShortViewport ? undefined : 'bottom-left',
            },
            illustration: isShortViewport
                ? undefined
                : {
                      foreground: <GetStartedAnimation />,
                  },
            bubbleWidth: showInstallOptions ? 'chromeExtension' : 'narrow',
        };
    },
    makeDefaultSingle: ({ enqueueNext, onTitleComplete, updateSystemValue }) => {
        return {
            bottomBubble: {
                content: (
                    <MakeDefaultContent advance={enqueueNext} onTitleComplete={onTitleComplete} updateSystemValue={updateSystemValue} />
                ),
            },
            showProgress: true,
        };
    },
    // Shows the models from requestAIModels. Outside the segmented flow there is no request, so Settings.withPaths leaves it out.
    aiModel: ({ t, globalState, setAiModel, enqueueNext, onTitleComplete }) => ({
        topBubble: {
            content: (
                <StepHeader
                    title={t('aiModel_title')}
                    subtitle={<Trans str={t('aiModel_subtitle')} values={{}} />}
                    onTitleComplete={onTitleComplete}
                />
            ),
            tail: 'right',
        },
        bottomBubble: {
            content: <AIModelContent models={globalState.stepData.aiModel?.models ?? []} setAiModel={setAiModel} advance={enqueueNext} />,
        },
        showProgress: true,
    }),
    // Starts from native's answer to requestAISearchSettings. Outside the segmented flow there's no request, so the defaults show.
    aiSearchSettings: ({ t, globalState, enqueueNext, onTitleComplete, setSetting }) => {
        const values = globalState.stepData.aiSearchSettings ?? AI_SEARCH_SETTINGS_DEFAULTS;
        return {
            topBubble: {
                content: <StepHeader title={t('aiSearchSettings_title')} onTitleComplete={onTitleComplete} />,
                tail: 'right',
            },
            bottomBubble: {
                content: (
                    <ToggleListContent
                        advance={enqueueNext}
                        rows={[
                            {
                                id: 'searchAssist',
                                icon: 'v4/search-assist.svg',
                                title: t('aiSearchSettings_searchAssist_title'),
                                subtitle: t('aiSearchSettings_searchAssist_subtitle'),
                                initial: values.searchAssist,
                                onChange: (enabled) => setSetting('setSearchAssist', enabled),
                            },
                            {
                                id: 'hideAIImages',
                                icon: 'v4/hide-ai-images.svg',
                                title: t('aiSearchSettings_hideAIImages_title'),
                                subtitle: t('aiSearchSettings_hideAIImages_subtitle'),
                                initial: values.hideAIImages,
                                onChange: (enabled) => setSetting('setHideAIImages', enabled),
                            },
                        ]}
                    />
                ),
            },
            showProgress: true,
        };
    },
    // Starts from native's answer to requestAdBlockingSettings, like aiSearchSettings.
    adBlocking: ({ t, globalState, enqueueNext, onTitleComplete, setSetting }) => {
        const values = globalState.stepData.adBlocking ?? AD_BLOCKING_DEFAULTS;
        return {
            topBubble: {
                content: <StepHeader title={t('adBlocking_title')} onTitleComplete={onTitleComplete} />,
                tail: 'right',
            },
            bottomBubble: {
                content: (
                    <ToggleListContent
                        advance={enqueueNext}
                        footnote={t('adBlocking_footnote')}
                        rows={[
                            {
                                id: 'youTubeAdBlocking',
                                icon: 'v4/youtube-ad-blocking.svg',
                                title: t('adBlocking_youTubeAdBlocking_title'),
                                initial: values.youTubeAdBlocking,
                                onChange: (enabled) => setSetting('setAdBlocking', enabled),
                            },
                            {
                                id: 'cookiePopUpProtection',
                                icon: 'v4/cookie-reject.svg',
                                title: t('adBlocking_cookiePopUpProtection_title'),
                                subtitle: t('adBlocking_cookiePopUpProtection_subtitle'),
                                initial: values.cookiePopUpProtection,
                                onChange: (enabled) => setSetting('setCookiePopUpProtection', enabled),
                            },
                            {
                                id: 'acceptSomeCookies',
                                icon: 'v4/cookie-accept.svg',
                                title: t('adBlocking_acceptSomeCookies_title'),
                                subtitle: t('adBlocking_acceptSomeCookies_subtitle'),
                                initial: values.acceptSomeCookies,
                                dependsOn: 'cookiePopUpProtection',
                                onChange: (enabled) => setSetting('setAcceptSomeCookies', enabled),
                            },
                        ]}
                    />
                ),
            },
            showProgress: true,
        };
    },
    systemSettings: ({ t, globalState, enqueueNext, dismiss, onTitleComplete, updateSystemValue }) => {
        const { overlay, activeStep, activeRow } = globalState;

        return {
            topBubble: {
                content: (
                    <StepHeader
                        title={t('systemSettings_title_v3')}
                        subtitle={t('systemSettings_subtitle_v3')}
                        onTitleComplete={onTitleComplete}
                    />
                ),
                tail: 'right',
            },
            bottomBubble: {
                content: (
                    <FadeTransition transitionKey={overlay ?? 'none'}>
                        {overlay === 'dock-instructions' ? (
                            <DockInstructionsContent updateSystemValue={updateSystemValue} />
                        ) : (
                            <SettingsContent advance={enqueueNext} dismiss={dismiss} updateSystemValue={updateSystemValue} />
                        )}
                    </FadeTransition>
                ),
            },
            illustration: overlay
                ? undefined
                : {
                      background: <SystemSettingsBackground />,
                      foreground: <SystemSettingsForeground />,
                  },
            showProgress: true,
            bounceKey: `${activeStep}-${activeRow}-${overlay ?? 'none'}`,
        };
    },
    duckPlayerSingle: ({ t, globalState, enqueueNext, onTitleComplete }) => {
        const duckPlayerStep = /** @type {import('../../types').DuckPlayerSingleStep} */ (globalState.stepDefinitions.duckPlayerSingle);
        const isAdFree = duckPlayerStep.variant === 'ad-free';

        return {
            topBubble: {
                content: (
                    <StepHeader
                        title={isAdFree ? t('duckPlayer_adFree_title') : t('duckPlayer_v4_title', { newline: '\n' })}
                        subtitle={
                            isAdFree ? t('duckPlayer_adFree_subtitle', { newline: ' ' }) : t('duckPlayer_v4_subtitle', { newline: '\n' })
                        }
                        onTitleComplete={onTitleComplete}
                    />
                ),
            },
            bottomBubble: { content: <DuckPlayerContent isAdFree={isAdFree} advance={enqueueNext} /> },
            showProgress: true,
        };
    },
    customize: ({ t, globalState, enqueueNext, dismiss, onTitleComplete, updateSystemValue }) => {
        const { activeStep, activeRow } = globalState;

        return {
            topBubble: {
                content: (
                    <StepHeader title={t('customize_title_v3')} subtitle={t('customize_subtitle_v3')} onTitleComplete={onTitleComplete} />
                ),
            },
            bottomBubble: { content: <SettingsContent advance={enqueueNext} dismiss={dismiss} updateSystemValue={updateSystemValue} /> },
            showProgress: true,
            bounceKey: `${activeStep}-${activeRow}`,
        };
    },
    // Only shown when native sends two or more reasons in `init.paths.downloadReason`.
    downloadReason: ({ t, enqueueNext, onTitleComplete, chooseDownloadReason }) => {
        return {
            topBubble: {
                content: (
                    <StepHeader
                        title={t('downloadReason_title')}
                        subtitle={t('downloadReason_subtitle')}
                        onTitleComplete={onTitleComplete}
                    />
                ),
                tail: 'right',
            },
            bottomBubble: {
                content: <DownloadReasonContent chooseDownloadReason={chooseDownloadReason} advance={enqueueNext} />,
            },
        };
    },
    topSitesPicker: ({ t, globalState, addFavorites, enqueueNext, dismiss, onTitleComplete }) => {
        const { order, activeStep } = globalState;
        const step = /** @type {import('../../types').TopSitesPickerStep} */ (globalState.step);
        const isLastStep = order[order.length - 1] === activeStep;
        return {
            topBubble: {
                content: (
                    <StepHeader
                        title={t('topSitesPicker_title')}
                        subtitle={t('topSitesPicker_subtitle')}
                        onTitleComplete={onTitleComplete}
                    />
                ),
            },
            bottomBubble: {
                content: <TopSitesPickerContent step={step} addFavorites={addFavorites} advance={isLastStep ? dismiss : enqueueNext} />,
            },
            showProgress: true,
            bubbleWidth: 'topSitesPicker',
        };
    },
    addressBarMode: ({ t, globalState, enqueueNext, dismiss, onTitleComplete, updateSystemValue }) => {
        const { order, activeStep } = globalState;
        // Read from `order`, which config updates keep current, like `SettingsContent` does.
        const isLastStep = order[order.length - 1] === activeStep;
        return {
            topBubble: {
                content: <StepHeader title={t('addressBarMode_title')} onTitleComplete={onTitleComplete} />,
            },
            bottomBubble: {
                content: (
                    <AddressBarContent dismiss={dismiss} advance={isLastStep ? null : enqueueNext} updateSystemValue={updateSystemValue} />
                ),
            },
            showProgress: true,
        };
    },
    newTabMode: ({ t, enqueueNext, onTitleComplete, setSetting }) => ({
        topBubble: {
            content: <StepHeader title={t('newTabMode_title')} subtitle={t('newTabMode_subtitle')} onTitleComplete={onTitleComplete} />,
            tail: 'right',
        },
        bottomBubble: {
            content: (
                <ChoiceContent
                    illustration={<NewTabModeIllustration />}
                    declineLabel={t('newTabMode_notNow')}
                    acceptLabel={t('newTabMode_openWithAiChat')}
                    choose={(enabled) => {
                        setSetting('setNewTabOpensDuckAi', enabled);
                        enqueueNext();
                    }}
                />
            ),
        },
        showProgress: true,
    }),
    keepDuckAI: ({ t, enqueueNext, onTitleComplete, setSetting }) => ({
        topBubble: {
            content: <StepHeader title={t('keepDuckAI_title')} subtitle={t('keepDuckAI_subtitle')} onTitleComplete={onTitleComplete} />,
            tail: 'right',
        },
        bottomBubble: {
            content: (
                <ChoiceContent
                    illustration={<DuckAIModelsIllustration />}
                    declineLabel={t('keepDuckAI_keepOff')}
                    acceptLabel={t('keepDuckAI_turnOn')}
                    choose={(enabled) => {
                        setSetting('setDuckAiEnabled', enabled);
                        enqueueNext();
                    }}
                />
            ),
        },
        showProgress: true,
    }),
    // Only shown to clients that list it in `init.steps`.
    searchOrChat: ({ t, globalState, submitQuery, onTitleComplete }) => {
        const variant = searchOrChatVariant(globalState);
        const title = {
            searchOnly: t('searchOrChat_searchOnly_title'),
            searchAndDuckAi: t('searchOrChat_title'),
            duckAiOnly: t('searchOrChat_duckAiOnly_title'),
        }[variant];
        return {
            topBubble: {
                content: <StepHeader title={title} onTitleComplete={onTitleComplete} />,
            },
            bottomBubble: {
                content: <SearchOrChatContent variant={variant} submitQuery={submitQuery} />,
            },
        };
    },
};

/** @type {Record<import('../../../types/onboarding.ts').SearchOrChatMode['mode'], import('../../types').SearchOrChatVariant>} */
const VARIANT_FOR_MODE = { search: 'searchOnly', both: 'searchAndDuckAi', duckAi: 'duckAiOnly' };

/**
 * The segmented flow asks native which version to show. Without its answer,
 * "Search Only" on addressBarMode leaves Duck.ai out, and if that step wasn't shown, both are offered.
 *
 * @param {import('../../types').GlobalState} globalState
 * @returns {import('../../types').SearchOrChatVariant}
 */
function searchOrChatVariant({ stepData, values }) {
    if (stepData.searchOrChat) return VARIANT_FOR_MODE[stepData.searchOrChat.mode];
    return values['address-bar-mode']?.enabled === false ? 'searchOnly' : 'searchAndDuckAi';
}

/** @type {import('../../types').StepDefinitions} */
export const stepDefinitions = {
    welcome: {
        id: 'welcome',
        kind: 'info',
    },
    getStarted: {
        id: 'getStarted',
        kind: 'info',
    },
    makeDefaultSingle: {
        id: 'makeDefaultSingle',
        kind: 'settings',
        rows: ['default-browser'],
    },
    systemSettings: {
        id: 'systemSettings',
        kind: 'settings',
        rows: ['dock', 'import'],
    },
    duckPlayerSingle: {
        id: 'duckPlayerSingle',
        kind: 'info',
    },
    customize: {
        id: 'customize',
        kind: 'settings',
        rows: ['bookmarks', 'session-restore', 'home-shortcut'],
    },
    addressBarMode: {
        id: 'addressBarMode',
        kind: 'info',
    },
    searchOrChat: {
        id: 'searchOrChat',
        kind: 'info',
    },
    downloadReason: {
        id: 'downloadReason',
        kind: 'info',
    },
    aiModel: {
        id: 'aiModel',
        kind: 'info',
    },
    aiSearchSettings: {
        id: 'aiSearchSettings',
        kind: 'info',
    },
    adBlocking: {
        id: 'adBlocking',
        kind: 'info',
    },
    keepDuckAI: {
        id: 'keepDuckAI',
        kind: 'info',
    },
    newTabMode: {
        id: 'newTabMode',
        kind: 'info',
    },
    topSitesPicker: {
        id: 'topSitesPicker',
        kind: 'info',
        // Gmail and Outlook use the hosts their short domains redirect to, so they match imported favorites
        sites: [
            { id: 'gmail', url: 'https://mail.google.com', title: 'Gmail', section: 'email' },
            { id: 'outlook', url: 'https://outlook.live.com', title: 'Outlook', section: 'email' },
            { id: 'yahooMail', url: 'https://login.yahoo.com', title: 'Yahoo Mail', section: 'email' },
            { id: 'youtube', url: 'https://www.youtube.com', title: 'YouTube', section: 'popular' },
            { id: 'reddit', url: 'https://www.reddit.com', title: 'Reddit', section: 'popular' },
            { id: 'facebook', url: 'https://www.facebook.com', title: 'Facebook', section: 'popular' },
            { id: 'netflix', url: 'https://www.netflix.com', title: 'Netflix', section: 'popular' },
            {
                id: 'wikipedia',
                url: 'https://en.wikipedia.org',
                urlTemplate: 'https://{locale}.wikipedia.org',
                title: 'Wikipedia',
                section: 'popular',
            },
            {
                id: 'amazon',
                url: 'https://www.amazon.com',
                urlByRegion: {
                    CA: 'https://www.amazon.ca',
                    MX: 'https://www.amazon.com.mx',
                    BR: 'https://www.amazon.com.br',
                    GB: 'https://www.amazon.co.uk',
                    IE: 'https://www.amazon.ie',
                    DE: 'https://www.amazon.de',
                    AT: 'https://www.amazon.de',
                    CH: 'https://www.amazon.de',
                    FR: 'https://www.amazon.fr',
                    IT: 'https://www.amazon.it',
                    ES: 'https://www.amazon.es',
                    PT: 'https://www.amazon.es',
                    NL: 'https://www.amazon.nl',
                    BE: 'https://www.amazon.com.be',
                    SE: 'https://www.amazon.se',
                    PL: 'https://www.amazon.pl',
                    TR: 'https://www.amazon.com.tr',
                    IN: 'https://www.amazon.in',
                    JP: 'https://www.amazon.co.jp',
                    SG: 'https://www.amazon.sg',
                    AU: 'https://www.amazon.com.au',
                    NZ: 'https://www.amazon.com.au',
                    AE: 'https://www.amazon.ae',
                    SA: 'https://www.amazon.sa',
                },
                title: 'Amazon',
                section: 'popular',
            },
        ],
        existingFavorites: [],
    },
};

/** The address bar preview from addressBarMode, with both search and Duck.ai shown. */
function NewTabModeIllustration() {
    const { isDarkMode } = useEnv();
    return <AddressBarPreview isReduced={false} isDarkMode={isDarkMode} selected="chat" />;
}
