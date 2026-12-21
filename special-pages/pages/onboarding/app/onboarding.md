---
title: Onboarding
---

# Onboarding

The browser's first-run flow. The page asks native for its configuration with `init`, then walks the user through the steps native chose. The page sends each settings change to native as it happens.

## Requests

### `init`
{@link "Onboarding Messages".InitRequest}

Sent once when the page loads. The response picks the steps to show, overrides step content and sets the locale.

**Types:**
- Response: {@link "Onboarding Messages".InitResponse}

```json
{
  "stepDefinitions": {
    "systemSettings": {
      "rows": ["dock", "import", "default-browser"]
    }
  },
  "steps": ["welcome", "getStarted", "makeDefaultSingle", "systemSettings", "customize", "addressBarMode", "searchOrChat"],
  "locale": "en",
  "env": "production",
  "platform": {
    "name": "macos"
  }
}
```

The page shows only the steps listed in `steps`, in its own order, and ignores unknown entries. Without `steps`, it shows the default order (`ORDER_V4`), minus any steps listed in `exclude`. The page ignores `exclude` when `steps` is present. `exclude` is deprecated, so prefer `steps`.

Each entry in `stepDefinitions` is merged over the page's default definition for that step, which is how native picks the rows of a settings step.

The theme row shows only when `stepDefinitions.customize.rows` lists `theme`. Native sends the browser's current colour theme as `stepDefinitions.customize.themeVariant`, in `init` or in an `onConfigUpdate`. The row starts on it, and Skip puts it back. Without it, the row starts on `default`. An update that arrives once the row shows doesn't change the colour Skip puts back. The page takes on a colour only when the user picks one on the row or presses Skip after a pick.

```json
{
  "stepDefinitions": {
    "customize": {
      "rows": ["bookmarks", "session-restore", "home-shortcut", "theme"],
      "themeVariant": "slateBlue"
    }
  }
}
```

`paths.downloadReason` turns on the segmented flow when `steps` lists `downloadReason`. It has one entry per reason native supports, each with the `steps` of that reason's path. The page ignores unknown reasons and unknown steps one by one, shows each path's steps in its own order, and leaves out steps already shown before the reason screen.

- No known reason: the page leaves out `downloadReason` and shows the rest of `steps`.
- One known reason: the page leaves out the reason screen and goes straight into that path. It sends `setDownloadReason` when the user leaves the step before, such as `getStarted`.
- Two or more: the reason screen shows one choice per reason, in the page's order. Picking one sends `setDownloadReason` and waits for the reply, then sends `stepCompleted` and shows that path's steps.

In the segmented flow, the progress counter counts only the chosen path's steps. The reason screen and `searchOrChat` show no counter. `resume` isn't read yet.

Every field is optional. Without `stepDefinitions` the page uses its default step definitions, and without `locale` it stays on English unless the `locale` URL param overrides it.

### `requestDockOptIn`
{@link "Onboarding Messages".RequestDockOptInRequest}

Sent when the user wants to keep the browser in the dock or taskbar. Native responds once the operation is complete. The page ignores the response body.

### `requestImport`
{@link "Onboarding Messages".RequestImportRequest}

Sent when the user wants to import data. The page shows a loading state until native responds.

**Types:**
- Response: {@link "Onboarding Messages".SystemValue}

On macOS the page uses the response as the row's new value. Other platforms only need to respond, and the page marks the row as enabled.

```json
{
  "enabled": true
}
```

### `shouldShowTopSitesPicker`
{@link "Onboarding Messages".ShouldShowTopSitesPickerRequest}

Sent once, when the user leaves the step before the Top Sites picker. Native lists `topSitesPicker` in `init.steps` for every user who might see it. It enrolls the user in the experiment only when this request arrives and the user is under the favorites threshold. The page waits for the answer, then shows the picker or moves on to the step after it. When no step follows the picker, the page ends onboarding with `dismissToAddressBar` after a no, and after Add or Skip on the picker. It sends no `stepCompleted` in that case. A failed request, or no answer within 2 seconds, skips the picker, and the page ignores a late answer. Native should answer straight away, because a user it enrolls after the page gave up never sees the picker. The progress counter counts the picker until a no drops it.

When `show` is true, `existingFavorites` lists the user's favorites as URLs. A suggested site matches a favorite when their hostnames match after dropping a leading `www.`. If a suggested site ever has a path in its URL, such as `https://www.bbc.com/news`, a match also needs the favorite's path to be that path or a path below it. The picker shows every site as unpicked and selectable, matches included, and never sends a matching site in `addFavorites`. When every pick matches a favorite, Add moves on without sending `addFavorites`.

```json
{
  "show": true,
  "existingFavorites": ["https://youtube.com/feed", "https://example.com"]
}
```

### `requestAIModels`, `requestAISearchSettings`, `requestAdBlockingSettings`, `requestSearchOrChatMode`
{@link "Onboarding Messages".RequestAIModelsRequest}
{@link "Onboarding Messages".RequestAISearchSettingsRequest}
{@link "Onboarding Messages".RequestAdBlockingSettingsRequest}
{@link "Onboarding Messages".RequestSearchOrChatModeRequest}

