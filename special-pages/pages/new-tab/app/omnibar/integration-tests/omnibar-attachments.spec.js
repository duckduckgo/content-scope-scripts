/* global Buffer */
import { expect, test } from '@playwright/test';
import { NewtabPage } from '../../../integration-tests/new-tab.page.js';
import { OmnibarPage } from './omnibar.page.js';
import { ATTACHMENT_ERROR_DURATION } from '../components/chat-tools/attachments/attachmentErrors.js';

/**
 * Functional coverage for the omnibar attachment features (open-tab content +
 * PDF files), asserting the shape of the outgoing `omnibar_submitChat` payload
 * via the dev mock transport (`omnibar.mock-transport.js`).
 */

/** A tiny valid PDF, base64-encoded, used to drive `setInputFiles` without a fixture file. */
const PDF_BYTES = Buffer.from(
    'JVBERi0xLjEKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbXS9Db3VudCAwPj5lbmRvYmoKdHJhaWxlcjw8L1Jvb3QgMSAwIFI+Pgo=',
    'base64',
);

/** A 1x1 PNG, base64-encoded, used to drive image `setInputFiles` without a fixture file. */
const TINY_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwADhQGAWjR9awAAAABJRU5ErkJggg==', 'base64');

/** @param {import('@playwright/test').Page} page @param {import('@playwright/test').TestInfo} workerInfo */
function setup(page, workerInfo) {
    const ntp = NewtabPage.create(page, workerInfo);
    const omnibar = new OmnibarPage(ntp);
    return { ntp, omnibar };
}

