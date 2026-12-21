import { createContext, h } from 'preact';
import { useCallback, useContext, useEffect, useReducer, useRef } from 'preact/hooks';
import { usePlatformName } from './shared/components/SettingsProvider.js';
import { awaitReply, prepareNextStep, stepRequestFor } from './step-requests.js';
import { mergeStepDefinition } from './v4/data/row-items.js';

/**
 * @typedef {import("./types.js").GlobalState} GlobalState
 * @typedef {import("./types.js").GlobalEvents} GlobalEvents
 */

export const GlobalContext = createContext(/** @type {GlobalState} */ ({}));
export const GlobalDispatch = createContext(/** @type {import("preact/hooks").Dispatch<GlobalEvents>} */ ({}));

/**
 * All application state is managed here.
 *
 * @param {GlobalState} state
 * @param {GlobalEvents} action
 * @return {GlobalState}
 */
export function reducer(state, action) {
    // console.group('reducer')
    // console.log('state', state)
    // console.log('action', action)
    // console.groupEnd()

    if (action.kind === 'config-update') {
        let nextStepDefs = state.stepDefinitions;
        if (action.stepDefinitions) {
            nextStepDefs = { ...state.stepDefinitions };
            for (const [key, value] of Object.entries(action.stepDefinitions)) {
                if (typeof value === 'object' && value !== null && nextStepDefs[key]) {
                    nextStepDefs[key] = mergeStepDefinition(nextStepDefs[key], value);
                } else {
                    nextStepDefs[key] = value;
                }
            }
        }
        let nextOrder = state.order;
        let nextReasonPaths = state.reasonPaths;
        if (action.exclude) {
            const exclude = action.exclude;
            // Keep the active step so advancing from it still finds the next one
            nextOrder = state.order.filter((id) => id === state.activeStep || !exclude.includes(id));
            // Paths keep it too, so they agree with the order on which step is active
            nextReasonPaths = Object.fromEntries(
                Object.entries(state.reasonPaths).map(([reason, steps]) => [
                    reason,
                    steps.filter((id) => id === state.activeStep || !exclude.includes(id)),
                ]),
            );
        }
        return {
            ...state,
            stepDefinitions: nextStepDefs,
            order: nextOrder,
            reasonPaths: nextReasonPaths,
            step: nextStepDefs[state.activeStep] ?? state.step,
        };
    }
    if (action.kind === 'preview-theme') {
        return { ...state, themeVariant: action.themeVariant };
    }
    switch (state.status.kind) {
        case 'idle': {
            switch (action.kind) {
                case 'update-system-value':
                case 'prepare-next': {
                    return { ...state, status: { kind: 'executing', action } };
                }
                case 'choose-download-reason': {
                    const path = state.reasonPaths[action.reason];
                    if (state.activeStep !== 'downloadReason' || !path) return state;
                    const order = [...state.order.slice(0, state.order.indexOf('downloadReason') + 1), ...path];
                    return { ...state, order, nextStep: path[0], downloadReason: action.reason };
                }
                case 'error-boundary': {
                    return { ...state, status: { kind: 'fatal', action } };
                }
                case 'title-complete': {
                    return {
                        ...state,
                        activeStepVisible: true,
                    };
                }
                case 'advance': {
                    const currentPageIndex = state.order.indexOf(state.activeStep);
                    const nextPageIndex = currentPageIndex + 1;
                    if (nextPageIndex < state.order.length) {
                        return {
                            ...state,
                            activeStep: state.order[nextPageIndex],
                            nextStep: state.order[nextPageIndex + 1],
                            activeRow: 0,
                            activeStepVisible: false,
                            exiting: false,
                            overlay: null,
                            step: state.stepDefinitions[state.order[nextPageIndex]],
                        };
                    }
                    return state;
                }
                case 'enqueue-next': {
                    return {
                        ...state,
                        exiting: true,
                    };
                }
                case 'show-overlay': {
                    return {
                        ...state,
                        overlay: action.overlay,
                    };
                }
                case 'dismiss-overlay': {
                    return {
                        ...state,
                        overlay: null,
                    };
                }
                default:
                    return state;
            }
        }
        case 'executing': {
            if (state.status.action.kind === 'prepare-next') {
                if (action.kind !== 'next-prepared') return state;
                return { ...applyPreparedNext(state, action), status: { kind: 'idle' } };
            }
            switch (action.kind) {
                case 'telemetry':
                    return state;
                case 'title-complete': {
                    return { ...state, activeStepVisible: true };
                }
                case 'exec-complete': {
                    if (state.step.kind === 'settings') {
                        // only advance to another row if we're updating the current item.
                        // this allows us to toggle items on/off even when the row is no longer the active one
                        const currentRow = state.step.rows[state.activeRow];
                        const isCurrent = currentRow === action.id;

                        /** @type {import('./types').SystemValueId} */
                        const systemValueId = action.id;

                        // skip Duck Player onboarding step when ad blocking is enabled
                        // note: there's no UI for disabling this setting, so we never need to re-insert duckPlayerSingle into order
                        const isAdBlockingSetting =
                            systemValueId === 'placebo-ad-blocking' ||
                            systemValueId === 'aggressive-ad-blocking' ||
                            systemValueId === 'youtube-ad-blocking';
                        const nextOrder =
                            isAdBlockingSetting && action.payload.enabled
                                ? state.order.filter((step) => step !== 'duckPlayerSingle')
                                : state.order;

                        /** @type {import('./types').UIValue} */
                        const nextUIState = isCurrent && action.payload.enabled ? 'accepted' : 'skipped';

                        return {
                            ...state,
                            status: { kind: 'idle' },
                            step: {
                                // bump the step (show the next row)
                                ...state.step,
                            },
                            order: nextOrder,
                            activeRow: isCurrent ? state.activeRow + 1 : state.activeRow,
                            values: {
                                ...state.values,
                                // store the updated value in global state
                                [systemValueId]: action.payload,
                            },
                            UIValues: {
                                ...state.UIValues,
                                // store the UI state, so we know if it was skipped or not
                                [systemValueId]: nextUIState,
                            },
                        };
                    }
                    // Handle exec-complete for 'info' kind steps (e.g., addressBarMode)
                    // These steps dispatch system values but don't need row advancement
                    if (state.step.kind === 'info') {
                        return {
                            ...state,
                            status: { kind: 'idle' },
                            values: {
                                ...state.values,
                                [action.id]: action.payload,
                            },
                        };
                    }
                    throw new Error('unimplemented');
                }
                case 'exec-error': {
                    return {
                        ...state,
                        status: { kind: 'idle', error: action.message },
                    };
                }
                default:
                    throw new Error('unhandled ' + action.kind);
            }
        }
    }
    return state;
}

