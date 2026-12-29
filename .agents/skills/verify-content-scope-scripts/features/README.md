# Broker protection verification map

Find the action in the [dispatcher](../../../../injected/src/features/broker-protection/execute.js).
Use the filter with the [headless Playwright command](../SKILL.md#run-a-check).
See [PIR repositories](../../../../injected/src/features/broker-protection/broker-protection.md#pir-repositories) for the test command.

## Code and tests

| Action and handler | Fixture | Spec | Filter for `--grep` |
| --- | --- | --- | --- |
| [navigate](../../../../injected/src/features/broker-protection/actions/navigate.js) | [navigate.json](../../../../injected/integration-test/test-pages/broker-protection/actions/navigate.json) | [actions][actions] | `buildUrl` |
| [extract](../../../../injected/src/features/broker-protection/actions/extract.js) | [extract.json](../../../../injected/integration-test/test-pages/broker-protection/actions/extract.json) | [actions][actions] | `Profile extraction` |
| [click](../../../../injected/src/features/broker-protection/actions/click.js) | [click.json](../../../../injected/integration-test/test-pages/broker-protection/actions/click.json) | [actions][actions] | `click` |
| [expectation](../../../../injected/src/features/broker-protection/actions/expectation.js) | [expectation.json](../../../../injected/integration-test/test-pages/broker-protection/actions/expectation.json) | [actions][actions] | `expectation` |
| [fillForm](../../../../injected/src/features/broker-protection/actions/fill-form.js) | [fill-form.json](../../../../injected/integration-test/test-pages/broker-protection/actions/fill-form.json) | [actions][actions] | `fillForm` |
| [getCaptchaInfo](../../../../injected/src/features/broker-protection/captcha-services/captcha.service.js) | [CAPTCHA mocks](../../../../injected/integration-test/mocks/broker-protection/captcha.js) | [CAPTCHA][captcha] | `getCaptchaInfo` |
| [solveCaptcha](../../../../injected/src/features/broker-protection/captcha-services/captcha.service.js) | [CAPTCHA mocks](../../../../injected/integration-test/mocks/broker-protection/captcha.js) | [CAPTCHA][captcha] | `solveCaptcha` |
| [condition](../../../../injected/src/features/broker-protection/actions/condition.js) | [condition-success.json](../../../../injected/integration-test/test-pages/broker-protection/actions/condition-success.json) | [actions][actions] | `condition (a \|with )` |
| [scroll](../../../../injected/src/features/broker-protection/actions/scroll.js) | [Shared fixture](../../../../injected/integration-test/broker-protection-tests/fixtures.js) only | No scroll case in [actions][actions] | Android only |
| [executeScript](../../../../injected/src/features/broker-protection/actions/execute-script.js) | [execute-script.json](../../../../injected/integration-test/test-pages/broker-protection/actions/execute-script.json) | [actions][actions] | `executeScript` |
| [userAssist](../../../../injected/src/features/broker-protection/actions/user-assist.js) | [user-assist/turnstile.json](../../../../injected/integration-test/test-pages/broker-protection/actions/user-assist/turnstile.json) | [actions][actions] and [screenshots][images] | `userAssist\|hand-off` |

[actions]: ../../../../injected/integration-test/broker-protection-tests/broker-protection.spec.js
[captcha]: ../../../../injected/integration-test/broker-protection-tests/broker-protection-captcha.spec.js
[images]: ../../../../injected/integration-test/broker-protection-tests/broker-protection-user-assist.screenshots.spec.js

Use `visualizeActions|typing into the search form` for animated clicks and typing in the [action][actions] and [screenshot][images] specs.

## Verification limits

- Chromium uses fake pages and mocked app messages.
- Run screenshot checks on macOS, where the reference images were captured.
- Check `scroll` on Android for a centered target and the missing-element error.
- Check navigation, CAPTCHA services and native messages in the [supported apps][apps].

[apps]: ../../../../injected/src/features/broker-protection/broker-protection.md#native-action-support
