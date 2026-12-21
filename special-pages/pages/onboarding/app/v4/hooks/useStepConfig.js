import { useContext } from 'preact/hooks';
import { GlobalContext, GlobalDispatch } from '../../global';
import { useTypedTranslation } from '../../types';
import { usePlatformName } from '../../shared/components/SettingsProvider';
import { stepsConfig } from '../data/data';
import { useMediaQuery } from '../../../../../shared/hooks/useMediaQuery.js';

/**
 * Steps that don't show the progress indicator, so they're left out of its count.
 * @type {import('../../types').Step['id'][]}
 */
const STEPS_WITHOUT_PROGRESS = ['welcome', 'getStarted', 'downloadReason', 'searchOrChat'];

/**
 * Counts the steps that show the indicator. Once a download reason is set, only that reason's steps count.
 *
 * @param {import('../../types').GlobalState} globalState
 * @returns {import('../data/data-types').Progress}
 */
function calculateProgress({ order, activeStep, downloadReason, reasonPaths }) {
    const path = downloadReason ? reasonPaths[downloadReason] : null;
    const progressSteps = order.filter((id) => !STEPS_WITHOUT_PROGRESS.includes(id) && (!path || path.includes(id)));

    return {
        current: progressSteps.indexOf(activeStep) + 1,
        total: progressSteps.length,
    };
}

/**
 *
 * @returns {import('../data/data-types').StepData}
 */
export function useStepConfig() {
    const globalState = useContext(GlobalContext);
    const platformName = usePlatformName() || 'macos';
    const isShortViewport = useMediaQuery('(max-height: 549px)');
    const dispatch = useContext(GlobalDispatch);
    const { t } = useTypedTranslation();

    const { activeStep } = globalState;

    const progress = calculateProgress(globalState);

    const advance = () => {
        dispatch({ kind: 'advance' });
    };

    const enqueueNext = () => dispatch({ kind: 'enqueue-next' });
    const dismiss = () => dispatch({ kind: 'dismiss' });
    /** @param {import('../../types').SubmitQueryParams} params */
    const submitQuery = (params) => dispatch({ kind: 'submit-query', params });
    /** @param {import('../../types').AddFavoritesParams} params */
    const addFavorites = (params) => dispatch({ kind: 'add-favorites', params });
    const onTitleComplete = () => dispatch({ kind: 'title-complete' });
    /** @param {import('../../types').DownloadReason} reason */
    const chooseDownloadReason = (reason) => dispatch({ kind: 'choose-download-reason', reason });

    /** @type {(method: import('../../types').SettingMethod, enabled: boolean) => void} */
    const setSetting = (method, enabled) => dispatch({ kind: 'set-setting', method, enabled });
    /** @param {string} model */
    const setAiModel = (model) => dispatch({ kind: 'set-ai-model', model });

    /** @type {(id: import('../../types').SystemValueId, payload: import('../../types').SystemValue, current: boolean) => void} */
    const updateSystemValue = (id, payload, current) =>
        dispatch({
            kind: 'update-system-value',
            id,
            payload,
            current,
        });

    /** @type {import('../data/data-types').StepConfigParams} */
    const configParams = {
        t,
        platformName,
        globalState,
        progress,
        advance,
        enqueueNext,
        dismiss,
        submitQuery,
        addFavorites,
        onTitleComplete,
        chooseDownloadReason,
        updateSystemValue,
        setSetting,
        setAiModel,
        isShortViewport,
    };

    if (!stepsConfig[activeStep]) {
        throw new Error(`Missing step config for ${activeStep}`);
    }

    return {
        ...configParams,
        ...stepsConfig[activeStep](configParams),
    };
}
