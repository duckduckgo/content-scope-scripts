import { h, createContext } from 'preact';
import { useCallback, useContext, useEffect, useMemo, useState } from 'preact/hooks';
import { useSignal } from '@preact/signals';
import { OmnibarContext, useOmnibarService } from './OmnibarProvider.js';
import { useTabState } from '../../tabs/TabsProvider.js';
import { PersistentValue } from '../../tabs/PersistentValue.js';

/**
 * @typedef {import("../../../types/new-tab.js").OmnibarConfig["mode"]} Mode
 * @typedef {import("../../../types/new-tab.js").TabMetadata} TabMetadata
 * @typedef {import("./chat-tools/file-attachment/useFileAttachments.js").AttachedFile} AttachedFile
 * @typedef {import("./chat-tools/image-attachment/useImageAttachments.js").AttachedImage} AttachedImage
 * @typedef {import("./chat-tools/tab-attachment/useTabAttachments.js").AttachedTabEntry} AttachedTabEntry
 * @typedef {import("./chat-tools/text-pasted/useTextPasted.js").AttachedTextPasted} AttachedTextPasted
 * @typedef {import("./modelPick.js").ModelPick} ModelPick
 * @typedef {import("../../../types/new-tab.js").PromptSuggestionSet} PromptSuggestionSet
 */

const TextInputContext = createContext(/** @type {PersistentValue<string>|null} */ (null));
const ModeContext = createContext(/** @type {PersistentValue<Mode>|null} */ (null));

/**
 * @param {object} props
 * @param {import('preact').ComponentChildren} props.children
 */
export function PersistentTextInputProvider({ children }) {
    const [value] = useState(() => /** @type {PersistentValue<string>} */ (new PersistentValue()));
    const { all } = useTabState();
    useEffect(() => {
        return all.subscribe((tabIds) => {
            value?.prune({ preserve: tabIds });
        });
    }, [all, value]);
    return <TextInputContext.Provider value={value}>{children}</TextInputContext.Provider>;
}

/**
 * @param {object} props
 * @param {import('preact').ComponentChildren} props.children
 */
