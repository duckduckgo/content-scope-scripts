import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answered, prepareNextStep } from '../app/step-requests.js';

/**
 * A messaging stand-in whose requests answer from `answers`: a value resolves, an Error rejects,
 * and `HANG` never settles. It records every request in `asked`.
 *
 * @param {Record<string, unknown>} answers
 */
function fakeMessaging(answers) {
    /** @type {string[]} */
    const asked = [];
    /** @param {string} name */
    const request = (name) => () => {
        asked.push(name);
        const answer = answers[name];
        if (answer === HANG) return new Promise(() => {});
        if (answer instanceof Error) return Promise.reject(answer);
        return Promise.resolve(answer);
    };
    const messaging = /** @type {any} */ ({
        shouldShowTopSitesPicker: request('shouldShowTopSitesPicker'),
        requestAIModels: request('requestAIModels'),
        requestAISearchSettings: request('requestAISearchSettings'),
        requestAdBlockingSettings: request('requestAdBlockingSettings'),
        requestSearchOrChatMode: request('requestSearchOrChatMode'),
    });
    return { messaging, asked };
}

const HANG = Symbol('hang');
const order = ['getStarted', 'makeDefaultSingle', 'aiModel', 'systemSettings', 'topSitesPicker', 'searchOrChat'];

test('a step without a request is next, and nothing is asked', async () => {
    const { messaging, asked } = fakeMessaging({});
    const prepared = await prepareNextStep({ order, from: 'getStarted', segmented: true, messaging });
    assert.deepEqual(prepared, { skipped: [], next: 'makeDefaultSingle', data: {} });
    assert.deepEqual(asked, []);
});

test('the AI model step shows with the models native sent', async () => {
    const models = { models: [{ id: 'claude', name: 'Claude' }] };
    const { messaging } = fakeMessaging({ requestAIModels: models });
    const prepared = await prepareNextStep({ order, from: 'makeDefaultSingle', segmented: true, messaging });
    assert.deepEqual(prepared, { skipped: [], next: 'aiModel', data: { aiModel: models } });
});

test('the AI model step leaves out models the page has no icon for, and nameless ones, keeping native’s order', async () => {
    const answer = {
        models: [{ id: 'gemma', name: 'Gemma' }, { id: 'llama', name: 'Llama' }, { id: 'chatgpt', name: 'ChatGPT' }, { id: 'claude' }],
    };
    const { messaging } = fakeMessaging({ requestAIModels: answer });
    const prepared = await prepareNextStep({ order, from: 'makeDefaultSingle', segmented: true, messaging });
    assert.deepEqual(prepared.data, {
        aiModel: {
            models: [
                { id: 'gemma', name: 'Gemma' },
                { id: 'chatgpt', name: 'ChatGPT' },
            ],
        },
    });
});

for (const [label, answer] of /** @type {const} */ ([
    ['fails', new Error('nope')],
    ['times out', HANG],
    ['has no models', { models: [] }],
    ['has only models the page has no icon for', { models: [{ id: 'llama', name: 'Llama' }] }],
])) {
    test(`when requestAIModels ${label}, the AI model step is skipped and the following step is next`, async () => {
        const { messaging } = fakeMessaging({ requestAIModels: answer });
        const prepared = await prepareNextStep({ order, from: 'makeDefaultSingle', segmented: true, messaging, timeoutMs: 20 });
        assert.deepEqual(prepared, { skipped: ['aiModel'], next: 'systemSettings', data: {} });
    });
}

test('when the settings requests fail, the steps show with the design starting values', async () => {
    const { messaging } = fakeMessaging({
        requestAISearchSettings: new Error('nope'),
        requestAdBlockingSettings: { cookiePopUpProtection: 1 },
    });
    const aiSearch = await prepareNextStep({ order: ['a', 'aiSearchSettings'], from: 'a', segmented: true, messaging });
    assert.deepEqual(aiSearch.data, { aiSearchSettings: { searchAssist: false, hideAIImages: true } });
    const adBlocking = await prepareNextStep({ order: ['a', 'adBlocking'], from: 'a', segmented: true, messaging });
    assert.deepEqual(adBlocking.data, { adBlocking: { youTubeAdBlocking: true, cookiePopUpProtection: true, acceptSomeCookies: false } });
});

test('when requestSearchOrChatMode times out or answers an unknown mode, search is used', async () => {
    for (const answer of [HANG, { mode: 'chat' }]) {
        const { messaging } = fakeMessaging({ requestSearchOrChatMode: answer });
        const prepared = await prepareNextStep({ order, from: 'topSitesPicker', segmented: true, messaging, timeoutMs: 20 });
        assert.deepEqual(prepared, { skipped: [], next: 'searchOrChat', data: { searchOrChat: { mode: 'search' } } });
    }
});

test('a skipped picker moves on to ask for the step after it', async () => {
    const { messaging, asked } = fakeMessaging({ shouldShowTopSitesPicker: { show: false }, requestSearchOrChatMode: { mode: 'duckAi' } });
    const prepared = await prepareNextStep({ order, from: 'systemSettings', segmented: true, messaging });
    assert.deepEqual(prepared, { skipped: ['topSitesPicker'], next: 'searchOrChat', data: { searchOrChat: { mode: 'duckAi' } } });
    assert.deepEqual(asked, ['shouldShowTopSitesPicker', 'requestSearchOrChatMode']);
});

test('outside the segmented flow only the picker is asked, so control keeps today’s searchOrChat', async () => {
    const { messaging, asked } = fakeMessaging({ shouldShowTopSitesPicker: { show: false } });
    const prepared = await prepareNextStep({ order, from: 'systemSettings', segmented: false, messaging });
    assert.deepEqual(prepared, { skipped: ['topSitesPicker'], next: 'searchOrChat', data: {} });
    assert.deepEqual(asked, ['shouldShowTopSitesPicker']);
});

test('skipping the last step leaves nothing next', async () => {
    const { messaging } = fakeMessaging({ shouldShowTopSitesPicker: { show: false } });
    const prepared = await prepareNextStep({ order: ['customize', 'topSitesPicker'], from: 'customize', segmented: false, messaging });
    assert.deepEqual(prepared, { skipped: ['topSitesPicker'], next: null, data: {} });
});

test('answered settles when native answers, fails, or gives no answer in time, so the page always moves on', async () => {
    assert.equal(await answered('setAiModel', Promise.resolve({})), undefined);
    assert.equal(await answered('setAiModel', Promise.reject(new Error('unknown error'))), undefined);
    assert.equal(await answered('setAiModel', new Promise(() => {}), 20), undefined);
});

test('answered waits for the answer before it settles', async () => {
    /** @type {(value: unknown) => void} */
    let answer = () => {};
    let settled = false;
    const waiting = (async () => {
        await answered('setAiModel', new Promise((resolve) => (answer = resolve)));
        settled = true;
    })();
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(settled, false);
    answer({});
    await waiting;
    assert.equal(settled, true);
});