Sent in the segmented flow when the user leaves the step before `aiModel`, `aiSearchSettings`, `adBlocking` or `searchOrChat`, before that step's `stepCompleted`. The page waits up to 2 seconds for the answer. Native should answer from memory with the current values.

When the request fails, times out or the answer isn't usable:

- `requestAIModels`: the page skips `aiModel`, and `stepCompleted` reports the step after it as `next`.
- `requestAISearchSettings` and `requestAdBlockingSettings`: the page shows the step with the design's starting values.
- `requestSearchOrChatMode`: the page uses `search`.

On `searchOrChat`, `search` shows search alone and `duckAi` shows Duck.ai alone ("Now, try a private AI chat!"), both with no tabs. `both` shows the Search and Ask AI tabs, starting on Search. Native's answer already takes earlier choices such as Search Only on `addressBarMode` into account, so the page applies no rule of its own in the segmented flow. Outside it, Search Only on `addressBarMode` shows search alone, and otherwise both tabs show.

Outside the segmented flow, the page doesn't send these requests. If `steps` lists `aiSearchSettings` or `adBlocking` there, those steps start from the design's values. If it lists `aiModel` there, the page leaves it out, because it has no models to show.

`aiModel` shows one card per model whose `id` is `chatgpt`, `claude` or `gemma`, in the order native sent them, and leaves out any other model. When none is left, the page skips the step. It picks `chatgpt` to start, or else the first model. Next sends `setAiModel` with the picked `id`, even when the user kept the starting pick.

### `setDownloadReason`
{@link "Onboarding Messages".SetDownloadReasonRequest}

Version 24.12.0 sent `setDownloadReason` as a notification. Before sending `paths.downloadReason` in `init` with this version of the page, update the native handler to accept a request and reply `{}` after it stores the reason and applies its defaults.

The page sends the request once when the user enters a path. It waits for the reply before requesting data for the next step or sending `stepCompleted`. If the request fails or gets no reply within 2 seconds, the page continues. Each subsequent step request has its own timeout.

```json
{
  "reason": "noAI"
}
```

### `requestSetAsDefault`
{@link "Onboarding Messages".RequestSetAsDefaultRequest}

Sent when the user wants to make DuckDuckGo the default browser. The page shows a loading state until native responds, and ignores the response body.

### Requests the page waits on before leaving a step

Native handles each message in its own task, so two messages sent on one click can reach it out of order. `setDuckAiEnabled`, `setNewTabOpensDuckAi` and `setAiModel` change what native reports next, so they are requests. Native answers `{}` once it has applied the change. The page sends the step's next message, `stepCompleted` or a request for the next step, only after that answer. When the next step has no request, the step moves on screen straight away; otherwise the page shows it once both answers are in. If the request fails, or gets no answer within 2 seconds, the page sends its next message anyway.

### `setDuckAiEnabled`, `setNewTabOpensDuckAi`
- {@link "Onboarding Messages".SetDuckAiEnabledRequest}
- {@link "Onboarding Messages".SetNewTabOpensDuckAiRequest}

Sent once when the user presses one of the two buttons on the `keepDuckAI` step (`setDuckAiEnabled`) or the `newTabMode` step (`setNewTabOpensDuckAi`), and answered before that step's `stepCompleted`. "Keep Duck.ai Off" and "Not Now" send `false`. "Turn Duck.ai On" and "Open tabs with AI chat" send `true`. The page asks native nothing before showing either step.

```json
{
  "enabled": true
}
```

### `setAiModel`
{@link "Onboarding Messages".SetAiModelRequest}

Sent once when the user presses Next on the `aiModel` step, and answered before that step's `stepCompleted`. Native resolves the model `id` to the model used for the onboarding chat.

```json
{
  "model": "claude"
}
```

## Subscriptions

### `onConfigUpdate`
{@link "Onboarding Messages".OnConfigUpdateSubscription}

Lets native push new step definitions or exclusions after `init`, for example to change the rows of the customize step.

If native excludes an upcoming step while a request is pending, the page ignores any answer for that step. It prepares the next remaining step and reports its ID in `stepCompleted.next`. If no steps remain, the page dismisses onboarding.

```json
{
  "stepDefinitions": {
    "customize": {
      "rows": ["bookmarks", "session-restore", "home-shortcut"]
    }
  }
}
```

## Notifications

### `stepCompleted`
{@link "Onboarding Messages".StepCompletedNotification}

Sent when the user moves from one step to the next. It isn't sent after the last step.

```json
{
  "id": "welcome",
  "next": "getStarted"
}
```

### `setBookmarksBar`, `setSessionRestore`, `setShowHomeButton`, `setAdBlocking`, `setDuckAiInAddressBar`
- {@link "Onboarding Messages".SetBookmarksBarNotification}
- {@link "Onboarding Messages".SetSessionRestoreNotification}
- {@link "Onboarding Messages".SetShowHomeButtonNotification}
- {@link "Onboarding Messages".SetAdBlockingNotification}
- {@link "Onboarding Messages".SetDuckAiInAddressBarNotification}

