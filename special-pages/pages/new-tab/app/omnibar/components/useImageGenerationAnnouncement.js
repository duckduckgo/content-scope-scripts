import { useCallback, useContext, useEffect } from 'preact/hooks';
import { OmnibarContext } from './OmnibarProvider';
import { useModelPick } from './TabModelPick.js';
import { useSelectedModel } from './useSelectedModel';
import { useActiveTools } from './chat-tools/useActiveTools';

/**
 * Tells native whether Create Image is on. With per-tab picks, turning it on names the tab's own model, from before
 * Create Image switched it, so native's notice describes this tab.
 * @returns {(active: boolean) => void}
 */
export function useSetImageGenerationActive() {
    const { setImageGenerationActive } = useContext(OmnibarContext);
    const { keptPerTab } = useModelPick();
    const { pickedModel } = useSelectedModel();
    const tabModelId = keptPerTab ? pickedModel?.id : undefined;
    return useCallback(
        (active) => setImageGenerationActive(active, active ? tabModelId : undefined),
        [setImageGenerationActive, tabModelId],
    );
}

/**
 * Create Image is one selection for every tab. With per-tab picks, while it stays on, native hears the shown tab's
 * model again whenever the tab or its pick changes.
 */
export function useAnnounceImageGenerationForShownTab() {
    const { state } = useContext(OmnibarContext);
    const { keptPerTab } = useModelPick();
    const { imageGenerationActive } = useActiveTools();
    const setImageGenerationActive = useSetImageGenerationActive();
    const announcesShownTab = keptPerTab && state.config?.enableUpdatedCreateImage === true && imageGenerationActive;

    useEffect(() => {
        if (announcesShownTab) setImageGenerationActive(true);
    }, [announcesShownTab, setImageGenerationActive]);
}
