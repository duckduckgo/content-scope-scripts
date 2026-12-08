/* global Buffer */
import { expect, test } from '@playwright/test';
import { NewtabPage } from '../../../integration-tests/new-tab.page.js';
import { OmnibarPage } from './omnibar.page.js';

/** A 1x1 PNG, base64-encoded, used to drive image `setInputFiles` without a fixture file. */
const TINY_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwADhQGAWjR9awAAAABJRU5ErkJggg==', 'base64');

/** A tiny valid PDF, base64-encoded. */
const PDF_BYTES = Buffer.from(
    'JVBERi0xLjEKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbXS9Db3VudCAwPj5lbmRvYmoKdHJhaWxlcjw8L1Jvb3QgMSAwIFI+Pgo=',
    'base64',
);

const IMAGE = { name: 'shot.png', mimeType: 'image/png', buffer: TINY_PNG };
const PDF = { name: 'report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES };

/** @param {import('@playwright/test').Page} page @param {import('@playwright/test').TestInfo} workerInfo */
function setup(page, workerInfo) {
    const ntp = NewtabPage.create(page, workerInfo);
    const omnibar = new OmnibarPage(ntp);
    return { ntp, omnibar };
}

/**
 * @param {ReturnType<typeof setup>} harness
 * @param {Record<string, string>} [extra]
 */
async function openOmnibar({ ntp, omnibar }, extra = {}) {
    await ntp.reducedMotion();
    await ntp.openPage({
        additional: {
            'omnibar.mode': 'ai',
            'omnibar.enableAiChatTools': 'true',
            'omnibar.enableImageGeneration': 'true',
            'omnibar.selectedModelId': 'claude-haiku-4-5',
            'omnibar.promptSuggestions': 'true',
            ...extra,
        },
    });
    await omnibar.ready();
}

/** @param {OmnibarPage} omnibar */
const chips = (omnibar) => omnibar.context().locator('[data-contextual-prompt-id]');

/** @param {OmnibarPage} omnibar */
async function turnOnCreateImage(omnibar) {
    await omnibar.toolsMenuButton().click();
    await omnibar.createImageMenuItem().click();
}

/**
 * @param {OmnibarPage} omnibar
 * @param {string[]} labels
 */
async function expectChips(omnibar, labels) {
    await expect(chips(omnibar)).toHaveText(labels);
}

const IMAGE_LABELS = ['Image suggestion 1', 'Image suggestion 2', 'Image suggestion 3', 'Image suggestion 4'];
const FILE_LABELS = ['File suggestion 1', 'File suggestion 2', 'File suggestion 3', 'File suggestion 4'];
const CREATE_IMAGE_LABELS = [
    'Create image suggestion 1',
    'Create image suggestion 2',
    'Create image suggestion 3',
    'Create image suggestion 4',
];

test.describe('omnibar contextual prompts', () => {
    test('shows no chips with nothing attached', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openOmnibar(harness);

        await expect(harness.omnibar.chatInput()).toBeVisible();
        await expect(chips(harness.omnibar)).toHaveCount(0);
        await harness.omnibar.expectMethodNotCalled('omnibar_promptSuggestionsShown');
    });

    test('only images attached shows the image set', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(IMAGE);

        await expectChips(omnibar, IMAGE_LABELS);
        await omnibar.expectMethodCalledWith('omnibar_promptSuggestionsShown', { set: 'image' });
    });

    test('only files attached shows the file set', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(PDF);

        await expectChips(omnibar, FILE_LABELS);
        await omnibar.expectMethodCalledWith('omnibar_promptSuggestionsShown', { set: 'file' });
    });

    test('Create Image on with nothing attached shows the createImage set', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await turnOnCreateImage(omnibar);

        await expectChips(omnibar, CREATE_IMAGE_LABELS);
        await omnibar.expectMethodCalledWith('omnibar_promptSuggestionsShown', { set: 'createImage' });
    });

    test('images and files together show no chips', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(IMAGE);
        await expectChips(omnibar, IMAGE_LABELS);
        await omnibar.fileInput().setInputFiles(PDF);

        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(chips(omnibar)).toHaveCount(0);
    });

    test('an image attached while Create Image is on shows no chips', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await turnOnCreateImage(omnibar);
        await expectChips(omnibar, CREATE_IMAGE_LABELS);
        await omnibar.fileInput().setInputFiles(IMAGE);

        await expect(omnibar.imagePreviews()).toHaveCount(1);
        await expect(chips(omnibar)).toHaveCount(0);
    });

    test('typing hides the chips and clearing the input brings them back', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(IMAGE);
        await expectChips(omnibar, IMAGE_LABELS);

        await omnibar.chatInput().fill('describe');
        await expect(chips(omnibar)).toHaveCount(0);

        await omnibar.chatInput().fill('');
        await expectChips(omnibar, IMAGE_LABELS);
        await omnibar.expectExactMethodCallCount('omnibar_promptSuggestionsShown', 2);
    });

    test('clicking a chip fills the input without sending', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(PDF);
        await chips(omnibar).filter({ hasText: 'File suggestion 2' }).click();

        await expect(omnibar.chatInput()).toHaveValue('File suggestion 2 text');
        await expect(omnibar.chatInput()).toBeFocused();
        await expect(omnibar.chatInput()).toHaveJSProperty('selectionStart', 'File suggestion 2 text'.length);
        await expect(chips(omnibar)).toHaveCount(0);
        await omnibar.expectMethodCalledWith('omnibar_promptSuggestionClicked', { set: 'file', id: 'file-2' });
        await omnibar.expectMethodNotCalled('omnibar_submitChat');
    });

    test('clicking a Create Image chip selects its placeholder range', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await turnOnCreateImage(omnibar);
        await chips(omnibar).filter({ hasText: 'Create image suggestion 3' }).click();

        const input = omnibar.imageGenerationInput();
        const text = 'Create image suggestion 3 with a placeholder';
        await expect(input).toHaveValue(text);
        await expect(input).toBeFocused();
        await expect(input).toHaveJSProperty('selectionStart', text.indexOf('a placeholder'));
        await expect(input).toHaveJSProperty('selectionEnd', text.length);
        await omnibar.expectMethodCalledWith('omnibar_promptSuggestionClicked', { set: 'createImage', id: 'create-image-3' });
    });

    test('a chat sent after an edited chip carries the chip', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(IMAGE);
        await chips(omnibar).filter({ hasText: 'Image suggestion 1' }).click();
        await page.keyboard.type(' please');
        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.chat).toBe('Image suggestion 1 text please');
        expect(params.promptSuggestion).toEqual({ set: 'image', id: 'image-1' });
        expect(params.images).toHaveLength(1);
    });

    test('a chip filled before a switch to Search and back is still sent, and only once', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(IMAGE);
        await chips(omnibar).filter({ hasText: 'Image suggestion 2' }).click();
        await omnibar.searchTab().click();
        await expect(omnibar.searchInput()).toHaveValue('Image suggestion 2 text');
        await omnibar.aiTab().click();
        await omnibar.submitChat();

        const sent = await omnibar.lastSubmitChatParams();
        expect(sent.chat).toBe('Image suggestion 2 text');
        expect(sent.promptSuggestion).toEqual({ set: 'image', id: 'image-2' });

        await omnibar.chatInput().fill('my own words');
        await omnibar.submitChat();

        const next = await omnibar.lastSubmitChatParams(2);
        expect(next.chat).toBe('my own words');
        expect(next.promptSuggestion).toBeUndefined();
    });

    test('a chip-filled draft sent from Search through Ask Duck.ai carries the chip', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(IMAGE);
        await chips(omnibar).filter({ hasText: 'Image suggestion 2' }).click();
        await omnibar.searchTab().click();
        await omnibar.searchInput().press('End');
        await omnibar.searchInput().pressSequentially(' please');
        await omnibar.waitForSuggestions();
        await omnibar.suggestions().getByText('Image suggestion 2 text please – Ask Duck.ai').click();

        const sent = await omnibar.lastSubmitChatParams();
        expect(sent.chat).toBe('Image suggestion 2 text please');
        expect(sent.promptSuggestion).toEqual({ set: 'image', id: 'image-2' });
    });

    test('a draft cleared in Search and retyped no longer carries the chip', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(IMAGE);
        await chips(omnibar).filter({ hasText: 'Image suggestion 2' }).click();
        await omnibar.searchTab().click();
        await omnibar.searchInput().fill('');
        await omnibar.searchInput().fill('my own words');
        await omnibar.aiTab().click();
        await omnibar.submitChat();

        const sent = await omnibar.lastSubmitChatParams();
        expect(sent.chat).toBe('my own words');
        expect(sent.promptSuggestion).toBeUndefined();
    });

    test('a chip filled before switching NTP tabs and back is still sent', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness, { tabs: 'true', 'tabs.debug': 'true' });

        await omnibar.fileInput().setInputFiles(IMAGE);
        await chips(omnibar).filter({ hasText: 'Image suggestion 3' }).click();
        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.chatInput()).toHaveValue('');
        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.chatInput()).toHaveValue('Image suggestion 3 text');
        await omnibar.submitChat();

        const sent = await omnibar.lastSubmitChatParams();
        expect(sent.promptSuggestion).toEqual({ set: 'image', id: 'image-3' });
    });

    test('a typed chat carries no chip', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(IMAGE);
        await chips(omnibar).filter({ hasText: 'Image suggestion 1' }).click();
        await omnibar.chatInput().fill('');
        await omnibar.chatInput().fill('my own words');
        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.chat).toBe('my own words');
        expect(params.promptSuggestion).toBeUndefined();
    });

    test('a contextual prompt is a pill like the suggested prompts', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);

        await omnibar.fileInput().setInputFiles(IMAGE);

        await expect(chips(omnibar).first()).toHaveCSS('height', '28px');
        await expect(chips(omnibar).first()).toHaveCSS('border-top-left-radius', /^[1-9]\d{2,}/);
    });

    test('shows no chips without promptSuggestions in the config', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness, { 'omnibar.promptSuggestions': 'false' });

        await omnibar.fileInput().setInputFiles(IMAGE);

        await expect(omnibar.imagePreviews()).toHaveCount(1);
        await expect(chips(omnibar)).toHaveCount(0);
        await omnibar.expectMethodNotCalled('omnibar_promptSuggestionsShown');
    });

    test('while chips show, the suggested-prompt tabs keep only How Duck.ai Works', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness, { 'omnibar.showSuggestedPrompts': 'true' });

        const tabs = page.locator('[role="tab"][data-chip-id]');
        await expect(tabs).toHaveCount(3);

        await turnOnCreateImage(omnibar);
        await expectChips(omnibar, CREATE_IMAGE_LABELS);
        await expect(tabs).toHaveCount(1);
        await expect(tabs).toHaveAccessibleName('Open the How Duck.ai Works panel');

        await omnibar.imageGenerationInput().fill('a cat');
        await expect(chips(omnibar)).toHaveCount(0);
        await expect(tabs).toHaveCount(3);
        await expect(page.getByRole('tab', { name: 'Open chat suggestions' })).toBeVisible();
        await expect(omnibar.createImageSuggestionsTab()).toBeVisible();
    });

    test('a suggested-prompt panel hidden by the chips stays closed when they go away', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness, { 'omnibar.showSuggestedPrompts': 'true' });

        const suggestionsTab = page.getByRole('tab', { name: 'Open chat suggestions' });
        await suggestionsTab.click();
        await expect(page.getByRole('tabpanel')).toBeVisible();

        // No pointerdown, so nothing but the chips closes the panel.
        await omnibar.fileInput().first().setInputFiles(IMAGE);
        await expectChips(omnibar, IMAGE_LABELS);

        await omnibar.chatInput().fill('describe');
        await expect(chips(omnibar)).toHaveCount(0);
        await expect(suggestionsTab).toBeVisible();
        await expect(suggestionsTab).toHaveAttribute('aria-selected', 'false');
        await expect(page.getByRole('tabpanel')).toHaveCount(0);
    });

    for (const [arrangement, arrange] of /** @type {const} */ ([
        // With the suggested-prompt tabs on, the page has a second file input; the composer's comes first.
        ['an image attached', (/** @type {OmnibarPage} */ omnibar) => omnibar.fileInput().first().setInputFiles(IMAGE)],
        ['Create Image on', turnOnCreateImage],
    ])) {
        test(`with ${arrangement}, the chips push the How Duck.ai Works tab down instead of covering it`, async ({ page }, workerInfo) => {
            const harness = setup(page, workerInfo);
            const { omnibar } = harness;
            await openOmnibar(harness, { 'omnibar.showSuggestedPrompts': 'true' });
            await page.setViewportSize({ width: 1000, height: 900 });

            await arrange(omnibar);
            await expect(chips(omnibar)).toHaveCount(4);
            await page.getByRole('tab', { name: 'Open the How Duck.ai Works panel' }).click();

            await expect(page.getByRole('tabpanel')).toBeVisible();
        });
    }

    test('without the suggested-prompt tabs, the chips take no room below the omnibar', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);
        const root = omnibar.context().locator('[data-mode]');
        const before = await root.boundingBox();

        await turnOnCreateImage(omnibar);
        await expectChips(omnibar, CREATE_IMAGE_LABELS);

        expect((await root.boundingBox())?.height).toBe(before?.height);
    });

    test('saves screenshots of each set', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openOmnibar(harness);
        await page.setViewportSize({ width: 1000, height: 900 });
        /** @param {string} name */
        const shot = async (name) => {
            // The composer popup overflows the omnibar's fixed-height box, so clip from the logo down to below the chips.
            await page.mouse.move(0, 0);
            const scrollY = await page.evaluate(() => window.scrollY);
            const top = await omnibar.context().locator('[data-mode]').boundingBox();
            const row = await chips(omnibar).last().boundingBox();
            if (!top || !row) throw new Error('omnibar not laid out');
            const clip = { x: top.x, y: top.y + scrollY, width: top.width, height: row.y + row.height + 24 - top.y };
            await page.screenshot({ path: `test-results/contextual-prompts/${name}.png`, clip, fullPage: true });
        };

        await omnibar.fileInput().setInputFiles(IMAGE);
        await expectChips(omnibar, IMAGE_LABELS);
        await shot('image');

        await omnibar.removeImageButton().click();
        await omnibar.fileInput().setInputFiles(PDF);
        await expectChips(omnibar, FILE_LABELS);
        await shot('file');

        await omnibar.removeFileButton('report.pdf').click();
        await turnOnCreateImage(omnibar);
        await expectChips(omnibar, CREATE_IMAGE_LABELS);
        await shot('createImage');
    });
});
