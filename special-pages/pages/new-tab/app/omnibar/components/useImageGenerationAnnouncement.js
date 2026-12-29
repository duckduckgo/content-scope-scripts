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
    const { setImageGenerationActive, announcedImageGeneration } = useContext(OmnibarContext);
    const tabModelId = useTabModelId();
    return useCallback(
        (active) => {
            const modelId = active ? tabModelId : undefined;
            announcedImageGeneration.current = active ? { modelId } : null;
            setImageGenerationActive(active, modelId);
        },
        [setImageGenerationActive, announcedImageGeneration, tabModelId],
    );
}

/**
 * Keeps native in step with Create Image when no toggle announced it: it's turned off when config takes the tool
 * away, and with per-tab picks the shown tab's model is sent again when it differs from the one native last heard.
 */
export function useAnnounceImageGenerationForShownTab() {
    const { state, setImageGenerationActive, announcedImageGeneration } = useContext(OmnibarContext);
    const { keptPerTab } = useModelPick();
    const { imageGenerationActive } = useActiveTools();
    const tabModelId = useTabModelId();
    const createImageOn = state.config?.enableUpdatedCreateImage === true && imageGenerationActive;

    useEffect(() => {
        const announced = announcedImageGeneration.current;
        if (!createImageOn) {
            if (!announced) return;
            announcedImageGeneration.current = null;
            setImageGenerationActive(false);
            return;
        }
        if (!keptPerTab || announced?.modelId === tabModelId) return;
        announcedImageGeneration.current = { modelId: tabModelId };
        setImageGenerationActive(true, tabModelId);
    }, [createImageOn, keptPerTab, tabModelId, setImageGenerationActive, announcedImageGeneration]);
}
