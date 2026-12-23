import { test, expect } from '@playwright/test';
import { ResultsCollector } from './page-objects/results-collector.js';
import { selectedTextKey } from '../src/features/selection-tools/text-key.js';

const HTML = '/selection-tools/pages/index.html';
const CONFIG = './integration-test/test-pages/selection-tools/config/config.json';
const DISABLED_CONFIG = './integration-test/test-pages/selection-tools/config/disabled.json';
const TOOLBAR_OFF_CONFIG = './integration-test/test-pages/selection-tools/config/toolbar-off.json';
const ENGLISH = 'The quick brown fox';

/**
 * A selectionToolsConfigChanged push.
 * @param {Record<string, unknown>} [overrides]
 */
function selectionToolsConfig(overrides = {}) {
    return { enabled: true, showToolbar: true, ...overrides };
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').TestInfo} testInfo
 * @param {string} [config]
 */
async function setup(page, testInfo, config = CONFIG) {
    const collector = ResultsCollector.create(page, testInfo.project.use);
    await collector.load(HTML, config);
    return collector;
}

/**
 * Other features in the same bundle send their own messages, such as hover and favicon on Apple.
 * @param {ResultsCollector} collector
 */
async function selectionToolsMessages(collector) {
    return (await collector.outgoingMessages()).filter(({ payload }) => payload.featureName === 'selectionTools');
}

/**
 * @param {ResultsCollector} collector
 * @param {string} method
 * @returns {Promise<any[]>}
 */
async function sent(collector, method) {
    const messages = await selectionToolsMessages(collector);
    return messages.flatMap(({ payload }) =>
        'method' in payload && payload.method === method && 'params' in payload ? [payload.params] : [],
    );
}

/**
 * @param {ResultsCollector} collector
 * @param {string} method
 */
async function lastSent(collector, method) {
    const messages = await sent(collector, method);
    return messages[messages.length - 1];
}

/**
 * Triple-click selects the paragraph with a real, trusted mouse. Its second click can report the word under the
 * pointer on the way, and its third click then clears that report, so tests wait for the paragraph's report and count
 * later messages from there. Whether the pointer lands on a word depends on the engine's fonts: on macOS it lands on a
 * space, on Linux on a word.
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 */
async function selectParagraph(page, selector) {
    await page.locator(selector).click({ clickCount: 3 });
}

/**
 * Selects just an element's text, which a triple-click on inline text can't, and lets a real key press report it.
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 */
async function selectContents(page, selector) {
    await page.locator(selector).evaluate((element) => window.getSelection()?.selectAllChildren(element));
    await page.keyboard.press('Shift');
}

/**
 * Waits until the last selectionChanged among those after the first `after` is for text containing `text`.
 * @param {ResultsCollector} collector
 * @param {string} text
 * @param {number} [after]
 */
async function reportedWith(collector, text, after = 0) {
    await expect.poll(async () => (await sent(collector, 'selectionChanged')).slice(after).pop()?.text ?? '').toContain(text);
    return lastSent(collector, 'selectionChanged');
}

/**
 * Lets selection checks scheduled for the next task, and any report coalesced to an animation frame, run before
 * asserting that something wasn't sent.
 * @param {import('@playwright/test').Page} page
 */
async function settle(page) {
    await page.evaluate(
        () =>
            new Promise((resolve) => {
                requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0)));
            }),
    );
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 */
function boxOf(page, selector) {
    return page.locator(selector).evaluate((element) => {
        const { left, top, right, bottom } = element.getBoundingClientRect();
        return { left, top, right, bottom };
    });
}

/**
 * Adds a rich-text editor holding `text`, with a Bold button that keeps the selection as editors' buttons do.
 * @param {import('@playwright/test').Page} page
 * @param {string} text
 */
async function addEditor(page, text) {
    await page.evaluate((text) => {
        const editor = document.createElement('div');
        editor.id = 'editor';
        editor.contentEditable = 'true';
        editor.textContent = text;
        const bold = document.createElement('button');
        bold.id = 'bold';
        bold.type = 'button';
        bold.textContent = 'Bold';
        bold.addEventListener('mousedown', (event) => event.preventDefault());
        bold.addEventListener('click', () => document.execCommand('bold'));
        document.body.prepend(editor, bold);
    }, text);
}

