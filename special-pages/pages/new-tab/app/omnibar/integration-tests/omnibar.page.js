import { expect, test } from '@playwright/test';

/**
 * @typedef {import("../../../types/new-tab.js").OmnibarMode} Mode
 * @typedef {import("../../../types/new-tab.js").OmnibarConfig} Config
 */

export class OmnibarPage {
    /**
     * @param {import("../../../integration-tests/new-tab.page.js").NewtabPage} ntp
     */
    constructor(ntp) {
        this.ntp = ntp;
        this.page = this.ntp.page;
        this.page.on('console', (msg) => console.log(msg.text()));
    }

    context() {
        return this.page.locator('[data-entry-point="omnibar"]');
    }

    async ready() {
        await this.ntp.mocks.waitForCallCount({ method: 'omnibar_getConfig', count: 1 });
    }

    async focusChatInput() {
        await this.chatInput().click();
    }

    searchInput() {
        return this.context().getByRole('combobox');
    }

    chatInput() {
        return this.context().getByRole('textbox', { name: 'Ask anything privately' });
    }

    imageGenerationInput() {
        return this.context().getByRole('textbox', { name: 'Describe the image you want to create' });
    }

    imageGenerationWithAttachmentInput() {
        return this.context().getByRole('textbox', { name: 'Describe changes based on the image' });
    }

    chatSubmitButton() {
        return this.context().getByRole('button', { name: 'Send' });
    }

    voiceChatButton() {
        return this.context().getByRole('button', { name: 'Start voice chat' });
    }

    askButton() {
        return this.context().getByRole('button', { name: 'Ask', exact: true });
    }

    createButton() {
        return this.context().getByRole('button', { name: 'Create', exact: true });
    }

    termsLink() {
        return this.noticeDrawer().getByRole('link', { name: 'Privacy Policy and Terms of Service' });
    }

    tabList() {
        return this.context().getByRole('tablist');
    }

    searchTab() {
        return this.context().getByRole('tab', { name: 'Search' });
    }

    aiTab() {
        return this.context().getByRole('tab', { name: 'Duck.ai' });
    }

    suggestionsList() {
        return this.context().getByRole('listbox');
    }

    suggestions() {
        return this.suggestionsList().getByRole('option');
    }

    aiChatsList() {
        return this.context().getByRole('listbox');
    }

    aiChats() {
        return this.aiChatsList().getByRole('option');
    }

    selectedSuggestion() {
        return this.suggestionsList().getByRole('option', { selected: true });
    }

    selectedAiChat() {
        return this.aiChatsList().getByRole('option', { selected: true });
    }

    customizeButton() {
        return this.page.getByTestId('customizer-button');
    }

    toggleSearchButton() {
        return this.page.getByRole('switch', { name: 'Toggle Search' });
    }

    toggleDuckAiButton() {
        return this.page.getByRole('switch', { name: 'Toggle Duck.ai' });
    }

    closeButton() {
        return this.context().getByRole('button', { name: 'Close' });
    }

    noticeDrawer() {
        return this.page.getByTestId('notice-drawer');
    }

    usageLimitsCtaMenuButton() {
        return this.noticeDrawer().getByRole('button', { name: 'Show more models' });
    }

    usageLimitsCtaMenu() {
        return this.page.getByRole('menu', { name: 'Switch to a more efficient model' });
    }

    attachmentPrivacyLearnMore() {
        return this.noticeDrawer().getByRole('button', { name: 'Learn more' });
    }

    noticeDismiss() {
        return this.noticeDrawer().getByTestId('dismissBtn');
    }

    popover() {
        return this.context().getByRole('dialog');
    }

    popoverCloseButton() {
        return this.popover().getByRole('button', { name: 'Close' });
    }

    popoverCustomizeButton() {
        return this.popover().getByRole('button', { name: 'Customize' });
    }

    root() {
        return this.context().locator('[data-mode]');
    }

    /**
     * @param {number} count
     */
    async expectSuggestionsCount(count) {
        await expect(this.suggestions()).toHaveCount(count);
    }

    /**
     * @param {string} text
     */
    async expectSelectedSuggestion(text) {
        await expect(this.selectedSuggestion()).toHaveText(text);
    }

    async expectNoSelection() {
        await expect(this.selectedSuggestion()).toHaveCount(0);
    }