export function PersistentModeProvider({ children }) {
    const [value] = useState(() => /** @type {PersistentValue<Mode>} */ (new PersistentValue()));
    const { all } = useTabState();
    useEffect(() => {
        return all.subscribe((tabIds) => {
            value?.prune({ preserve: tabIds });
        });
    }, [all, value]);
    return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

/**
 * @template T
 * @typedef {object} PersistentList
 * @property {(props: { children: import('preact').ComponentChildren }) => import('preact').VNode} Provider
 * @property {(tabId: string|null|undefined) => readonly [T[], (next: T[] | ((prev: T[]) => T[])) => void]} useStateWithLocalPersistence
 */

/**
 * @template T
 * @param {boolean} [sharedWrites] - Keep writes from an earlier mount visible after a tab switch.
 * @returns {PersistentList<T>}
 */
function createPersistentList(sharedWrites = false) {
    const Context = createContext(
        /** @type {{ store: PersistentValue<T[]>, revision: import('@preact/signals').Signal<number> }|null} */ (null),
    );

    /** @param {{ children: import('preact').ComponentChildren }} props */
    function Provider({ children }) {
        const [store] = useState(() => /** @type {PersistentValue<T[]>} */ (new PersistentValue()));
        const revision = useSignal(0);
        const context = useMemo(() => ({ store, revision }), [store, revision]);
        const { all } = useTabState();
        useEffect(() => {
            return all.subscribe((tabIds) => store.prune({ preserve: tabIds }));
        }, [all, store]);

        return <Context.Provider value={context}>{children}</Context.Provider>;
    }

    /** @param {string|null|undefined} tabId */
    function useStateWithLocalPersistence(tabId) {
        const context = useContext(Context);
        const store = context?.store;
        const revision = context?.revision;
        const { all } = useTabState();
        const [items, setItems] = useState(() => store?.byId(tabId) ?? []);
        const shared = sharedWrites && store && revision && tabId;
        // Subscribe the current composer to writes from an earlier mount.
        useEffect(() => {
            if (!shared) return;
            return revision.subscribe(() => {
                const persisted = store.byId(tabId);
                if (persisted) setItems(persisted);
            });
        }, [revision, shared, store, tabId]);
        const setter = useCallback(
            /** @param {T[] | ((prev: T[]) => T[])} next */
            (next) => {
                if (shared) {
                    // An asynchronous inspection may finish after this composer has unmounted.
                    if (!all.peek().includes(tabId)) return;
                    const previous = store.byId(tabId) ?? [];
                    const value = typeof next === 'function' ? next(previous) : next;
                    if (value !== previous) {
                        store.update({ id: tabId, value });
                        revision.value = revision.peek() + 1;
                    }
                    return;
                }
                setItems((prev) => {
                    const value = typeof next === 'function' ? /** @type {(prev: T[]) => T[]} */ (next)(prev) : next;
                    if (tabId) store?.update({ id: tabId, value });
                    return value;
                });
            },
            [all, revision, shared, store, tabId],
        );
        return /** @type {const} */ ([items, setter]);
    }

    return { Provider, useStateWithLocalPersistence };
}

/**
 * Per-tab state that survives Omnibar unmounts.
 * @template T
 * @param {T} fallback - the value for a tab that has none yet
 */
function createPersistentState(fallback) {
    /** @typedef {{ store: PersistentValue<T>, renderedVersion: number, clearAll: () => void }} PersistentState */
    const Context = createContext(/** @type {PersistentState|null} */ (null));

    /** @param {{ children: import('preact').ComponentChildren }} props */
    function Provider({ children }) {
        const [store] = useState(() => /** @type {PersistentValue<T>} */ (new PersistentValue()));
        // Mirrors `store.version` only to re-render consumers after a clear.
        const [renderedVersion, setRenderedVersion] = useState(store.version);
        const { all } = useTabState();
        useEffect(() => {
            return all.subscribe((tabIds) => store.prune({ preserve: tabIds }));
        }, [all, store]);
        const clearAll = useCallback(() => {
            store.clear();
            setRenderedVersion(store.version);
        }, [store]);
        const value = useMemo(() => ({ store, renderedVersion, clearAll }), [store, renderedVersion, clearAll]);

        return <Context.Provider value={value}>{children}</Context.Provider>;
    }

    /** @param {string|null|undefined} tabId */
    function useStateWithLocalPersistence(tabId) {
        const persisted = useContext(Context);
        const store = persisted?.store;
        const [state, setState] = useState(() => ({ version: store?.version ?? 0, value: store?.byId(tabId) ?? fallback }));
        const setter = useCallback(
            /** @param {T} next */
            (next) => {
                if (tabId) store?.update({ id: tabId, value: next });
                setState({ version: store?.version ?? 0, value: next });
            },
            [store, tabId],
        );
        // A value set before the latest `clearAll` is gone, including on the tab that is showing.
        const value = state.version === (store?.version ?? 0) ? state.value : fallback;
        return /** @type {const} */ ([value, setter]);
    }

    /** Returns a function that forgets every tab's value. */
    function useClearAll() {
        const clearAll = useContext(Context)?.clearAll;
        return useCallback(() => clearAll?.(), [clearAll]);
    }

    return { Provider, useStateWithLocalPersistence, useClearAll };
}

// Per-NTP-tab persisted lists, each with its own Provider + `useStateWithLocalPersistence` hook.
export const TabAttachments = /** @type {() => PersistentList<AttachedTabEntry>} */ (createPersistentList)();
export const FileAttachments = /** @type {(sharedWrites: boolean) => PersistentList<AttachedFile>} */ (createPersistentList)(true);
export const ImageAttachments = /** @type {() => PersistentList<AttachedImage>} */ (createPersistentList)();
export const TextPastedAttachments = /** @type {() => PersistentList<AttachedTextPasted>} */ (createPersistentList)();
// Single source of truth for open-tab metadata; tab chips and the pickers derive from this.
export const OpenTabsList = /** @type {() => PersistentList<TabMetadata>} */ (createPersistentList)();
export const AttachmentPrivacyGrant = createPersistentState(false);
export const ModelPicks = createPersistentState(/** @type {ModelPick | null} */ (null));
/** The chip whose text is in the composer; it stays the origin through edits until the input is cleared. */
export const ContextualPromptOrigins = createPersistentState(/** @type {{ set: PromptSuggestionSet, id: string } | null} */ (null));

/**
 * A normal set-state, but with values recorded. Must be used when the Omnibar Service is ready
 * @param {string|null|undefined} tabId
 */
export function useQueryWithLocalPersistence(tabId) {
    const terms = useContext(TextInputContext);

    invariant(
        useContext(OmnibarContext).state.status === 'ready',
        'Cannot use `useQueryWithLocalPersistence` without Omnibar Service being ready.',
    );

    const [query, setQuery] = useState(() => terms?.byId(tabId) || '');

    /** @type {(term: string) => void} */
    const setter = useCallback(
        (term) => {
            if (tabId) {
                terms?.update({ id: tabId, value: term });
            }
            setQuery(term);
        },
        [tabId, terms],
    );

    return /** @type {const} */ ([query, setter]);
}

/**
 * Sets and remembers the 'mode' for many tabs. Mode doesn't update dynamically with config changes
 * and that's why we use the name 'defaultMode'.
 *
 * Each new tab that's opened adopts the most recent 'mode' value that was persisted in the browser.
 *
 * @param {string|null|undefined} tabId
 * @param {Mode} defaultMode - what to apply for a newly created tab
 * @return {Mode}
 */
export function useModeWithLocalPersistence(tabId, defaultMode) {
    const values = useContext(ModeContext);

    const [mode, setState] = useState(() => {
        const prev = values?.byId(tabId);
        if (prev) return prev;
        if (tabId && defaultMode) {
            values?.update({ id: tabId, value: defaultMode });
        }
        return defaultMode;
    });

    invariant(
        useContext(OmnibarContext).state.status === 'ready',
        'Cannot use `useQueryWithPersistence` without Omnibar Service being ready.',
    );

    const service = useOmnibarService();

    useEffect(() => {
        if (!service) return;
        return service.onConfig((v) => {
            if (!tabId) return;

            // when manually updated, record and apply to the current tab
            if (v.source === 'manual') {
                values?.update({ id: tabId, value: v.data.mode });
                setState(v.data.mode);
            }

            // subscription events should NOT override the current tab's mode —
            // the user may be actively interacting with this tab in another window.
            // The global config.mode (in OmnibarProvider) still updates so new tabs
            // pick up the latest default.

            // when `enableAi` is false, we reset ALL tabs to 'search'
            if (v.data.enableAi === false) {
                values?.updateAll({ value: 'search' });
                setState('search');
            }
        });
    }, [service, tabId, values, defaultMode]);

    return mode;
}

/**
 * @param {unknown} condition
 * @param {string} [message]
 * @return {asserts condition}
 */
export function invariant(condition, message) {
    if (condition) return;
    if (message) throw new Error('Invariant failed: ' + message);
    throw new Error('Invariant failed');
}