Sent when the user turns a setting on or off. Each one sends a {@link "Onboarding Messages".SystemValue}. For `setDuckAiInAddressBar`, `true` means Search & Duck.ai and `false` means Search only.

```json
{
  "enabled": true
}
```

### `setSearchAssist`, `setHideAIImages`
- {@link "Onboarding Messages".SetSearchAssistNotification}
- {@link "Onboarding Messages".SetHideAIImagesNotification}

Sent from the `aiSearchSettings` step each time the user flips the matching switch, with the switch's new value. The switches start from the answer to `requestAISearchSettings`. Nothing is sent for a switch the user leaves alone.

```json
{
  "enabled": false
}
```

### `setAdBlocking`, `setCookiePopUpProtection`, `setAcceptSomeCookies` on the `adBlocking` step
- {@link "Onboarding Messages".SetAdBlockingNotification}
- {@link "Onboarding Messages".SetCookiePopUpProtectionNotification}
- {@link "Onboarding Messages".SetAcceptSomeCookiesNotification}

Sent from the `adBlocking` step each time the user flips "Block video ads on YouTube" (`setAdBlocking`), "Reject optional cookies" (`setCookiePopUpProtection`) or "Accept some cookies" (`setAcceptSomeCookies`), with the switch's new value. The switches start from the answer to `requestAdBlockingSettings`. Nothing is sent for a switch the user leaves alone. "Accept some cookies" shows only while "Reject optional cookies" is on. Turning "Reject optional cookies" off also turns it off on the page, with no `setAcceptSomeCookies` sent: native clears that setting itself when protection goes off.

### `setThemeVariant`
{@link "Onboarding Messages".SetThemeVariantNotification}

Sent each time the user picks a colour on the theme row, so the browser previews it straight away. Next sends nothing more, because the browser already shows the colour the user kept. When the user skips the row after changing the colour, the page sends the colour the row started on, to put the browser back how it was. Native applies each colour as the NTP customizer does, without changing light or dark mode. If the user closes onboarding while the row is open, the last colour they previewed stays applied.

```json
{
  "themeVariant": "green"
}
```

### `setOnboardingInstallOptions`
{@link "Onboarding Messages".SetOnboardingInstallOptionsNotification}

Sent on Windows with the install options the user picked on the getStarted step.

```json
{
  "sideloadExtensions": true,
  "openAtStartup": false
}
```

### `requestChromeExtensionInstall`
{@link "Onboarding Messages".RequestChromeExtensionInstallNotification}

Sent when the user opts in to installing the Chrome search extension. The page moves on without waiting for the install.

### `telemetryEvent`
{@link "Onboarding Messages".TelemetryEventNotification}

Lets native fire a pixel for a UI interaction. See {@link "Onboarding Messages".TelemetryEvent} for every event.

On a settings step, the page sends `row_shown` when a row becomes active. When the user leaves the row, it sends `row_completed` if they clicked the row's action button or Next, and `row_skipped` if they clicked Skip.

```json
{
  "attributes": {
    "name": "row_shown",
    "value": "dock"
  }
}
```

### `dismissToAddressBar`
{@link "Onboarding Messages".DismissToAddressBarNotification}

Sent when the user clicks Start Browsing at the end of onboarding. When the picker is the last step, the page also sends it after a no from `shouldShowTopSitesPicker`, and after Add or Skip on the picker.

### `dismissToSettings`
{@link "Onboarding Messages".DismissToSettingsNotification}

Sent when the user finishes onboarding and chooses to go to settings.

### `submitQuery`
{@link "Onboarding Messages".SubmitQueryNotification}

Sent instead of `dismissToAddressBar` when the user submits a search or a Duck.ai prompt on the searchOrChat step. Native ends onboarding and opens the query in the Welcome tab.

```json
{
  "mode": "duckAi",
  "query": "Plan a weekend in Lisbon",
  "source": "suggestion"
}
```

### `addFavorites`
{@link "Onboarding Messages".AddFavoritesNotification}

Sent once when the user clicks Add to Favorites on the `topSitesPicker` step, before the page moves on. Native saves each site as a favorite named after its `title`, and uses its `id` to find the bundled icon. It isn't sent when every pick is already a favorite, and Add then behaves like Skip. Skip sends only `stepCompleted`, or only `dismissToAddressBar` when the picker is the last step.

```json
{
  "favorites": [
    { "id": "gmail", "url": "https://mail.google.com", "title": "Gmail" },
    { "id": "youtube", "url": "https://www.youtube.com", "title": "YouTube" }
  ]
}
```

### `reportInitException`
{@link "Onboarding Messages".ReportInitExceptionNotification}

Sent when the page fails to load, or when an uncaught error or unhandled rejection reaches the window.

```json
{
  "message": "[uncaught] Cannot read properties of undefined"
}
```

### `reportPageException`
{@link "Onboarding Messages".ReportPageExceptionNotification}

Sent when the page has loaded but a step hits an error it can't recover from. `id` is the step that was showing.

```json
{
  "message": "Cannot read properties of undefined",
  "id": "systemSettings"
}
```
