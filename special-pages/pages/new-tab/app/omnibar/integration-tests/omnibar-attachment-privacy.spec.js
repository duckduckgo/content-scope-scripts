/* global Buffer */
import { expect, test } from '@playwright/test';
import { NewtabPage } from '../../../integration-tests/new-tab.page.js';
import { OmnibarPage } from './omnibar.page.js';

// Tiny valid files kept inline to avoid fixtures.
const PDF_BYTES = Buffer.from(
    'JVBERi0xLjEKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbXS9Db3VudCAwPj5lbmRvYmoKdHJhaWxlcjw8L1Jvb3QgMSAwIFI+Pgo=',
    'base64',
);

const TINY_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwADhQGAWjR9awAAAABJRU5ErkJggg==', 'base64');

const DISCLAIMER = /Files are automatically scanned for illegal content/;

/** @param {import('@playwright/test').Page} page @param {import('@playwright/test').TestInfo} workerInfo */
function setup(page, workerInfo) {
    const ntp = NewtabPage.create(page, workerInfo);
    const omnibar = new OmnibarPage(ntp);
    return { ntp, omnibar };
}

/**
 * @param {ReturnType<typeof setup>} harness
 * @param {boolean} allowed
 * @param {object} [extra]
 * @param {string} [platformName]
 */
async function openAiOmnibar({ ntp, omnibar }, allowed, extra = {}, platformName) {
    await ntp.reducedMotion();
    await ntp.openPage({
        platformName,
        additional: {
            'omnibar.mode': 'ai',
            'omnibar.enableAiChatTools': 'true',
            'omnibar.selectedModelId': 'claude-haiku-4-5',
            'omnibar.showAttachmentPrivacyDisclaimer': String(allowed),
            ...extra,
        },
    });
    await omnibar.ready();
}

/** Full config because pushes replace rather than merge. */
const AI_CONFIG = {
    mode: /** @type {const} */ ('ai'),
    enableAi: true,
    enableAiChatTools: true,
    selectedModelId: 'claude-haiku-4-5',
    aiModelSections: [
        {
            items: [
                {
                    id: 'claude-haiku-4-5',
                    name: 'Claude Haiku 4.5',
                    shortName: 'Haiku 4.5',
                    isAvailable: true,
                    supportsImageUpload: true,
                    supportedFileTypes: ['application/pdf'],
                },
            ],
        },
    ],
};

/** @param {OmnibarPage} omnibar */
async function attachFile(omnibar, name = 'q3-report.pdf') {
    await omnibar.fileInput().setInputFiles({ name, mimeType: 'application/pdf', buffer: PDF_BYTES });
    await expect(omnibar.fileChip()).toHaveCount(1);
}

