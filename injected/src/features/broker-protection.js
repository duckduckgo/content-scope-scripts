import ContentFeature from '../content-feature.js';
import { execute } from './broker-protection/execute.js';
import { retry } from '../timer-utils.js';
import { ErrorResponse } from './broker-protection/types.js';
import * as visualizer from './broker-protection/assist/visualizer.js';

export class ActionExecutorBase extends ContentFeature {
    /**
     * @param {any} action
     * @param {Record<string, any>} data
     */
    async processActionAndNotify(action, data) {
        try {
            if (!action) {
                return this.messaging.notify('actionError', { error: 'No action found.' });
            }

            const { results, exceptions } = await this.exec(action, data);

            if (results) {
                // there might only be a single result.
                const parent = results[0];
                const errors = results.filter((x) => 'error' in x);

                // if there are no secondary actions, or just no errors in general, just report the parent action
                if (results.length === 1 || errors.length === 0) {
                    return this.messaging.notify('actionCompleted', { result: parent });
                }

                // here we must have secondary actions that failed.
                // so we want to create an error response with the parent ID, but with the errors messages from
                // the children
                const joinedErrors = errors.map((x) => x.error.message).join(', ');
                const response = new ErrorResponse({
                    actionID: action.id,
                    message: 'Secondary actions failed: ' + joinedErrors,
                });

                return this.messaging.notify('actionCompleted', { result: response });
            } else {
                return this.messaging.notify('actionError', { error: 'No response found, exceptions: ' + exceptions.join(', ') });
            }
        } catch (e) {
            this.log.error('unhandled exception: ', e);
            return this.messaging.notify('actionError', { error: e.toString() });
        }
    }

    /**
     * Recursively execute actions with the same dataset, collecting all results/exceptions for
     * later analysis
     * @param {any} action
     * @param {Record<string, any>} data
     * @return {Promise<{results: ActionResponse[], exceptions: string[]}>}
     */
    async exec(action, data) {
        const retryConfig = this.retryConfigFor(action);
        const { result, exceptions } = await retry(() => this.runAction(action, data), retryConfig);

        if (result) {
            if ('success' in result && Array.isArray(result.success.next)) {
                const nextResults = [];
                const nextExceptions = [];

                for (const nextAction of result.success.next) {
                    const { results: subResults, exceptions: subExceptions } = await this.exec(nextAction, data);

                    nextResults.push(...subResults);
                    nextExceptions.push(...subExceptions);
                }
                return { results: [result, ...nextResults], exceptions: exceptions.concat(nextExceptions) };
            }
            return { results: [result], exceptions: [] };
        }
        return { results: [], exceptions };
    }

    /**
     * @param {PirAction | UserAssistAction} action
     * @param {Record<string, any>} data
     * @return {Promise<ActionResponse>}
     */
    runAction(action, data) {
        return execute(action, data, document);
    }

    /**
     * @returns {any}
     */
    retryConfigFor(action) {
        this.log.error('unimplemented method: retryConfigFor:', action);
    }
}

/**
 * @typedef {import("./broker-protection/types.js").ActionResponse} ActionResponse
 * @typedef {import("./broker-protection/types.js").PirAction} PirAction
 * @typedef {import("./broker-protection/types.js").UserAssistAction} UserAssistAction
 */
export default class BrokerProtection extends ActionExecutorBase {
    visualize = false;

    init() {
        this.visualize = this.getFeatureSettingEnabled('visualizeActions', 'disabled');
        this.messaging.subscribe('onActionReceived', async (/** @type {any} */ params) => {
            const { action, data } = params.state;
            return await this.processActionAndNotify(action, data);
        });
    }

    async exec(action, data) {
        const outcome = await super.exec(action, data);
        if (this.visualize && (outcome.results.length === 0 || outcome.results.some((result) => 'error' in result))) {
            visualizer.hide();
        }
        return outcome;
    }

    /**
     * @param {PirAction | UserAssistAction} action
     * @param {Record<string, any>} data
     * @return {Promise<ActionResponse>}
     */
    async runAction(action, data) {
        const clicked = [];
        const filled = [];
        const response = await execute(action, data, document, {
            onHandOff: (actionID) => this.messaging.notify('userTurnNeeded', { actionID }),
            onClick: this.visualize ? (element) => clicked.push(visualizer.recordClick(element)) : undefined,
            onFill: this.visualize ? (element) => filled.push(element) : undefined,
        });
        // Visualising runs inside retry(), so if it threw after a click or fill, retry() would run the action again.
        if (this.visualize && clicked.length && 'success' in response) {
            void this.presentClicks(clicked);
        } else if (this.visualize) {
            await visualizer.afterAction(action, response, filled).catch((e) => this.log.error('visualizing action failed', e));
        }
        return response;
    }

    // Not awaited by runAction: the click has already happened, so the step returns without waiting for the drawing, which a page load would cut off.
    async presentClicks(clicked) {
        await visualizer.presentClicks(clicked).catch((e) => this.log.error('visualizing action failed', e));
    }

    /**
     * Define default retry configurations for certain actions
     *
     * @param {any} action
     * @returns
     */
    retryConfigFor(action) {
        // Scripts can have non-idempotent side effects. Never retry, even when
        // broker JSON supplies an explicit web retry configuration.
        if (action.actionType === 'executeScript') {
            return undefined;
        }

        /**
         * Note: We're not currently guarding against concurrent actions here
         * since the native side contains the scheduling logic to prevent it.
         */
        const retryConfig = action.retry?.environment === 'web' ? action.retry : undefined;
        /**
         * Special case for the exact action
         */
        if (!retryConfig && action.actionType === 'extract') {
            return {
                interval: { ms: 1000 },
                maxAttempts: 30,
            };
        }
        /**
         * Special case for when expectation or condition contains a check for an element, retry it
         */
        if (!retryConfig && (action.actionType === 'expectation' || action.actionType === 'condition')) {
            if (action.expectations.some((x) => x.type === 'element')) {
                return {
                    interval: { ms: 1000 },
                    maxAttempts: 30,
                };
            }
        }
        return retryConfig;
    }
}