/**
 * Puts the caret in the editor's text at `offset`.
 * @param {import('@playwright/test').Page} page
 * @param {number} offset
 */
async function placeCaret(page, offset) {
    await page.locator('#editor').evaluate((editor, offset) => {
        editor.focus();
        window.getSelection()?.collapse(editor.firstChild, offset);
    }, offset);
}

const anyRect = { left: expect.any(Number), top: expect.any(Number), right: expect.any(Number), bottom: expect.any(Number) };

test.describe('selectionTools', () => {
    test('sends nothing until text is selected', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.locator('#english').click();
        await settle(page);
        expect(await selectionToolsMessages(collector)).toEqual([]);
    });

    test('reports a selected paragraph, what kind of text it is and where it is', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectParagraph(page, '#english');
        const params = await reportedWith(collector, ENGLISH);

        expect(params).toEqual({
            text: expect.stringContaining(ENGLISH),
            editable: false,
            selectionType: 'text',
            // Detected from its words; the page is marked as English too.
            language: 'en',
            rect: anyRect,
            devicePixelRatio: await page.evaluate(() => window.devicePixelRatio),
            selectionId: expect.any(Number),
        });
        // The text's own boxes, which sit a little inside the paragraph's line boxes.
        const paragraph = await boxOf(page, '#english');
        expect(params.rect.left).toBeCloseTo(paragraph.left, 0);
        expect(params.rect.top).toBeGreaterThanOrEqual(paragraph.top);
        expect(params.rect.top).toBeLessThan(paragraph.top + 8);
        expect(params.rect.right).toBeGreaterThan(params.rect.left);
        expect(params.rect.right).toBeLessThanOrEqual(paragraph.right);
        expect(params.rect.bottom).toBeGreaterThan(params.rect.top);
        expect(params.rect.bottom).toBeLessThanOrEqual(paragraph.bottom);
    });

    test('reports the language the page marks the text with', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectParagraph(page, '#spanish');
        expect(await reportedWith(collector, 'El perro')).toMatchObject({ selectionType: 'text', language: 'es' });
    });

    test('reports a text field selected with select-all as editable, measured without leaving anything in the page', async ({
        page,
    }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.locator('#field').focus();
        await page.keyboard.press('ControlOrMeta+A');
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(1);

        const [params] = await sent(collector, 'selectionChanged');
        expect(params).toMatchObject({ text: 'This sentence have a grammar mistake in it.', editable: true, selectionType: 'text' });
        const field = await boxOf(page, '#field');
        expect(params.rect.left).toBeGreaterThanOrEqual(field.left);
        expect(params.rect.top).toBeGreaterThanOrEqual(field.top);
        expect(params.rect.right).toBeLessThanOrEqual(field.right);
        expect(params.rect.bottom).toBeLessThanOrEqual(field.bottom);
        expect(params.rect.right).toBeGreaterThan(params.rect.left);
        expect(params.rect.bottom).toBeGreaterThan(params.rect.top);
        await expect(page.locator('ddg-selection-tools')).toHaveCount(0);
    });

    test('reports text dragged over with the mouse in a text field', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        const field = await page.locator('#field').boundingBox();
        if (!field) throw new Error('no field');
        const y = field.y + 12;
        await page.mouse.move(field.x + 6, y);
        await page.mouse.down();
        await page.mouse.move(field.x + 120, y, { steps: 5 });
        await page.mouse.up();
        await expect.poll(async () => (await lastSent(collector, 'selectionChanged'))?.editable).toBe(true);
        expect((await lastSent(collector, 'selectionChanged')).text.length).toBeGreaterThan(2);
    });

    test('reports select-all in an editable region as editable', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.evaluate(() => {
            const editable = document.createElement('div');
            editable.id = 'editable';
            editable.contentEditable = 'true';
            editable.textContent = 'This sentence have a grammar mistake in it.';
            document.body.append(editable);
        });
        await page.locator('#editable').focus();
        await page.keyboard.press('ControlOrMeta+A');
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(1);
        expect((await sent(collector, 'selectionChanged'))[0]).toMatchObject({ editable: true });
    });

    test('handles select-all when its modifier comes up before the A key, as on macOS', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        // macOS sends no keyup for a key pressed with Command, so the A key comes up, if at all, after Command.
        const selectAllReleasingModifierFirst = async () => {
            await page.keyboard.down('ControlOrMeta');
            await page.keyboard.down('a');
            await page.keyboard.up('ControlOrMeta');
            await page.keyboard.up('a');
        };

        await page.locator('#field').focus();
        await selectAllReleasingModifierFirst();
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(1);
        expect((await sent(collector, 'selectionChanged'))[0]).toMatchObject({
            text: 'This sentence have a grammar mistake in it.',
            editable: true,
        });

        await page.locator('#field').blur();
        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH, 1);
        const reports = (await sent(collector, 'selectionChanged')).length;
        const clears = (await sent(collector, 'selectionCleared')).length;
        await selectAllReleasingModifierFirst();
        await expect.poll(() => sent(collector, 'selectionCleared')).toHaveLength(clears + 1);
        await settle(page);
        expect(await sent(collector, 'selectionChanged')).toHaveLength(reports);
    });

    test('ends select-all when focus leaves the page before its keys come up', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.evaluate(() => {
            const frame = document.createElement('iframe');
            frame.id = 'focus-thief';
            frame.srcdoc = '<input>';
            const loaded = new Promise((resolve) => frame.addEventListener('load', resolve));
            document.body.append(frame);
            return loaded;
        });

        await page.locator('#field').focus();
        await page.keyboard.down('ControlOrMeta');
        await page.keyboard.down('a');
        // Focus moves on while the keys are down, as when native UI takes it, so their keyups never reach the page.
        await page.locator('#focus-thief').evaluate((frame) => /** @type {HTMLIFrameElement} */ (frame).contentWindow?.focus());
        await page.keyboard.up('a');
        await page.keyboard.up('ControlOrMeta');

        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH);
        const reports = (await sent(collector, 'selectionChanged')).length;
        const clears = (await sent(collector, 'selectionCleared')).length;
        await page.keyboard.press('Shift');
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(reports + 1);
        expect(await lastSent(collector, 'selectionChanged')).toMatchObject({ text: expect.stringContaining(ENGLISH) });
        await settle(page);
        expect(await sent(collector, 'selectionCleared')).toHaveLength(clears);
    });

    test('classifies words and code', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.locator('#word').dblclick();
        expect((await reportedWith(collector, 'serendipity')).selectionType).toBe('word');

        await selectParagraph(page, '#code');
        expect((await reportedWith(collector, 'const answer')).selectionType).toBe('code');
    });

    test('takes code outside pre to be code only when its text reads as code or it shows several lines', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectContents(page, '#inline-prompt');
        expect((await reportedWith(collector, 'Read the release notes')).selectionType).toBe('text');

        await selectContents(page, '#inline-code');
        expect((await reportedWith(collector, 'const total')).selectionType).toBe('code');

        // A flex item is laid out as a block, but this one reads as a line of text.
        await selectContents(page, '#flex-prompt');
        expect((await reportedWith(collector, 'Summarize this article')).selectionType).toBe('text');

        // Drawn as a block of lines, with too few signals for the text to pass as code.
        await selectContents(page, '#multiline-code');
        expect((await reportedWith(collector, 'echo world')).selectionType).toBe('code');
    });

    test('leaves text the user cannot see out of the report', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        // A triple-click stops at the clipped text, which is positioned out of the line, so select the whole paragraph
        // and let a real key press report it.
        await page.evaluate(() =>
            window.getSelection()?.selectAllChildren(/** @type {Element} */ (document.getElementById('hidden-text'))),
        );
        await page.keyboard.press('Shift');
        const { text } = await reportedWith(collector, 'Seen first');
        expect(text.replace(/\s+/g, ' ').trim()).toBe('Seen first then and last. Gradient words stay.');

        // Native pairs the menu report with its own event by the browser's text, hidden parts included.
        const browserText = await page.evaluate(() => window.getSelection()?.toString() ?? '');
        expect(browserText).toContain('secret');
        await page.locator('#hidden-text').click({ button: 'right' });
        await expect.poll(() => sent(collector, 'contextMenuOpened')).toHaveLength(1);
        const menu = await lastSent(collector, 'contextMenuOpened');
        expect(menu.text).not.toContain('secret');
        expect(menu.selectedTextKey).toBe(selectedTextKey(browserText));
    });

    test('leaves out text hidden by display or visibility where the engine has no checkVisibility', async ({ page }, testInfo) => {
        // WebKit before Safari 17.4, which older macOS versions still run, has no Element.checkVisibility. The fixture's
        // tiny text makes the report walk the nodes instead of taking the browser's own text.
        await page.addInitScript(() => {
            delete (/** @type {any} */ (Element.prototype).checkVisibility);
        });
        const collector = await setup(page, testInfo);
        await selectContents(page, '#hidden-by-style');
        const { text } = await reportedWith(collector, 'Shown');
        expect(text.replace(/\s+/g, ' ').trim()).toBe('Shown words here.');
    });

    test('keeps the line breaks between blocks, with hidden text left out or not', async ({ page, browserName }, testInfo) => {
        const collector = await setup(page, testInfo);
        // With nothing hidden the report is the browser's own text. WebKit's puts a blank line after the heading's margin.
        const visible = browserName === 'webkit' ? 'Quick start\n\nWelcome to the guide.' : 'Quick start\nWelcome to the guide.';
        for (const [id, first, expected] of [
            ['blocks', 'Quick start', visible],
            ['hidden-blocks', 'Setup', 'Setup\nInstall the app.\nThen open it.'],
        ]) {
            const after = (await sent(collector, 'selectionChanged')).length;
            await page.evaluate((id) => window.getSelection()?.selectAllChildren(/** @type {Element} */ (document.getElementById(id))), id);
            await page.keyboard.press('Shift');
            const { text } = await reportedWith(collector, first, after);
            expect(text.trim()).toBe(expected);
        }
    });

    test('measures and reports only the side of a split diff that can be selected', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        // From the first new-side line to the last, which takes in the old-side cells between them in document order.
        await page.evaluate(() => {
            const first = /** @type {Text} */ (document.getElementById('new-first')?.firstChild);
            const last = /** @type {Text} */ (document.getElementById('new-last')?.firstChild);
            const range = document.createRange();
            range.setStart(first, 0);
            range.setEnd(last, last.length);
            window.getSelection()?.removeAllRanges();
            window.getSelection()?.addRange(range);
        });
        await page.keyboard.press('Shift');
        const { text, rect } = await reportedWith(collector, 'let a = 2;');
        expect(text.trim()).toBe('let a = 2;\nlet b = a + 1;\nreturn a + b;');

        const first = await boxOf(page, '#new-first');
        const last = await boxOf(page, '#new-last');
        expect(rect.left).toBeGreaterThanOrEqual(first.left);
        expect(rect.top).toBeGreaterThanOrEqual(first.top);
        expect(rect.right).toBeLessThanOrEqual(first.right);
        expect(rect.bottom).toBeLessThanOrEqual(last.bottom);
    });

    test('reports text inside an ancestor with display: contents', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectParagraph(page, '#in-contents');
        const { text } = await reportedWith(collector, 'A wrapper with no box');
        expect(text.trim()).toBe('A wrapper with no box of its own keeps this paragraph on the page.');
    });

    test('reports a selection inside an open shadow root', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        const code = page.locator('#shadow-code-text');
        await code.click({ clickCount: 3 });
        const params = await reportedWith(collector, 'const shadow');
        expect(params.selectionType).toBe('code');
        const box = await code.evaluate((element) => {
            const { left, top, right, bottom } = element.getBoundingClientRect();
            return { left, top, right, bottom };
        });
        expect(params.rect.left).toBeCloseTo(box.left, 0);
        expect(params.rect.top).toBeGreaterThanOrEqual(box.top - 1);
        expect(params.rect.bottom).toBeLessThanOrEqual(box.bottom + 1);
        // The document sees the selection as collapsed at the host, which mustn't clear the report.
        await settle(page);
        expect(await sent(collector, 'selectionCleared')).toEqual([]);

        const browserText = await page.evaluate(() => window.getSelection()?.toString() ?? '');
        await code.click({ button: 'right' });
        await expect.poll(() => sent(collector, 'contextMenuOpened')).toHaveLength(1);
        const menu = await lastSent(collector, 'contextMenuOpened');
        expect(menu).toMatchObject({ text: expect.stringContaining('const shadow'), selectionType: 'code' });
        expect(menu.selectedTextKey).toBe(selectedTextKey(browserText));
    });

    test('ignores selections and context menus fired from page script', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.evaluate(() => {
            const paragraph = /** @type {Element} */ (document.getElementById('english'));
            window.getSelection()?.selectAllChildren(paragraph);
            paragraph.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 0 }));
            paragraph.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'Shift', shiftKey: true }));
            paragraph.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, button: 2 }));
        });
        await settle(page);
        expect(await selectionToolsMessages(collector)).toEqual([]);
    });

    test('reports nothing without user activation, but still clears', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH);
        const reports = (await sent(collector, 'selectionChanged')).length;
        const clears = (await sent(collector, 'selectionCleared')).length;

        // As when the page has used up the gesture, or it expired before the event.
        await page.evaluate(() =>
            Object.defineProperty(Navigator.prototype, 'userActivation', { get: () => ({ isActive: false, hasBeenActive: true }) }),
        );
        await page.locator('#english').click({ button: 'right' });
        await selectParagraph(page, '#spanish');
        await settle(page);
        expect(await sent(collector, 'selectionChanged')).toHaveLength(reports);
        expect(await sent(collector, 'contextMenuOpened')).toEqual([]);
        // Clearing never needs a gesture: the click that started the new selection cleared the old report.
        expect((await sent(collector, 'selectionCleared')).slice(clears)).toEqual([{}]);
    });

    test('reports the same selection again with the same id', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.locator('#field').focus();
        await page.keyboard.press('ControlOrMeta+A');
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(1);
        await page.keyboard.press('Shift');
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(2);
        const [first, second] = await sent(collector, 'selectionChanged');
        expect(second).toEqual(first);
    });

    test('keeps the id when a key reports a selection that a click kept but cleared', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectParagraph(page, '#english');
        const first = await reportedWith(collector, ENGLISH);
        const reports = (await sent(collector, 'selectionChanged')).length;
        const clears = (await sent(collector, 'selectionCleared')).length;
        await page.locator('#format-menu').click();
        await expect.poll(() => sent(collector, 'selectionCleared')).toHaveLength(clears + 1);
        await page.keyboard.press('Shift');
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(reports + 1);
        expect(first.selectionId).toEqual(expect.any(Number));
        expect(await lastSent(collector, 'selectionChanged')).toMatchObject({ text: first.text, selectionId: first.selectionId });
    });

    test('gives a new id to the same text selected over another range', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.locator('#field').evaluate((/** @type {HTMLTextAreaElement} */ field) => {
            field.value = 'hellohello';
            field.focus();
            field.setSelectionRange(5, 5);
        });
        await page.keyboard.press('Shift+End');
        const first = await reportedWith(collector, 'hello');
        await settle(page);
        const reports = (await sent(collector, 'selectionChanged')).length;
        await page.keyboard.press('Shift+Home');
        await expect.poll(async () => (await sent(collector, 'selectionChanged')).length).toBeGreaterThan(reports);
        expect(await page.locator('#field').evaluate((/** @type {HTMLTextAreaElement} */ field) => field.selectionStart)).toBe(0);
        const second = await lastSent(collector, 'selectionChanged');
        expect(second.text).toBe(first.text);
        expect(second.selectionId).not.toBe(first.selectionId);
    });

    test('gives a new id to the same text selected over another range in an editor', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await addEditor(page, 'hellohello');
        await placeCaret(page, 5);
        await page.keyboard.press('Shift+End');
        const first = await reportedWith(collector, 'hello');
        await settle(page);
        const reports = (await sent(collector, 'selectionChanged')).length;
        await page.keyboard.press('Shift+Home');
        await expect.poll(async () => (await sent(collector, 'selectionChanged')).length).toBeGreaterThan(reports);
        expect(await page.evaluate(() => window.getSelection()?.getRangeAt(0).startOffset)).toBe(0);
        const second = await lastSent(collector, 'selectionChanged');
        expect(second.text).toBe(first.text);
        expect(second.selectionId).not.toBe(first.selectionId);
    });

    test('keeps the id when an editor button reformats the selected text', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await addEditor(page, 'Make these words bold please');
        await placeCaret(page, 5);
        for (let i = 0; i < 'these words'.length; i++) await page.keyboard.press('Shift+ArrowRight');
        const first = await reportedWith(collector, 'these words');
        await settle(page);
        const reports = (await sent(collector, 'selectionChanged')).length;
        await page.locator('#bold').click();
        // The editor wrapped the selected text in new nodes, and kept it selected.
        await expect(page.locator('#editor b')).toHaveText('these words');
        expect(await page.evaluate(() => String(window.getSelection()))).toBe('these words');
        await expect.poll(async () => (await sent(collector, 'selectionChanged')).length).toBeGreaterThan(reports);
        await page.keyboard.press('Shift');
        await expect.poll(async () => (await sent(collector, 'selectionChanged')).length).toBeGreaterThan(reports + 1);
        for (const report of (await sent(collector, 'selectionChanged')).slice(reports)) {
            expect(report).toMatchObject({ text: first.text, selectionId: first.selectionId });
        }
    });

    test('gives a new id to the same word selected again', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.locator('#word').dblclick();
        const first = await reportedWith(collector, 'serendipity');
        const reports = (await sent(collector, 'selectionChanged')).length;
        // The first click collapses the selection, and the second selects the word again.
        await page.locator('#word').dblclick();
        const second = await reportedWith(collector, 'serendipity', reports);
        expect(second.text).toBe(first.text);
        expect(second.selectionId).not.toBe(first.selectionId);
    });

    test('sends nothing for password fields or selections in a modal dialog', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.locator('#password').focus();
        await page.keyboard.press('ControlOrMeta+A');
        await settle(page);
        expect(await selectionToolsMessages(collector)).toEqual([]);

        await page.locator('#open-dialog').click();
        await selectParagraph(page, '#in-dialog');
        await expect(page.locator('#dialog')).toBeVisible();
        await settle(page);
        expect(await sent(collector, 'selectionChanged')).toEqual([]);

        // The menu still gets its report, but without a rect: no toolbar behind the dialog.
        await page.locator('#in-dialog').click({ button: 'right' });
        await expect.poll(() => sent(collector, 'contextMenuOpened')).toHaveLength(1);
        const menu = await lastSent(collector, 'contextMenuOpened');
        expect(menu.text).toContain('Text inside a modal dialog');
        expect(menu.rect).toBeUndefined();
    });

    test('clears the report for page-wide select-all and for clicking away, but only after a report', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.keyboard.press('ControlOrMeta+A');
        await page.mouse.click(5, 5);
        await settle(page);
        expect(await sent(collector, 'selectionChanged')).toEqual([]);
        expect(await sent(collector, 'selectionCleared')).toEqual([]);

        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH);
        let reports = (await sent(collector, 'selectionChanged')).length;
        let clears = (await sent(collector, 'selectionCleared')).length;
        await page.keyboard.press('ControlOrMeta+A');
        await expect.poll(() => sent(collector, 'selectionCleared')).toHaveLength(clears + 1);
        expect(await lastSent(collector, 'selectionCleared')).toEqual({});
        await settle(page);
        expect(await sent(collector, 'selectionChanged')).toHaveLength(reports);

        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH, reports);
        reports = (await sent(collector, 'selectionChanged')).length;
        clears = (await sent(collector, 'selectionCleared')).length;
        await page.mouse.click(5, 5);
        await expect.poll(() => sent(collector, 'selectionCleared')).toHaveLength(clears + 1);
        // The collapsing selection and the click's release find nothing reported, so they send nothing more.
        await settle(page);
        expect(await sent(collector, 'selectionCleared')).toHaveLength(clears + 1);
        expect(await sent(collector, 'selectionChanged')).toHaveLength(reports);
    });

    test('clears the report for a click that keeps the selection, such as on an editor menu button', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH);
        const reports = (await sent(collector, 'selectionChanged')).length;
        const clears = (await sent(collector, 'selectionCleared')).length;
        await page.locator('#format-menu').click();
        await expect(page.locator('#format-options')).toBeVisible();
        await expect.poll(() => sent(collector, 'selectionCleared')).toHaveLength(clears + 1);
        // The selection is still there, but the click didn't select it, so the toolbar doesn't come back over the menu.
        expect(await page.evaluate(() => String(document.getSelection()))).toContain(ENGLISH);
        await settle(page);
        expect(await sent(collector, 'selectionChanged')).toHaveLength(reports);

        // Selecting the same text again with the mouse does select it.
        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH, reports);
    });

    test('keeps the report for Control+A on Apple platforms, where it is not select-all', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH);
        const clears = (await sent(collector, 'selectionCleared')).length;

        // Control+A moves to the line start on macOS. Other hosts select all, which this check ignores.
        await page.evaluate(() => Object.defineProperty(Navigator.prototype, 'platform', { get: () => 'MacIntel' }));
        await page.keyboard.press('Control+A');
        await settle(page);
        expect(await sent(collector, 'selectionCleared')).toHaveLength(clears);
    });

    test('clears the report on Escape', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.locator('#field').focus();
        await page.keyboard.press('ControlOrMeta+A');
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(1);
        await page.keyboard.press('Escape');
        await expect.poll(() => sent(collector, 'selectionCleared')).toEqual([{}]);
    });

    test('reports where the selection moves while it is reported', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.evaluate(() => {
            const spacer = document.createElement('div');
            spacer.style.height = '3000px';
            document.body.append(spacer);
        });
        await selectParagraph(page, '#english');
        const { rect } = await reportedWith(collector, ENGLISH);

        await page.evaluate(() => window.scrollBy(0, 100));
        await expect.poll(async () => (await sent(collector, 'selectionMoved')).length).toBeGreaterThan(0);
        const moved = await lastSent(collector, 'selectionMoved');
        expect(moved).toEqual({
            rect: { left: rect.left, top: expect.any(Number), right: rect.right, bottom: expect.any(Number) },
            devicePixelRatio: await page.evaluate(() => window.devicePixelRatio),
            occluded: false,
        });
        expect(moved.rect.top).toBeCloseTo(rect.top - 100, 0);

        await page.keyboard.press('Escape');
        await expect.poll(async () => (await sent(collector, 'selectionCleared')).length).toBeGreaterThan(0);
        const moves = (await sent(collector, 'selectionMoved')).length;
        await page.evaluate(() => window.scrollBy(0, 100));
        await settle(page);
        expect(await sent(collector, 'selectionMoved')).toHaveLength(moves);
    });

    test('reports a selection scrolled under a sticky header as occluded, but not one scrolled out of view', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.evaluate(() => {
            const spacer = document.createElement('div');
            spacer.style.height = '3000px';
            document.body.append(spacer);
            const header = document.createElement('header');
            header.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; height: 100px; background: white;';
            document.body.append(header);
        });
        /** Scrolls the page so the top of the element sits `top` pixels down the viewport, and returns the next move. */
        const scrollTo = async (/** @type {string} */ selector, /** @type {number} */ top) => {
            const moves = (await sent(collector, 'selectionMoved')).length;
            await page.locator(selector).evaluate((element, y) => window.scrollBy(0, element.getBoundingClientRect().top - y), top);
            await expect.poll(async () => (await sent(collector, 'selectionMoved')).length).toBeGreaterThan(moves);
            return lastSent(collector, 'selectionMoved');
        };

        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH);
        expect(await scrollTo('#english', 30)).toMatchObject({ occluded: true });
        expect(await scrollTo('#english', 110)).toMatchObject({ occluded: false });
        // An overlay drawn at opacity 0 takes hits but hides nothing.
        await page.evaluate(() => {
            const overlay = document.createElement('div');
            overlay.style.cssText = 'position: fixed; inset: 0; opacity: 0; background: white;';
            document.body.append(overlay);
        });
        expect(await scrollTo('#english', 115)).toMatchObject({ occluded: false });
        await page.evaluate(() => document.body.lastElementChild?.remove());
        // Above the viewport, where native goes by the rect.
        expect(await scrollTo('#english', -200)).toMatchObject({ occluded: false });

        await page.keyboard.press('Escape');
        await page.locator('#field').focus();
        await page.keyboard.press('ControlOrMeta+A');
        await reportedWith(collector, 'grammar mistake');
        expect(await scrollTo('#field', 30)).toMatchObject({ occluded: true });
        expect(await scrollTo('#field', 300)).toMatchObject({ occluded: false });
    });

    test('reports the selection once when the context menu opens', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectParagraph(page, '#spanish');
        await reportedWith(collector, 'El perro');
        const reports = (await sent(collector, 'selectionChanged')).length;
        const clears = (await sent(collector, 'selectionCleared')).length;
        await page.locator('#spanish').click({ button: 'right' });
        await expect.poll(() => sent(collector, 'contextMenuOpened')).toHaveLength(1);

        const [params] = await sent(collector, 'contextMenuOpened');
        expect(params).toEqual({
            text: expect.stringContaining('El perro'),
            selectedTextKey: selectedTextKey(params.text),
            editable: false,
            selectionType: 'text',
            language: 'es',
            // For the toolbar native shows, collapsed, once the menu closes.
            rect: anyRect,
            devicePixelRatio: await page.evaluate(() => window.devicePixelRatio),
            // The selection the toolbar was already shown for.
            selectionId: (await lastSent(collector, 'selectionChanged')).selectionId,
        });
        // Native hides its own toolbar for the menu, so the right-click leaves the report in place and sends no other.
        await settle(page);
        expect(await sent(collector, 'selectionCleared')).toHaveLength(clears);
        expect(await sent(collector, 'selectionChanged')).toHaveLength(reports);
    });

    test('reports a context menu with no selection as empty', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        // Clear of any text: on macOS a right-click on a word selects it.
        await page.mouse.click(5, 5, { button: 'right' });
        await expect.poll(() => sent(collector, 'contextMenuOpened')).toEqual([{ text: '' }]);
    });

    test('reports the context menu without a rect while the toolbar is off, and no selections', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo, TOOLBAR_OFF_CONFIG);
        await selectParagraph(page, '#english');
        await page.locator('#english').click({ button: 'right' });
        await expect.poll(() => sent(collector, 'contextMenuOpened')).toHaveLength(1);
        const [params] = await sent(collector, 'contextMenuOpened');
        expect(params).toMatchObject({ text: expect.stringContaining(ENGLISH), selectionType: 'text' });
        expect(params.rect).toBeUndefined();
        await settle(page);
        expect(await sent(collector, 'selectionChanged')).toEqual([]);
        expect(await sent(collector, 'selectionCleared')).toEqual([]);
    });

    test('a top-level remote config entry still acts as a kill switch', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo, DISABLED_CONFIG);
        await selectParagraph(page, '#english');
        await page.locator('#english').click({ button: 'right' });
        await settle(page);
        expect(await selectionToolsMessages(collector)).toEqual([]);
    });

    test('stops reporting, context menus included, when native turns the tools off', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH);
        const reports = (await sent(collector, 'selectionChanged')).length;
        const clears = (await sent(collector, 'selectionCleared')).length;

        await collector.simulateSubscriptionMessage(
            'selectionTools',
            'selectionToolsConfigChanged',
            selectionToolsConfig({ enabled: false }),
        );
        await expect.poll(async () => (await sent(collector, 'selectionCleared')).slice(clears)).toEqual([{}]);
        await selectParagraph(page, '#spanish');
        await page.locator('#spanish').click({ button: 'right' });
        await settle(page);
        expect(await sent(collector, 'selectionChanged')).toHaveLength(reports);
        expect(await sent(collector, 'contextMenuOpened')).toEqual([]);
    });

    test('turns the toolbar on for an open page that loaded with it off', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo, TOOLBAR_OFF_CONFIG);
        await collector.simulateSubscriptionMessage('selectionTools', 'selectionToolsConfigChanged', selectionToolsConfig());
        await selectParagraph(page, '#english');
        await reportedWith(collector, ENGLISH);
    });

    test('follows config pushed by native', async ({ page }, testInfo) => {
        const collector = await setup(page, testInfo);
        await page.locator('#field').focus();
        await page.keyboard.press('ControlOrMeta+A');
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(1);

        // The same config again changes nothing.
        await collector.simulateSubscriptionMessage('selectionTools', 'selectionToolsConfigChanged', selectionToolsConfig());
        await settle(page);
        expect(await sent(collector, 'selectionCleared')).toEqual([]);

        await collector.simulateSubscriptionMessage(
            'selectionTools',
            'selectionToolsConfigChanged',
            selectionToolsConfig({ showToolbar: false }),
        );
        await expect.poll(() => sent(collector, 'selectionCleared')).toEqual([{}]);
        await page.keyboard.press('ControlOrMeta+A');
        await settle(page);
        expect(await sent(collector, 'selectionChanged')).toHaveLength(1);

        await collector.simulateSubscriptionMessage('selectionTools', 'selectionToolsConfigChanged', selectionToolsConfig());
        await page.keyboard.press('ControlOrMeta+A');
        await expect.poll(() => sent(collector, 'selectionChanged')).toHaveLength(2);
    });
});
