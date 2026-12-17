import { useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { OmnibarContext, useOmnibarService } from '../../OmnibarProvider';
import { TabAttachments } from '../../PersistentOmnibarValuesProvider';
import { OpenTabsContext } from './OpenTabsProvider';
import { base64ByteLength } from '../attachments/attachmentText.js';
import { inspectPdfAttachment } from '../file-attachment/inspectPdfAttachment.js';
import { MAX_FILES, MAX_FILE_SIZE_MB, MAX_PDF_PAGES } from '../file-attachment/useFileAttachments.js';

const { useStateWithLocalPersistence } = TabAttachments;

/**
 * @typedef {import('../../../../../types/new-tab.js').TabMetadata} TabMetadata
 * @typedef {import('../../../../../types/new-tab.js').PageContext} PageContext
 * @typedef {{ tabId: string, addedAtRelative: number }} AttachedTabEntry
 * @typedef {TabMetadata & { addedAtRelative: number }} AttachedTab
 * @typedef {'pageRead' | 'pageFileTooLarge' | NonNullable<Awaited<ReturnType<typeof inspectPdfAttachment>>>} TabReadError
 */

/** @param {PageContext} pageContext */
function isPdfPageContext(pageContext) {
    return pageContext.mimeType === 'application/pdf';
}

/** @param {string|null|undefined} tabId @param {number} [maxTabs] */
export function useTabAttachments(tabId, maxTabs = Number.POSITIVE_INFINITY) {
    const service = useOmnibarService();
    const { getTabContent, state } = useContext(OmnibarContext);
    const fileLimits = state.config?.attachmentLimits?.files;
    const maxFileSizeMB = fileLimits?.maxFileSizeMB ?? MAX_FILE_SIZE_MB;
    const maxPagesPerFile = fileLimits?.maxPagesPerFile ?? MAX_PDF_PAGES;
    const maxFiles = fileLimits?.maxPerConversation ?? MAX_FILES;
    const { openTabs, hasFetched } = useContext(OpenTabsContext);
    const [attachedEntries, setAttachedEntries] = useStateWithLocalPersistence(tabId);
    const reads = useRef(/** @type {Map<string, { url: string, promise: Promise<PageContext | null> }>} */ (new Map())).current;
    const latestAttachedEntries = useRef(attachedEntries);
    latestAttachedEntries.current = attachedEntries;
    const openUrls = useRef(/** @type {Map<string, string>} */ (new Map()));
    openUrls.current = new Map(openTabs.map((tab) => [tab.tabId, tab.url]));
    const pdfReads = useRef(new WeakSet()).current;
    const [, updatePdfCount] = useState(0);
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

    useLayoutEffect(() => () => reads.clear(), [reads]);

    /**
     * @param {string} id
     * @returns {Promise<{ pageContext: PageContext } | { pageContext: null, errorId: TabReadError }>}
     */
    const readTab = async (id) => {
        try {
            const { pageContext, error } = await getTabContent(id);
            if (error === 'fileTooLarge') return { pageContext: null, errorId: 'pageFileTooLarge' };
            if (!pageContext) return { pageContext: null, errorId: 'pageRead' };
            if (isPdfPageContext(pageContext)) {
                if (!pageContext.data) return { pageContext: null, errorId: 'fileUnreadable' };
                if (base64ByteLength(pageContext.data) > maxFileSizeMB * 1024 * 1024) {
                    return { pageContext: null, errorId: 'pageFileTooLarge' };
                }
                const rejection = await inspectPdfAttachment(pageContext.data, maxPagesPerFile, service);
                if (rejection) return { pageContext: null, errorId: rejection };
            }
            return { pageContext };
        } catch (err) {
            console.error('omnibar_getTabContent failed', err);
            return { pageContext: null, errorId: 'pageRead' };
        }
    };

    // Persisted open tabs can be stale when the NTP remounts. Restore against the first fresh list.
    useLayoutEffect(() => {
        if (!hasFetched) return;
        const visibleIds = new Set(attachedTabs.map((tab) => tab.tabId));
        for (const id of reads.keys()) {
            if (!visibleIds.has(id)) reads.delete(id);
        }
        for (const { tabId: id, url } of attachedTabs) {
            if (reads.get(id)?.url === url) continue;

            /** @returns {Promise<PageContext | null>} */
            const finishRead = async () => {
                const result = await readTab(id);
                if (reads.get(id) !== read) return null;
                if (result.pageContext === null) {
                    setAttachedEntries((prev) => prev.filter((entry) => entry.tabId !== id));
                    setTabReadError({ id: result.errorId });
                    return null;
                }
                if (isPdfPageContext(result.pageContext)) {
                    pdfReads.add(read);
                    updatePdfCount((revision) => revision + 1);
                }
                return { ...result.pageContext, tabId: id };
            };
            const read = { url, promise: finishRead() };
            reads.set(id, read);
        }
    });

    const isAttached = useCallback(
        /** @param {string} tabId */
        (tabId) => attachedEntries.some((entry) => entry.tabId === tabId),
        [attachedEntries],
    );

    const removeTab = useCallback(
        /** @param {string} tabId */
        (tabId) => {
            setAttachedEntries((prev) => prev.filter((entry) => entry.tabId !== tabId));
        },
        [setAttachedEntries],
    );

    const toggleTab = useCallback(
        /** @param {TabMetadata} tab */
        (tab) => {
            setAttachedEntries((prev) =>
                prev.some((entry) => entry.tabId === tab.tabId)
                    ? prev.filter((entry) => entry.tabId !== tab.tabId)
                    : [...prev, { tabId: tab.tabId, addedAtRelative: performance.now() }],
            );
        },
        [setAttachedEntries],
    );

    const clearAttachedTabs = useCallback(() => {
        setAttachedEntries([]);
    }, [setAttachedEntries]);

    /**
     * @param {number} fileCount Number of picked files included in this submission.
     * @returns {Promise<{pageContext: PageContext[]} | null>} Null aborts submission.
     */
    const getTabsForSubmission = async (fileCount) => {
        const results = await Promise.all(
            [...attachedTabs]
                .sort((a, b) => a.addedAtRelative - b.addedAtRelative)
                .map(async ({ tabId: id, url }) => {
                    const read = reads.get(id);
                    const context = read?.url === url ? await read.promise : null;
                    return { id, url, context };
                }),
        );
        if (latestAttachedEntries.current !== attachedEntries) return null;
        const current = results.filter(({ id }) => openUrls.current.has(id));
        if (current.length > maxTabs) return null;
        const pageContext = [];
        for (const { id, url, context } of current) {
            if (openUrls.current.get(id) !== url || !context) return null;
            pageContext.push(context);
        }
        if (fileCount + pageContext.filter(isPdfPageContext).length > maxFiles) return null;
        return { pageContext };
    };

    const pdfTabCount = attachedTabs.filter(({ tabId, url }) => {
        const read = reads.get(tabId);
        return read?.url === url && pdfReads.has(read);
    }).length;

    return {
        attachedTabs,
        pdfTabCount,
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
