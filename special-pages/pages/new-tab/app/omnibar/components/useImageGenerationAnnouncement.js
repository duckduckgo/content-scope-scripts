import { useCallback, useContext, useEffect } from 'preact/hooks';
import { OmnibarContext } from './OmnibarProvider';
import { useModelPick } from './TabModelPick.js';
import { useSelectedModel } from './useSelectedModel';
import { useActiveTools } from './chat-tools/useActiveTools';

/**
 * The shown tab's own model, from before Create Image switched it, when the page keeps picks per tab.
 * @returns {string | undefined}
 */
function useTabModelId() {
    const { keptPerTab } = useModelPick();
    const { pickedModel } = useSelectedModel();
    return keptPerTab ? pickedModel?.id : undefined;
}

/**
 * Tells native whether Create Image is on. With per-tab picks, turning it on names the tab's own model, so native's
 * notice describes this tab.
 * @returns {(active: boolean) => void}
 */
export function useSetImageGenerationActive() {
    const { setImageGenerationActive, imageGenerationModelId } = useContext(OmnibarContext);
    const tabModelId = useTabModelId();
    return useCallback(
        (active) => {
            const modelId = active ? tabModelId : undefined;
            imageGenerationModelId.current = active ? modelId : null;
            setImageGenerationActive(active, modelId);
        },
        [setImageGenerationActive, imageGenerationModelId, tabModelId],
    );
}

/**
 * Create Image is one selection for every tab. With per-tab picks, while it stays on, native hears the shown tab's
 * model again when it differs from the one native last heard.
 */
export function useAnnounceImageGenerationForShownTab() {
    const { state, setImageGenerationActive, imageGenerationModelId } = useContext(OmnibarContext);
    const { keptPerTab } = useModelPick();
    const { imageGenerationActive } = useActiveTools();
    const tabModelId = useTabModelId();
    const announcesShownTab = keptPerTab && state.config?.enableUpdatedCreateImage === true && imageGenerationActive;

    useEffect(() => {
        if (!announcesShownTab) {
            imageGenerationModelId.current = null;
            return;
        }
        if (imageGenerationModelId.current === tabModelId) return;
        imageGenerationModelId.current = tabModelId;
        setImageGenerationActive(true, tabModelId);
    }, [announcesShownTab, tabModelId, setImageGenerationActive, imageGenerationModelId]);
}
