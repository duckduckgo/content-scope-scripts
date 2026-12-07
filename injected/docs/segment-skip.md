---
title: SegmentSkip
---

# SegmentSkip

Skips sponsored segments in YouTube videos using [SponsorBlock](https://sponsor.ajay.app/) data that native fetches. The feature owns everything that needs the DOM or player state; native owns trust, network, hashing, caching, user settings and remote config. The page sends an 11-character video ID and gets back that video's segments; how native produces them is invisible to the page by design.

Shipped in the Apple **isolated-world** bundle (`contentScopeIsolated.js`) and in the Android and Windows bundles, which run in the page's main world. The MVP is internal-only.

## What the feature does

- **Video detection:** reads the video ID from watch, shorts, live and embed URLs on load, on SPA navigation and whenever a video element starts loading. Responses that arrive after the user moved to another video are discarded.
- **Config:** on init it subscribes to `onConfigChanged`, then calls `getConfig`. Nothing is requested or drawn until native says `enabled`. A rejected `getConfig` (no handler on this build) leaves the feature disabled.
- **Rendering:** draws the segments on the player's progress bar in `#FAB341`. The skip button is mounted in a closed shadow root over the player, so YouTube's scripts cannot query or restyle it.
- **Skip:** in `manual` mode a button appears while playback is inside a segment and seeks to its end on click. It is 48 px tall on touch platforms (iOS, Android), including the desktop site on iPad, and 36 px on macOS and Windows. On m.youtube.com and the mobile Duck Player embed (iOS, Android) it shows only while YouTube's controls layer is hidden (matched by `controlsVisibleSelectors`), paused or not, so it never covers it. There it sits 16 px above the video's bottom edge and 12 px from its right edge, measured from the video itself, since the player around it can be larger (letterboxing). Duck Player on the desktop site (macOS, Windows, and iPad, detected by a user agent without the `Mobile` token) loads the same embed with the same controls layer, but there, as on desktop, the button stays up in the same fixed spot as on desktop youtube.com (145 px above the video's bottom edge, 20 px from its right edge), whether the controls show or not, with its countdown paused while they show. On desktop youtube.com (and on iPad, which gets the desktop site) it stays up whether the controls show or not, at a fixed spot clear of the control bar (145 px from the player's bottom, 20 px from its right, where Duck Player's "Watch in Duck Player" icon sits), so it doesn't move when the controls show or hide; its countdown pauses while they show (matched by `desktopControlsVisibleSelectors`). It hides after 8 seconds of playback with the controls hidden and stays hidden until playback leaves that segment. In `auto` mode playback seeks past a segment as soon as it enters it naturally; a segment the user seeks into gets the button instead, so seeking back never re-skips.
- **Duck Player icon:** while playback is inside a segment, or the skip or undo button is up, `<html>` gets `data-ddg-segmentskip-busy`, and Duck Player's in-player "Watch in Duck Player" icon (`.ddg-overlay[data-size^="video-player"]`) is hidden so the two don't overlap.
- **Duration check:** a segment whose `videoDuration` differs from the player's duration by more than 2 s is ignored, since the video was re-cut after submission.
- **Ads:** while an ad plays (matched by `adShowingSelectors`) no markers are drawn, no button is shown and nothing is seeked.
- **Selector miss:** no UI and no errors.

## Frame rules

The feature activates in:

- the top frame of `youtube.com` and `m.youtube.com`;
- the top frame of `youtube-nocookie.com`, which is how iOS Duck Player loads the video;
- a `youtube-nocookie.com` frame whose ancestors are all nocookie pages, which is macOS Duck Player's embed.

Embeds on any other site never activate it.

## Messaging

Schemas live in `injected/src/messages/segment-skip/`; `npm run build-types -w injected` generates the typed contract. The contract is versioned through `getConfig`'s `version`, currently `1`.

- **Context:** `contentScopeScriptsIsolated` on Apple, `contentScopeScripts` on Windows
- **Feature name:** `segmentSkip`

| Method            | Kind         | Parameters              | Result / payload                                                                                                                              |
| ----------------- | ------------ | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `getConfig`       | request      | `{}`                    | `{ enabled: boolean, skipMode: "manual" \| "auto", version: number }`. `enabled` is true only when the user opted in and the setting is on    |
| `getSegments`     | request      | `{ videoID: string }`   | `{ segments: Segment[] }` sorted by start; empty when the video has none or the feature is disabled. Native never rejects for lookup failures |
| `onConfigChanged` | subscription | `{ enabled, skipMode }` | pushed to every YouTube tab when the user changes a setting                                                                                   |

`Segment` is `{ start, end, category, actionType, uuid, videoDuration? }`, times in seconds. Native chooses the categories and action types from remote config and user settings; the page does not ask for them.

## Remote config

```json
"segmentSkip": {
  "state": "internal",
  "exceptions": [],
  "settings": {
    "progressBarSelectors": [".ytp-progress-bar", "..."],
    "skipButtonHostSelectors": ["#player-container-id", "#player-controls", "#movie_player", ".html5-video-player"],
    "adShowingSelectors": [".ad-showing"],
    "controlsVisibleSelectors": ["#player-control-overlay.fadein"],
    "controlsToggleSelectors": ["button#player-controls-a11y-toggle"],
    "desktopControlsVisibleSelectors": [":not(.ytp-autohide):not(.ytp-hide-controls)"]
  }
}
```

Selector lists are ordered. The progress bar, button host, ad, and mobile controls visibility lookups use the first visible match. The feature falls back to bundled defaults when a key is absent and drops malformed entries.

`controlsVisibleSelectors` fails open: an empty list, or no visible match, counts as "controls hidden", so a selector that breaks after a YouTube change leaves the button showing as it did before the check existed. The default covers m.youtube.com and the Duck Player embed, which add `fadein` to their controls layer while it shows. Desktop youtube.com has no such layer, so there the button never hides for the controls; neither does it in Duck Player on the desktop site (macOS, Windows, iPad), where the layer only pauses its countdown.

After an automatic skip on mobile, `controlsToggleSelectors` finds YouTube's controls toggle within the visible controls layer's parent. The first selector that matches a button wins, including a hidden accessibility button. An empty list or a selector miss leaves the controls open. Undo Skip appears when they fade.

`desktopControlsVisibleSelectors` is matched against the desktop player element itself (the mounted skip button host), not the document: a match means its controls show, which pauses the button's countdown. The default matches unless YouTube sets `ytp-autohide` (controls faded out) or `ytp-hide-controls` (a player with no controls). If YouTube renames those classes, the default matches all the time and the countdown never runs; push a corrected selector, or an empty list, which fails open like `controlsVisibleSelectors`: its countdown runs during playback.

While the button is mounted, a `MutationObserver` on its host's `class` attributes re-checks it, since toggling the controls fires no media event. `categories` and `actionTypes` are read by native only.

The feature loads only when the remote config names `segmentSkip` with a state that resolves to enabled for the platform; without an entry, or with `disabled`, its `init` never runs and no message is sent. To test before the entry ships, point the app at a custom privacy config that includes it.

## Error events

The feature reports when its UI or a skip fails, through `webEvents.fireEvent`, as a `webEvent` notification with `type` `segmentSkip_<error>` and empty `data`. Each type is sent at most once per video.

| Error                   | Sent when                                                                                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `buttonPlacementError`  | the skip or undo button should show, but no `skipButtonHostSelectors` entry has a visible match                                                                           |
| `segmentHighlightError` | there are segments, no ad is playing, the duration is known, and no `progressBarSelectors` entry matches for eight consecutive checks during playback (about two seconds) |
| `segmentSkipError`      | after our jump to a segment's end, the next check finds playback still inside that segment                                                                                |

They measure the same selectors that place and draw the UI, so a selector that breaks after a YouTube change shows up here. The events are off unless the `webInterferenceDetection` config turns them on (listed in `featureConfigDependencies`, so its settings reach this bundle):

```json
"webInterferenceDetection": {
  "settings": {
    "interferenceTypes": {
      "segmentSkip": {
        "state": "enabled",
        "fireDetectionEvents": { "buttonPlacementError": true, "segmentHighlightError": true, "segmentSkipError": true }
      }
    }
  }
}
```

A type whose flag is missing or not `true` is never sent. `webEvents` must be enabled too.

## Testing

- Unit: `injected/unit-test/segment-skip.js` covers URL parsing, the frame rule, segment geometry, the duration check, selector settings and the config flow.
- Integration: `injected/integration-test/segment-skip.spec.js` (projects `apple-isolated`, `android` and `windows`) runs a fake player served under youtube.com URLs with mocked native responses, covering rendering, manual and auto skip, `onConfigChanged`, ads, navigation, selector miss and the frame rules.
