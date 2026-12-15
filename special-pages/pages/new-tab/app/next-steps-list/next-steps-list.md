---
title: Next Steps List
---

## Overview

The Next Steps List widget provides an alternative UI for the Next Steps feature. It displays a single card at a time with a step indicator showing the total number of items, rather than the grid of cards shown by the regular Next Steps widget.

**Important:** This widget reuses the same message names as the [Next Steps](../next-steps/next-steps.md) widget to simplify native integration. Native devices can share the same message handlers for both widgets and simply include a different widget ID to control which UI is displayed.

## Behavior

- Displays one card at a time with image, title, description, and action buttons
- Shows a step indicator (pill-shaped dots) below the card representing total items
- Unknown IDs are filtered out (only known variants are displayed)
- When a card is dismissed, it animates out while the next card animates in (crossfade with scale effect)
- If no known items remain, the widget is hidden

## Setup

- Widget ID: `nextStepsList`
- Add it to the `widgets` field on [initialSetup](../new-tab.md)
- Example:

```json
{
  "...": "...",
  "widgets": [
    {"id":  "nextStepsList"},
    {"...":  "..."}
  ]
}
```

## Messages

This widget uses the **same message names** as the `nextSteps` widget. See the [Next Steps documentation](../next-steps/next-steps.md) for full details.

### Requests (reuses nextSteps_*)
- `nextSteps_getData` - Returns `{content: null}` or a `content` array of [cards](#supported-item-ids)
- `nextSteps_getConfig` - Returns `{expansion: 'expanded' | 'collapsed'}`

### Subscriptions (reuses nextSteps_*)
- `nextSteps_onDataUpdate` - Uses the same payload as `nextSteps_getData`
- `nextSteps_onConfigUpdate` - Config updates

### Notifications (reuses nextSteps_*)
- `nextSteps_action` - Sent when user clicks the primary action button
- `nextSteps_dismiss` - Sent when user clicks "Maybe Later"
- `nextSteps_setConfig` - Sent when expansion state changes

## Supported Item IDs

Each card in `content` requires an `id`. Native supplies values for placeholders in the card's copy through `replacements`, a map of placeholder names to non-empty strings. Omit `replacements` for cards with no placeholders.

| ID | Description | Required `replacements` keys |
|----|-------------|------------------------------|
| `pinAppToTaskbarWindows` | Pin to Taskbar (Windows) | None |
| `addAppToDockMac` | Add to Dock (Mac) | None |
| `personalizeBrowser` | Personalize Your Browser | None |
| `duckplayer` | Duck Player | None |
| `youtubeAdBlocking` | Watch YouTube Without Ads | None |
| `emailProtection` | Email Protection | None |
| `bringStuff` | Import Bookmarks and Passwords | None |
| `defaultApp` | Set as Default Browser | None |
| `subscription` | DuckDuckGo Subscription | None |
| `sync` | Sync Across Devices | None |
| `passwordManagerDiscover` | View supported password managers | None |
| `passwordManagerInstall` | Install a password manager used in another browser | `extensionName`, `browserName` |

The widget skips `passwordManagerInstall` if either value is missing or empty. The following payload gives the card the English title “You used 1Password in Chrome”.

```json
{
  "content": [
    {
      "id": "passwordManagerInstall",
      "replacements": {
        "extensionName": "1Password",
        "browserName": "Chrome"
      }
    }
  ]
}
```

Placeholder names are part of the native API. Coordinate additions, renames, and removals with native clients and update this table when changing placeholders in the copy.
