---
title: Omnibar Widget
---

## Setup

- Widget ID: `"omnibar"`
- Add it to the `widgets` + `widgetConfigs` fields on [initialSetup](../new-tab.md)
- Example:

```json
{
  "...": "...",
  "widgets": [
    {"...":  "..."},
    {"id": "omnibar"}
  ],
  "widgetConfigs": [
    {"...":  "..."},
    {"id": "omnibar", "visibility": "visible" }
  ]
}
```

## Prompt box

The Duck.ai prompt grows with its text up to 10 lines. While focus is outside the omnibar it shrinks to its first line, and it grows back when focus returns.

## Tool selection

Web Search and Create Image share one selection across NTP tabs in the window. Switching tabs preserves the tool; deselecting it or submitting a prompt clears it for all tabs. Feature configuration and model support still determine which tools are available. The selection lasts for the lifetime of the NTP page and is not persisted across page reloads.

## Model pick per tab

When native sends `enablePerTabModelPick: true`, each NTP tab keeps its own model and reasoning-effort pick, the way it keeps its mode:

- `selectedModelId` and `selectedReasoningEffort` are the new-chat default. A tab without a pick shows them and follows them when native pushes a new default.
- Picking a model or effort changes only the current tab. The page sends `omnibar_selectModel` or `omnibar_selectReasoningEffort` so native can react, and never writes the pick through `omnibar_setConfig`. Picking what the tab already uses sends nothing.
- A prompt sent from a tab (`omnibar_submitChat`), including Ask Duck.ai from search, carries the tab's `modelId` and `reasoningEffort`. Voice and legacy image prompts (`mode`) don't. The pick lasts until the tab leaves the NTP; a tab that comes back starts on the default.
- When the user changes their default in Duck.ai settings, native sends `omnibar_onUserDefaultModelChange` and every tab drops its pick, even while the omnibar is hidden.
- A model the user switches to from the usage-limits drawer becomes the current tab's pick.
- With `enableUpdatedCreateImage`, while Create Image is on, a tab whose model can't create images uses `imageGenerationModelId`, else the first available model that can. `omnibar_setImageGenerationActive` carries the tab's model so native can build the notice, and is sent again when the shown tab or its pick changes.

Without the flag (older native), the pick is shared through `omnibar_setConfig` as before. Picks last for the lifetime of the NTP page.

## Requests:

