# Broker protection

## Native messages

```mermaid
sequenceDiagram
    participant N as Native 💻
    participant W as Webview (broker-protection.js) 🌐
    participant E as Executor (execute.js) ⚙️
    W->>+W: DOMContentLoaded
    N->>W: 📩 onActionReceived(action, data)
    W->>E: execute(action, data)
    E-->E: Executing action
    Note right of E: ^ reading/writing values - side effects
    E->>W: SuccessResponse(result)
    W->>N: 📤 actionCompleted({ result })
    Note over N,W: ^ if successful, or:
    W->>N: 📤 actionError({ error })
    Note over N: Some time passes...
    N->>W: 📩 onActionReceived(action, data)
```

1. The native app sends `onActionReceived` with `{ state: { action, data } }` to [BrokerProtection](../broker-protection.js).
   - If `state` is missing, reading `params.state` throws during destructuring before the feature can send `actionError`.
2. The feature calls [`execute(action, data, document, hooks)`](execute.js) for each attempt.
   - The executor selects the handler by `action.actionType`.
3. If `userAssist` is still waiting at hand-off, it sends `userTurnNeeded({ actionID })` once.
   - It keeps checking `completeWhen` until every condition passes.
   - The app owns the timeout.
4. The feature runs each child action in `success.next` with the same data.
5. If the parent returns a result and no child returns an error, `actionCompleted({ result })` carries the parent’s `result.success` or `result.error`.
6. If any child returns an error, `actionCompleted` carries an error with the parent action ID and the child error messages joined by commas.
7. If the parent returns no result, `exec` returns an empty results array and the feature sends `actionCompleted({ result: undefined })`.
8. Inside `processActionAndNotify`, a missing action or a caught exception triggers `actionError({ error })`.

## Native action support

| Actions                                                                                                                   | Apps that accept the step                                                       |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `navigate`, `extract`, `click`, `fillForm`, `expectation`, `condition`, `executeScript`, `getCaptchaInfo`, `solveCaptcha` | macOS, iOS, Android and Windows                                                 |
| `scroll`                                                                                                                  | Android only                                                                    |
| `userAssist`                                                                                                              | macOS only. iOS rejects steps that require user assistance after decoding them. |
| `generateEmail`, `getEmailData`, `emailConfirmation`                                                                      | All four apps handle these in native code.                                      |

- Check each platform's decoder before changing the table.
  - Apple uses `Step.parse`.
  - Android uses `BrokerJsonTypes.actionSubtypes`.
  - Windows uses `ActionConverterBasedOnActionType`.

## Error Handling

Use `PirError` for typed errors throughout the broker-protection feature:

```js
import { PirError } from "./types.js";

// Creating errors
if (!element) {
  return PirError.create("could not find element");
}

// Checking for errors
if (PirError.isError(result)) {
  return createError(result.error.message);
}

// Element validation pattern
if (
  (isInputElement(element) && ["text", "hidden"].includes(element.type)) ||
  isTextAreaElement(element)
) {
  element.value = token;
} else {
  return PirError.create("element is neither a text input nor textarea");
}
```

**Key principles:**

- Always bubble up errors to avoid silent failures
- Use specific error messages that identify the failing operation
- Check `PirError.isError()` before accessing result values

## PIR repositories

- Check actions on fake broker pages with the headless Playwright project. Run `npx playwright test --project apple-broker-protection --grep '<action>'` from the `injected` folder.
- Never run `npm run test-int` because it opens browser windows.
