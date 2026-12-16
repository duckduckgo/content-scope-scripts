import { useCallback, useContext, useEffect, useRef, useState } from 'preact/hooks';
import { usePlatformName } from '../../../../settings.provider';
import { OmnibarContext } from '../../OmnibarProvider';
import { TabAttachments } from '../../PersistentOmnibarValuesProvider';
import { base64ByteLength } from '../attachments/attachmentText.js';
import { MAX_FILE_SIZE_MB } from '../file-attachment/useFileAttachments.js';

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
    const { getOpenTabs, getTabContent, state } = useContext(OmnibarContext);
    const maxFileSizeMB = state.config?.attachmentLimits?.files?.maxFileSizeMB ?? MAX_FILE_SIZE_MB;
    const [attachedTabs, setAttachedTabs] = useStateWithLocalPersistence(tabId);
    const pending = useRef(/** @type {Map<string, { token: object, promise: Promise<AttachedTabEntry | null> }>} */ (new Map()));
    const selection = useRef({ version: 0 }).current;
    const [pendingCount, setPendingCount] = useState(0);
    const [tabReadError, setTabReadError] = useState(/** @type {{ id: 'pageRead' | 'pageFileTooLarge' } | null} */ (null));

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
            pending.current.delete(id);
            setPendingCount(pending.current.size);
            const content = response?.pageContext;
            const error = response?.error;
            const exceedsPlanLimit =
                content?.mimeType === 'application/pdf' &&
                typeof content.data === 'string' &&
                base64ByteLength(content.data) > maxFileSizeMB * 1024 * 1024;
            if (!content || error || exceedsPlanLimit) {
                setTabReadError({ id: error === 'fileTooLarge' || exceedsPlanLimit ? 'pageFileTooLarge' : 'pageRead' });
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

        return {
            pageContext: [...ready, ...completed.flatMap(({ entry }) => (entry ? [entry] : []))]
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
