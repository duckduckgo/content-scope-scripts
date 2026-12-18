---
name: verify-content-scope-scripts
description: >-
  Verify broker protection changes in the selected content-scope-scripts checkout with the repository's headless Playwright tests.
  Invoke explicitly to check action results and inspect any failure images.
disable-model-invocation: true
---

# Verify content-scope-scripts

- Run the repository's broker protection tests against the build in your checkout.
  - The tests load the broker protection script on fake broker pages and mock the native app's side of the messages.

## Run a check

1. Open the [broker protection map](features/README.md) to find the code and the Playwright filter for your change.
2. Run the commands from the root of the checkout you want to test.
   - Check that any server already on port 3220 serves the current checkout because Playwright reuses it.
   - Install dependencies with `npm ci` if needed.
   - Use the `proof` directory the caller passes. If none was passed, run `proof=$(mktemp -d)` and report its path.
   - Keep `proof` outside the checkout because Playwright clears its output directory.
   - Choose a filter from the map and check that `--list` includes the cases you need before running them.

   ```bash
   unset PWDEBUG
   filter='userAssist|hand-off'
   (cd injected && npx playwright test --project apple-broker-protection --grep "$filter" --reporter list --list)
   ```

3. Build and run the selected tests headlessly.
   - Leave out `--headed`, `--ui` and `--debug`.
   - Never run `npm run test-int` because it opens browser windows.

   ```bash
   npm run build && cd injected &&
   npx playwright test --project apple-broker-protection --grep "$filter" \
     --reporter list --update-snapshots=none --output "${proof:?Set proof first}/test-results"
   ```

4. Report the revision, command, proof directory, action results and any failures or skips.
   - Inspect any failure images under `test-results/` before describing visual differences.