const FILE_CONFIG = {
    mode: /** @type {const} */ ('ai'),
    enableAi: true,
    enableAiChatTools: true,
    enableAttachTabs: true,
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

/**
 * @param {import('@playwright/test').Page} page
 * @param {{ content?: string, data?: string, mimeType?: string }} body
 */
async function mockStarbucksTabContent(page, body) {
    await page.evaluate((body) => {
        window.__playwright_01.mockResponses = {
            ...window.__playwright_01.mockResponses,
            omnibar_getTabContent: {
                // @ts-expect-error - mock response override
                pageContext: { title: 'Starbucks Coffee Company', url: 'https://www.starbucks.com/', favicon: null, ...body },
            },
        };
    }, body);
}

test.describe('attachment error color', () => {
    const backgrounds = [
        { kind: 'default', params: { light: {}, dark: {} } },
        { kind: 'color', params: { light: { background: 'color05' }, dark: { background: 'color01' } } },
        {
            kind: 'userImage',
            params: {
                light: { background: 'userImage:02', userImages: 'true' },
                dark: { background: 'userImage:01', userImages: 'true' },
            },
        },
    ];

    for (const colorScheme of /** @type {const} */ (['light', 'dark'])) {
        for (const { kind, params } of backgrounds) {
            test(
                'uses the destructive text color for the message and glyph in ' + colorScheme + ' with a ' + kind + ' background',
                async ({ page }, workerInfo) => {
                    const { ntp, omnibar } = setup(page, workerInfo);
                    const browserTheme = colorScheme === 'light' ? 'dark' : 'light';
                    await page.emulateMedia({ colorScheme: kind === 'default' ? colorScheme : browserTheme });
                    await ntp.reducedMotion();
                    await ntp.openPage({
                        platformName: 'windows',
                        additional: {
                            ...params[colorScheme],
                            'omnibar.mode': 'ai',
                            'omnibar.enableAttachTabs': 'true',
                            'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                        },
                    });
                    await omnibar.ready();
                    await expect(page.locator('body')).toHaveAttribute('data-background-kind', kind);

                    await omnibar.attachTab('Tab That Fails to Extract');
                    const alert = page.getByTestId('notice-drawer').getByRole('alert');
                    await expect(alert.locator('xpath=ancestor::*[@data-theme][1]')).toHaveAttribute('data-theme', colorScheme);
                    const message = alert.getByText("This page can't be read. Try adding it again.");
                    await expect(message).toBeVisible();
                    const destructiveColor = await alert.evaluate((row, theme) => {
                        const sample = document.createElement('span');
                        sample.style.color =
                            'var(--ds-color-theme-destructive-text-primary, var(--ds-color-theme-default-' +
                            theme +
                            '-destructive-text-primary))';
                        row.append(sample);
                        const color = getComputedStyle(sample).color;
                        sample.remove();
                        return color;
                    }, colorScheme);
                    await expect(message).toHaveCSS('color', destructiveColor);
                    await expect(alert.locator('svg path').first()).toHaveCSS('fill', destructiveColor);
                },
            );
        }
    }
});

test.describe('omnibar tab attachment', () => {
    test('sends a pending tab when native refreshes the same selected model', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.tabReadDelay': '10000' },
        });
        await omnibar.ready();
        await omnibar.didReceiveConfig(FILE_CONFIG);
        await omnibar.attachTab('Starbucks Coffee Company');
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });
        await omnibar.types({ mode: 'ai', value: 'summarize this tab' });
        await omnibar.submitChat();
        await omnibar.expectMethodNotCalled('omnibar_submitChat');

        const model = { ...FILE_CONFIG.aiModelSections[0].items[0], shortName: 'Updated Haiku' };
        await omnibar.didReceiveConfig({ ...FILE_CONFIG, aiModelSections: [{ items: [model] }] });
        await expect(omnibar.modelSelectorButton()).toContainText('Updated Haiku');
        await page.clock.fastForward(10000);

        const params = await omnibar.lastSubmitChatParams();
        expect(params.modelId).toBe(model.id);
        expect(params.pageContext?.map(({ tabId }) => tabId)).toEqual(['tab-2']);
    });

    for (const platformName of ['windows', 'macos']) {
        for (const [description, body] of /** @type {const} */ ([
            ['empty', { content: '' }],
            ['whitespace-only', { content: ' \n\t' }],
            ['metadata-only', {}],
        ])) {
            test(`rejects tab reads with ${description} content on ${platformName}`, async ({ page }, workerInfo) => {
                const { ntp, omnibar } = setup(page, workerInfo);
                await ntp.openPage({
                    platformName,
                    additional: {
                        'omnibar.mode': 'ai',
                        'omnibar.enableAttachTabs': 'true',
                        'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                    },
                });
                await omnibar.ready();
                await mockStarbucksTabContent(page, body);
                await omnibar.attachTab('Starbucks Coffee Company');

                await expect(omnibar.context().getByText("This page can't be read. Try adding it again.")).toBeVisible();
                await expect(omnibar.tabChip()).toHaveCount(0);
                await expect(omnibar.chatSubmitButton()).toBeDisabled();
                await omnibar.expectMethodNotCalled('omnibar_submitChat');
            });
        }
        test(`submits a PDF tab with empty extracted text on ${platformName}`, async ({ page }, workerInfo) => {
            const { ntp, omnibar } = setup(page, workerInfo);
            await ntp.openPage({
                platformName,
                additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'claude-haiku-4-5' },
            });
            await omnibar.ready();
            const body = { content: '', data: PDF_BYTES.toString('base64'), mimeType: 'application/pdf' };
            await mockStarbucksTabContent(page, body);
            await omnibar.attachTab('Starbucks Coffee Company');
            await expect(omnibar.tabChip()).toHaveCount(1);
            await omnibar.submitChat();

            const params = await omnibar.lastSubmitChatParams();
            expect(params.pageContext).toEqual([expect.objectContaining({ tabId: 'tab-2', ...body })]);
        });
    }

    for (const platformName of ['macos', 'windows']) {
        test(`keeps the prompt when a read fails during Ask and submits after the error expires on ${platformName}`, async ({
            page,
        }, workerInfo) => {
            const { ntp, omnibar } = setup(page, workerInfo);
            await page.clock.install();
            await ntp.reducedMotion();
            await ntp.openPage({
                platformName,
                additional: {
                    'omnibar.mode': 'ai',
                    'omnibar.enableAttachTabs': 'true',
                    'omnibar.requiresAiTermsAcceptance': 'true',
                    'omnibar.tabReadDelay': '5000',
                    'omnibar.unreadableTab': 'tab-2',
                },
            });
            await omnibar.ready();
            const prompt = 'summarize this page';
            await omnibar.chatInput().fill(prompt);
            await omnibar.attachTab('Starbucks Coffee Company');
            await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });

            await omnibar.askButton().click();
            await omnibar.expectMethodNotCalled('omnibar_submitChat');
            await page.clock.fastForward(5000);

            const alert = omnibar.noticeDrawer().getByRole('alert');
            await expect(alert).toHaveText("This page can't be read. Try adding it again.");
            await expect(omnibar.termsLink()).toBeVisible();
            await expect(omnibar.tabChip()).toHaveCount(0);
            await expect(omnibar.chatInput()).toHaveValue(prompt);
            await omnibar.expectMethodNotCalled('omnibar_submitChat');

            await page.clock.fastForward(6100);
            await expect(alert).toHaveCount(0);
            await omnibar.askButton().click();

            const params = await omnibar.lastSubmitChatParams();
            expect(params.chat).toBe(prompt);
            expect(params.aiTermsAccepted).toBe(true);
            expect(params.pageContext ?? []).toEqual([]);
            await expect(omnibar.chatInput()).toHaveValue('');
            await expect(alert).toHaveCount(0);
        });

        test(`expires a visible read error while Create Image hides it on ${platformName}`, async ({ page }, workerInfo) => {
            const { ntp, omnibar } = setup(page, workerInfo);
            await page.clock.install();
            await ntp.reducedMotion();
            await ntp.openPage({
                platformName,
                additional: {
                    'omnibar.mode': 'ai',
                    'omnibar.enableAttachTabs': 'true',
                    'omnibar.enableAiChatTools': 'true',
                    'omnibar.enableImageGeneration': 'true',
                    'omnibar.selectedModelId': 'claude-haiku-4-5',
                },
            });
            await omnibar.ready();
            await omnibar.attachTab('Tab That Fails to Extract');
            const alert = omnibar.noticeDrawer().getByRole('alert');
            await expect(alert).toHaveText("This page can't be read. Try adding it again.");

            await omnibar.toolsMenuButton().click();
            await omnibar.createImageMenuItem().click();
            await expect(omnibar.createImageChip()).toBeVisible();
            await expect(alert).toHaveCount(0);
            await page.clock.fastForward(6100);

            await omnibar.createImageChip().click();
            await expect(omnibar.chatInput()).toBeVisible();
            await expect(alert).toHaveCount(0);
        });
    }

    test('waits for a pending page read at Send', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.tabReadDelay': '10000',
            },
        });
        await omnibar.ready();
        await omnibar.types({ mode: 'ai', value: 'summarize this page' });
        await omnibar.attachTab('Starbucks Coffee Company');
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });
        await omnibar.submitChat();
        expect(await ntp.mocks.outgoing({ names: ['omnibar_submitChat'] })).toHaveLength(0);
        await page.clock.fastForward(10000);

        const params = await omnibar.lastSubmitChatParams();
        expect(params.chat).toBe('summarize this page');
        expect(params.pageContext?.map((context) => context.tabId)).toEqual(['tab-2']);
    });

    test('attaches and submits a tab when native normalizes the content URL', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        const contentUrl = 'https://www.starbucks.com/#menu';
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.tabContentUrl': contentUrl,
            },
        });
        await omnibar.ready();

        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);
        await omnibar.types({ mode: 'ai', value: 'compare these' });
        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.chat).toBe('compare these');
        expect(params.pageContext).toEqual([
            expect.objectContaining({ tabId: 'tab-2', title: 'Starbucks Coffee Company', url: contentUrl }),
        ]);
    });

    for (const nativeRejects of [true, false]) {
        test(`shows the plan file size error for an oversized Windows PDF tab (native rejects: ${nativeRejects})`, async ({
            page,
        }, workerInfo) => {
            const { ntp, omnibar } = setup(page, workerInfo);
            await ntp.openPage({
                platformName: 'windows',
                additional: {
                    'omnibar.mode': 'ai',
                    'omnibar.enableAttachTabs': 'true',
                    'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                    ...(nativeRejects
                        ? { 'omnibar.oversizedTab': 'tab-2' }
                        : { 'omnibar.pdfTabs': 'tab-2', 'omnibar.pdfTabBytes': '2097152' }),
                    'omnibar.fileMaxFileSizeMB': '1',
                    'omnibar.requiresAiTermsAcceptance': 'true',
                },
            });
            await omnibar.ready();
            await omnibar.attachTab('Starbucks Coffee Company');
            await expect(page.getByTestId('notice-drawer').getByRole('alert')).toHaveText(
                'This file is too large. The maximum file size is 1MB.',
            );
            await expect(page.locator('#omnibar-terms-disclaimer')).toBeVisible();
            await expect(omnibar.tabChip()).toHaveCount(0);
            const [event] = await ntp.mocks.waitForCallCount({ method: 'omnibar_attachmentErrorShown', count: 1 });
            expect(event.payload.params).toEqual({ error: 'fileTooLarge', reason: 'size_exceeded' });
        });
    }

    test('expires the Windows PDF tab size notice after six seconds and shows it again on retry', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.reducedMotion();
        await ntp.openPage({
            platformName: 'windows',
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.oversizedTab': 'tab-2',
                'omnibar.fileMaxFileSizeMB': '25',
            },
        });
        await omnibar.ready();
        const alert = page.getByTestId('notice-drawer').getByRole('alert');
        const message = 'This file is too large. The maximum file size is 25MB.';
        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(alert).toHaveText(message);
        await page.clock.fastForward(5000);
        await expect(alert).toHaveText(message);
        await page.clock.fastForward(1100);
        await expect(alert).toHaveCount(0);
        await expect(omnibar.tabChip()).toHaveCount(0);
        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(alert).toHaveText(message);
    });

    for (const reducedMotion of /** @type {const} */ (['no-preference', 'reduce'])) {
        test(`dismisses the Windows drawer error with ${reducedMotion} motion preference`, async ({ page }, workerInfo) => {
            const { ntp, omnibar } = setup(page, workerInfo);
            await page.emulateMedia({ reducedMotion });
            await ntp.openPage({
                platformName: 'windows',
                additional: {
                    'omnibar.mode': 'ai',
                    'omnibar.enableAiChatTools': 'true',
                    'omnibar.selectedModelId': 'claude-haiku-4-5',
                    'omnibar.fileMaxPerConversation': '1',
                },
            });
            await omnibar.ready();
            await omnibar
                .fileInput()
                .setInputFiles(['a.pdf', 'b.pdf'].map((name) => ({ name, mimeType: 'application/pdf', buffer: PDF_BYTES })));
            const drawer = page.getByTestId('notice-drawer');
            await expect(drawer.getByRole('alert')).toHaveText('You can only add 1 files per conversation.');
            await page.evaluate(() => {
                document.addEventListener('animationstart', (event) => {
                    if (event.target instanceof Element && event.target.matches('[data-notice-exiting]')) {
                        document.documentElement.dataset.errorExitAnimated = 'true';
                    }
                });
            });
            await omnibar.removeFileButton('b.pdf').click();
            await expect(drawer.getByRole('alert')).toHaveCount(0);
            await expect(drawer.locator('[data-notice-exiting]')).toHaveCount(0);
            const animated = await page.locator('html').getAttribute('data-error-exit-animated');
            expect(animated).toBe(reducedMotion === 'reduce' ? null : 'true');
        });
    }

    for (const encrypted of [false, true]) {
        test(`shows matching Windows PDF tab and picker errors (encrypted: ${encrypted})`, async ({ page }, workerInfo) => {
            const { ntp, omnibar } = setup(page, workerInfo);
            const bytes = Buffer.from('PDF fixture for native inspection');
            const data = bytes.toString('base64');
            const inspection = encrypted ? { status: 'encrypted' } : { status: 'readable', pageCount: 2 };
            await ntp.openPage({
                platformName: 'windows',
                additional: {
                    'omnibar.mode': 'ai',
                    'omnibar.enableAiChatTools': 'true',
                    'omnibar.enableAttachTabs': 'true',
                    'omnibar.selectedModelId': 'claude-haiku-4-5',
                    'omnibar.fileMaxPagesPerFile': '1',
                    'omnibar.pdfTabs': 'tab-2',
                    'omnibar.pdfTabData': data,
                    'omnibar.pdfInspection': JSON.stringify({ [data]: inspection }),
                },
            });
            await omnibar.ready();
            const alert = page.getByTestId('notice-drawer').getByRole('alert');
            const message = encrypted
                ? "We can't read the files added because at least one of them is encrypted."
                : 'One of the files added has more pages than we support. Please add files with 1 pages or fewer.';
            await omnibar.attachTab('Starbucks Coffee Company');
            await expect(alert).toHaveText(message);
            await expect(omnibar.tabChip()).toHaveCount(0);
            await ntp.mocks.waitForCallCount({ method: 'omnibar_attachmentErrorShown', count: 1 });
            await omnibar.fileInput().setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: bytes });
            const events = await ntp.mocks.waitForCallCount({ method: 'omnibar_attachmentErrorShown', count: 2 });
            expect(events[1].payload.params).toEqual(events[0].payload.params);
            await expect(alert).toHaveText(message);
            await expect(omnibar.fileChip()).toHaveCount(0);
        });
    }

    for (const platformName of /** @type {const} */ (['windows', 'macos'])) {
        for (const data of ['', 'JVBERg==']) {
            test(`shows the unreadable PDF tab notice alongside required terms on ${platformName} (${data ? 'native rejection' : 'empty content'})`, async ({
                page,
            }, workerInfo) => {
                const { ntp, omnibar } = setup(page, workerInfo);
                await ntp.reducedMotion();
                await ntp.openPage({
                    platformName,
                    additional: {
                        'omnibar.mode': 'ai',
                        'omnibar.enableAttachTabs': 'true',
                        'omnibar.requiresAiTermsAcceptance': 'true',
                        'omnibar.pdfTabs': 'tab-2',
                        'omnibar.pdfTabData': data,
                        'omnibar.pdfInspection': JSON.stringify({ [data]: { status: 'unreadable' } }),
                    },
                });
                await omnibar.ready();
                const drawer = omnibar.noticeDrawer();
                const terms = drawer.getByText('DuckDuckGo anonymizes your chats.', { exact: true });
                await expect(terms).toBeVisible();

                await omnibar.attachTab('Starbucks Coffee Company');

                await expect(drawer.getByRole('alert')).toHaveText(
                    "We can't read one of the files attached. Please check that it isn't corrupted and try again.",
                );
                await expect(terms).toBeVisible();
                await expect(omnibar.tabChip()).toHaveCount(0);
                await omnibar.expectMethodCalledWith('omnibar_attachmentErrorShown', { error: 'fileUnreadable', reason: 'unreadable' });
            });
        }
    }

    test('attaches and submits a PDF tab when native returns a different URL', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        const contentUrl = 'https://example.com/document.pdf#page=2';
        await ntp.openPage({
            platformName: 'windows',
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                'omnibar.pdfTabs': 'tab-2',
                'omnibar.pdfTabData': PDF_BYTES.toString('base64'),
                'omnibar.tabContentUrl': contentUrl,
            },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(omnibar.tabChip()).toHaveCount(0);
        await omnibar.types({ mode: 'ai', value: 'summarize this PDF' });
        await omnibar.submitChat();

        const { pageContext } = await omnibar.lastSubmitChatParams();
        expect(pageContext).toEqual([expect.objectContaining({ tabId: 'tab-2', url: contentUrl, mimeType: 'application/pdf' })]);
    });

    test('shows a PDF tab with the picked PDF chip and sends it as page context', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        const data = PDF_BYTES.toString('base64');
        await ntp.openPage({
            platformName: 'windows',
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                'omnibar.pdfTabs': 'tab-2',
                'omnibar.pdfTabData': data,
                'omnibar.tabReadDelay': '1500',
            },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        // The chip must keep its node when the read finishes, or it pops in again and drops focus.
        await omnibar.tabChip().evaluate((chip) => chip.setAttribute('data-test-kept', ''));

        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(omnibar.fileChip()).toHaveAttribute('data-test-kept', '');
        await expect(omnibar.tabChip()).toHaveCount(0);
        await expect(omnibar.fileChip()).toContainText('PDF');
        await expect(omnibar.fileChip()).toContainText('Starbucks Coffee Company');

        await omnibar.types({ mode: 'ai', value: 'summarize this PDF' });
        await omnibar.submitChat();
        const params = await omnibar.lastSubmitChatParams();
        expect(params.files).toBeUndefined();
        expect(params.pageContext).toEqual([expect.objectContaining({ tabId: 'tab-2', mimeType: 'application/pdf', data })]);
    });

    test('attaches a PDF tab without inspection when native PDF inspection is disabled', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        const data = PDF_BYTES.toString('base64');
        await ntp.openPage({
            platformName: 'windows',
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.enablePdfInspection': 'false',
                'omnibar.pdfTabs': 'tab-2',
                'omnibar.pdfTabData': data,
                'omnibar.pdfInspection': JSON.stringify({ [data]: { status: 'encrypted' } }),
            },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await omnibar.submitChat();
        const params = await omnibar.lastSubmitChatParams();

        expect(params.pageContext).toEqual([expect.objectContaining({ tabId: 'tab-2', mimeType: 'application/pdf', data })]);
        await omnibar.expectMethodNotCalled('omnibar_inspectPdf');
        await expect(omnibar.noticeDrawer().getByRole('alert')).toHaveCount(0);
    });
    test('counts Windows PDF tabs and picked files against the same plan cap', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.openPage({
            platformName: 'windows',
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                'omnibar.fileMaxPerConversation': '1',
                'omnibar.pdfTabs': 'tab-2',
                'omnibar.pdfTabData': PDF_BYTES.toString('base64'),
                'omnibar.tabReadDelay': '800',
            },
        });
        await omnibar.ready();
        await omnibar.fileInput().setInputFiles({ name: 'small.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(1);
        await omnibar.attachTab('MacBook Neo - Apple');
        await expect(omnibar.tabChip()).toHaveCount(1);
        await omnibar.types({ mode: 'ai', value: 'summarize these' });
        await expect(omnibar.chatSubmitButton()).toBeEnabled();

        await omnibar.attachTab('Starbucks Coffee Company');
        await omnibar.chatInput().press('Enter');
        await expect(omnibar.fileLimitWarning()).toBeVisible();
        await expect(omnibar.tabChip()).toHaveCount(1);
        await expect(omnibar.fileChip()).toHaveCount(2);
        await expect(omnibar.chatSubmitButton()).toBeDisabled();
        await omnibar.removeTabButton('Starbucks Coffee Company').click();
        await expect(omnibar.chatSubmitButton()).toBeEnabled();
        await omnibar.submitChat();
        const submitted = await omnibar.lastSubmitChatParams();
        expect(submitted.files).toHaveLength(1);
        expect(submitted.pageContext?.map(({ title }) => title)).toEqual(['MacBook Neo - Apple']);
    });

    test('skips an empty submission when its only tab closes during the read', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.tabReadDelay': '10000',
            },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });
        await omnibar.submitChat();
        expect(await ntp.mocks.outgoing({ names: ['omnibar_submitChat'] })).toHaveLength(0);
        await page.evaluate(() => {
            const url = new URL(window.location.href);
            url.searchParams.set('omnibar.noOpenTabs', 'true');
            window.history.replaceState(null, '', url);
            document.dispatchEvent(new Event('visibilitychange'));
        });

        await expect(omnibar.tabChip()).toHaveCount(0);
        await page.clock.fastForward(10000);

        await omnibar.types({ mode: 'ai', value: 'keep this prompt' });
        await omnibar.submitChat();
        const params = await omnibar.lastSubmitChatParams();
        expect(params.chat).toBe('keep this prompt');
        expect(await ntp.mocks.outgoing({ names: ['omnibar_submitChat'] })).toHaveLength(1);
        expect(params.pageContext).toBeUndefined();
    });

    test('reads and sends the new page after an attached tab navigates', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });
        await page.clock.fastForward(150);
        await omnibar.types({ mode: 'ai', value: 'summarize the current page' });
        await page.evaluate(() => {
            const url = new URL(window.location.href);
            url.searchParams.set('omnibar.navigatedTab', 'tab-2');
            url.searchParams.set('omnibar.tabReadDelay', '10000');
            window.history.replaceState(null, '', url);
            document.dispatchEvent(new Event('visibilitychange'));
        });

        await expect(omnibar.removeTabButton('New page in the same tab')).toBeVisible();
        await omnibar.submitChat();
        expect(await ntp.mocks.outgoing({ names: ['omnibar_submitChat'] })).toHaveLength(0);
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 2 });
        await page.clock.fastForward(10000);

        const params = await omnibar.lastSubmitChatParams();
        expect(params.pageContext).toEqual([
            expect.objectContaining({
                tabId: 'tab-2',
                url: 'https://example.com/new-page',
                content: 'Mock content for the new page.',
            }),
        ]);
    });

    test('keeps a read error until Duck.ai is shown again', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.tabReadDelay': '10000',
                'omnibar.unreadableTab': 'tab-2',
            },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });
        await omnibar.switchMode({ mode: 'search' });
        await page.clock.runFor(16500);
        await omnibar.switchMode({ mode: 'ai' });
        await expect(omnibar.context().getByText("This page can't be read. Try adding it again.")).toBeVisible();
        await expect(omnibar.tabChip()).toHaveCount(0);
    });

    test('disables Send for a whitespace-only prompt with no attachments', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();
        await omnibar.types({ mode: 'ai', value: '   ' });
        await expect(omnibar.chatInput()).toHaveValue('   ');
        await expect(omnibar.chatSubmitButton()).toBeDisabled();
    });

    test('keeps a pending tab when switching between Duck.ai and Search', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.tabReadDelay': '10000',
            },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });
        await omnibar.switchMode({ mode: 'search' });
        await page.clock.fastForward(10000);
        await omnibar.switchMode({ mode: 'ai' });
        await expect(omnibar.tabChip()).toHaveCount(1);
        await omnibar.submitChat();
        const params = await omnibar.lastSubmitChatParams();
        expect(params.pageContext?.map((context) => context.tabId)).toEqual(['tab-2']);
        expect(await ntp.mocks.outgoing({ names: ['omnibar_getTabContent'] })).toHaveLength(1);
    });

    test('submits tabs in chip order when the second read finishes first', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.openPage({
            platformName: 'windows',
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.tabReadDelay.tab-2': '10000',
                'omnibar.tabReadDelay.tab-1': '0',
            },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await omnibar.attachTab('MacBook Neo - Apple');
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 2 });
        await page.clock.fastForward(10000);
        await expect(omnibar.tabChip().nth(0).getByRole('button', { name: 'Remove Starbucks Coffee Company' })).toBeVisible();
        await expect(omnibar.tabChip().nth(1).getByRole('button', { name: 'Remove MacBook Neo - Apple' })).toBeVisible();
        const tabListCalls = await ntp.mocks.outgoing({ names: ['omnibar_getOpenTabs'] });
        await omnibar.submitChat();
        const params = await omnibar.lastSubmitChatParams();
        expect(params.pageContext?.map((context) => context.tabId)).toEqual(['tab-2', 'tab-1']);
        expect(await ntp.mocks.outgoing({ names: ['omnibar_getOpenTabs'] })).toHaveLength(tabListCalls.length);
    });

    test('ignores a failed read after its tab has been removed and re-added', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.tabReadDelay': '10000',
                'omnibar.unreadableTab': 'tab-2',
            },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });
        await omnibar.removeTabButton('Starbucks Coffee Company').click();
        await expect(omnibar.tabChip()).toHaveCount(0);
        await page.evaluate(() => {
            const url = new URL(window.location.href);
            url.searchParams.delete('omnibar.unreadableTab');
            url.searchParams.set('omnibar.tabReadDelay', '0');
            window.history.replaceState(null, '', url);
        });
        await omnibar.attachTab('Starbucks Coffee Company');
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 2 });
        await page.clock.fastForward(10000);
        await expect(omnibar.context().getByText("This page can't be read. Try adding it again.")).toHaveCount(0);
        await expect(omnibar.tabChip()).toHaveCount(1);
        await omnibar.submitChat();
        const params = await omnibar.lastSubmitChatParams();
        expect(params.pageContext?.map((context) => context.tabId)).toEqual(['tab-2']);
    });

    test('an attached tab alone, with no text, can be submitted', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await expect(omnibar.chatSubmitButton()).toBeDisabled();
        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);
        await expect(omnibar.chatSubmitButton()).toBeEnabled();

        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.chat).toBe('');
        expect(params.pageContext).toHaveLength(1);
    });

    test('an attached tab shows as checked when the picker is reopened', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);

        await omnibar.attachMenuButton().click();
        await omnibar.attachPageContentMenuItem().click();
        await expect(omnibar.attachTabsModalItem('Starbucks Coffee Company')).toHaveAttribute('aria-checked', 'true');
        await expect(omnibar.attachTabsModalItem('MacBook Neo - Apple')).toHaveAttribute('aria-checked', 'false');
    });

    test('the inline Recent Tabs preview toggles a tab without opening the dialog', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        // The menu previews only the five most recent tabs ('Asana' is among them; older tabs are not).
        await omnibar.attachMenuButton().click();
        await expect(omnibar.attachMenu().getByRole('menuitemcheckbox')).toHaveCount(5);
        await expect(omnibar.recentTabItem('Starbucks Coffee Company')).toHaveCount(0);

        await omnibar.recentTabItem('Asana').click();
        await expect(omnibar.tabChip()).toHaveCount(1);

        // Reopening shows the attached state inline; clicking again detaches.
        await omnibar.attachMenuButton().click();
        await expect(omnibar.recentTabItem('Asana')).toHaveAttribute('aria-checked', 'true');
        await omnibar.recentTabItem('Asana').click();
        await expect(omnibar.attachmentChips()).toHaveCount(0);
    });

    test('with no open tabs, Add Tabs is disabled and the empty state replaces Recent Tabs', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.noOpenTabs': 'true',
            },
        });
        await omnibar.ready();

        await omnibar.attachMenuButton().click();
        await expect(omnibar.attachMenu().getByText('No page content available')).toBeVisible();
        await expect(omnibar.attachPageContentMenuItem()).toHaveAttribute('aria-disabled', 'true');
        await expect(omnibar.attachMenu().getByText('Recent Tabs')).toHaveCount(0);
    });

    test('the Add Tabs dialog filters by search and shows a no-matches state', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.attachMenuButton().click();
        await omnibar.attachPageContentMenuItem().click();

        await omnibar.attachTabsModalSearch().fill('starbucks');
        await expect(omnibar.attachTabsModalItem('Starbucks Coffee Company')).toBeVisible();
        await expect(omnibar.attachTabsModalItem('MacBook Neo - Apple')).toHaveCount(0);

        await omnibar.attachTabsModalSearch().fill('zzznomatch');
        await expect(omnibar.attachTabsModal().getByText('No matching tabs')).toBeVisible();
        await expect(omnibar.attachTabsModal().getByRole('menuitemcheckbox')).toHaveCount(0);
    });

    test('cancelling the Add Tabs dialog discards the staged selection', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.attachMenuButton().click();
        await omnibar.attachPageContentMenuItem().click();
        await omnibar.attachTabsModalItem('Starbucks Coffee Company').click();
        await omnibar.attachTabsModalCancelButton().click();

        await expect(omnibar.attachmentChips()).toHaveCount(0);

        // Reopening re-seeds from the real (empty) attachment state — nothing stays checked.
        await omnibar.attachMenuButton().click();
        await omnibar.attachPageContentMenuItem().click();
        await expect(omnibar.attachTabsModalItem('Starbucks Coffee Company')).toHaveAttribute('aria-checked', 'false');
    });

    test('the Add Tabs dialog disables unchecked tabs once the cap is reached', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.tabMaxAttached': '1',
            },
        });
        await omnibar.ready();

        await omnibar.attachMenuButton().click();
        await omnibar.attachPageContentMenuItem().click();

        await omnibar.attachTabsModalItem('Starbucks Coffee Company').click();
        await expect(omnibar.attachTabsModalItem('MacBook Neo - Apple')).toHaveAttribute('aria-disabled', 'true');

        // Unchecking frees the slot again.
        await omnibar.attachTabsModalItem('Starbucks Coffee Company').click();
        await expect(omnibar.attachTabsModalItem('MacBook Neo - Apple')).not.toHaveAttribute('aria-disabled', 'true');
    });

    test('selecting an already-attached tab in the picker detaches it', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);

        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.attachmentChips()).toHaveCount(0);
    });

    test('tabs over the configured cap warn (naming the limit), block submit, and recover on removal', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                // Backend-configured cap of one tab (default is three). A cap of one keeps the
                // picker interactions to two attaches — reopening the picker per attach is slow,
                // so more attaches make the test flaky under parallel load.
                'omnibar.tabMaxAttached': '1',
            },
        });
        await omnibar.ready();

        // One tab is within the configured cap — no warning.
        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);
        await expect(omnibar.tabLimitWarning()).toHaveCount(0);

        // A second tab exceeds the cap → kept, but warns (naming the configured limit) and blocks
        // submit. The Add Tabs dialog hard-caps selection, so exceed via the @-mention picker,
        // which still allows over-attaching (the soft limit).
        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@macbook');
        await omnibar.mentionOption('MacBook Neo - Apple').click();
        await expect(omnibar.tabChip()).toHaveCount(2);
        await expect(omnibar.context().getByText('You can only add 1 tabs at a time.')).toBeVisible();
        await omnibar.types({ mode: 'ai', value: 'summarize these' });
        await expect(omnibar.chatSubmitButton()).toBeDisabled();

        // Removing the excess tab clears the warning and re-enables submit.
        await omnibar.removeTabButton('MacBook Neo - Apple').click();
        await expect(omnibar.tabChip()).toHaveCount(1);
        await expect(omnibar.tabLimitWarning()).toHaveCount(0);
        await expect(omnibar.chatSubmitButton()).toBeEnabled();
    });

    test('blocks Send while the selected tabs exceed the limit, including pending reads', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'openai_gpt-oss-120b',
                'omnibar.tabReadDelay': '2000',
                'omnibar.tabMaxAttached': '1',
            },
        });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);
        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@macbook');
        await omnibar.mentionOption('MacBook Neo - Apple').click();

        await expect(omnibar.tabChip()).toHaveCount(2);
        await expect(omnibar.tabLimitWarning()).toBeVisible();
        await expect(omnibar.chatSubmitButton()).toBeDisabled();
        expect(await ntp.mocks.outgoing({ names: ['omnibar_submitChat'] })).toHaveLength(0);
    });

    test('removing a chip drops its context from the next submit', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);

        await omnibar.removeTabButton('Starbucks Coffee Company').click();
        await expect(omnibar.attachmentChips()).toHaveCount(0);

        await omnibar.types({ mode: 'ai', value: 'hello' });
        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.pageContext).toBeUndefined();
    });

    test('rejects an unreadable tab and keeps the readable tab in a mixed selection', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.attachTab('Starbucks Coffee Company');
        await omnibar.attachTab('Tab That Fails to Extract');
        await expect(omnibar.context().getByText("This page can't be read. Try adding it again.")).toBeVisible();
        await expect(omnibar.tabChip()).toHaveCount(1);

        await omnibar.types({ mode: 'ai', value: 'summarize' });
        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.pageContext?.map((context) => context.tabId)).toEqual(['tab-2']);
    });

    test('the @-mention picker filters tabs and attaches the selected one', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@star');

        await expect(omnibar.mentionPicker()).toBeVisible();
        await expect(omnibar.mentionOption('Starbucks Coffee Company')).toBeVisible();

        await omnibar.mentionOption('Starbucks Coffee Company').click();

        await omnibar.expectChatValue('');
        await expect(omnibar.tabChip()).toHaveCount(1);
    });

    test('the @-mention picker shows an empty state when nothing matches the query', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@zzznomatch');

        await expect(omnibar.mentionPicker()).toBeVisible();
        await expect(omnibar.mentionPicker().getByText('No matching tabs')).toBeVisible();
        await expect(omnibar.mentionPicker().getByRole('option')).toHaveCount(0);
    });

    test('the @-mention picker marks attached tabs as selected and toggles them off', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@star');
        await omnibar.mentionOption('Starbucks Coffee Company').click();
        await expect(omnibar.tabChip()).toHaveCount(1);

        await omnibar.chatInput().pressSequentially('@');
        await expect(omnibar.mentionOption('Starbucks Coffee Company')).toHaveAttribute('aria-selected', 'true');
        await expect(omnibar.mentionOption('MacBook Neo - Apple')).toHaveAttribute('aria-selected', 'false');

        await omnibar.mentionOption('Starbucks Coffee Company').click();
        await expect(omnibar.attachmentChips()).toHaveCount(0);
    });

    test('reopening the @-mention picker highlights the first item, not the last active row', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        // Open, move the highlight off the first row, then commit — leaving a non-zero active index.
        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await expect(omnibar.tabChip()).toHaveCount(1);

        await omnibar.chatInput().pressSequentially('@');
        const firstOptionId = await omnibar.mentionPicker().getByRole('option').first().getAttribute('id');
        expect(firstOptionId).toBeTruthy();
        await expect(omnibar.chatInput()).toHaveAttribute('aria-activedescendant', firstOptionId ?? '');
    });

    test('Tab attaches the highlighted tab from the @-mention picker', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('Summarize @star');
        await expect(omnibar.mentionOption('Starbucks Coffee Company')).toBeVisible();
        await page.keyboard.press('Tab');

        await omnibar.expectChatValue('Summarize ');
        await expect(omnibar.tabChip()).toHaveCount(1);
        await expect(omnibar.mentionPicker()).toHaveCount(0);
        await expect(omnibar.chatInput()).toBeFocused();
    });

    test('Tab still moves focus when the @-mention picker has no matches', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@zzznomatch');
        await expect(omnibar.mentionPicker().getByText('No matching tabs')).toBeVisible();
        await page.keyboard.press('Tab');

        await expect(omnibar.chatInput()).not.toBeFocused();
        await expect(omnibar.tabChip()).toHaveCount(0);
    });

    test('a usage limit that freezes the input closes the @-mention picker', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@star');
        await expect(omnibar.mentionOption('Starbucks Coffee Company')).toBeVisible();

        await omnibar.didReceiveConfig({
            mode: 'ai',
            enableAi: true,
            enableAttachTabs: true,
            selectedModelId: 'openai_gpt-oss-120b',
            usageLimits: { message: 'Weekly limit reached', blocksPrompt: true, dismissible: true },
        });
        await expect(omnibar.chatInput()).toHaveAttribute('readonly');
        await expect(omnibar.mentionPicker()).toHaveCount(0);

        await omnibar.chatInput().focus();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Tab');

        await omnibar.expectChatValue('@star');
        await expect(omnibar.tabChip()).toHaveCount(0);
    });

    test('a very long tab title is cropped instead of widening either picker', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAttachTabs': 'true', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        const longTitle = /^Breckenreid Makes Thoughtful Illustrations/;

        await omnibar.attachMenuButton().click();
        await omnibar.attachPageContentMenuItem().click();
        await expect(omnibar.attachTabsModalItem(longTitle)).toBeVisible();
        const modalBox = await omnibar.attachTabsModal().boundingBox();
        expect(modalBox?.width ?? Infinity).toBeLessThanOrEqual(361);
        await page.keyboard.press('Escape');

        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@');
        await expect(omnibar.mentionOption(longTitle)).toBeVisible();
        const panelBox = await omnibar.mentionPicker().boundingBox();
        expect(panelBox?.width ?? Infinity).toBeLessThanOrEqual(361);
    });

    test('paperclip and @-mention are hidden when the feature is off', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            // no enableAttachTabs, and a model that supports neither images nor files
            additional: { 'omnibar.mode': 'ai', 'omnibar.selectedModelId': 'openai_gpt-oss-120b' },
        });
        await omnibar.ready();

        await expect(omnibar.attachMenuButton()).toHaveCount(0);

        await omnibar.chatInput().click();
        await omnibar.chatInput().pressSequentially('@star');
        await expect(omnibar.mentionPicker()).toHaveCount(0);
    });
});

