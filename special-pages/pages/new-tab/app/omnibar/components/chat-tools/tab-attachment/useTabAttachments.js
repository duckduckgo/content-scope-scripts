import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { OmnibarContext } from '../../OmnibarProvider';
import { TabAttachments } from '../../PersistentOmnibarValuesProvider';
import { OpenTabsContext } from './OpenTabsProvider';

const { useStateWithLocalPersistence } = TabAttachments;

/**
 * @typedef {import('../../../../../types/new-tab.js').TabMetadata} TabMetadata
 * @typedef {import('../../../../../types/new-tab.js').PageContext} PageContext
 * @typedef {{ tabId: string, addedAtRelative: number }} AttachedTabEntry
 * @typedef {TabMetadata & { addedAtRelative: number }} AttachedTab
 * @typedef {{ status: 'ready', pageContext: PageContext } | { status: 'error', id: TabReadError }} ReadResult
 * @typedef {'pageRead' | 'pageFileTooLarge'} TabReadError
 * @typedef {{ url: string } & ({ status: 'loading', promise: Promise<ReadResult> } | ReadResult)} TabRead
 */

/** @param {string|null|undefined} tabId @param {number} [maxTabs] */
export function useTabAttachments(tabId, maxTabs = Number.POSITIVE_INFINITY) {
    const { getTabContent } = useContext(OmnibarContext);
    const { openTabs, hasFetched } = useContext(OpenTabsContext);
    const [attachedEntries, setAttachedEntries] = useStateWithLocalPersistence(tabId);
    const reads = useRef(/** @type {Map<string, TabRead>} */ (new Map())).current;
    const selection = useRef(0);
    const openUrls = useRef(/** @type {Map<string, string>} */ (new Map()));
    openUrls.current = new Map(openTabs.map((tab) => [tab.tabId, tab.url]));
    const [tabReadError, setTabReadError] = useState(/** @type {{ id: TabReadError } | null} */ (null));

    const attachedTabs = useMemo(() => {
        return attachedEntries.flatMap((entry) => {
            const tab = openTabs.find((tab) => tab.tabId === entry.tabId);
            return tab ? [{ ...tab, addedAtRelative: entry.addedAtRelative }] : [];
        });
    }, [attachedEntries, openTabs]);

    const clearTabReadError = useCallback(
        /** @param {object} error */
        (error) => setTabReadError((current) => (current === error ? null : current)),
        [],
    );

    useEffect(() => () => reads.clear(), [reads]);

    /** @param {string} id @param {string} url @returns {Promise<ReadResult>} */
    const readTab = async (id, url) => {
        try {
            const { pageContext, error } = await getTabContent(id);
            if (error === 'fileTooLarge') return { status: 'error', id: 'pageFileTooLarge' };
            if (pageContext?.url === url) return { status: 'ready', pageContext: { ...pageContext, tabId: id } };
        } catch (err) {
            console.error('omnibar_getTabContent failed', err);
        }
        return { status: 'error', id: 'pageRead' };
    };

    /** @param {string} id @param {string} url */
    const startRead = (id, url) => {
        const finishRead = async () => {
            const result = await readTab(id, url);
            if (reads.get(id) !== read || openUrls.current.get(id) !== url)
                return /** @type {const} */ ({ status: 'error', id: 'pageRead' });
            reads.set(id, { ...result, url });
            if (result.status === 'error') {
                setAttachedEntries((prev) => prev.filter((entry) => entry.tabId !== id));
                setTabReadError({ id: result.id });
            }
            return result;
        };
        const read = /** @type {const} */ ({ status: 'loading', url, promise: finishRead() });
        reads.set(id, read);
        return read;
    };

    // Persisted open tabs can be stale when the NTP remounts. Restore against the first fresh list.
    useLayoutEffect(() => {
        if (!hasFetched) return;
        const visibleIds = new Set(attachedTabs.map((tab) => tab.tabId));
        for (const id of reads.keys()) {
            if (!visibleIds.has(id)) reads.delete(id);
        }
        for (const { tabId: id, url } of attachedTabs) {
            if (reads.get(id)?.url !== url) startRead(id, url);
        }
    });

    /** @param {string} id */
    const isAttached = (id) => attachedEntries.some((entry) => entry.tabId === id);

    /** @param {string} id */
    const removeTab = (id) => {
        selection.current++;
        reads.delete(id);
        setAttachedEntries((prev) => prev.filter((entry) => entry.tabId !== id));
    };

    /** @param {TabMetadata} tab */
    const toggleTab = ({ tabId: id, url }) => {
        if (reads.has(id) || isAttached(id)) {
            removeTab(id);
            return;
        }
        selection.current++;
        setAttachedEntries((prev) => [...prev, { tabId: id, addedAtRelative: performance.now() }]);
        startRead(id, url);
    };

    const clearAttachedTabs = () => {
        selection.current++;
        reads.clear();
        setAttachedEntries([]);
    };

    /** @returns {Promise<{pageContext: PageContext[]} | null>} Null aborts submission. */
    const getTabsForSubmission = async () => {
        const version = selection.current;
        const results = await Promise.all(
            [...attachedTabs]
                .sort((a, b) => a.addedAtRelative - b.addedAtRelative)
                .map(async ({ tabId: id, url }) => {
                    const cached = reads.get(id);
                    const read = cached?.url === url ? cached : hasFetched ? startRead(id, url) : undefined;
                    const result = read?.status === 'loading' ? await read.promise : read;
                    return { id, url, result };
                }),
        );
        if (version !== selection.current) return null;
        const current = results.filter(({ id }) => openUrls.current.has(id));
        if (current.length > maxTabs) return null;
        const pageContext = [];
        for (const { id, url, result } of current) {
            if (openUrls.current.get(id) !== url || result?.status !== 'ready') return null;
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
        clearTabReadError,
        tabLimitExceeded: attachedTabs.length > maxTabs,
        maxTabs,
    };
}
