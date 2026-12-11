---
name: verify-special-pages
description: Verify a change to a special page (new-tab, history, onboarding, release-notes, special-error, duckplayer, errorpage, set-as-default, example) in a real browser against this checkout's build, and produce reviewable evidence. Invoke explicitly after implementation, or before edits to see the current state.
disable-model-invocation: true
---

# Verify special pages

One Node CLI does everything, on Windows, macOS and Linux. Run it from the repo root; `--help` lists every option.

```bash
npm run verify -w special-pages -- <command>
```

A build takes about 5 seconds, so build, check and repeat after every edit. Each page's platforms and named states are in `special-pages/pages/<name>/verify.mjs`. States are the URL parameters the page already reads.

## 1. Doctor

Run `doctor` first, and again whenever a result surprises you. It checks Node, dependencies, browsers and the build, then renders every page's default state. `doctor --fix` installs missing browsers. After changing a page's mock parameters or its `verify.mjs`, run `doctor --all-states`: it fails a named state that renders exactly like `default`.

## 2. See the change: `shot`

```bash
npm run verify -w special-pages -- states --page new-tab
npm run verify -w special-pages -- shot --page new-tab --state customizer-open --platform macos,windows --theme light,dark --base main --expect customizer-open --proof-dir "$proof_dir"
```

- `--state` takes a named state or raw URL parameters (`"omnibar.mode=ai&omnibar.enableAi=true"`).
- `--base <ref>` renders the ref as well, then writes `before.png`, `diff.png`, `messages-before.json`, and a check that two renders of this build match.
- `--expect` declares which states (or cell ids) should change, or `none`. Every cell then gets a verdict: EXPECTED, UNEXPECTED, MISSING or UNCHANGED. UNEXPECTED and MISSING fail the run. Declare before you look.
- Every cell records `messages.json`: each message the page sent to native. Check those side effects alongside the pixels.

Open every changed `after.png` and its `diff.png` before saying anything about appearance.

## 3. Drive a journey: `prove`

When the change is about behaviour (a click, a toggle, a message sent), write temporary Playwright proofs into the evidence folder and run them:

```js
// "$proof_dir/customizer.spec.mjs"
import { test, expect } from '@verify/test';
import { NewtabPage } from '@pages/new-tab/integration-tests/new-tab.page.js';

test('hiding a widget sends one widgets_setConfig', async ({ page }, testInfo) => {
    await page.clock.install();
    const ntp = NewtabPage.create(page, testInfo); // the integration tests' own page objects
    await ntp.openPage();
    // ...act as a user would, then assert on ntp.mocks.outgoing(...)
});

test('a named state, with the tool fixtures', async ({ special }) => {
    await special.open('new-tab', { state: 'customizer-open' });
    await special.shot('customizer-open'); // whole page, attached to the report
    expect(await special.messages('widgets_setConfig')).toEqual([]);
});
```

```bash
npm run verify -w special-pages -- prove --proof-dir "$proof_dir" --platform integration,macos -- --grep customizer
```

- `@pages/*` and `@shared/*` reach the repo's page objects and mocks.
- A proof fails if the page throws. Set `test.use({ allowPageErrors: true })` when a proof means the page to throw.
- A folder runs once. To rerun, copy the proofs into a new folder.
- Reuse page objects and their mock responses. Don't add test-only code to the pages.
- Move a proof into `pages/<name>/integration-tests/` only when it has lasting value.

## Evidence

Use the evidence folder the caller passes as `--proof-dir`. Without one, `shot` creates a fresh temp folder and prints its path. `prove` needs one, so create it outside the checkout.

- `shot` writes `summary.md` and `summary.json`.
- `prove` writes `artifacts/summary.md`, `artifacts/run.json`, an HTML report, traces and screenshots.
- Both record the commit and a hash of uncommitted changes, plus the rerun command.

Report what passed, what failed and what is unverified. Quote the summary's notes.

`--no-build` refuses a build that wasn't made from the current working tree. Rebuilding costs 5 seconds.

## Cleanup

`npm run verify -w special-pages -- clean` removes the base checkouts `--base` made. It never touches evidence folders.

## Limits

- Native is simulated. Pages run on their mock transports. Each platform uses the browser and device of its project in `special-pages/playwright.config.js`. WebKit platforms fall back to Chromium when WebKit doesn't start here; `doctor` and every summary say so.
- Requests to other origins are refused, so nothing reaches the network.
- Each summary ends with an **After release** list: checks that only the native apps can do, such as WebKit/WebView2/Android WebView rendering and real native messages. Report them as not done until a person confirms them.