test.describe('omnibar attachment privacy disclaimer', () => {
    test('shows on staging a file and reports the display once', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;

        await expect(omnibar.noticeDrawer()).toHaveCount(0);

        await attachFile(omnibar);

        await expect(omnibar.noticeDrawer()).toBeVisible();
        await expect(omnibar.noticeDrawer()).toContainText(DISCLAIMER);
        await omnibar.expectMethodCalledWith('omnibar_attachmentPrivacyDisclaimerShown', { kind: 'file' });
    });

    test('reports kind image for an image attachment', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;

        await omnibar.fileInput().setInputFiles({ name: 'shot.png', mimeType: 'image/png', buffer: TINY_PNG });

        await expect(omnibar.noticeDrawer()).toBeVisible();
        await omnibar.expectMethodCalledWith('omnibar_attachmentPrivacyDisclaimerShown', { kind: 'image' });
    });

    test('stays hidden when native says the cap is reached', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, false);
        const { omnibar } = harness;

        await attachFile(omnibar);

        await expect(omnibar.noticeDrawer()).toHaveCount(0);
        await omnibar.expectMethodNotCalled('omnibar_attachmentPrivacyDisclaimerShown');
    });

    test('removing the attachment ends the display, so re-attaching spends another', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;

        await attachFile(omnibar);
        await expect(omnibar.noticeDrawer()).toBeVisible();

        await omnibar.removeFileButton('q3-report.pdf').click();
        await expect(omnibar.fileChip()).toHaveCount(0);
        await expect(omnibar.noticeDrawer()).toHaveCount(0);

        await attachFile(omnibar);
        await expect(omnibar.noticeDrawer()).toBeVisible();
        await omnibar.expectExactMethodCallCount('omnibar_attachmentPrivacyDisclaimerShown', 2);
    });

    test('toggling out of Duck.ai and back does not spend another display', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;

        await attachFile(omnibar);
        await expect(omnibar.noticeDrawer()).toContainText(DISCLAIMER);

        for (let toggle = 0; toggle < 3; toggle++) {
            await omnibar.switchMode({ mode: 'search' });
            await expect(omnibar.noticeDrawer()).toHaveCount(0);
            await omnibar.switchMode({ mode: 'ai' });
            await expect(omnibar.fileChip()).toHaveCount(1);
            await expect(omnibar.noticeDrawer()).toContainText(DISCLAIMER);
        }

        await omnibar.expectExactMethodCallCount('omnibar_attachmentPrivacyDisclaimerShown', 1);
    });

    test('submitting a search while an attachment is staged does not spend another display', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;

        await attachFile(omnibar);
        await omnibar.switchMode({ mode: 'search' });
        await omnibar.searchInput().fill('pizza');
        await omnibar.searchInput().press('Enter');
        await omnibar.switchMode({ mode: 'ai' });

        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(omnibar.noticeDrawer()).toContainText(DISCLAIMER);
        await omnibar.expectExactMethodCallCount('omnibar_attachmentPrivacyDisclaimerShown', 1);
    });

    test('toggling Create Image while an attachment is staged does not spend another display', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true, { 'omnibar.enableImageGeneration': 'true' });
        const { omnibar } = harness;

        await attachFile(omnibar);
        await omnibar.toolsMenuButton().click();
        await omnibar.createImageMenuItem().click();
        await omnibar.createImageChip().click();

        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(omnibar.noticeDrawer()).toContainText(DISCLAIMER);
        await omnibar.expectExactMethodCallCount('omnibar_attachmentPrivacyDisclaimerShown', 1);
    });

    test('hiding and restoring the widget does not spend another display', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true, { omnibar: true });
        const { omnibar } = harness;

        await attachFile(omnibar);
        await expect(omnibar.noticeDrawer()).toContainText(DISCLAIMER);

        await omnibar.customizeButton().click();
        await omnibar.toggleSearchButton().click();
        // The wrapper stays mounted; assert on the omnibar.
        await expect(omnibar.tabList()).toHaveCount(0);

        await omnibar.toggleSearchButton().click();
        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(omnibar.noticeDrawer()).toContainText(DISCLAIMER);

        await omnibar.expectExactMethodCallCount('omnibar_attachmentPrivacyDisclaimerShown', 1);
    });

    test('attaching again after submit spends another display', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;

        await attachFile(omnibar);
        await expect(omnibar.noticeDrawer()).toBeVisible();
        await omnibar.submitChat();
        await expect(omnibar.noticeDrawer()).toHaveCount(0);

        await attachFile(omnibar);
        await expect(omnibar.noticeDrawer()).toBeVisible();
        await omnibar.expectExactMethodCallCount('omnibar_attachmentPrivacyDisclaimerShown', 2);
    });

    test('shows three times, stays up for the one that spends the last display, then stops', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;

        for (let display = 1; display <= 3; display++) {
            await attachFile(omnibar);
            await expect(omnibar.noticeDrawer()).toContainText(DISCLAIMER);
            await omnibar.submitChat();
        }

        await attachFile(omnibar);
        await expect(omnibar.noticeDrawer()).toHaveCount(0);
        await omnibar.expectExactMethodCallCount('omnibar_attachmentPrivacyDisclaimerShown', 3);
    });

    test('learn more notifies native and keeps the attachment staged', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;

        await attachFile(omnibar);
        await omnibar.attachmentPrivacyLearnMore().click();

        await omnibar.expectMethodCalledWith('omnibar_openAttachmentPrivacyLearnMore', { kind: 'file' });
        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(omnibar.noticeDrawer()).toBeVisible();
    });

    test('outranks the create-image notice', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;

        await omnibar.didReceiveConfig({
            ...AI_CONFIG,
            showAttachmentPrivacyDisclaimer: true,
            createImageModelSwitch: { message: 'Now using GPT-5.4' },
        });
        await omnibar.focusChatInput();
        await expect(omnibar.noticeDrawer()).toContainText('Now using GPT-5.4');

        await attachFile(omnibar);

        await expect(omnibar.noticeDrawer()).toContainText(DISCLAIMER);
        await expect(omnibar.noticeDrawer()).not.toContainText('Now using GPT-5.4');
    });

    test('restores required notices when a persistent drawer error clears', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        const { omnibar } = harness;
        await openAiOmnibar(harness, true, {
            'omnibar.requiresAiTermsAcceptance': 'true',
            'omnibar.enableAttachTabs': 'true',
            'omnibar.tabMaxAttached': '1',
        });
        await omnibar.fileInput().setInputFiles({ name: 'notes.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        const drawer = page.getByTestId('notice-drawer');
        const terms = page.locator('#omnibar-terms-disclaimer');
        const privacy = page.locator('#omnibar-attachment-privacy-disclaimer');
        const error = drawer.getByRole('alert');

        await expect(terms).toBeVisible();
        await expect(privacy).toBeVisible();
        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@star');
        await omnibar.mentionOption('Starbucks Coffee Company').click();
        await expect(omnibar.tabChip()).toHaveCount(1);
        await expect(terms).toBeVisible();
        await expect(error).toHaveCount(0);
        await omnibar.expectMethodNotCalled('omnibar_attachmentErrorShown');
        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@macbook');
        await omnibar.mentionOption('MacBook Neo - Apple').click();
        await expect(omnibar.tabChip()).toHaveCount(2);
        await expect(error).toContainText('You can only add 1 tabs at a time.');
        await expect(terms).toHaveCount(0);
        await expect(privacy).toHaveCount(0);
        await expect(omnibar.context().getByRole('button', { name: 'Ask' })).toBeDisabled();
        await expect(drawer.getByRole('button')).toHaveCount(0);

        await omnibar.removeTabButton('MacBook Neo - Apple').click();
        await expect(error).toHaveCount(0);
        await expect(terms).toBeVisible();
        await expect(privacy).toBeVisible();
        await expect(omnibar.context().getByRole('button', { name: 'Ask' })).toBeEnabled();
    });

    for (const platformName of ['macos', 'windows']) {
        test(`shows a failed @-attachment alongside terms and file privacy on ${platformName}`, async ({ page }, workerInfo) => {
            const harness = setup(page, workerInfo);
            const { omnibar } = harness;
            await page.clock.install();
            await openAiOmnibar(
                harness,
                true,
                {
                    'omnibar.requiresAiTermsAcceptance': 'true',
                    'omnibar.enableAttachTabs': 'true',
                },
                platformName,
            );
            await attachFile(omnibar);

            await omnibar.chatInput().focus();
            await omnibar.chatInput().pressSequentially('@fails');
            await omnibar.mentionOption('Tab That Fails to Extract').click();

            const drawer = omnibar.noticeDrawer();
            const alert = drawer.getByRole('alert');
            await expect(alert).toHaveText("This page can't be read. Try adding it again.");
            await expect(alert).toHaveCount(1);
            await expect(omnibar.termsLink()).toBeVisible();
            await expect(drawer.getByText(DISCLAIMER)).toBeVisible();
            await expect(omnibar.tabChip()).toHaveCount(0);
            await expect(omnibar.fileChip()).toHaveCount(1);

            await omnibar.chatInput().fill('summarize this file');
            await expect(alert).toBeVisible();
            await omnibar.askButton().click();
            const params = await omnibar.lastSubmitChatParams();
            expect(params.chat).toBe('summarize this file');
            expect(params.aiTermsAccepted).toBe(true);
            expect(params.pageContext ?? []).toEqual([]);
            await expect(omnibar.chatInput()).toHaveValue('');
            await expect(omnibar.fileChip()).toHaveCount(0);
            expect(await alert.count()).toBe(0);
        });
    }

    test('stacks under the terms disclaimer on a first prompt', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true, { 'omnibar.requiresAiTermsAcceptance': 'true' });
        const { omnibar } = harness;

        await expect(omnibar.noticeDrawer()).toHaveText(/anonymizes your chats/);
        await expect(omnibar.noticeDrawer()).not.toContainText(DISCLAIMER);

        await attachFile(omnibar);

        await expect(omnibar.noticeDrawer()).toHaveText(/anonymizes your chats.*Files are automatically scanned/);
        await omnibar.expectMethodCalledWith('omnibar_attachmentPrivacyDisclaimerShown', { kind: 'file' });
    });

    test('does not spend a hidden disclosure behind terms and a usage block', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, false);
        const { omnibar } = harness;
        await attachFile(omnibar);

        await omnibar.didReceiveConfig({
            ...AI_CONFIG,
            requiresAiTermsAcceptance: true,
            showAttachmentPrivacyDisclaimer: true,
            usageLimits: { message: 'Daily limit reached', blocksPrompt: true },
        });

        await expect(omnibar.noticeDrawer()).toContainText('Daily limit reached');
        await expect(page.locator('#omnibar-attachment-privacy-disclaimer')).toHaveCount(0);
        await omnibar.expectMethodNotCalled('omnibar_attachmentPrivacyDisclaimerShown');

        await omnibar.didReceiveConfig({
            ...AI_CONFIG,
            requiresAiTermsAcceptance: true,
            showAttachmentPrivacyDisclaimer: true,
        });

        await expect(page.locator('#omnibar-attachment-privacy-disclaimer')).toBeVisible();
        await omnibar.expectExactMethodCallCount('omnibar_attachmentPrivacyDisclaimerShown', 1);
    });

    test('hides an owned disclosure during a block without spending another display', async ({ page }, workerInfo) => {
        const harness = setup(page, workerInfo);
        await openAiOmnibar(harness, true);
        const { omnibar } = harness;
        await attachFile(omnibar);
        await expect(page.locator('#omnibar-attachment-privacy-disclaimer')).toBeVisible();

        await omnibar.didReceiveConfig({
            ...AI_CONFIG,
            showAttachmentPrivacyDisclaimer: false,
            usageLimits: { message: 'Daily limit reached', blocksPrompt: true },
        });
        await expect(page.locator('#omnibar-attachment-privacy-disclaimer')).toHaveCount(0);

        await omnibar.didReceiveConfig({ ...AI_CONFIG, showAttachmentPrivacyDisclaimer: false });
        await expect(page.locator('#omnibar-attachment-privacy-disclaimer')).toBeVisible();
        await omnibar.expectExactMethodCallCount('omnibar_attachmentPrivacyDisclaimerShown', 1);
    });

    for (const colorScheme of ['light', 'dark']) {
        test(`uses the terms disclosure text color in ${colorScheme} mode`, async ({ page }, workerInfo) => {
            await page.emulateMedia({ colorScheme: /** @type {'light' | 'dark'} */ (colorScheme) });
            const harness = setup(page, workerInfo);
            await openAiOmnibar(harness, true, { 'omnibar.requiresAiTermsAcceptance': 'true' });
            await attachFile(harness.omnibar);

            const notice = page.locator('#omnibar-attachment-privacy-disclaimer');
            await expect(notice).toBeVisible();
            const termsColor = await page.locator('#omnibar-terms-disclaimer').evaluate((element) => getComputedStyle(element).color);
            await expect(notice).toHaveCSS('color', termsColor);
        });
    }
});
