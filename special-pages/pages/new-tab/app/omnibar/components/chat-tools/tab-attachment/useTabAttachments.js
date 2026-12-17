import { useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { OmnibarContext } from '../../OmnibarProvider';
import { TabAttachments } from '../../PersistentOmnibarValuesProvider';
import { OpenTabsContext } from './OpenTabsProvider';
import { ATTACHMENT_ERROR_DURATION } from '../attachments/attachmentErrors';

const { useStateWithLocalPersistence } = TabAttachments;

/**
 * @typedef {import('../../../../../types/new-tab.js').TabMetadata} TabMetadata
 * @typedef {import('../../../../../types/new-tab.js').PageContext} PageContext
 * @typedef {import('../file-attachment/useFileAttachments').FileError} FileError
 * @typedef {{ tabId: string, addedAtRelative: number }} AttachedTabEntry
 * @typedef {TabMetadata & { addedAtRelative: number, pdfData?: string }} AttachedTab `pdfData` is set once a PDF tab passes the file checks.
 * @typedef {'pageRead' | 'pageFileTooLarge'} TabReadError
 * @typedef {{ url: string, checksPdfs: boolean, promise: Promise<PageContext | null | undefined> }} TabRead
 * @typedef {{ validatePdf: (data: string) => Promise<FileError | null>, reportFileError: (error: FileError) => void }} PdfChecks
 */

/**
 * @param {string|null|undefined} tabId
 * @param {number} [maxTabs]
 * @param {PdfChecks | null} [pdfChecks] - when set, a PDF tab is checked and shown like a picked PDF file.
 */
export function useTabAttachments(tabId, maxTabs = Number.POSITIVE_INFINITY, pdfChecks = null) {
    const { getTabContent } = useContext(OmnibarContext);
    const { openTabs, hasFetched } = useContext(OpenTabsContext);
    const [attachedEntries, setAttachedEntries] = useStateWithLocalPersistence(tabId);
    const reads = useRef(/** @type {Map<string, TabRead>} */ (new Map())).current;
    const latestAttachedEntries = useRef(/** @type {AttachedTabEntry[] | null} */ (attachedEntries));
    latestAttachedEntries.current = attachedEntries;
    const openUrls = useRef(/** @type {Map<string, string>} */ (new Map()));
    openUrls.current = new Map(openTabs.map((tab) => [tab.tabId, tab.url]));
    const [tabReadError, setTabReadError] = useState(/** @type {{ id: TabReadError } | null} */ (null));
    const [shownTabReadError, markTabReadErrorVisible] = useState(/** @type {object | null} */ (null));
    const [pdfReads, setPdfReads] = useState(/** @type {Record<string, { url: string, data: string }>} */ ({}));
    const checksPdfs = pdfChecks !== null;

    /** @type {AttachedTab[]} */
    const attachedTabs = useMemo(() => {
        return attachedEntries.flatMap((entry) => {
            const tab = openTabs.find((tab) => tab.tabId === entry.tabId);
            if (!tab) return [];
            const pdf = pdfReads[tab.tabId];
            // A tab that navigated away from its PDF stays a webpage until its new read lands.
            const pdfData = checksPdfs && pdf?.url === tab.url ? pdf.data : undefined;
            return [{ ...tab, addedAtRelative: entry.addedAtRelative, pdfData }];
        });
    }, [attachedEntries, openTabs, pdfReads, checksPdfs]);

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

    /** @param {string} id */
    const readTab = async (id) => {
        try {
            return await getTabContent(id);
        } catch (err) {
            console.error('omnibar_getTabContent failed', err);
            return { pageContext: null };
        }
    };

    /** @param {string} id @param {string} url @returns {TabRead} */
    const ensureRead = (id, url) => {
        const existing = reads.get(id);
        // Re-read when PDF checks were switched on or off since this read, so its result matches what the UI counts.
        if (existing?.url === url && existing.checksPdfs === checksPdfs) return existing;

        const isStale = () =>
            reads.get(id) !== read ||
            openUrls.current.get(id) !== url ||
            !latestAttachedEntries.current?.some((entry) => entry.tabId === id);
        const detach = () => setAttachedEntries((prev) => prev.filter((entry) => entry.tabId !== id));

        /** @returns {TabRead['promise']} */
        const finishRead = async () => {
            const { pageContext, error } = await readTab(id);
            if (isStale()) return undefined;
            if (error !== 'fileTooLarge' && pageContext) {
                const { content, data, mimeType } = pageContext;
                if (pdfChecks && data && mimeType === 'application/pdf') {
                    const fileError = await pdfChecks.validatePdf(data);
                    if (isStale()) return undefined;
                    if (fileError) {
                        detach();
                        pdfChecks.reportFileError(fileError);
                        return null;
                    }
                    setPdfReads((prev) => ({ ...prev, [id]: { url, data } }));
                }
                if (content?.trim() || (data && mimeType)) return { ...pageContext, tabId: id };
            }

            detach();
            setTabReadError({ id: error === 'fileTooLarge' ? 'pageFileTooLarge' : 'pageRead' });
            return null;
        };
        /** @type {TabRead} */
        const read = { url, checksPdfs, promise: finishRead() };
        reads.set(id, read);
        return read;
    };

    // Drop the bytes of PDF tabs that are no longer attached.
    useLayoutEffect(() => {
        const visibleIds = new Set(attachedTabs.map((tab) => tab.tabId));
        setPdfReads((prev) => {
            const kept = Object.entries(prev).filter(([id]) => visibleIds.has(id));
            return kept.length === Object.keys(prev).length ? prev : Object.fromEntries(kept);
        });
    }, [attachedTabs]);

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

    /** @returns {Promise<{pageContext: PageContext[]} | null | undefined>} Null denotes a visible error or warning. */
    const getTabsForSubmission = async () => {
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
            if (pageContext.length === current.length) return { pageContext };
        }
        return undefined;
    };

    return {
        attachedTabs,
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
