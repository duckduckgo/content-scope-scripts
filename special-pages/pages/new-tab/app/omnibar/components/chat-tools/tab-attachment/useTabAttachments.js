import { useCallback, useContext, useEffect, useRef, useState } from 'preact/hooks';
import { usePlatformName } from '../../../../settings.provider';
import { OmnibarContext } from '../../OmnibarProvider';
import { TabAttachments } from '../../PersistentOmnibarValuesProvider';
import { base64ByteLength } from '../attachments/attachmentText.js';
import { inspectPdfAttachment } from '../file-attachment/inspectPdfAttachment.js';
import { MAX_FILES, MAX_FILE_SIZE_MB, MAX_PDF_PAGES } from '../file-attachment/useFileAttachments.js';

const { useStateWithLocalPersistence } = TabAttachments;

/**
 * @typedef {import('../../../../../types/new-tab.js').TabMetadata} TabMetadata
 * @typedef {import('../../../../../types/new-tab.js').PageContext} PageContext
 * @typedef {TabMetadata & { addedAtRelative: number }} AttachedTab
 * @typedef {AttachedTab & { pageContext: PageContext }} AttachedTabEntry
 * @typedef {'pageRead' | 'pageFileTooLarge' | NonNullable<Awaited<ReturnType<typeof inspectPdfAttachment>>>} TabReadError
 */

/** @param {PageContext} pageContext */
export function isPdfPageContext(pageContext) {
    return pageContext.mimeType === 'application/pdf';
}

/** @param {string|null|undefined} tabId @param {number} [maxTabs] */
export function useTabAttachments(tabId, maxTabs = Number.POSITIVE_INFINITY) {
    const removeClosedTabs = usePlatformName() === 'windows';
    const { getOpenTabs, getTabContent, state } = useContext(OmnibarContext);
    const fileLimits = state.config?.attachmentLimits?.files;
    const maxFileSizeMB = fileLimits?.maxFileSizeMB ?? MAX_FILE_SIZE_MB;
    const maxPagesPerFile = fileLimits?.maxPagesPerFile ?? MAX_PDF_PAGES;
    const maxFiles = fileLimits?.maxPerConversation ?? MAX_FILES;
    const [attachedTabs, setAttachedTabs] = useStateWithLocalPersistence(tabId);
    const pending = useRef(/** @type {Map<string, { token: object, promise: Promise<AttachedTabEntry | null> }>} */ (new Map()));
    const selection = useRef({ version: 0 }).current;
    const [pendingCount, setPendingCount] = useState(0);
    const [tabReadError, setTabReadError] = useState(/** @type {{ id: TabReadError } | null} */ (null));

    useEffect(() => {
        const reads = pending.current;
        return () => {
            reads.clear();
            selection.version++;
        };
    }, [selection]);

    const refreshOpenTabIds = useCallback(async () => {
        let response;
        try {
            response = await getOpenTabs();
        } catch (err) {
            console.error('omnibar_getOpenTabs failed', err);
            return;
        }
        const openIds = new Set((response.tabs ?? []).map((tab) => tab.tabId));
        for (const id of pending.current.keys()) {
            if (!openIds.has(id)) pending.current.delete(id);
        }
        setPendingCount(pending.current.size);
        setAttachedTabs((prev) => (prev.every((tab) => openIds.has(tab.tabId)) ? prev : prev.filter((tab) => openIds.has(tab.tabId))));
        return openIds;
    }, [getOpenTabs, setAttachedTabs]);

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
            let response;
            try {
                response = await getTabContent(id);
            } catch (err) {
                console.error('omnibar_getTabContent failed', err);
            }

            if (pending.current.get(id)?.token !== token) return null;
            const content = response?.pageContext;
            /** @type {TabReadError | null} */
            let rejection = response?.error === 'fileTooLarge' ? 'pageFileTooLarge' : null;
            if (!rejection && content && isPdfPageContext(content)) {
                if (!content.data) {
                    rejection = 'fileUnreadable';
                } else if (base64ByteLength(content.data) > maxFileSizeMB * 1024 * 1024) {
                    rejection = 'pageFileTooLarge';
                } else {
                    rejection = await inspectPdfAttachment(content.data, maxPagesPerFile);
                }
            }

            if (pending.current.get(id)?.token !== token) return null;
            pending.current.delete(id);
            setPendingCount(pending.current.size);
            if (!content || rejection) {
                setTabReadError({ id: rejection ?? 'pageRead' });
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
     * @param {number} fileCount Number of picked files included in this submission.
     * @returns {Promise<{pageContext: PageContext[]} | null>} Null aborts submission.
     */
    const getTabsForSubmission = async (fileCount) => {
        const version = selection.version;
        const reads = [...pending.current.entries()];
        const results = reads.length ? await Promise.all(reads.map(async ([id, { promise }]) => ({ id, entry: await promise }))) : [];
        const validateOpenTabs = removeClosedTabs && (attachedTabs.length > 0 || reads.length > 0);
        const openIds = validateOpenTabs ? await refreshOpenTabIds() : undefined;
        if (version !== selection.version) return null;
        if (validateOpenTabs && !openIds) {
            setTabReadError({ id: 'pageRead' });
            return null;
        }

        const ready = attachedTabs.filter((tab) => !openIds || openIds.has(tab.tabId));
        const completed = results.filter(({ id }) => !openIds || openIds.has(id));
        if (completed.some(({ entry }) => entry === null) || ready.length + completed.length > maxTabs) return null;

        const pageContext = [...ready, ...completed.flatMap(({ entry }) => (entry ? [entry] : []))]
            .sort((first, second) => first.addedAtRelative - second.addedAtRelative)
            .map((tab) => tab.pageContext);
        if (fileCount + pageContext.filter(isPdfPageContext).length > maxFiles) return null;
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
        pendingCount,
        tabLimitExceeded: attachedTabs.length > maxTabs,
        maxTabs,
    };
}
