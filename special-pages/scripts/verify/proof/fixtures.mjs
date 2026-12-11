// What proofs import as `@verify/test`. Proofs live outside the repo, so they reach Playwright
// and the repo only through the aliases in tsconfig.json.
import { writeFile } from 'node:fs/promises';
import { test as base, expect } from '@playwright/test';
import { FIXED_TIME, fullPageShot, outgoingMessages, prepareContext, settle, settleAfterLoad, watchTab } from '../lib/browser.mjs';
import { cellUrl, loadPage, pageNames, resolveState, urlPlatform } from '../lib/pages.mjs';

export { expect };

/**
 * Drives one special page the way `shot` does, inside a proof.
 */
export class Special {
    /**
     * @param {import('@playwright/test').Page} page
     * @param {import('../lib/pages.mjs').Page[]} pages
     * @param {import('@playwright/test').TestInfo} testInfo
     */
    constructor(page, pages, testInfo) {
        this.page = page;
        this.pages = pages;
        this.testInfo = testInfo;
    }

    /**
     * Opens a page in a named state or raw URL query, on this project's platform. Skips the test
     * when the page does not support that platform.
     * @param {string} name - e.g. 'new-tab'
     * @param {{ state?: string, clock?: boolean }} [opts] - clock (default true): install the fixed
     *   clock and run it past the mocks' delays after load
     */
    async open(name, { state = 'default', clock = true } = {}) {
        const config = this.pages.find((p) => p.name === name);
        if (!config) throw new Error(`Unknown page "${name}". Pages: ${this.pages.map((p) => p.name).join(', ')}`);
        const project = /** @type {{ platform?: string }} */ (this.testInfo.project.use);
        const platform = urlPlatform(config.platforms, project.platform ?? '', this.testInfo.project.name);
        base.skip(platform === null, `${name} does not support the ${this.testInfo.project.name} project`);
        const { stateName, query } = resolveState(config, state);
        if (clock) await this.page.clock.install({ time: FIXED_TIME });
        const url = cellUrl(config, { id: '', stateName, query, platform: /** @type {string} */ (platform), theme: 'light' });
        await this.page.goto(url, { waitUntil: 'networkidle' });
        if (clock) await settleAfterLoad(this.page);
        else await settle(this.page);
        return this.page;
    }

    /**
     * Messages the page sent to (simulated) native, optionally only those for one method.
     * @param {string} [method]
     * @returns {Promise<any[]>}
     */
    async messages(method) {
        const all = /** @type {any[]} */ (await outgoingMessages(this.page));
        return method ? all.filter((m) => m?.payload?.method === method) : all;
    }

    /**
     * Saves a whole-page screenshot as `<name>.png` and attaches it to the report.
     * @param {string} name
     */
    async shot(name) {
        const { png } = await fullPageShot(this.page);
        const path = this.testInfo.outputPath(`${name}.png`);
        await writeFile(path, png);
        await this.testInfo.attach(name, { path, contentType: 'image/png' });
        return path;
    }
}

/**
 * @type {import('@playwright/test').TestType<
 *   import('@playwright/test').PlaywrightTestArgs & import('@playwright/test').PlaywrightTestOptions & { special: Special, allowPageErrors: boolean },
 *   import('@playwright/test').PlaywrightWorkerArgs & import('@playwright/test').PlaywrightWorkerOptions & { verifyPages: import('../lib/pages.mjs').Page[] }
 * >}
 */
export const test = base.extend(
    /** @type {any} */ ({
        // A proof that expects the page to throw sets test.use({ allowPageErrors: true }).
        allowPageErrors: [false, { option: true }],
        verifyPages: [
            // Playwright requires a destructuring pattern here, even an empty one.
            // eslint-disable-next-line no-empty-pattern
            async (/** @type {{}} */ {}, /** @type {(pages: import('../lib/pages.mjs').Page[]) => Promise<void>} */ use) =>
                use(await Promise.all(pageNames().map(loadPage))),
            { scope: 'worker' },
        ],
        // Serves the build at the pages' origins and refuses every other request.
        verifyRouting: async (/** @type {any} */ { context, verifyPages }, /** @type {any} */ use) => {
            const pagesDir = process.env.VERIFY_PAGES_DIR;
            if (!pagesDir) throw new Error('VERIFY_PAGES_DIR is not set. Run proofs with `npm run verify -w special-pages -- prove`.');
            await use(await prepareContext(context, verifyPages, pagesDir));
        },
        // Records messages and errors for every proof, and fails one whose page threw.
        page: async (
            /** @type {any} */ { page, verifyPages, verifyRouting, allowPageErrors },
            /** @type {any} */ use,
            /** @type {import('@playwright/test').TestInfo} */ testInfo,
        ) => {
            const watched = watchTab(page, [...new Set(verifyPages.map((/** @type {any} */ p) => p.origin))]);
            await use(page);
            const outgoing = await outgoingMessages(page).catch(() => []);
            const errors = { ...watched, blocked: [...new Set(verifyRouting.blocked)] };
            for (const [name, value] of /** @type {const} */ ([
                ['messages', outgoing],
                ['console', errors],
            ])) {
                const path = testInfo.outputPath(`${name}.json`);
                await writeFile(path, JSON.stringify(value, null, 2) + '\n');
                await testInfo.attach(name, { path, contentType: 'application/json' });
            }
            if (!allowPageErrors) expect(watched.pageErrors, 'uncaught errors in the page').toEqual([]);
        },
        special: async (
            /** @type {any} */ { page, verifyPages },
            /** @type {any} */ use,
            /** @type {import('@playwright/test').TestInfo} */ testInfo,
        ) => {
            await use(new Special(page, verifyPages, testInfo));
        },
    }),
);
