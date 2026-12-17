import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { OmnibarContext } from '../../OmnibarProvider';
import { TabAttachments } from '../../PersistentOmnibarValuesProvider';
import { OpenTabsContext } from './OpenTabsProvider';

const { useStateWithLocalPersistence } = TabAttachments;

/**
 * @typedef {import('../../../../../types/new-tab.js').TabMetadata} TabMetadata
 * @typedef {import('../../../../../types/new-tab.js').PageContext} PageContext
 * @typedef {{ tabId: string, addedAtRelative: number }} AttachedTabEntry
 * @typedef {TabMetadata & { addedAtRelative: number }} AttachedTab
 * @typedef {{ status: 'ready', pageContext: PageContext } | { status: 'error' }} ReadResult
 * @typedef {{ status: 'loading', promise: Promise<ReadResult> } | ReadResult} TabRead
 */

/** @param {string|null|undefined} tabId @param {number} [maxTabs] */
export function useTabAttachments(tabId, maxTabs = Number.POSITIVE_INFINITY) {
    const { getTabContent } = useContext(OmnibarContext);
    const { openTabs } = useContext(OpenTabsContext);
    const [attachedEntries, setAttachedEntries] = useStateWithLocalPersistence(tabId);
    const reads = useRef(/** @type {Map<string, TabRead>} */ (new Map())).current;
    const selection = useRef({ version: 0 }).current;
    const openIds = useRef(/** @type {Set<string>} */ (new Set()));
    openIds.current = new Set(openTabs.map((tab) => tab.tabId));
    const [tabReadError, setTabReadError] = useState(/** @type {object | null} */ (null));

    const attachedTabs = useMemo(() => {
        return attachedEntries.flatMap((entry) => {
            const tab = openTabs.find((tab) => tab.tabId === entry.tabId);
            return tab ? [{ ...tab, addedAtRelative: entry.addedAtRelative }] : [];
        });
    }, [attachedEntries, openTabs]);

    useEffect(() => {
        if (!tabReadError) return;
        const timer = setTimeout(() => setTabReadError(null), 6000);
        return () => clearTimeout(timer);
    }, [tabReadError]);

    useEffect(() => {
        return () => {
            reads.clear();
            selection.version++;
        };
    }, [reads]);

    /** @param {string} id @returns {Promise<ReadResult>} */
    const readTab = async (id) => {
        try {
            const pageContext = await getTabContent(id);
            if (pageContext) return { status: 'ready', pageContext: { ...pageContext, tabId: id } };
        } catch (err) {
            console.error('omnibar_getTabContent failed', err);
        }
        return { status: 'error' };
    };

    /** @param {string} id */
    const startRead = (id) => {
        const finishRead = async () => {
            const result = await readTab(id);
            if (reads.get(id) !== read || !openIds.current.has(id)) return /** @type {const} */ ({ status: 'error' });
            reads.set(id, result);
            if (result.status === 'error') {
                setAttachedEntries((prev) => prev.filter((entry) => entry.tabId !== id));
                setTabReadError({});
            }
            return result;
        };
        const read = /** @type {const} */ ({ status: 'loading', promise: finishRead() });
        reads.set(id, read);
    };

    // Restore reads when an NTP draft remounts and discard state for closed or removed tabs.
    useLayoutEffect(() => {
        const visibleIds = new Set(attachedTabs.map((tab) => tab.tabId));
        for (const id of reads.keys()) {
            if (!visibleIds.has(id)) reads.delete(id);
        }
        for (const id of visibleIds) {
            if (!reads.has(id)) startRead(id);
        }
    });

    /** @param {string} id */
    const isAttached = (id) => attachedEntries.some((entry) => entry.tabId === id);

    /** @param {string} id */
    const removeTab = (id) => {
        selection.version++;
        reads.delete(id);
        setAttachedEntries((prev) => prev.filter((entry) => entry.tabId !== id));
    };

    /** @param {TabMetadata} tab */
    const toggleTab = ({ tabId: id }) => {
        if (reads.has(id) || isAttached(id)) {
            removeTab(id);
            return;
        }
        selection.version++;
        setAttachedEntries((prev) => [...prev, { tabId: id, addedAtRelative: performance.now() }]);
        startRead(id);
    };

    const clearAttachedTabs = () => {
        selection.version++;
        reads.clear();
        setAttachedEntries([]);
    };

    /** @returns {Promise<{pageContext: PageContext[]} | null>} Null aborts submission. */
    const getTabsForSubmission = async () => {
        const version = selection.version;
        const results = await Promise.all(
            [...attachedTabs]
                .sort((a, b) => a.addedAtRelative - b.addedAtRelative)
                .map(async ({ tabId: id }) => {
                    const read = reads.get(id);
                    const result = read?.status === 'loading' ? await read.promise : read;
                    return { id, result };
                }),
        );
        if (version !== selection.version) return null;
        const current = results.filter(({ id }) => openIds.current.has(id));
        if (current.length > maxTabs) return null;
        const pageContext = [];
        for (const { result } of current) {
            if (result?.status !== 'ready') return null;
            pageContext.push(result.pageContext);
        }
        return { pageContext };
    };

    return {
        attachedTabs,
        isAttached,
        removeTab,
        toggleTab,
        clearAttachedTabs,
        getTabsForSubmission,
        tabReadError,
        tabLimitExceeded: attachedTabs.length > maxTabs,
        maxTabs,
    };
}