    /**
     * @param {string} text
     */
    async expectSelectedAiChatToHaveText(text) {
        await expect(this.selectedAiChat()).toHaveText(text);
    }

    async expectNoAiChatSelection() {
        await expect(this.selectedAiChat()).toHaveCount(0);
    }

    async waitForSuggestions() {
        await expect(this.suggestions().first()).toBeVisible();
    }

    /**
     * @param {string} value
     */
    async expectInputValue(value) {
        await expect(this.searchInput()).toHaveValue(value);
    }

    /**
     * @param {string} value
     */
    async expectChatValue(value) {
        await expect(this.chatInput()).toHaveValue(value);
    }

    /**
     * @param {number} startIndex
     * @param {number} endIndex
     */
    async expectInputSelection(startIndex, endIndex) {
        const input = this.searchInput();
        const selectionStart = await input.evaluate((/** @type {HTMLInputElement} */ el) => el.selectionStart);
        const selectionEnd = await input.evaluate((/** @type {HTMLInputElement} */ el) => el.selectionEnd);
        expect(selectionStart).toBe(startIndex);
        expect(selectionEnd).toBe(endIndex);
    }

    /**
     * @param {string} selectedText
     */
    async expectInputSelectionText(selectedText) {
        const input = this.searchInput();
        const selection = await input.evaluate((/** @type {HTMLInputElement} */ el) =>
            el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0),
        );
        expect(selection).toBe(selectedText);
    }

    /**
     * @param {'search' | 'ai'} mode
     */
    async expectMode(mode) {
        if (mode === 'search') {
            await expect(this.searchTab()).toHaveAttribute('aria-selected', 'true');
        } else {
            await expect(this.aiTab()).toHaveAttribute('aria-selected', 'true');
        }
    }

    /**
     * @param {'search' | 'ai'} mode
     */
    async expectDataMode(mode) {
        await expect(this.root()).toHaveAttribute('data-mode', mode);
    }

    /**
     * @param {string} method
     * @param {number} count
     */
    async expectMethodCallCount(method, count) {
        await this.ntp.mocks.waitForCallCount({ method, count });
    }

    /**
     * @param {string} method
     * @param {object} expectedParams
     */
    async expectMethodCalledWith(method, expectedParams) {
        const calls = await this.ntp.mocks.waitForCallCount({ method, count: 1 });
        expect(calls[0].payload.params).toEqual(expectedParams);
    }

    /**
     * Unlike `expectMethodCallCount`, this rejects extra calls.
     * @param {string} method
     * @param {number} count
     */
    async expectExactMethodCallCount(method, count) {
        await this.ntp.mocks.waitForCallCount({ method, count });
        const calls = await this.ntp.mocks.outgoing({ names: [method] });
        expect(calls).toHaveLength(count);
    }

    /**
     * @param {string} method
     */
    async expectMethodNotCalled(method) {
        const calls = await this.ntp.mocks.outgoing({ names: [method] });
        expect(calls).toHaveLength(0);
    }

    /**
     * @param {string} tabId
     * @param {string[]} tabIds
     * @returns {Promise<void>}
     */
    async didSwitchToTab(tabId, tabIds) {
        await test.step(`simulate tab change event, to: ${tabId} `, async () => {
            const event = sub('tabs_onDataUpdate').payload({ tabId, tabIds });
            await this.ntp.mocks.simulateSubscriptionEvent(event);
        });
    }

    /**
     * @returns {Promise<void>}
     */
    async didChangeUserDefaultModel() {
        const event = sub('omnibar_onUserDefaultModelChange').payload({});
        await test.step('simulate a new default model in Duck.ai settings', async () => {
            await this.ntp.mocks.simulateSubscriptionEvent(event);
        });
    }

    /**
     * @param {Config} config
     * @returns {Promise<void>}
     */
    async didReceiveConfig(config) {
        const event = sub('omnibar_onConfigUpdate').payload(config);
        await test.step(`simulates global disabled (eg: settings): ${JSON.stringify(event.name)} ${JSON.stringify(event.payload)} `, async () => {
            await this.ntp.mocks.simulateSubscriptionEvent(event);
        });
    }

    /**
     * @param {object} props
     * @param {Mode} props.mode
     * @returns {Promise<void>}
     */
    switchMode({ mode }) {
        switch (mode) {
            case 'ai': {
                return this.aiTab().click();
            }
            case 'search': {
                return this.searchTab().click();
            }
        }
    }

    /**
     * @param {object} props
     * @param {Mode} props.mode
     * @param {string} props.value
     */
    async expectValue({ mode, value }) {
        switch (mode) {
            case 'ai': {
                return await expect(this.chatInput()).toHaveValue(value);
            }
            case 'search': {
                return await expect(this.searchInput()).toHaveValue(value);
            }
        }
    }

    /**
     * @param {object} props
     * @param {Mode} props.mode
     * @param {string} props.value
     * @returns {Promise<void>}
     */
    types({ mode, value }) {
        switch (mode) {
            case 'ai': {
                return this.chatInput().fill(value);
            }
            case 'search': {
                return this.searchInput().fill(value);
            }
        }
    }

    async clearsInput() {
        await this.searchInput().hover();
        await this.closeButton().click();
    }

    fileInput() {
        return this.context().locator('input[type="file"]');
    }

    imagePreviews() {
        return this.context().locator('img[alt=""]');
    }

    modelSelectorButton() {
        return this.context().getByRole('button', { name: 'Model' });
    }

    modelDropdown() {
        return this.page.getByRole('listbox', { name: 'Model' });
    }

    /**
     * @param {string} modelName
     */
    modelOption(modelName) {
        return this.modelDropdown().getByRole('option', { name: modelName });
    }

    /**
     * The muted header above subscription-only models in the model selector.
     * @param {string} header - Native-provided copy, e.g. 'Pro Plan Exclusive'
     */
    modelGatedSectionHeader(header) {
        return this.modelDropdown().getByText(header, { exact: true });
    }

    toolsMenuButton() {
        return this.context().getByRole('button', { name: 'Tools' });
    }

    toolsMenu() {
        return this.context().getByRole('menu', { name: 'Tools' });
    }

    createImageMenuItem() {
        return this.toolsMenu().getByRole('menuitemcheckbox', { name: /Create Image/ });
    }

    createImageSuggestionsTab() {
        return this.page.getByRole('tab', { name: 'Open create and edit images suggestions' });
    }

    editPhotoSuggestion() {
        return this.page.getByRole('button', { name: 'Edit Photo' });
    }

    createImageChip() {
        return this.context().getByRole('button', { name: 'Create Image' });
    }

    webSearchMenuItem() {
        return this.toolsMenu().getByRole('menuitemcheckbox', { name: /Web Search/ });
    }

    webSearchChip() {
        return this.context().getByRole('button', { name: 'Web Search' });
    }

    customizeResponsesMenuItem() {
        return this.toolsMenu().getByRole('menuitem', { name: /Customize Responses/ });
    }

    customizeResponsesToggle() {
        return this.toolsMenu().getByRole('switch', { name: 'Apply response customization' });
    }

    reasoningPickerButton() {
        return this.context().getByRole('button', { name: 'Reasoning' });
    }

    reasoningDropdown() {
        return this.page.getByRole('listbox', { name: 'Reasoning' });
    }

    /**
     * @param {string} optionName
     */
    reasoningOption(optionName) {
        return this.reasoningDropdown().getByRole('option', { name: optionName });
    }

    // --- Attachments (paperclip menu, tab/file chips, @-mention picker) ---

    /** Paperclip entry point rendered as a dropdown when tabs are enabled. */
    attachMenuButton() {
        return this.context().getByRole('button', { name: 'Add Attachment' });
    }

    /**
     * Paperclip entry point rendered as a direct file-picker button (no dropdown)
     * when the tabs feature is off — labelled with the file label rather than "Add Attachment".
     */
    directFileButton() {
        return this.context().getByRole('button', { name: /Add (Images|PDFs|Images or PDFs)/ });
    }

    attachMenu() {
        return this.context().getByRole('menu', { name: 'Add Attachment' });
    }

    attachFilesMenuItem() {
        return this.attachMenu().getByRole('menuitem', { name: /Add (Images|PDFs|Images or PDFs)/ });
    }

    attachPageContentMenuItem() {
        return this.attachMenu().getByRole('menuitem', { name: 'Add Tabs' });
    }

    /** "Add Screenshot" row in the paperclip menu; it opens the screenshot submenu. */
    addScreenshotMenuItem() {
        return this.attachMenu().getByRole('menuitem', { name: 'Add Screenshot' });
    }

    screenshotSubmenu() {
        return this.context().getByRole('menu', { name: 'Add Screenshot' });
    }

    /** @param {'Drag to Select' | 'Select Window or Display'} name */
    screenshotModeItem(name) {
        return this.screenshotSubmenu().getByRole('menuitem', { name });
    }

    /**
     * Opens the paperclip menu and the screenshot submenu, then chooses a capture mode.
     * @param {'Drag to Select' | 'Select Window or Display'} name
     */
    async captureScreenshot(name) {
        await this.attachMenuButton().click();
        await this.addScreenshotMenuItem().click();
        await this.screenshotModeItem(name).click();
    }

    /**
     * Dispatches a synthetic `paste` on the Duck.ai prompt. Synthetic pastes never insert text,
     * so the result reports whether the page cancelled the default paste instead.
     *
     * @param {object} clipboard
     * @param {string} [clipboard.text]
     * @param {{ name: string, type: string, base64: string }[]} [clipboard.files]
     * @param {import('@playwright/test').Locator} [input] - defaults to the chat input
     * @returns {Promise<{ defaultPrevented: boolean }>}
     */
    async pasteIntoChatInput({ text, files = [] }, input = this.chatInput()) {
        return await input.evaluate(
            (textarea, { text, files }) => {
                const data = new DataTransfer();
                if (text) data.setData('text/plain', text);
                for (const file of files) {
                    const bytes = Uint8Array.from(atob(file.base64), (c) => c.charCodeAt(0));
                    data.items.add(new File([bytes], file.name, { type: file.type }));
                }
                const event = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true });
                textarea.dispatchEvent(event);
                return { defaultPrevented: event.defaultPrevented };
            },
            { text, files },
        );
    }

    /**
     * Drags data over the Duck.ai prompt with synthetic `dragenter`/`dragover` events, and drops it
     * only if the page accepted the drag, as a browser would. Chromium ignores `dropEffect` on a
     * script-made `DataTransfer`, so only acceptance can be checked.
     *
     * @param {object} drag
     * @param {string} [drag.text]
     * @param {{ name: string, type: string, base64: string }[]} [drag.files]
     * @returns {Promise<{ accepted: boolean }>}
     */
    async dropOnChatInput({ text, files = [] }) {
        return await this.chatInput().evaluate(
            (textarea, { text, files }) => {
                const data = new DataTransfer();
                if (text) data.setData('text/plain', text);
                for (const file of files) {
                    const bytes = Uint8Array.from(atob(file.base64), (c) => c.charCodeAt(0));
                    data.items.add(new File([bytes], file.name, { type: file.type }));
                }
                /** @param {string} type */
                const fire = (type) => {
                    const event = new DragEvent(type, { dataTransfer: data, bubbles: true, cancelable: true });
                    textarea.dispatchEvent(event);
                    return event.defaultPrevented;
                };
                fire('dragenter');
                const accepted = fire('dragover');
                if (accepted) fire('drop');
                return { accepted };
            },
            { text, files },
        );
    }

    /**
     * Names and values of the `telemetryEvent` notifications sent so far.
     * @returns {Promise<{ name: string, value?: unknown }[]>}
     */
    async telemetryEvents() {
        const calls = await this.ntp.mocks.outgoing({ names: ['telemetryEvent'] });
        return calls.map((call) => /** @type {any} */ (call.payload).params.attributes);
    }

    /** Inline "Recent Tabs" row in the paperclip menu. @param {string | RegExp} title */
    recentTabItem(title) {
        return this.attachMenu().getByRole('menuitemcheckbox', { name: title });
    }

    /** The "Add Tabs" dialog opened from the paperclip menu. */
    attachTabsModal() {
        return this.context().getByRole('dialog', { name: 'Add Tabs' });
    }

    /** @param {string | RegExp} title */
    attachTabsModalItem(title) {
        return this.attachTabsModal().getByRole('menuitemcheckbox', { name: title });
    }

    attachTabsModalSearch() {
        return this.attachTabsModal().getByRole('textbox', { name: 'Search' });
    }

    attachTabsModalConfirmButton() {
        return this.attachTabsModal().getByRole('button', { name: 'Add', exact: true });
    }

    attachTabsModalCancelButton() {
        return this.attachTabsModal().getByRole('button', { name: 'Cancel' });
    }

    /**
     * Toggle a tab through the "Add Tabs" dialog: open it from the paperclip menu,
     * flip the tab's checkbox, and commit with "Add".
     * @param {string} title
     */
    async attachTab(title) {
        await this.attachMenuButton().click();
        await this.attachPageContentMenuItem().click();
        await this.attachTabsModalItem(title).click();
        await this.attachTabsModalConfirmButton().click();
    }

    /**
     * The single attachment chips row. Tabs, files, and images all render here;
     * the per-type helpers below scope into it by each chip's own markers.
     */
    attachmentChips() {
        return this.context().getByTestId('omnibar-attachment-chips');
    }

    tabChip() {
        return this.attachmentChips().locator('[data-attachment-kind="tab"]');
    }

    /** @param {string} title */
    removeTabButton(title) {
        return this.context().getByRole('button', { name: `Remove ${title}` });
    }

    fileChip() {
        return this.attachmentChips().locator('[data-attachment-kind="file"]');
    }

    /** @param {string} fileName */
    removeFileButton(fileName) {
        return this.attachmentChips().locator(`button[aria-label="Remove ${fileName}"]`);
    }

    removeImageButton() {
        return this.attachmentChips().locator('button[aria-label="Remove image"]');
    }

    textPastedChips() {
        return this.attachmentChips().locator('[data-attachment-kind="text"]');
    }

    /** The "N characters" line on the pasted-text chips; `data-invalid` while the prompt is over the limit. */
    textPastedChipMetadata() {
        return this.textPastedChips().getByText(/characters$/);
    }

    /** @param {string} summary - start of the pasted text */
    removeTextPastedButton(summary) {
        return this.attachmentChips().getByRole('button', { name: `Remove pasted text “${summary}”` });
    }

    textPastedModal() {
        return this.context().getByRole('dialog', { name: 'Pasted Text' });
    }

    textPastedModalInput() {
        return this.textPastedModal().getByRole('textbox', { name: 'Pasted Text' });
    }

    textPastedModalSaveButton() {
        return this.textPastedModal().getByRole('button', { name: 'Save Changes' });
    }

    textPastedModalDeleteButton() {
        return this.textPastedModal().getByRole('button', { name: 'Delete text' });
    }

    textPastedModalCancelButton() {
        return this.textPastedModal().getByRole('button', { name: 'Cancel' });
    }

    promptTooLongWarning() {
        return this.context()
            .getByRole('alert')
            .filter({ hasText: /shorter message|characters over the limit|too long to send with attachments/ });
    }

    tabLimitWarning() {
        return this.context().getByText(/You can only add \d+ tabs at a time/);
    }

    fileLimitWarning() {
        return this.context().getByText(/You can only add \d+ files per conversation/);
    }

    fileTooLargeWarning() {
        return this.context().getByText(/This file is too large/);
    }

    imageLimitWarning() {
        return this.context().getByText(/You can only add \d+ images at a time/);
    }

    mentionPicker() {
        return this.context().getByRole('dialog', { name: 'Pick an open tab to add' });
    }

    /** @param {string | RegExp} title */
    mentionOption(title) {
        return this.mentionPicker().getByRole('option', { name: title });
    }

    async submitChat() {
        await this.chatSubmitButton().click();
    }

    /**
     * Wait for N `omnibar_submitChat` notifications and return the most recent payload params.
     * @param {number} [count]
     * @returns {Promise<import('../../../types/new-tab.js').SubmitChatAction>}
     */
    async lastSubmitChatParams(count = 1) {
        const calls = await this.ntp.mocks.waitForCallCount({ method: 'omnibar_submitChat', count });
        return calls[calls.length - 1].payload.params;
    }
}

/**
 * @template {import("../../../types/new-tab.js").NewTabMessages["subscriptions"]["subscriptionEvent"]} SubName
 * @param {SubName} name
 * @return {{payload: (payload: Extract<import("../../../types/new-tab.js").NewTabMessages["subscriptions"], {subscriptionEvent: SubName}>['params']) => {name: string, payload: any}}}
 */
function sub(name) {
    return {
        payload: (payload) => {
            return { name, payload };
        },
    };
}
