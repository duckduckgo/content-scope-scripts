import { useCallback, useContext, useEffect, useRef, useState } from 'preact/hooks';
import { usePlatformName } from '../../../../settings.provider';
import { OmnibarContext } from '../../OmnibarProvider';
import { TabAttachments } from '../../PersistentOmnibarValuesProvider';
import { OpenTabsContext } from './OpenTabsProvider';

const { useStateWithLocalPersistence } = TabAttachments;

/**
 * @typedef {import('../../../../../types/new-tab.js').TabMetadata} TabMetadata
 * @typedef {import('../../../../../types/new-tab.js').PageContext} PageContext
 * @typedef {TabMetadata & { addedAtRelative: number }} AttachedTab
 * @typedef {AttachedTab & { pageContext: PageContext }} AttachedTabEntry
 */

/** @param {string|null|undefined} tabId @param {number} [maxTabs] */
export function useTabAttachments(tabId, maxTabs = Number.POSITIVE_INFINITY) {
    const removeClosedTabs = usePlatformName() === 'windows';
    const { refetchTabs } = useContext(OpenTabsContext);
    const { getTabContent } = useContext(OmnibarContext);
    const [attachedTabs, setAttachedTabs] = useStateWithLocalPersistence(tabId);
    const pending = useRef(/** @type {Map<string, { token: object, promise: Promise<PageContext | null> }>} */ (new Map()));
    const selection = useRef({ version: 0 }).current;
    const [pendingCount, setPendingCount] = useState(0);
    const [tabReadError, setTabReadError] = useState(/** @type {object | null} */ (null));

    useEffect(() => {
        if (!tabReadError) return;
        const timer = setTimeout(() => setTabReadError(null), 6000);
        return () => clearTimeout(timer);
    }, [tabReadError]);

    useEffect(() => {
        const reads = pending.current;
        return () => {
            reads.clear();
            selection.version++;
        };
    }, [selection]);

    const refreshOpenTabIds = useCallback(async () => {
        const tabs = await refetchTabs();
        if (!tabs) return;
        const openIds = new Set(tabs.map((tab) => tab.tabId));
        for (const id of pending.current.keys()) {
            if (!openIds.has(id)) pending.current.delete(id);
        }
        setPendingCount(pending.current.size);
        setAttachedTabs((prev) => (prev.every((tab) => openIds.has(tab.tabId)) ? prev : prev.filter((tab) => openIds.has(tab.tabId))));
        return openIds;
    }, [refetchTabs, setAttachedTabs]);

    const shouldTrackOpenTabs = removeClosedTabs && (attachedTabs.length > 0 || pendingCount > 0);
    useEffect(() => {
        if (!shouldTrackOpenTabs) return;
        let active = true;
        const refresh = async () => {
            if (document.visibilityState === 'visible') await refreshOpenTabIds();
            if (active) timer = setTimeout(refresh, 1000);
        };
        let timer = setTimeout(refresh, 1000);
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [shouldTrackOpenTabs, refreshOpenTabIds]);

    /** @param {string} id */
    const isAttached = (id) => pending.current.has(id) || attachedTabs.some((tab) => tab.tabId === id);

    /** @param {string} id */
    const removeTab = (id) => {
        selection.version++;
        pending.current.delete(id);
        setPendingCount(pending.current.size);
        setAttachedTabs((prev) => prev.filter((tab) => tab.tabId !== id));
    };

    /** @param {TabMetadata} tab */
    const toggleTab = (tab) => {
        const id = tab.tabId;
        if (isAttached(id)) {
            removeTab(id);
            return;
        }

        selection.version++;
        const addedAtRelative = performance.now();
        const token = {};
        const read = (async () => {
            // Register the read before handling a synchronous failure from the bridge.
            await Promise.resolve();
            let content;
            try {
                content = await getTabContent(id);
            } catch (err) {
                console.error('omnibar_getTabContent failed', err);
            }

            if (pending.current.get(id)?.token !== token) return null;
            pending.current.delete(id);
            setPendingCount(pending.current.size);
            if (!content) {
                setTabReadError({});
                return null;
            }
            const pageContext = { ...content, tabId: id };
            setAttachedTabs((prev) => [...prev, { ...tab, addedAtRelative, pageContext }]);
            return pageContext;
        })();
        pending.current.set(id, { token, promise: read });
        setPendingCount(pending.current.size);
    };

    const clearAttachedTabs = () => {
        selection.version++;
        pending.current.clear();
        setPendingCount(0);
        setAttachedTabs([]);
    };

    /**
     * Snapshot the selection when Send is pressed, and wait for its outstanding reads.
     * @returns {Promise<{pageContext: PageContext[]} | null>} Null aborts submission.
     */
    const getTabsForSubmission = async () => {
        const version = selection.version;
        const reads = [...pending.current.entries()];
        const results = reads.length ? await Promise.all(reads.map(async ([id, { promise }]) => ({ id, context: await promise }))) : [];
        const validateOpenTabs = removeClosedTabs && (attachedTabs.length > 0 || reads.length > 0);
        const openIds = validateOpenTabs ? await refreshOpenTabIds() : undefined;
        if (version !== selection.version) return null;
        if (validateOpenTabs && !openIds) {
            setTabReadError({});
            return null;
        }

        const ready = attachedTabs.filter((tab) => !openIds || openIds.has(tab.tabId));
        const completed = results.filter(({ id }) => !openIds || openIds.has(id));
        if (completed.some(({ context }) => context === null) || ready.length + completed.length > maxTabs) return null;

        return {
            pageContext: [...ready.map((tab) => tab.pageContext), ...completed.flatMap(({ context }) => (context ? [context] : []))],
        };
    };

    return {
        attachedTabs,
        isAttached,
        removeTab,
        toggleTab,
        clearAttachedTabs,
        getTabsForSubmission,
        tabReadError,
        pendingCount,
        tabLimitExceeded: attachedTabs.length > maxTabs,
        maxTabs,
    };
}