test.describe('omnibar file attachment', () => {
    test('deduplicates previously attached files and repeated names in a single pick', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                'omnibar.fileMaxPerConversation': '2',
            },
        });
        await omnibar.ready();
        const report = { name: 'report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES };
        const appendix = { ...report, name: 'appendix.pdf' };
        await omnibar.fileInput().setInputFiles(report);
        await expect(omnibar.fileChip()).toHaveCount(1);
        await omnibar.fileInput().setInputFiles([report, appendix, appendix]);
        await expect(omnibar.fileChip()).toHaveCount(2);
        await omnibar.expectExactMethodCallCount('omnibar_inspectPdf', 2);

        await omnibar.types({ mode: 'ai', value: 'compare the files' });
        await omnibar.submitChat();
        const params = await omnibar.lastSubmitChatParams();
        expect(params.files?.map(({ fileName }) => fileName)).toEqual(['report.pdf', 'appendix.pdf']);
    });

    for (const error of ['unsupported', 'unavailable']) {
        test(`does not revive an expired ${error} notice after its blocking condition clears`, async ({ page }, workerInfo) => {
            const { ntp, omnibar } = setup(page, workerInfo);
            await page.clock.install();
            await ntp.reducedMotion();
            await ntp.openPage({
                additional: { 'omnibar.mode': 'ai', 'omnibar.enableAiChatTools': 'true', 'omnibar.selectedModelId': 'claude-haiku-4-5' },
            });
            await omnibar.ready();
            await omnibar.didReceiveConfig(FILE_CONFIG);
            const file = { name: 'report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES };
            await omnibar.fileInput().setInputFiles(file);
            await expect(omnibar.fileChip()).toHaveCount(1);
            const alert = page.getByTestId('notice-drawer').getByRole('alert');

            if (error === 'unsupported') {
                await omnibar.fileInput().setInputFiles({ name: 'unsupported.zip', mimeType: 'application/zip', buffer: PDF_BYTES });
                await expect(alert).toHaveText(/The file type is not supported/);
                await page.clock.fastForward(6100);
                await expect(alert).toHaveCount(0);
                const model = { ...FILE_CONFIG.aiModelSections[0].items[0], supportedFileTypes: [] };
                await omnibar.didReceiveConfig({ ...FILE_CONFIG, aiModelSections: [{ items: [model] }] });
                await expect(alert).toHaveText(/The file type is not supported/);
            } else {
                await omnibar.didReceiveConfig({ ...FILE_CONFIG, fileAttachmentsUnavailable: true });
                await expect(alert).toHaveText('This feature is temporarily unavailable. Please try again later.');
                await omnibar.fileInput().setInputFiles({ ...file, name: 'another.pdf' });
                await page.clock.fastForward(6100);
                await expect(alert).toBeVisible();
            }

            await omnibar.didReceiveConfig(FILE_CONFIG);
            await expect(alert).toHaveCount(0);
            await expect(omnibar.fileChip()).toHaveCount(1);
            await expect(omnibar.chatSubmitButton()).toBeEnabled();
        });
    }

    test('attaches a PDF, renders a chip, and includes it on submit', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAiChatTools': 'true', 'omnibar.selectedModelId': 'claude-haiku-4-5' },
        });
        await omnibar.ready();

        await omnibar.fileInput().setInputFiles({ name: 'q3-report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(1);

        await omnibar.types({ mode: 'ai', value: 'summarize this' });
        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.files).toHaveLength(1);
        expect(params.files?.[0].fileName).toBe('q3-report.pdf');
        expect(params.files?.[0].mimeType).toBe('application/pdf');
        expect(params.files?.[0].data.length).toBeGreaterThan(0);
    });

    test('a PDF alone, with no text, can be submitted', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAiChatTools': 'true', 'omnibar.selectedModelId': 'claude-haiku-4-5' },
        });
        await omnibar.ready();

        await omnibar.fileInput().setInputFiles({ name: 'q3-report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(omnibar.chatSubmitButton()).toBeEnabled();

        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.chat).toBe('');
        expect(params.files).toHaveLength(1);
        expect(params.files?.[0].fileName).toBe('q3-report.pdf');
    });

    for (const platformName of /** @type {const} */ (['windows', 'macos'])) {
        for (const inspection of [{ status: 'readable', pageCount: 1 }, 'reject']) {
            const outcome = inspection === 'reject' ? 'inspection rejects' : 'under the limit';
            test(`attaches and sends a PDF on ${platformName} when ${outcome}`, async ({ page }, workerInfo) => {
                const { ntp, omnibar } = setup(page, workerInfo);
                const data = PDF_BYTES.toString('base64');
                await ntp.openPage({
                    platformName,
                    additional: {
                        'omnibar.mode': 'ai',
                        'omnibar.enableAiChatTools': 'true',
                        'omnibar.selectedModelId': 'claude-haiku-4-5',
                        'omnibar.fileMaxPagesPerFile': '2',
                        'omnibar.pdfInspection': JSON.stringify({ [data]: inspection }),
                    },
                });
                await omnibar.ready();
                await omnibar.fileInput().setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
                await expect(omnibar.fileChip()).toHaveCount(1);
                await expect(page.getByTestId('notice-drawer').getByRole('alert')).toHaveCount(0);
                await omnibar.expectExactMethodCallCount('omnibar_inspectPdf', 1);
                await omnibar.submitChat();

                const { files } = await omnibar.lastSubmitChatParams();
                expect(files).toEqual([{ fileName: 'report.pdf', mimeType: 'application/pdf', data }]);
            });
        }
    }

    test('attaches and sends a PDF when enabled inspection never responds', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        const data = PDF_BYTES.toString('base64');
        await page.clock.install();
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                'omnibar.enablePdfInspection': 'true',
                'omnibar.pdfInspection': JSON.stringify({ [data]: 'pending' }),
            },
        });
        await omnibar.ready();
        await omnibar.types({ mode: 'ai', value: 'summarize this PDF' });
        await expect(omnibar.chatSubmitButton()).toBeEnabled();

        await omnibar.fileInput().setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await ntp.mocks.waitForCallCount({ method: 'omnibar_inspectPdf', count: 1 });
        await expect(omnibar.chatSubmitButton()).toBeDisabled();

        await page.clock.fastForward(10_000);
        await expect(omnibar.chatSubmitButton()).toBeEnabled();
        await expect(omnibar.fileChip().getByRole('button', { name: 'report.pdf', exact: true })).toBeVisible();
        await expect(page.getByTestId('notice-drawer').getByRole('alert')).toHaveCount(0);
        await omnibar.submitChat();

        const { chat, files } = await omnibar.lastSubmitChatParams();
        expect(chat).toBe('summarize this PDF');
        expect(files).toEqual([{ fileName: 'report.pdf', mimeType: 'application/pdf', data }]);
    });

    for (const optIn of ['false', 'omitted']) {
        test(`attaches a PDF without inspection when native opt-in is ${optIn}`, async ({ page }, workerInfo) => {
            const { ntp, omnibar } = setup(page, workerInfo);
            const data = PDF_BYTES.toString('base64');
            await ntp.openPage({
                additional: {
                    'omnibar.mode': 'ai',
                    'omnibar.enableAiChatTools': 'true',
                    'omnibar.selectedModelId': 'claude-haiku-4-5',
                    'omnibar.enablePdfInspection': optIn === 'false' ? 'false' : 'true',
                    'omnibar.pdfInspection': JSON.stringify({ [data]: { status: 'encrypted' } }),
                },
            });
            await omnibar.ready();
            if (optIn === 'omitted') await omnibar.didReceiveConfig(FILE_CONFIG);

            await omnibar.fileInput().setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
            await expect(omnibar.fileChip()).toHaveCount(1);
            await expect(page.getByTestId('notice-drawer').getByRole('alert')).toHaveCount(0);
            await omnibar.expectMethodNotCalled('omnibar_inspectPdf');
            await omnibar.submitChat();

            const { files } = await omnibar.lastSubmitChatParams();
            expect(files).toEqual([{ fileName: 'report.pdf', mimeType: 'application/pdf', data }]);
        });
    }

    test('with the tabs feature off, the paperclip opens the file picker directly (no dropdown)', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            // file-supporting model, attach-tabs feature OFF → must behave like main: a single file route
            // collapses to a direct paperclip button instead of a one-item "Add …" dropdown.
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAiChatTools': 'true', 'omnibar.selectedModelId': 'claude-haiku-4-5' },
        });
        await omnibar.ready();

        await expect(omnibar.attachMenuButton()).toHaveCount(0);
        await expect(omnibar.directFileButton()).toBeVisible();

        await omnibar.fileInput().setInputFiles({ name: 'q3-report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(omnibar.attachMenu()).toHaveCount(0);
    });

    test('the file picker only accepts the active model’s supported types', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAiChatTools': 'true', 'omnibar.selectedModelId': 'claude-haiku-4-5' },
        });
        await omnibar.ready();

        await expect(omnibar.fileInput()).toHaveAttribute('accept', /application\/pdf/);
    });

    test('removing a file chip drops it from the next submit', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAiChatTools': 'true', 'omnibar.selectedModelId': 'claude-haiku-4-5' },
        });
        await omnibar.ready();

        await omnibar.fileInput().setInputFiles({ name: 'q3-report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(1);

        await omnibar.removeFileButton('q3-report.pdf').click();
        await expect(omnibar.attachmentChips()).toHaveCount(0);

        await omnibar.types({ mode: 'ai', value: 'hello' });
        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.files).toBeUndefined();
    });

    test('files over the cap are kept but warn and block submit until removed', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAiChatTools': 'true', 'omnibar.selectedModelId': 'claude-haiku-4-5' },
        });
        await omnibar.ready();

        // Five files, past the cap of three, are all kept rather than truncated.
        await omnibar
            .fileInput()
            .setInputFiles(
                ['a.pdf', 'b.pdf', 'c.pdf', 'd.pdf', 'e.pdf'].map((name) => ({ name, mimeType: 'application/pdf', buffer: PDF_BYTES })),
            );
        await expect(omnibar.fileChip()).toHaveCount(5);

        await expect(omnibar.fileLimitWarning()).toBeVisible();
        await omnibar.types({ mode: 'ai', value: 'summarize these' });
        await expect(omnibar.chatSubmitButton()).toBeDisabled();

        await omnibar.removeFileButton('e.pdf').click();
        await omnibar.removeFileButton('d.pdf').click();
        await expect(omnibar.fileChip()).toHaveCount(3);
        await expect(omnibar.fileLimitWarning()).toHaveCount(0);
        await expect(omnibar.chatSubmitButton()).toBeEnabled();
    });

    test('the file cap follows the backend attachmentLimits config', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                // Backend-configured cap of two files (default is three).
                'omnibar.fileMaxPerConversation': '2',
            },
        });
        await omnibar.ready();

        // Two files are within the configured cap — no warning.
        await omnibar
            .fileInput()
            .setInputFiles(['a.pdf', 'b.pdf'].map((name) => ({ name, mimeType: 'application/pdf', buffer: PDF_BYTES })));
        await expect(omnibar.fileChip()).toHaveCount(2);
        await expect(omnibar.fileLimitWarning()).toHaveCount(0);

        // A third file exceeds the configured cap of two → warning, and it names the configured limit.
        await omnibar.fileInput().setInputFiles({ name: 'c.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(3);
        await expect(omnibar.context().getByText('You can only add 2 files per conversation.')).toBeVisible();
    });

    test('a file larger than the configured maxFileSizeMB is rejected with an error', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                // Backend-configured per-file cap of 1 MB.
                'omnibar.fileMaxFileSizeMB': '1',
            },
        });
        await omnibar.ready();

        // A ~2 MB PDF exceeds the 1 MB cap → not attached, error shown.
        const tooLarge = Buffer.alloc(2 * 1024 * 1024, 1);
        await omnibar.fileInput().setInputFiles({ name: 'huge.pdf', mimeType: 'application/pdf', buffer: tooLarge });
        await expect(omnibar.fileTooLargeWarning()).toBeVisible();
        await expect(omnibar.fileChip()).toHaveCount(0);

        // A small PDF under the cap still attaches and clears the error.
        await omnibar.fileInput().setInputFiles({ name: 'small.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(omnibar.fileTooLargeWarning()).toHaveCount(0);
    });

    for (const platformName of /** @type {const} */ (['windows', 'macos'])) {
        for (const [kind, inspection, expected] of /** @type {const} */ ([
            ['unsupported', null, 'The file type is not supported. Please add a PNG, JPG, WebP or PDF.'],
            [
                'unreadable',
                { status: 'unreadable' },
                "We can't read one of the files attached. Please check that it isn't corrupted and try again.",
            ],
            ['encrypted', { status: 'encrypted' }, "We can't read the files added because at least one of them is encrypted."],
            [
                'tooManyPages',
                { status: 'readable', pageCount: 2 },
                'One of the files added has more pages than we support. Please add files with 1 pages or fewer.',
            ],
        ])) {
            test(`reports a ${kind} file and retains the readable PDF on ${platformName}`, async ({ page }, workerInfo) => {
                const { ntp, omnibar } = setup(page, workerInfo);
                const rejectedBytes = Buffer.from('rejected PDF fixture');
                await ntp.openPage({
                    platformName,
                    additional: {
                        'omnibar.mode': 'ai',
                        'omnibar.enableAiChatTools': 'true',
                        'omnibar.selectedModelId': 'claude-haiku-4-5',
                        'omnibar.fileMaxPagesPerFile': '1',
                        'omnibar.pdfInspection': JSON.stringify({ [rejectedBytes.toString('base64')]: inspection }),
                    },
                });
                await omnibar.ready();
                const rejected =
                    kind === 'unsupported'
                        ? { name: 'unsupported.zip', mimeType: 'application/zip', buffer: rejectedBytes }
                        : { name: 'rejected.pdf', mimeType: 'application/pdf', buffer: rejectedBytes };
                await omnibar.fileInput().setInputFiles([{ name: 'report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES }, rejected]);
                await expect(page.getByTestId('notice-drawer').getByRole('alert')).toHaveText(expected);
                await expect(omnibar.fileChip()).toHaveCount(1);

                await omnibar.types({ mode: 'ai', value: 'summarize this file' });
                await omnibar.submitChat();
                const params = await omnibar.lastSubmitChatParams();
                expect(params.files?.map((file) => file.fileName)).toEqual(['report.pdf']);
            });
        }
    }

    test('reports each error when it appears and restores the persistent error when the new one expires', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                'omnibar.fileMaxPerConversation': '1',
            },
        });
        await omnibar.ready();

        const alert = page.getByTestId('notice-drawer').getByRole('alert');
        const method = 'omnibar_attachmentErrorShown';
        await omnibar
            .fileInput()
            .setInputFiles(['a.pdf', 'b.pdf'].map((name) => ({ name, mimeType: 'application/pdf', buffer: PDF_BYTES })));
        await expect(alert).toHaveText('You can only add 1 files per conversation.');
        await omnibar.expectMethodCalledWith(method, { error: 'fileLimit', reason: 'count_exceeded' });

        await omnibar.attachTab('Tab That Fails to Extract');
        await expect(alert).toHaveText("This page can't be read. Try adding it again.");
        await expect(alert).toHaveCount(1);
        await omnibar.types({ mode: 'ai', value: 'summarize these attachments' });
        await expect(omnibar.chatSubmitButton()).toBeDisabled();
        await omnibar.expectExactMethodCallCount(method, 2);

        await expect(alert).toHaveText('You can only add 1 files per conversation.', { timeout: 2 * ATTACHMENT_ERROR_DURATION });
        await expect(omnibar.chatSubmitButton()).toBeDisabled();
        const events = await ntp.mocks.waitForCallCount({ method, count: 3 });
        expect(events.map((event) => event.payload.params)).toEqual([
            { error: 'fileLimit', reason: 'count_exceeded' },
            { error: 'pageRead', reason: 'unreadable' },
            { error: 'fileLimit', reason: 'count_exceeded' },
        ]);

        await omnibar.removeFileButton('b.pdf').click();
        await expect(alert).toHaveCount(0);
        await expect(omnibar.chatSubmitButton()).toBeEnabled();
    });

    test('shows the Windows picker size error alongside the file privacy notice', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.openPage({
            platformName: 'windows',
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                'omnibar.fileMaxFileSizeMB': '1',
                'omnibar.showAttachmentPrivacyDisclaimer': 'true',
                'omnibar.enableAttachTabs': 'true',
            },
        });
        await omnibar.ready();
        await omnibar.fileInput().setInputFiles({ name: 'small.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        const privacy = page.locator('#omnibar-attachment-privacy-disclaimer');
        await expect(privacy).toBeVisible();
        await omnibar.attachMenuButton().click();
        const picker = page.waitForEvent('filechooser');
        await page.getByRole('menuitem', { name: 'Add Images or PDFs' }).click();
        await (
            await picker
        ).setFiles({ name: 'downloaded.pdf', mimeType: 'application/octet-stream', buffer: Buffer.alloc(2 * 1024 * 1024) });
        await expect(page.getByRole('alert')).toHaveText('This file is too large. The maximum file size is 1MB.');
        await expect(privacy).toBeVisible();
        await expect(omnibar.fileChip()).toHaveCount(1);
        const [event] = await ntp.mocks.waitForCallCount({ method: 'omnibar_attachmentErrorShown', count: 1 });
        expect(event.payload.params).toEqual({ error: 'fileTooLarge', reason: 'size_exceeded' });
    });

    test('reports when the server cannot accept file attachments', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
                'omnibar.fileAttachmentsUnavailable': 'true',
            },
        });
        await omnibar.ready();
        await omnibar.fileInput().setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(page.getByTestId('notice-drawer').getByRole('alert')).toHaveText(
            'This feature is temporarily unavailable. Please try again later.',
        );
        await expect(omnibar.fileChip()).toHaveCount(0);
    });

    test('switching to a model without file support keeps the file and blocks Send', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: { 'omnibar.mode': 'ai', 'omnibar.enableAiChatTools': 'true', 'omnibar.selectedModelId': 'claude-haiku-4-5' },
        });
        await omnibar.ready();

        await omnibar.fileInput().setInputFiles({ name: 'q3-report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(1);

        await omnibar.modelSelectorButton().click();
        await omnibar.modelOption('GPT-4o mini').click();

        await expect(omnibar.fileChip()).toHaveCount(1);
        await expect(page.getByTestId('notice-drawer').getByRole('alert')).toHaveText(
            'The file type is not supported. Please add a PNG, JPG or WebP.',
        );
        await omnibar.types({ mode: 'ai', value: 'Summarize' });
        await expect(omnibar.chatSubmitButton()).toBeDisabled();
        await omnibar.removeFileButton('q3-report.pdf').click();
        await expect(omnibar.chatSubmitButton()).toBeEnabled();
    });
});

