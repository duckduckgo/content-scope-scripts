import { useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { OmnibarContext, useOmnibarService } from '../../OmnibarProvider';
import { TabAttachments } from '../../PersistentOmnibarValuesProvider';
import { OpenTabsContext } from './OpenTabsProvider';
import { base64ByteLength } from '../attachments/attachmentText.js';
import { inspectPdfAttachment } from '../file-attachment/inspectPdfAttachment.js';
import { MAX_FILES, MAX_FILE_SIZE_MB, MAX_PDF_PAGES } from '../file-attachment/useFileAttachments.js';
import { ATTACHMENT_ERROR_DURATION } from '../attachments/attachmentErrors';

const { useStateWithLocalPersistence } = TabAttachments;

/**
 * @typedef {import('../../../../../types/new-tab.js').TabMetadata} TabMetadata
 * @typedef {import('../../../../../types/new-tab.js').PageContext} PageContext
 * @typedef {{ tabId: string, addedAtRelative: number }} AttachedTabEntry
 * `pdfData` holds the bytes of a tab that shows a PDF, once its read passed the file checks.
 * @typedef {TabMetadata & { addedAtRelative: number, pdfData?: string }} AttachedTab
 * @typedef {'pageRead' | 'pageFileTooLarge' | NonNullable<Awaited<ReturnType<typeof inspectPdfAttachment>>>} TabReadError
 * @typedef {{ url: string, promise: Promise<PageContext | null | undefined> }} TabRead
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
    const reads = useRef(/** @type {Map<string, TabRead>} */ (new Map())).current;
    const latestAttachedEntries = useRef(/** @type {AttachedTabEntry[] | null} */ (attachedEntries));
    latestAttachedEntries.current = attachedEntries;
    const openUrls = useRef(/** @type {Map<string, string>} */ (new Map()));
    openUrls.current = new Map(openTabs.map((tab) => [tab.tabId, tab.url]));
    const pdfReads = useRef(/** @type {WeakMap<TabRead, string>} */ (new WeakMap())).current;
    const [, updatePdfCount] = useState(0);
    const [tabReadError, setTabReadError] = useState(/** @type {{ id: TabReadError } | null} */ (null));
    const [shownTabReadError, markTabReadErrorVisible] = useState(/** @type {object | null} */ (null));

    const attachedTabs = useMemo(() => {
        return attachedEntries.flatMap((entry) => {
            const tab = openTabs.find((tab) => tab.tabId === entry.tabId);
            return tab ? [{ ...tab, addedAtRelative: entry.addedAtRelative }] : [];
        });
    }, [attachedEntries, openTabs]);

    // Start the timer on first display and keep it running while the drawer is hidden.
    useLayoutEffect(() => {
        if (!tabReadError || tabReadError !== shownTabReadError) return;
        const timer = setTimeout(() => {
            setTabReadError((current) => (current === tabReadError ? null : current));
        }, ATTACHMENT_ERROR_DURATION);
        return () => clearTimeout(timer);
    }, [tabReadError, shownTabReadError]);

    useLayoutEffect(
        () => () => {
            latestAttachedEntries.current = null;
            reads.clear();
        },
        [reads],
    );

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
            if (!pageContext.content?.trim() && !(pageContext.data && pageContext.mimeType)) {
                return { pageContext: null, errorId: 'pageRead' };
            }
            return { pageContext };
        } catch (err) {
            console.error('omnibar_getTabContent failed', err);
            return { pageContext: null, errorId: 'pageRead' };
        }
    };

    /** @param {string} id @param {string} url @returns {TabRead} */
    const ensureRead = (id, url) => {
        const existing = reads.get(id);
        if (existing?.url === url) return existing;

        /** @returns {TabRead['promise']} */
        const finishRead = async () => {
            const result = await readTab(id);
            if (
                reads.get(id) !== read ||
                openUrls.current.get(id) !== url ||
                !latestAttachedEntries.current?.some((entry) => entry.tabId === id)
            ) {
                return undefined;
            }
            if (result.pageContext === null) {
                setAttachedEntries((prev) => prev.filter((entry) => entry.tabId !== id));
                setTabReadError({ id: result.errorId });
                return null;
            }
            if (isPdfPageContext(result.pageContext) && result.pageContext.data) {
                pdfReads.set(read, result.pageContext.data);
                updatePdfCount((revision) => revision + 1);
            }
            return { ...result.pageContext, tabId: id };
        };
        /** @type {TabRead} */
        const read = { url, promise: finishRead() };
        reads.set(id, read);
        return read;
    };

    // Persisted open tabs can be stale when the NTP remounts. Restore against the first fresh list.
    useLayoutEffect(() => {
        const visibleIds = new Set(attachedTabs.map((tab) => tab.tabId));
        for (const [id, { url }] of reads) {
            if (!visibleIds.has(id) || openUrls.current.get(id) !== url) reads.delete(id);
        }
        if (!hasFetched) return;
        for (const { tabId: id, url } of attachedTabs) {
            ensureRead(id, url);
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
     * @returns {Promise<{pageContext: PageContext[]} | null | undefined>} Null denotes a visible error or warning.
     */
    const getTabsForSubmission = async (fileCount) => {
        const orderedTabs = [...attachedTabs].sort((a, b) => a.addedAtRelative - b.addedAtRelative);
        while (latestAttachedEntries.current === attachedEntries) {
            const pending = orderedTabs.flatMap(({ tabId: id }) => {
                const url = openUrls.current.get(id);
                if (url === undefined) return [];
                const read = ensureRead(id, url);
                return [{ id, read }];
            });
            const results = await Promise.all(pending.map(async ({ id, read }) => ({ id, read, context: await read.promise })));
            if (results.some(({ context }) => context === null)) return null;
            if (latestAttachedEntries.current !== attachedEntries) return undefined;
            const current = results.filter(({ id }) => openUrls.current.has(id));
            if (current.length > maxTabs) return null;

            const pageContext = [];
            for (const { id, read, context } of current) {
                if (!context || reads.get(id) !== read || openUrls.current.get(id) !== read.url) break;
                pageContext.push(context);
            }
            // A tab navigated while we were reading. Retry against the current URL.
            if (pageContext.length !== current.length) continue;
            if (fileCount + pageContext.filter(isPdfPageContext).length > maxFiles) return null;
            return { pageContext };
        }
        return undefined;
    };

    /** @type {AttachedTab[]} */
    const attachedTabsWithPdfData = attachedTabs.map((tab) => {
        const read = reads.get(tab.tabId);
        const pdfData = read?.url === tab.url ? pdfReads.get(read) : undefined;
        return pdfData ? { ...tab, pdfData } : tab;
    });
    const pdfTabCount = attachedTabsWithPdfData.filter((tab) => tab.pdfData).length;

    return {
        attachedTabs: attachedTabsWithPdfData,
        pdfTabCount,
        isAttached,
        removeTab,
        toggleTab,
        clearAttachedTabs,
        getTabsForSubmission,
        tabReadError,
        markTabReadErrorVisible,
        tabLimitExceeded: attachedTabs.length > maxTabs,
        maxTabs,
    };
}