/**
 * Drops the steps whose request skipped them, and keeps the answer for the step about to show.
 *
 * @param {GlobalState} state
 * @param {import('./types').NextPreparedEvent} action
 * @return {GlobalState}
 */
function applyPreparedNext(state, action) {
    const next = {
        ...state,
        order: state.order.filter((id) => !action.skipped.includes(id)),
        stepData: { ...state.stepData, ...action.data },
    };
    const existingFavorites = action.data.topSitesPicker?.existingFavorites;
    const topSitesPicker = state.stepDefinitions.topSitesPicker;
    if (!existingFavorites || topSitesPicker?.id !== 'topSitesPicker') return next;
    return {
        ...next,
        stepDefinitions: { ...state.stepDefinitions, topSitesPicker: { ...topSitesPicker, existingFavorites } },
    };
}

/**
 * Provides navigation functionality for the application.
 * @param {Object} props - The properties for the NavigationProvider component.
 * @param {import('./types').Step['id'][]} props.order - The order of screens to display
 * @param {import("preact").ComponentChild} props.children - The children components.
 * @param {import('./types').StepDefinitions} props.stepDefinitions -
 * @param {import("../src/index.js").OnboardingPage} props.messaging - The messaging object used for communication.
 * @param {import('./types').Step['id']} [props.firstPage]
 * @param {GlobalState['reasonPaths']} [props.reasonPaths]
 * @param {GlobalState['downloadReason']} [props.downloadReason]
 */
