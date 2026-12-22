/* global Buffer */
import { expect, test } from '@playwright/test';
import { NewtabPage } from '../../../integration-tests/new-tab.page.js';
import { OmnibarPage } from './omnibar.page.js';

/** A 1x1 PNG, used to drive `setInputFiles` without a fixture file. */
const TINY_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwADhQGAWjR9awAAAABJRU5ErkJggg==', 'base64');

const CREATE_IMAGE = {
    'omnibar.enableImageGeneration': 'true',
    'omnibar.enableUpdatedCreateImage': 'true',
};

const FAST = { id: /** @type {const} */ ('none'), name: 'Fast', isAvailable: true };
const REASONING = { id: /** @type {const} */ ('low'), name: 'Reasoning', isAvailable: true };

/** Full config because pushes replace rather than merge. */
const PER_TAB_CONFIG = {
    mode: /** @type {const} */ ('ai'),
    enableAi: true,
    enableAiChatTools: true,
    enablePerTabModelPick: true,
    selectedModelId: 'claude-haiku-4-5',
    aiModelSections: [
        {
            items: [
                { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5', shortName: 'Haiku 4.5', isAvailable: true, supportsImageUpload: true },
                { id: 'openai_gpt-oss-120b', name: 'GPT-OSS 120B', shortName: 'GPT-OSS', isAvailable: true, supportsImageUpload: false },
                {
                    id: 'gpt-5-mini',
                    name: 'GPT-5 mini',
                    shortName: 'GPT-5',
                    isAvailable: true,
                    supportsImageUpload: true,
                    supportedTools: /** @type {('WebSearch' | 'GenerateImage')[]} */ (['GenerateImage']),
                    reasoningEfforts: [FAST, REASONING],
                },
            ],
        },
    ],
};

/**
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').TestInfo} workerInfo
 * @param {Record<string, string>} [additional]
 */
async function openPerTabOmnibar(page, workerInfo, additional = {}, tabIds = ['01', '02']) {
    const ntp = NewtabPage.create(page, workerInfo);
    const omnibar = new OmnibarPage(ntp);
    await ntp.reducedMotion();
    await ntp.openPage({
        additional: {
            tabs: true,
            omnibar: true,
            'omnibar.mode': 'ai',
            'omnibar.enableAiChatTools': 'true',
            'omnibar.enablePerTabModelPick': 'true',
            'omnibar.selectedModelId': 'claude-haiku-4-5',
            ...additional,
        },
    });
    await omnibar.ready();
    await omnibar.didSwitchToTab('01', tabIds);
    return { ntp, omnibar };
}

/**
 * @param {OmnibarPage} omnibar
 * @param {string} name
 */
async function pickModel(omnibar, name) {
    await omnibar.modelSelectorButton().click();
    await omnibar.modelOption(name).click();
}

test.describe('omnibar per-tab model pick', () => {
    test('keeps a pick on its tab while other tabs show the default', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = await openPerTabOmnibar(page, workerInfo);

        await pickModel(omnibar, 'GPT-OSS');
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-OSS');

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.modelSelectorButton()).toContainText('Haiku 4.5');

        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-OSS');

        await omnibar.expectMethodCalledWith('omnibar_selectModel', {
            modelId: 'openai_gpt-oss-120b',
            previousModelId: 'claude-haiku-4-5',
        });
        await omnibar.expectMethodNotCalled('omnibar_setConfig');
        const submits = await ntp.mocks.outgoing({ names: ['omnibar_submitChat'] });
        expect(submits).toHaveLength(0);
    });

    test('a new default reaches tabs without a pick', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo);
        await omnibar.didReceiveConfig(PER_TAB_CONFIG);

        await pickModel(omnibar, 'GPT-OSS');
        await omnibar.didReceiveConfig({ ...PER_TAB_CONFIG, selectedModelId: 'gpt-5-mini' });
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-OSS');

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-5');
    });

    test('a new default from settings replaces the pick on every tab', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo);
        await omnibar.didReceiveConfig(PER_TAB_CONFIG);

        await pickModel(omnibar, 'GPT-OSS');
        await omnibar.didSwitchToTab('02', ['01', '02']);
        await pickModel(omnibar, 'GPT-5');

        await omnibar.didChangeUserDefaultModel();
        await omnibar.didReceiveConfig({ ...PER_TAB_CONFIG, selectedModelId: 'claude-haiku-4-5' });
        await expect(omnibar.modelSelectorButton()).toContainText('Haiku 4.5');

        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.modelSelectorButton()).toContainText('Haiku 4.5');
    });

    test('sends the pick with the prompt and keeps it until the tab leaves the New Tab Page', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo);

        await pickModel(omnibar, 'GPT-OSS');
        await omnibar.chatInput().fill('hello');
        await omnibar.chatInput().press('Enter');

        await omnibar.expectMethodCalledWith('omnibar_submitChat', {
            chat: 'hello',
            target: 'same-tab',
            modelId: 'openai_gpt-oss-120b',
        });
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-OSS');

        await omnibar.didSwitchToTab('', ['02']);
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-OSS');

        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.modelSelectorButton()).toContainText('Haiku 4.5');
    });

    test('keeps a reasoning effort pick on its tab', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo, { 'omnibar.selectedModelId': 'gpt-5-mini' });

        await expect(omnibar.reasoningPickerButton()).toContainText('Fast');
        await omnibar.reasoningPickerButton().click();
        await omnibar.reasoningOption('Reasoning').click();
        await expect(omnibar.reasoningPickerButton()).toContainText('Reasoning');
        await omnibar.expectMethodCalledWith('omnibar_selectReasoningEffort', { reasoningEffort: 'low' });

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.reasoningPickerButton()).toContainText('Fast');

        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.reasoningPickerButton()).toContainText('Reasoning');
        await omnibar.expectMethodNotCalled('omnibar_setConfig');
    });

    test('a usage-limits model switch applies to its tab only', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo, { 'omnibar.usageLimits': 'reached-switch' });

        await omnibar.chatInput().evaluate((el) => el.focus());
        await omnibar.usageLimitsCtaMenuButton().click();
        await omnibar.noticeDrawer().getByRole('button', { name: 'Switch to free model' }).click();
        await omnibar.expectMethodCalledWith('omnibar_selectUsageLimitsCta', { modelId: 'gpt-4o-mini' });
        await expect(omnibar.modelSelectorButton()).toContainText('4o-mini');
        await omnibar.expectMethodNotCalled('omnibar_selectModel');

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.modelSelectorButton()).toContainText('Haiku 4.5');
    });

    test('Create Image switches only the tab model and tells native the model it left', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = await openPerTabOmnibar(page, workerInfo, {
            'omnibar.enableImageGeneration': 'true',
            'omnibar.enableUpdatedCreateImage': 'true',
            'omnibar.imageGenerationModelId': 'gpt-5-mini',
        });

        await omnibar.toolsMenuButton().click();
        await omnibar.createImageMenuItem().click();
        await omnibar.expectMethodCalledWith('omnibar_setImageGenerationActive', { active: true, modelId: 'claude-haiku-4-5' });
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-5');

        await omnibar.imageGenerationInput().fill('a neon duck');
        await omnibar.imageGenerationInput().press('Enter');
        await omnibar.expectMethodCalledWith('omnibar_submitChat', {
            chat: 'a neon duck',
            target: 'same-tab',
            modelId: 'gpt-5-mini',
            toolChoice: ['GenerateImage'],
        });
        await expect(omnibar.modelSelectorButton()).toContainText('Haiku 4.5');
        const configWrites = await ntp.mocks.outgoing({ names: ['omnibar_setConfig'] });
        expect(configWrites).toHaveLength(0);
    });

    test('picking the model the tab already shows does not report a pick', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo);

        await pickModel(omnibar, 'Haiku 4.5');
        await pickModel(omnibar, 'GPT-OSS');

        await omnibar.expectExactMethodCallCount('omnibar_selectModel', 1);
        await omnibar.expectMethodCalledWith('omnibar_selectModel', {
            modelId: 'openai_gpt-oss-120b',
            previousModelId: 'claude-haiku-4-5',
        });
    });

    test('picking the effort the tab already shows does not report a pick', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo, { 'omnibar.selectedModelId': 'gpt-5-mini' });

        await omnibar.reasoningPickerButton().click();
        await omnibar.reasoningOption('Fast').click();
        await omnibar.reasoningPickerButton().click();
        await omnibar.reasoningOption('Reasoning').click();

        await omnibar.expectExactMethodCallCount('omnibar_selectReasoningEffort', 1);
        await omnibar.expectMethodCalledWith('omnibar_selectReasoningEffort', { reasoningEffort: 'low' });
    });

    test('picking the model shown in place of an unavailable pick keeps it', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo);
        await omnibar.didReceiveConfig(PER_TAB_CONFIG);
        const [section] = PER_TAB_CONFIG.aiModelSections;
        /** @param {boolean} isAvailable */
        const withGptOss = (isAvailable) => ({
            ...PER_TAB_CONFIG,
            aiModelSections: [
                { items: section.items.map((model) => (model.id === 'openai_gpt-oss-120b' ? { ...model, isAvailable } : model)) },
            ],
        });

        await pickModel(omnibar, 'GPT-OSS');
        await omnibar.didReceiveConfig(withGptOss(false));
        await expect(omnibar.modelSelectorButton()).toContainText('Haiku 4.5');
        await pickModel(omnibar, 'Haiku 4.5');
        await omnibar.didReceiveConfig(withGptOss(true));

        await expect(omnibar.modelSelectorButton()).toContainText('Haiku 4.5');
        await omnibar.expectExactMethodCallCount('omnibar_selectModel', 1);
    });

    test('picking the effort shown in place of an unavailable pick keeps it', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo);
        const [section] = PER_TAB_CONFIG.aiModelSections;
        /** @param {boolean} isAvailable */
        const withReasoning = (isAvailable) => ({
            ...PER_TAB_CONFIG,
            selectedModelId: 'gpt-5-mini',
            aiModelSections: [
                {
                    items: section.items.map((model) =>
                        model.id === 'gpt-5-mini' ? { ...model, reasoningEfforts: [FAST, { ...REASONING, isAvailable }] } : model,
                    ),
                },
            ],
        });
        await omnibar.didReceiveConfig(withReasoning(true));

        await omnibar.reasoningPickerButton().click();
        await omnibar.reasoningOption('Reasoning').click();
        await omnibar.didReceiveConfig(withReasoning(false));
        await expect(omnibar.reasoningPickerButton()).toContainText('Fast');
        await omnibar.reasoningPickerButton().click();
        await omnibar.reasoningOption('Fast').click();
        await omnibar.didReceiveConfig(withReasoning(true));

        await expect(omnibar.reasoningPickerButton()).toContainText('Fast');
        await omnibar.expectExactMethodCallCount('omnibar_selectReasoningEffort', 1);
    });

    test('Ask Duck.ai from search leaves the model to native when the tab has no pick', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo);

        await omnibar.searchTab().click();
        await omnibar.searchInput().fill('pizza dough');
        await omnibar.expectSuggestionsCount(3);
        await omnibar.suggestions().nth(2).click();

        await omnibar.expectMethodCalledWith('omnibar_submitChat', { chat: 'pizza dough', target: 'same-tab' });
    });

    test('Create Image turned off by native config is announced as off', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = await openPerTabOmnibar(page, workerInfo, {
            ...CREATE_IMAGE,
            'omnibar.imageGenerationModelId': 'gpt-5-mini',
        });

        await omnibar.toolsMenuButton().click();
        await omnibar.createImageMenuItem().click();
        await omnibar.didReceiveConfig({ ...PER_TAB_CONFIG, enableUpdatedCreateImage: true, enableImageGeneration: false });

        await omnibar.expectExactMethodCallCount('omnibar_setImageGenerationActive', 2);
        const calls = await ntp.mocks.outgoing({ names: ['omnibar_setImageGenerationActive'] });
        expect(calls[1].payload.params).toEqual({ active: false });
    });

    test('a new default from settings replaces the picks while the omnibar is hidden', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo);

        await pickModel(omnibar, 'GPT-OSS');
        await omnibar.customizeButton().click();
        await omnibar.toggleSearchButton().click();
        await expect(omnibar.modelSelectorButton()).toHaveCount(0);

        await omnibar.didChangeUserDefaultModel();
        await omnibar.toggleSearchButton().click();
        await expect(omnibar.modelSelectorButton()).toContainText('Haiku 4.5');
    });

    test('Ask Duck.ai from search sends the tab pick', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo);

        await pickModel(omnibar, 'GPT-5 mini');
        await omnibar.reasoningPickerButton().click();
        await omnibar.reasoningOption('Reasoning').click();
        await omnibar.searchTab().click();
        await omnibar.searchInput().fill('pizza dough');
        await omnibar.expectSuggestionsCount(3);
        await omnibar.suggestions().nth(2).click();

        await omnibar.expectMethodCalledWith('omnibar_submitChat', {
            chat: 'pizza dough',
            target: 'same-tab',
            modelId: 'gpt-5-mini',
            reasoningEffort: 'low',
        });
    });

    test('Create Image falls back to the first image model when the preferred one is unavailable', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo, { ...CREATE_IMAGE, 'omnibar.imageGenerationModelId': 'gpt-4o' });

        await omnibar.toolsMenuButton().click();
        await omnibar.createImageMenuItem().click();
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-5');

        await omnibar.imageGenerationInput().fill('a neon duck');
        await omnibar.imageGenerationInput().press('Enter');
        await omnibar.expectMethodCalledWith('omnibar_submitChat', {
            chat: 'a neon duck',
            target: 'same-tab',
            modelId: 'gpt-5-mini',
            toolChoice: ['GenerateImage'],
        });
    });

    test('Edit Photo tells native the model the tab was on', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo, { ...CREATE_IMAGE, 'omnibar.showSuggestedPrompts': 'true' });

        await pickModel(omnibar, 'GPT-OSS');
        await omnibar.createImageSuggestionsTab().click();
        const fileChooser = page.waitForEvent('filechooser');
        await omnibar.editPhotoSuggestion().click();
        await (await fileChooser).setFiles({ name: 'duck.png', mimeType: 'image/png', buffer: TINY_PNG });

        await omnibar.expectMethodCalledWith('omnibar_setImageGenerationActive', { active: true, modelId: 'openai_gpt-oss-120b' });
    });

    test('while Create Image stays on, native hears the model of the tab being shown', async ({ page }, workerInfo) => {
        const tabIds = ['01', '02', '03'];
        const { ntp, omnibar } = await openPerTabOmnibar(
            page,
            workerInfo,
            { ...CREATE_IMAGE, 'omnibar.imageGenerationModelId': 'gpt-5-mini' },
            tabIds,
        );
        /** @param {number} count */
        const lastAnnounced = async (count) => {
            await omnibar.expectExactMethodCallCount('omnibar_setImageGenerationActive', count);
            const calls = await ntp.mocks.outgoing({ names: ['omnibar_setImageGenerationActive'] });
            return calls[count - 1].payload.params;
        };

        await omnibar.didSwitchToTab('02', tabIds);
        await pickModel(omnibar, 'GPT-OSS');
        await omnibar.didSwitchToTab('01', tabIds);
        await omnibar.toolsMenuButton().click();
        await omnibar.createImageMenuItem().click();
        expect(await lastAnnounced(1)).toEqual({ active: true, modelId: 'claude-haiku-4-5' });

        await omnibar.didSwitchToTab('03', tabIds);
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-5');
        await omnibar.didSwitchToTab('02', tabIds);
        expect(await lastAnnounced(2)).toEqual({ active: true, modelId: 'openai_gpt-oss-120b' });

        await omnibar.didChangeUserDefaultModel();
        expect(await lastAnnounced(3)).toEqual({ active: true, modelId: 'claude-haiku-4-5' });
    });

    test('turning Create Image off and on again announces it each time', async ({ page }, workerInfo) => {
        const { omnibar } = await openPerTabOmnibar(page, workerInfo, { ...CREATE_IMAGE, 'omnibar.imageGenerationModelId': 'gpt-5-mini' });
        const toggleCreateImage = async () => {
            await omnibar.toolsMenuButton().click();
            await omnibar.createImageMenuItem().click();
        };

        await toggleCreateImage();
        await toggleCreateImage();
        await toggleCreateImage();

        await omnibar.expectExactMethodCallCount('omnibar_setImageGenerationActive', 3);
        const calls = await omnibar.ntp.mocks.outgoing({ names: ['omnibar_setImageGenerationActive'] });
        expect(calls.map((call) => call.payload.params)).toEqual([
            { active: true, modelId: 'claude-haiku-4-5' },
            { active: false },
            { active: true, modelId: 'claude-haiku-4-5' },
        ]);
    });

    test('without the native capability, a pick is shared through setConfig as before', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = await openPerTabOmnibar(page, workerInfo, { 'omnibar.enablePerTabModelPick': 'false' });

        await pickModel(omnibar, 'GPT-OSS');
        const writes = await ntp.mocks.waitForCallCount({ method: 'omnibar_setConfig', count: 1 });
        expect(writes[0].payload.params).toMatchObject({ selectedModelId: 'openai_gpt-oss-120b' });

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.modelSelectorButton()).toContainText('GPT-OSS');
        await omnibar.expectMethodNotCalled('omnibar_selectModel');
    });
});