test.describe('omnibar attachment coexistence', () => {
    test('files and tab content are carried independently on the same submit', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({
            additional: {
                'omnibar.mode': 'ai',
                'omnibar.enableAttachTabs': 'true',
                'omnibar.enableAiChatTools': 'true',
                'omnibar.selectedModelId': 'claude-haiku-4-5',
            },
        });
        await omnibar.ready();

        await omnibar.fileInput().setInputFiles({ name: 'q3-report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(1);

        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);

        await omnibar.types({ mode: 'ai', value: 'compare and summarize' });
        await omnibar.submitChat();

        const params = await omnibar.lastSubmitChatParams();
        expect(params.files).toHaveLength(1);
        expect(params.pageContext).toHaveLength(1);
        expect(params.pageContext?.[0].tabId).toBe('tab-2');
    });
});

/**
 * Attachments are stored per NTP tab (above the tab-keyed remount boundary), so they must
 * survive switching between browser tabs and be dropped when a tab closes.
 */
test.describe('omnibar attachment per-tab persistence', () => {
    /**
     * Multi-tab (`tabs`) so `didSwitchToTab` drives a real tabId change, AI mode with attach-tabs
     * on, and a model that accepts both images and PDFs so all three attachment routes are available.
     */
    const config = {
        tabs: true,
        'omnibar.mode': 'ai',
        'omnibar.enableAttachTabs': 'true',
        'omnibar.enableAiChatTools': 'true',
        'omnibar.selectedModelId': 'claude-haiku-4-5',
    };

    test('attached tabs survive a browser-tab switch and stay scoped to their tab', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({ additional: config });
        await omnibar.ready();

        await omnibar.attachTab('Starbucks Coffee Company');
        await omnibar.attachTab('MacBook Neo - Apple');
        await expect(omnibar.tabChip()).toHaveCount(2);

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.attachmentChips()).toHaveCount(0);

        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.tabChip()).toHaveCount(2);
    });

    test('does not report a read error for a tab closed while away from the draft', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.reducedMotion();
        await ntp.openPage({ additional: config });
        await omnibar.ready();
        await omnibar.attachTab('Starbucks Coffee Company');
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });
        await page.clock.fastForward(150);
        await expect(omnibar.tabChip()).toHaveCount(1);

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.tabChip()).toHaveCount(0);
        await page.evaluate(() => {
            const url = new URL(window.location.href);
            url.searchParams.set('omnibar.noOpenTabs', 'true');
            url.searchParams.set('omnibar.openTabsDelay', '10000');
            url.searchParams.set('omnibar.unreadableTab', 'tab-2');
            window.history.replaceState(null, '', url);
        });
        const requests = await ntp.mocks.outgoing({ names: ['omnibar_getOpenTabs'] });
        await omnibar.didSwitchToTab('01', ['01', '02']);
        await ntp.mocks.waitForCallCount({ method: 'omnibar_getOpenTabs', count: requests.length + 1 });
        await page.clock.runFor(500);
        const readError = omnibar.context().getByText("This page can't be read. Try adding it again.");
        await expect(readError).toHaveCount(0);
        await page.clock.fastForward(10000);
        await expect(omnibar.tabChip()).toHaveCount(0);
        await expect(readError).toHaveCount(0);
    });

    for (const [refresh, readResult] of /** @type {const} */ ([
        ['pending', 'readable'],
        ['rejected', 'readable'],
        ['rejected', 'unreadable'],
        ['rejected', 'empty content'],
    ])) {
        test(`reads a restored tab at Send with a ${refresh} open-tab refresh (${readResult})`, async ({ page }, workerInfo) => {
            const { ntp, omnibar } = setup(page, workerInfo);
            const unreadable = readResult === 'unreadable';
            await page.clock.install();
            await ntp.reducedMotion();
            await ntp.openPage({
                additional: { ...config, ...(unreadable && { 'omnibar.requiresAiTermsAcceptance': 'true' }) },
            });
            await omnibar.ready();
            await omnibar.attachTab('Starbucks Coffee Company');
            await ntp.mocks.waitForCallCount({ method: 'omnibar_getTabContent', count: 1 });
            await page.clock.runFor(200);

            await omnibar.didSwitchToTab('02', ['01', '02']);
            await expect(omnibar.tabChip()).toHaveCount(0);
            await page.evaluate(
                ({ refresh, unreadable }) => {
                    const url = new URL(window.location.href);
                    if (refresh === 'pending') url.searchParams.set('omnibar.openTabsDelay', '10000');
                    else url.searchParams.set('omnibar.rejectOpenTabs', 'true');
                    if (unreadable) url.searchParams.set('omnibar.unreadableTab', 'tab-2');
                    window.history.replaceState(null, '', url);
                },
                { refresh, unreadable },
            );
            if (readResult === 'empty content') await mockStarbucksTabContent(page, { content: '' });
            const requests = await ntp.mocks.outgoing({ names: ['omnibar_getOpenTabs'] });
            await omnibar.didSwitchToTab('01', ['01', '02']);
            await ntp.mocks.waitForCallCount({ method: 'omnibar_getOpenTabs', count: requests.length + 1 });
            await page.clock.runFor(200);
            await expect(omnibar.tabChip()).toHaveCount(1);
            await omnibar.expectExactMethodCallCount('omnibar_getTabContent', 1);

            await omnibar.types({ mode: 'ai', value: 'summarize the restored tab' });
            if (unreadable) await omnibar.askButton().click();
            else await omnibar.submitChat();
            await page.clock.runFor(200);

            if (readResult !== 'readable') {
                await expect(omnibar.context().getByText("This page can't be read. Try adding it again.")).toBeVisible();
                await expect(omnibar.tabChip()).toHaveCount(0);
                await expect(omnibar.chatInput()).toHaveValue('summarize the restored tab');
                await omnibar.expectMethodNotCalled('omnibar_submitChat');
            } else {
                const params = await omnibar.lastSubmitChatParams();
                expect(params.chat).toBe('summarize the restored tab');
                expect(params.pageContext?.map(({ tabId }) => tabId)).toEqual(['tab-2']);
            }
            await omnibar.expectExactMethodCallCount('omnibar_getTabContent', 2);
        });
    }

    test('attached files survive a browser-tab switch', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({ additional: config });
        await omnibar.ready();

        // wait for the attach entry point so the model (and thus the file route) has resolved
        await expect(omnibar.attachMenuButton()).toBeVisible();
        await omnibar.fileInput().setInputFiles({ name: 'q3-report.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await expect(omnibar.fileChip()).toHaveCount(1);

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.fileChip()).toHaveCount(0);

        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.fileChip()).toHaveCount(1);
    });

    test('a pending PDF inspection saves the file to the original tab after switching away and back', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await page.clock.install();
        await ntp.reducedMotion();
        await ntp.openPage({ additional: { ...config, 'omnibar.pdfInspectionDelay': '2000' } });
        await omnibar.ready();
        await omnibar.types({ mode: 'ai', value: 'summarize this PDF' });
        await omnibar.fileInput().setInputFiles({ name: 'pending.pdf', mimeType: 'application/pdf', buffer: PDF_BYTES });
        await ntp.mocks.waitForCallCount({ method: 'omnibar_inspectPdf', count: 1 });
        await expect(omnibar.fileChip()).toHaveCount(0);

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.chatInput()).toHaveValue('');
        await expect(omnibar.fileChip()).toHaveCount(0);
        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.chatInput()).toHaveValue('summarize this PDF');
        await expect(omnibar.fileChip()).toHaveCount(0);
        await page.clock.fastForward(2100);
        await expect(omnibar.fileChip()).toHaveCount(1);

        await omnibar.submitChat();
        const params = await omnibar.lastSubmitChatParams();
        expect(params.files?.map(({ fileName }) => fileName)).toEqual(['pending.pdf']);
    });

    test('attached images survive a browser-tab switch', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({ additional: config });
        await omnibar.ready();

        // wait for the attach entry point so the model (and thus the image route) has resolved
        await expect(omnibar.attachMenuButton()).toBeVisible();
        await omnibar.fileInput().setInputFiles({ name: 'shot.png', mimeType: 'image/png', buffer: TINY_PNG });
        await expect(omnibar.attachmentChips().locator('[data-attachment-kind="image"]')).toHaveCount(1);

        await omnibar.didSwitchToTab('02', ['01', '02']);
        await expect(omnibar.attachmentChips()).toHaveCount(0);

        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.attachmentChips().locator('[data-attachment-kind="image"]')).toHaveCount(1);
    });

    test('closing an NTP tab clears its persisted attachments', async ({ page }, workerInfo) => {
        const { ntp, omnibar } = setup(page, workerInfo);
        await ntp.reducedMotion();
        await ntp.openPage({ additional: config });
        await omnibar.ready();

        await omnibar.attachTab('Starbucks Coffee Company');
        await expect(omnibar.tabChip()).toHaveCount(1);
        await omnibar.didSwitchToTab('02', ['01', '02']);

        // Dropping 01 from the tab-id list signals it closed, pruning its stored attachments.
        await omnibar.didSwitchToTab('02', ['02']);

        await omnibar.didSwitchToTab('01', ['01', '02']);
        await expect(omnibar.attachmentChips()).toHaveCount(0);
    });
});