export function GlobalProvider({
    order,
    children,
    stepDefinitions,
    messaging,
    firstPage = 'welcome',
    reasonPaths = {},
    downloadReason = null,
}) {
    const [state, dispatch] = useReducer(reducer, {
        status: { kind: 'idle' },
        order,
        stepDefinitions,
        step: stepDefinitions[firstPage],
        activeStep: firstPage,
        nextStep: order[1],
        activeRow: 0,
        activeStepVisible: false,
        exiting: false,
        overlay: null,
        reasonPaths,
        downloadReason,
        stepData: {},
        themeVariant: null,
        values: {},
        UIValues: {
            dock: 'idle',
            import: 'idle',
            'default-browser': 'idle',
            bookmarks: 'idle',
            'session-restore': 'idle',
            'home-shortcut': 'idle',
            'placebo-ad-blocking': 'idle',
            'aggressive-ad-blocking': 'idle',
            'youtube-ad-blocking': 'idle',
            'address-bar-mode': 'idle',
            'dock-instructions': 'idle',
            'chrome-extension-install': 'idle',
            theme: 'idle',
        },
    });

    const platform = usePlatformName();
    // Config updates can arrive before Preact renders the new order, even in the same turn as a reply.
    const pendingExclusions = useRef(/** @type {Set<string> | null} */ (null));

    useEffect(() => {
        if (state.themeVariant) document.body.dataset.themeVariant = state.themeVariant;
    }, [state.themeVariant]);

    /**
     * Native handles each message in its own task, so two messages from one click can reach it out of order.
     * Choices native must apply first are requests; leaving the step waits for their replies.
     */
    const pendingReplies = useRef(/** @type {Promise<unknown>} */ (Promise.resolve()));

    const proxy = useCallback(
        (/** @type {GlobalEvents} */ msg) => {
            // Before the step leaving for the next one reports `next`, the page waits for native to apply the reason,
            // then asks the next step's request, if it has one.
            const reason = msg.kind === 'advance' && state.downloadReason && entersPath(state) ? state.downloadReason : null;
            const beforeLeaving = pendingReplies.current;
            const segmented = state.downloadReason !== null;
            const upcoming = nextStepId(state.order, state.activeStep);
            if (msg.kind === 'advance' && pendingExclusions.current) return;
            if (msg.kind === 'advance' && (reason || (upcoming && stepRequestFor(upcoming, segmented)))) {
                const excluded = new Set();
                pendingExclusions.current = excluded;
                dispatch({ kind: 'prepare-next' });
                const prepare = async () => {
                    try {
                        await beforeLeaving;
                        if (reason) await awaitReply('setDownloadReason', () => messaging.setDownloadReason({ reason }));
                        return await prepareNextStep({ order: state.order, from: state.activeStep, segmented, messaging, excluded });
                    } finally {
                        pendingExclusions.current = null;
                    }
                };
                prepare()
                    // eslint-disable-next-line promise/prefer-await-to-then
                    .then((prepared) => {
                        dispatch({ kind: 'next-prepared', ...prepared });
                        if (prepared.next === null) {
                            messaging.dismissToAddressBar();
                            return;
                        }
                        dispatch({ kind: 'advance' });
                        reportStepCompleted(state, /** @type {import('./types').Step['id']} */ (prepared.next), messaging);
                    })
                    // eslint-disable-next-line promise/prefer-await-to-then
                    .catch((e) => console.warn('preparing the next step failed', e));
                return;
            }

            /**
             * Regular global state updates
             */
            dispatch(msg);

            /**
             * Side effects that don't impact global state (advance to non-customize step, or other message kinds).
             */
            if (msg.kind === 'advance') {
                beforeLeaving
                    // eslint-disable-next-line promise/prefer-await-to-then
                    .then(() => reportStepCompleted(state, upcoming, messaging))
                    // eslint-disable-next-line promise/prefer-await-to-then
                    .catch((e) => console.warn('reporting the step failed', e));
            }
            if (msg.kind === 'show-overlay' && msg.overlay === 'dock-instructions') {
                messaging.telemetryEvent({ attributes: { name: 'dock_instructions_shown' } });
            }
            if (msg.kind === 'update-system-value' && !msg.payload.enabled && msg.current) {
                messaging.telemetryEvent({ attributes: { name: 'row_skipped', value: msg.id } });
            }
            if (msg.kind === 'update-system-value' && msg.payload.enabled && msg.current && state.step?.kind === 'settings') {
                messaging.telemetryEvent({ attributes: { name: 'row_completed', value: msg.id } });
            }
            if (msg.kind === 'telemetry') {
                messaging.telemetryEvent({ attributes: msg.attributes });
            }
            if (msg.kind === 'dismiss-to-settings') {
                messaging.dismissToSettings();
            }
            if (msg.kind === 'dismiss') {
                messaging.dismissToAddressBar();
            }
            if (msg.kind === 'submit-query') {
                messaging.submitQuery(msg.params);
            }
            if (msg.kind === 'add-favorites') {
                messaging.addFavorites(msg.params);
            }
            if (msg.kind === 'preview-theme') {
                messaging.setThemeVariant({ themeVariant: msg.themeVariant });
            }
            if (msg.kind === 'set-setting') {
                const sent = messaging[msg.method]({ enabled: msg.enabled });
                if (sent) pendingReplies.current = Promise.all([pendingReplies.current, awaitReply(msg.method, () => sent)]);
            }
            if (msg.kind === 'set-ai-model') {
                const { model } = msg;
                pendingReplies.current = Promise.all([
                    pendingReplies.current,
                    awaitReply('setAiModel', () => messaging.setAiModel({ model })),
                ]);
            }
            if (msg.kind === 'request-chrome-extension') {
                messaging.requestChromeExtensionInstall();
            }
            if (msg.kind === 'set-onboarding-install-options') {
                messaging.setOnboardingInstallOptions(msg.payload);
            }
        },
        [state, messaging],
    );

    useEffect(() => {
        const unsubscribe = messaging.onConfigUpdate((data) => {
            for (const id of data.exclude ?? []) pendingExclusions.current?.add(id);
            dispatch({
                kind: 'config-update',
                stepDefinitions: data.stepDefinitions,
                exclude: /** @type {import('./types.js').ConfigUpdateEvent['exclude']} */ (data.exclude),
            });
        });
        return unsubscribe;
    }, [messaging]);
    // handle *fatal* state (from error boundary)
    useEffect(() => {
        if (state.status.kind !== 'fatal') return;
        const { error } = state.status.action;
        messaging.reportPageException(error);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- workaround during eslint react rollout; consider removing and addressing deps
    }, [state.status.kind, messaging]);

    // handle 'update-system-value' messages from the UI
    useEffect(() => {
        if (state.status.kind !== 'executing') return;
        if (state.status.action.kind !== 'update-system-value') return;

        /** @type {import('./types').UpdateSystemValueEvent} */
        const action = state.status.action;

        handleSystemSettingUpdate(action, messaging, platform)
            // eslint-disable-next-line promise/prefer-await-to-then
            .then((/** @type {import('./types').SystemValue} */ payload) => {
                dispatch({
                    kind: 'exec-complete',
                    id: action.id,
                    payload,
                });
                // Fire row_shown for the next row if we just completed the active row
                if (state.step?.kind === 'settings') {
                    const currentRow = state.step.rows[state.activeRow];
                    if (currentRow === action.id) {
                        const nextRowId = state.step.rows[state.activeRow + 1];
                        if (nextRowId) {
                            messaging.telemetryEvent({ attributes: { name: 'row_shown', value: nextRowId } });
                        }
                    }
                }
            })
            // eslint-disable-next-line promise/prefer-await-to-then
            .catch((e) => {
                const message = e?.message || 'unknown error';
                dispatch({ kind: 'exec-error', id: action.id, message });
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps -- workaround during eslint react rollout; consider removing and addressing deps
    }, [state.status.kind, messaging]);

    return (
        <GlobalContext.Provider value={state}>
            <GlobalDispatch.Provider value={proxy}>{children}</GlobalDispatch.Provider>
        </GlobalContext.Provider>
    );
}

/**
 * @param {import('./types').Step['id'][]} order
 * @param {import('./types').Step['id']} activeStep
 * @returns {import('./types').Step['id'] | null}
 */
function nextStepId(order, activeStep) {
    return order[order.indexOf(activeStep) + 1] ?? null;
}

/**
 * True on the step whose Next enters the reason's path: the reason screen, or with a single reason,
 * the step before where the reason screen would have been.
 *
 * @param {GlobalState} state
 */
function entersPath(state) {
    const path = state.downloadReason ? (state.reasonPaths[state.downloadReason] ?? []) : [];
    const beforePath = state.order.filter((id) => !path.includes(id));
    return beforePath[beforePath.length - 1] === state.activeStep;
}

/**
 * @param {GlobalState} state
 * @param {import('./types').Step['id'] | null} next
 * @param {import("../src/index.js").OnboardingPage} messaging
 */
function reportStepCompleted(state, next, messaging) {
    messaging.stepCompleted({ id: state.activeStep, next });
    // Fire row_shown for the first row of the incoming settings step
    if (next) {
        const nextStepDef = state.stepDefinitions[next];
        if (nextStepDef?.kind === 'settings' && nextStepDef.rows[0]) {
            messaging.telemetryEvent({ attributes: { name: 'row_shown', value: nextStepDef.rows[0] } });
        }
    }
}

/**
 * A single place to handle all messages from the UI that update system settings.
 *
 * @param {import('./types').UpdateSystemValueEvent} action
 * @param {import("../src/index.js").OnboardingPage} messaging
 * @param {ImportMeta['platform']} platform
 */
async function handleSystemSettingUpdate(action, messaging, platform) {
    const { id, payload } = action;
    switch (id) {
        case 'bookmarks': {
            messaging.setBookmarksBar(payload);
            return payload;
        }
        case 'session-restore': {
            messaging.setSessionRestore(payload);
            return payload;
        }
        case 'home-shortcut': {
            messaging.setShowHomeButton(payload);
            return payload;
        }
        case 'theme': {
            // The row already sent its colours as previews
            return payload;
        }
        case 'placebo-ad-blocking':
        case 'aggressive-ad-blocking':
        case 'youtube-ad-blocking': {
            messaging.setAdBlocking(payload);
            return payload;
        }
        case 'address-bar-mode': {
            messaging.setDuckAiInAddressBar(payload);
            return payload;
        }
        case 'dock': {
            // if a users presses 'skip' and we remove from the dock, can it actually be un-done? (eg: placed back?)
            if (payload.enabled) {
                await messaging.requestDockOptIn();
                return { enabled: true };
            }
            break;
        }
        case 'import': {
            if (payload.enabled) {
                if (platform === 'macos') {
                    return await messaging.requestImport();
                }

                // enabled means we've launched a native UI, not that imports actually occurred
                // todo: can we support both? if a user presses cancel, should we detect and allow them to try again?
                await messaging.requestImport();
                return { enabled: true };
            }
            break;
        }
        case 'default-browser': {
            if (payload.enabled) {
                // enabled means we've launched a native UI, not that we actually agreed
                // todo: can we support both? if a user presses cancel, should we detect and allow them to try again?
                await messaging.requestSetAsDefault();
                return { enabled: true };
            }
            break;
        }
    }
    if ('value' in payload) {
        return { enabled: payload.enabled, value: payload.value };
    }
    return { enabled: payload.enabled };
}

export function useGlobalState() {
    return useContext(GlobalContext);
}

export function useGlobalDispatch() {
    return useContext(GlobalDispatch);
}