### `omnibar_getConfig` 
- {@link "NewTab Messages".OmnibarGetConfigRequest}
- Used to fetch the initial config data (during the first render)
- returns {@link "NewTab Messages".OmnibarConfig}
- key fields:
  - `mode` — `"search"` or `"ai"` (required)
  - `enableAi` — enables the Duck.ai tab (default `true`)
  - `enableAiChatTools` — enables AI chat tools: model selector, image attachments (default `false`)
  - `enableImageGeneration` — shows "Create Image" in the tools menu (default `false`)
  - `enableUpdatedCreateImage` — enables the native-driven image-capable model switch and localized notice (default `false`)
  - `enableWebSearch` — shows "Web Search" in the tools menu (default `false`)
  - `enableVoiceChatAccess` — when true and the input is empty, replaces the AI chat submit button with a 1-click voice-chat button. Click/Enter sends `omnibar_submitChat` with an empty `chat` and `mode: "voice-mode"` — native handles the voice handoff. Hidden while `requiresAiTermsAcceptance` is `true` (default `false`)
  - `enableAskAiSuggestion` — when `false`, hides the inline "Ask Duck.ai: <query>" entry in the suggestions dropdown. Missing/undefined is treated as `true` (default `true`). Does not affect the Duck.ai mode pill or any other AI affordance — those remain governed by `enableAi`
  - `enableAttachTabs` — when `true`, the omnibar shows the page context entry point and accepts `@` mentions for attaching open tabs as context. Requires native to handle `omnibar_getOpenTabs` and `omnibar_getTabContent` (default `false`).
  - `showSuggestedPrompts` — when `true`, shows the Duck.ai suggested-prompt chips below the input in Duck.ai mode: "How Duck.ai Works", "Chat Suggestions" and, when `enableImageGeneration` is on, "Create & Edit Images". Selecting a prompt sends `omnibar_submitChat` straight away, with `suggestedPromptId` set to the prompt's catalog ID and without `aiTermsAccepted`. "Edit Photo" turns on Create Image and opens the image picker instead. Native counts Duck.ai prompts sent from the NTP and pushes `false` once enough have been sent (default `false`).
  - `promptSuggestions` — `{ image, file, createImage }`, each an array of `{ id, label, text, selection? }` chips with copy already localized. While the prompt is empty, the page shows one set inside the Duck.ai composer: `image` when only images are attached, `file` when only files are attached, `createImage` when Create Image is on with nothing attached. Any other mix shows none; attached tabs and pasted text alone pick no set. Clicking a chip puts its `text` in the input without sending, then selects `selection` (a UTF-16 `{ start, length }` range in `text`) or puts the caret at the end. While a set shows, the `showSuggestedPrompts` chips keep only "How Duck.ai Works". Absent or `null` shows no chips.
  - `screenshotModes` — capture modes (`"dragToSelect"`, `"selectWindowOrDisplay"`) listed, in order, under "Add Screenshot" in the paperclip menu. Absent or empty hides the screenshot UI. Requires native to handle `omnibar_captureScreenshot`. The row is disabled while a capture is pending, at the image cap, when the model cannot take images, or when the prompt is blocked.
  - `enablePastedAttachments` — when `true`, pasting into the Duck.ai prompt attaches copied images and files (see [Paste](#paste)). When `false` or absent, paste is left to the browser (text only) (default `false`). The page needs no native support to paste; the flag lets native roll the behaviour out and switch it off remotely.
  - `enablePastedText` — when `true`, a long text paste becomes a pasted-text chip and the prompt is capped (see [Pasted text](#pasted-text)). Requires native to forward `textPasted` from `omnibar_submitChat` (default `false`).
  - `pastedTextLimits` — `{ pasteConversionThreshold, maxCharacters }`, in UTF-16 code units, used with `enablePastedText`. Native reads them from remote config. Absent, or a missing or invalid field, falls back to 4000 and 16000.
  - `aiModelSections` — array of model sections for the model selector. Each model may include `supportedReasoningEffort` (e.g. `["none", "low", "medium"]`) to surface the reasoning picker
  - `selectedModelId` — the user's persisted model choice
  - `selectedReasoningEffort` — the user's persisted reasoning-effort choice for the active model. Native validates against the model's `supportedReasoningEffort` on write
  - `enablePerTabModelPick` — when `true`, the two fields above are the new-chat default and each tab keeps its own pick. See [Model pick per tab](#model-pick-per-tab) (default `false`)
  - `imageGenerationModelId` — with `enablePerTabModelPick`, the model a tab uses for Create Image when its own model can't create images
  - `requiresAiTermsAcceptance` — `true` while the user hasn't accepted Duck.ai's terms. See [Duck.ai terms](#duckai-terms) (default `false`)
```json
{
   "mode": "search",
   "enableAi": true,
   "enableAiChatTools": false,
   "enableImageGeneration": false,
   "enableUpdatedCreateImage": false,
   "enableWebSearch": false,
   "enableVoiceChatAccess": false,
   "enableAskAiSuggestion": true,
   "enableAttachTabs": false,
   "showSuggestedPrompts": false,
   "screenshotModes": ["dragToSelect", "selectWindowOrDisplay"],
   "enablePastedAttachments": true
}
```

### `omnibar_captureScreenshot`
- {@link "NewTab Messages".OmnibarCaptureScreenshotRequest}
- Sent when the user picks a mode from the "Add Screenshot" submenu. The reply comes once the capture is taken, fails or is cancelled, so the request can stay pending for as long as the user takes. The page disables the screenshot rows while a request is pending.
- requires `mode`, one of the configured `screenshotModes`.
- returns {@link "NewTab Messages".CaptureScreenshotResponse}:
  - `image` — base64 `data` (no data-URL prefix), `format` (`png` or `jpeg`) and `kind` (`selection`, `screen` or `window`). It is at most 1024px on the long side; the page keeps that size and adds it as an image chip named "Screenshot" (numbered on repeats).
  - `error: "screenshotFailed"` — the page shows "Couldn't capture screenshot" under the prompt and sends no telemetry for it.
  - neither — the user cancelled; the page does nothing.
```json
{
   "image": { "data": "iVBORw0KGgo...", "format": "png", "kind": "selection" }
}
```

### `omnibar_getOpenTabs`
- {@link "NewTab Messages".OmnibarGetOpenTabsRequest}
- Used to populate the open-tabs UI: the paperclip menu's inline "Recent Tabs" preview (five most recent), the "Add Tabs" dialog (search + checkbox selection, opened from the paperclip menu), and the `@`-mention typeahead. Called when the user opens the paperclip menu, opens the dialog, or types `@` in the chat input.
- No params for v1. Filtering / `@`-typeahead is performed client-side over the returned list.
- Native is expected to exclude the requesting NTP tab and return tabs in tab-strip/creation order (oldest first); the frontend reverses the list so the most recently opened tabs show first.
- returns {@link "NewTab Messages".GetOpenTabsResponse}
```json
{
   "tabs": [
      {
         "tabId": "tab-1",
         "title": "MacBook Neo - Apple",
         "url": "https://apple.com/macbook",
         "favicon": { "src": "https://apple.com/favicon.ico", "maxAvailableSize": 64 }
      },
      {
         "tabId": "tab-2",
         "title": "Starbucks Coffee Company",
         "url": "https://starbucks.com",
         "favicon": null
      }
   ]
}
```

### `omnibar_getTabContent`
- {@link "NewTab Messages".OmnibarGetTabContentRequest}
- Extracts page content for a specific tab. Called when the user picks a tab from the picker.
- requires `tabId` (returned by `omnibar_getOpenTabs`).
- A null `pageContext` rejects the attachment and shows the page-read error. If native supplies `error: "fileTooLarge"`, the drawer shows the file-size error instead.
- Send uses the content from the attachment read. If that read is pending, Send waits. A failed read leaves the draft in the composer.
- returns {@link "NewTab Messages".GetTabContentResponse}
```json
{
   "pageContext": {
      "tabId": "tab-1",
      "title": "MacBook Neo - Apple",
      "url": "https://apple.com/macbook",
      "favicon": { "src": "https://apple.com/favicon.ico", "maxAvailableSize": 64 },
      "content": "## MacBook Neo\n\nMarkdown content...",
      "truncated": false,
      "fullContentLength": 4200
   }
}
```

### `omnibar_getSuggestions` 
- {@link "NewTab Messages".OmnibarGetSuggestionsRequest}
- Used to fetch search suggestions based on user input
- requires `term` parameter (the search term to get suggestions for)
- returns {@link "NewTab Messages".SuggestionsData}
```json
{
   "suggestions": {
      "topHits": [
         {
            "kind": "bookmark",
            "title": "Example Site",
            "url": "https://example.com",
            "isFavorite": true,
            "score": 0.95
         }
      ],
      "duckduckgoSuggestions": [
         {
            "kind": "phrase",
            "phrase": "example search term"
         }
      ],
      "localSuggestions": [
         {
            "kind": "historyEntry",
            "title": "Previous Visit",
            "url": "https://previous.com",
            "score": 0.8
         }
      ]
   }
}
```

## Picker telemetry

Picker telemetry distinguishes impressions from gated-row activations:

- `omnibar_model_picker_shown` and `omnibar_reasoning_picker_shown` fire once when the corresponding picker opens.
- `omnibar_model_picker_tryforfree_shown` and `omnibar_reasoning_picker_tryforfree_shown` fire when the user activates a gated row whose displayed CTA is “Try for free”.
- `omnibar_model_picker_upgrade_shown` and `omnibar_reasoning_picker_upgrade_shown` fire when the user activates a gated row whose displayed CTA is “Upgrade”.

The four CTA events retain their historical `_shown` names, but they represent activation rather than visibility. Their Try-for-free/Upgrade classification is derived from the item’s `upsell` value and the user’s free-trial eligibility. Native routing remains determined only by `upsell`, so an `*_upgrade_shown` event can precede `omnibar_showSubscriptionUpsell` when a `subscribe` item is activated by a user who is not eligible for a free trial.

## Attachment telemetry

Sent as `telemetryEvent` with `{ attributes: { name, value } }`:

- `omnibar_image_attached` — every image chip added, with `value.source`: `file` (picker or drag and drop), `paste` or `screenshot`.
- `omnibar_image_removed` — every image chip the user removes (its × button), with the chip's `value.source`. Clearing on submit or on a model switch does not count.
- `omnibar_screenshot_taken` — once a screenshot has been added as a chip, with `value.kind` from the capture.
- `omnibar_screenshot_removed` — the user removed a screenshot chip (sent alongside `omnibar_image_removed`).
- `omnibar_screenshot_failed` — `value.reason: "failed"`, when the page could not process a returned image. `error` replies are not reported by the page.
- `omnibar_pasted_text_attached` — a long paste became a pasted-text chip.
- `omnibar_pasted_text_removed` — the user removed a pasted-text chip (its × button). Clearing on submit does not count.
- `omnibar_pasted_text_edited` — the user saved changed text in the Pasted Text dialog. Saving unchanged text does not count.
- `omnibar_pasted_text_dialog_opened` — the user opened the Pasted Text dialog from a chip.

## Paste

With `enablePastedAttachments`, a paste into the Duck.ai prompt is handled as follows:

- If the clipboard has any text, the browser pastes the text and nothing is attached. Office apps put a picture of the copied cells next to the text; the text wins.
- Otherwise a clipboard bitmap is attached at up to 1024px, so text in it stays legible, named "Pasted image" (numbered on repeats); copied image files are resized like picked ones (512px); copied PDFs go to the file chips. Images need an image-capable model and files a model that supports them, as with the picker. An image in an unsupported format shows the "Failed to process image" error.

## Pasted text

With `enablePastedText`, as in Duck.ai and the native apps:

- A text paste of at least `pastedTextLimits.pasteConversionThreshold` characters that isn't only whitespace is attached as a "Pasted text" chip instead of inserted. It wins over any images or files on the clipboard. Shorter pastes go inline.
- Chips show the start of the text. Clicking one (or Enter/Space) opens a "Pasted Text" dialog to view and edit it; "Save Changes" replaces the paste, and Cancel, ×, Escape or a backdrop click discard the edit. Once the edit is blank, "Save Changes" turns into a red "Delete text" button that removes the paste. An edit that leaves the prompt over the cap can still be saved, so several chips can be trimmed in turn; sending stays blocked until the prompt fits.
- On submit, chips are sent in attach order as `textPasted: [{ content }]` in `omnibar_submitChat`. A chip alone, with an empty prompt, can be sent.
- The typed text plus every chip may have at most `pastedTextLimits.maxCharacters` characters; over that, a warning shows and sending is blocked. While an image or file is attached, the cap drops to `attachmentLimits.images.maxInputCharsWithAttachments` when that is lower.
- Not applied in image-generation mode: long pastes go inline and existing chips are hidden and not sent.

## Drag and drop

Files dragged onto the Duck.ai prompt (e.g. from Finder) are attached like picked ones: images are resized to 512px and PDFs go to the file chips, with the same model requirements. The page accepts a file drag only when the selected model can take images or files and the prompt isn't blocked; otherwise the drag is left to the browser, which opens the file. Text drags are always left to the browser. No config flag or native support is needed.

## Subscriptions:

### `omnibar_onConfigUpdate` 
- {@link "NewTab Messages".OmnibarOnConfigUpdateSubscription}
- The omnibar widget configuration updates
- returns {@link "NewTab Messages".OmnibarConfig}

### `omnibar_onUserDefaultModelChange`
- {@link "NewTab Messages".OmnibarOnUserDefaultModelChangeSubscription}
- Sent with `enablePerTabModelPick` when the user changes their default model in Duck.ai settings. No parameters.
- Every tab drops its model and effort pick and shows the new default from `omnibar_onConfigUpdate`.

## Notifications:

### `omnibar_setImageGenerationActive`
- Sent when Create Image is activated or deactivated while `enableUpdatedCreateImage` is enabled.
- Native resolves and persists the selected model and pushes `createImageModelSwitch` via `omnibar_onConfigUpdate` when a notice should be shown.
- With `enablePerTabModelPick`, activation also sends `modelId`, the model the tab was on. Native builds the notice from it and leaves the tab's model to the page. While Create Image stays on, it's sent again with the shown tab's model when that changes.

### `omnibar_selectModel`
- {@link "NewTab Messages".OmnibarSelectModelNotification}
- Sent with `enablePerTabModelPick` when the user picks a model in a tab: `{ "modelId": "openai_gpt-oss-120b", "previousModelId": "claude-haiku-4-5" }`.
- Native doesn't keep the pick; it can count the pick or settle a usage-limits message that asked for a model switch.

### `omnibar_selectReasoningEffort`
- {@link "NewTab Messages".OmnibarSelectReasoningEffortNotification}
- Sent with `enablePerTabModelPick` when the user picks a reasoning effort in a tab: `{ "reasoningEffort": "low" }`. Native doesn't keep the pick.

### `omnibar_dismissCreateImageModelSwitch`
- Sent when the user dismisses the native-provided Create Image model-switch notice.
- Native clears the notice and pushes the updated config.

### `omnibar_openPrivacyTerms`
- {@link "NewTab Messages".OmnibarOpenPrivacyTermsNotification}
- Sent when the user clicks the link in the Duck.ai terms disclaimer. See [Duck.ai terms](#duckai-terms).
- Native opens the Duck.ai Privacy Policy and Terms of Service page in a new tab. No parameters.

### `omnibar_launcherPromoShown`
- Sent the first time per page load that the `launcherPromo` drawer is revealed on composer focus.

### `omnibar_promptSuggestionsShown`
- Sent with `{ set }` each time a row of `promptSuggestions` chips appears.

### `omnibar_promptSuggestionClicked`
- Sent with `{ set, id }` when the user clicks a `promptSuggestions` chip.

### `omnibar_selectLauncherPromoCta`
- Sent when the user activates the `launcherPromo` button. Native runs the action and pushes the updated config.

### `omnibar_dismissLauncherPromo`
- Sent when the user dismisses the `launcherPromo` drawer. Native persists the dismissal and pushes the updated config.

### `omnibar_setConfig` 
- {@link "NewTab Messages".OmnibarSetConfigNotification}
- Sent when the user changes the omnibar mode (search vs AI)
- sends {@link "NewTab Messages".OmnibarConfig}
- example payload:
```json
{
   "mode": "ai"
}
```

### `omnibar_submitSearch` 
- {@link "NewTab Messages".OmnibarSubmitSearchNotification}
- Sent when the user submits a search query
- requires `term` (the search term) and `target` (where to open the search)
- example payload:
```json
{
   "term": "duckduckgo privacy",
   "target": "same-tab"
}
```

### `omnibar_submitChat` 
- {@link "NewTab Messages".OmnibarSubmitChatNotification}
- Sent when the user submits a chat message to Duck.ai
- requires `chat` (the chat message) and `target` (where to open the chat)
- optional fields:
  - `modelId` — the selected AI model identifier. Omitted when in image-generation mode. With `enableUpdatedCreateImage`, Create Image sends the native-resolved image model instead.
  - `reasoningEffort` — stable server key (e.g. `"none"`, `"low"`, `"medium"`) for the reasoning-effort selection. Omitted when the active model doesn't expose a reasoning picker, or when Create Image is active.
  - `mode` — `"chat"` or `"image-generation"`. Sent as `"image-generation"` when the Create Image tool is active and `enableUpdatedCreateImage` is off. Omitted for normal chat (defaults to `"chat"`).
  - `toolChoice` — `["WebSearch"]` when the user has the Web Search tool active, or `["GenerateImage"]` when Create Image is active and `enableUpdatedCreateImage` is on. Omitted otherwise.
  - `images` — array of `{ data, format }` objects for attached images. Omitted when no images are attached.
  - `launcherPromoVisible` — `true` when the `launcherPromo` drawer was on screen as the prompt went out; native treats the prompt as passing over it. Omitted otherwise.
  - `pageContext` — array of {@link "NewTab Messages".PageContext} objects echoed back from `omnibar_getTabContent`. Each entry **always** includes `tabId` so native can attribute attachments to their source tab. Omitted when no tabs are attached so existing native handlers continue to work unchanged.
  - `promptSuggestion` — `{ set, id }` of the `promptSuggestions` chip whose text was put in the input, even if the user then edited it. Omitted for typed prompts.
  - `aiTermsAccepted` — `true` when this submission accepts Duck.ai's terms. See [Duck.ai terms](#duckai-terms). Omitted otherwise.
- example payloads:

**Normal chat:**
```json
{
   "chat": "How do I enable privacy protection?",
   "target": "new-tab",
   "modelId": "gpt-4o-mini"
}
```

**Image generation:**
```json
{
   "chat": "a neon duck flying over mountains",
   "target": "same-tab",
   "mode": "image-generation"
}
```

**Web search:**
```json
{
   "chat": "what happened today",
   "target": "same-tab",
   "modelId": "gpt-4o-mini",
   "toolChoice": ["WebSearch"]
}
```

**Chat with image attachment:**
```json
{
   "chat": "describe this image",
   "target": "same-tab",
   "modelId": "gpt-4o-mini",
   "images": [
      { "data": "<base64>", "format": "png" }
   ]
}
```

**Chat with attached tab page contexts:**
```json
{
   "chat": "Compare these laptops",
   "target": "same-tab",
   "modelId": "gpt-4o-mini",
   "pageContext": [
      {
         "tabId": "tab-1",
         "title": "MacBook Neo - Apple",
         "url": "https://apple.com/macbook",
         "favicon": { "src": "https://apple.com/favicon.ico", "maxAvailableSize": 64 },
         "content": "...",
         "truncated": false,
         "fullContentLength": 4200
      },
      { "tabId": "tab-2", "...": "..." }
   ]
}
```

**Chat that accepts Duck.ai's terms:**
```json
{
   "chat": "How do I enable privacy protection?",
   "target": "same-tab",
   "aiTermsAccepted": true
}
```

### `omnibar_openSuggestion` 
- {@link "NewTab Messages".OmnibarOpenSuggestionNotification}
- Sent when the user selects a suggestion from the dropdown
- requires `suggestion` (the selected suggestion) and `target` (where to open it)
- example payload:
```json
{
   "suggestion": {
      "kind": "bookmark",
      "title": "DuckDuckGo",
      "url": "https://duckduckgo.com",
      "isFavorite": true,
      "score": 1.0
   },
   "target": "same-tab"
}
```

## Suggestion Types

The omnibar supports various types of suggestions:

- **bookmark**: Saved bookmarks with title, URL, favorite status, and relevance score
- **openTab**: Currently open browser tabs with title, tab ID, and relevance score  
- **phrase**: Search phrase suggestions from DuckDuckGo
- **website**: Direct website URL suggestions
- **historyEntry**: Previously visited pages from browser history with title, URL, and relevance score
- **internalPage**: Internal browser pages (settings, etc.) with title, URL, and relevance score

## Duck.ai terms

While `requiresAiTermsAcceptance` is `true`, the Duck.ai tab shows the terms disclaimer under the input, and the send button reads "Ask" ("Create" in image-generation mode) instead of the arrow.

- Clicking the button accepts the terms: `omnibar_submitChat` includes `aiTermsAccepted: true`. Native passes it to Duck.ai with the prompt, so Duck.ai sends the prompt without its Continue card.
- Pressing Enter still submits, but without `aiTermsAccepted`. Legal requires an explicit click to accept.
- After that submission native should push `requiresAiTermsAcceptance: false` to every open NTP. The NTP doesn't hide the disclaimer on its own.
- The voice-chat button is hidden until the terms are accepted. A disabled Ask button shows in its place while the input is empty.
- The Search tab's "Ask Duck.ai" suggestion never sends `aiTermsAccepted`.
- The disclaimer's link sends `omnibar_openPrivacyTerms`. Native opens the Duck.ai Privacy Policy and Terms of Service page in a new tab.
- The disclaimer is the top notice in the [notice drawer](#notice-drawer). `usageLimits.blocksPrompt` still blocks sending.
- `omnibar_setConfig` sends the whole config, so it echoes `requiresAiTermsAcceptance` back. Native should ignore it there.

## Notice drawer

The Duck.ai tab shows one notice under the input, or two when two Required notices apply (the terms disclaimer and the attachment privacy disclaimer on a first prompt with an attachment). It follows the [Duck.ai messaging framework](https://app.asana.com/1/137249556945/project/1211654189969294/task/1218246195820552). The highest type wins, then the order within a type:

1. Required: the terms disclaimer, then `usageLimits` with `blocksPrompt: true`, then the attachment privacy disclaimer (`showAttachmentPrivacyDisclaimer`).
2. Action: `createImageModelSwitch`.
3. Informational: `usageLimits` without `blocksPrompt`, then `launcherPromo`.

A higher notice hides a lower one. The lower one comes back if it still applies when the higher one goes away. Informational notices show only while the input is focused. Required and Action notices also show at rest.

## Open Targets

All actions that open content support these target options:
- `"same-tab"`: Replace current tab content
- `"new-tab"`: Open in a new tab
- `"new-window"`: Open in a new browser window
