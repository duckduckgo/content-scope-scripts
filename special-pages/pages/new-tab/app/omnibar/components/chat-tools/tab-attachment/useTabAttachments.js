import { useContext, useEffect, useRef, useState } from 'preact/hooks';
import { OmnibarContext } from '../../OmnibarProvider';
import { TabAttachments } from '../../PersistentOmnibarValuesProvider';

const { useStateWithLocalPersistence } = TabAttachments;

/**
 * @typedef {import('../../../../../types/new-tab.js').TabMetadata} TabMetadata
 * @typedef {import('../../../../../types/new-tab.js').PageContext} PageContext
 * @typedef {TabMetadata & { addedAtRelative: number }} AttachedTab
 * @typedef {AttachedTab & { pageContext: PageContext }} AttachedTabEntry
 */

/** @param {string|null|undefined} tabId @param {number} [maxTabs] */
export function useTabAttachments(tabId, maxTabs = Number.POSITIVE_INFINITY) {
    const { getTabContent } = useContext(OmnibarContext);
    const [attachedTabs, setAttachedTabs] = useStateWithLocalPersistence(tabId);
    const pending = useRef(/** @type {Map<string, { token: object, promise: Promise<AttachedTabEntry | null> }>} */ (new Map()));
    const selection = useRef({ version: 0 }).current;
    const [pendingCount, setPendingCount] = useState(0);
    const [tabReadError, setTabReadError] = useState(
        /** @type {{ id: 'pageRead' } | { id: 'pageFileTooLarge', maxFileSizeMB?: number } | null} */ (null),
    );

    useEffect(() => {
        const reads = pending.current;
        return () => {
            reads.clear();
            selection.version++;
        };
    }, [selection]);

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
            let response;
            try {
                response = await getTabContent(id);
            } catch (err) {
                console.error('omnibar_getTabContent failed', err);
            }

            if (pending.current.get(id)?.token !== token) return null;
            pending.current.delete(id);
            setPendingCount(pending.current.size);
            const { pageContext: content, error, maxFileSizeMB } = response ?? {};
            if (!content || error) {
                setTabReadError(error === 'fileTooLarge' ? { id: 'pageFileTooLarge', maxFileSizeMB } : { id: 'pageRead' });
                return null;
            }
            const entry = { ...tab, addedAtRelative, pageContext: { ...content, tabId: id } };
            setAttachedTabs((prev) => [...prev, entry]);
            return entry;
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
        const reads = [...pending.current.values()].map((entry) => entry.promise);
        const results = reads.length > 0 ? await Promise.all(reads) : [];
        if (version !== selection.version || results.some((context) => context === null)) return null;
        if (attachedTabs.length + results.length > maxTabs) return null;

        return {
            pageContext: [...attachedTabs, ...results.filter((entry) => entry !== null)]
                .sort((first, second) => first.addedAtRelative - second.addedAtRelative)
                .map((tab) => tab.pageContext),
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
