### Integration

Serve the entire folder found under `build/<PLATFORM>/pages/onboarding`

### Platform Integrations

So far, the following platforms are supported

- Windows
- macOS

### Translations

The languages currently supported are: de, en, es, fr, it, nl, pl, pt, ru.

When submitting translation jobs, make sure to only include those.

## Contributing

### HTML
The main HTML file is located at `public/index.html`. You can edit this file directly

### CSS
The main stylesheet is located at `public/assets/styles.css`. You can edit this file directly

### Javascript
JavaScript source files are located in the `src` directory. The build process will create a bundle and place it inside `public/generated`.

This is why the `index.html` file has the following `<script>` tag.

```html
<script type="module" src="generated/js/index.js"></script>
```

Don't edit the generated files directly - any changes you make will not be reflected in the final build output.

Instead, make your changes in `src/' and then run `npm run build.pages` from the `packages/special-pages` folder

### Test URL params

URL parameters can be used to override the default values of the onboarding flow's configuration. Supported parameters are:

- `locale` - Specifies the language to use for translations. Expects a language code (e.g., `en`, `de`, `fr`).
- `region` - Overrides `init.region`, the OS region the Top Sites picker uses to look up each site's `urlByRegion` entry. Expects an ISO 3166-1 alpha-2 code (e.g., `GB`, `DE`). In the default list only Amazon has entries, and unlisted regions get amazon.com.
- `textLength` - Adjusts the length of translated strings, for testing layout with different text sizes (e.g., `short`, `long`).
- `display` - Controls which view is rendered. `app` renders the main onboarding flow.
- `platform` - Overrides the detected platform, for testing platform-specific styling (e.g., `macos`, `windows`).
- `steps` - Shows only these steps, in the page's own order, like `init.steps`. Can be used multiple times (e.g., `&steps=addressBarMode&steps=searchOrChat`). Takes precedence over `exclude`.
- `exclude` - Removes specific steps from the onboarding flow. Can be used multiple times (e.g., `&exclude=welcome&exclude=systemSettings`).
- `existingFavorites` - Comma-separated favorite URLs the mock returns from `shouldShowTopSitesPicker`, so the picker leaves matching sites out of `addFavorites` (e.g., `&steps=customize&steps=topSitesPicker&existingFavorites=https://www.youtube.com`).
- `topSitesPicker=hide` - The mock answers `shouldShowTopSitesPicker` with `show: false`, as native does at 5 or more favorites or for the control cohort, so the page skips the picker (e.g., `&steps=customize&steps=topSitesPicker&steps=addressBarMode&topSitesPicker=hide`).
- `segmented=true` - The mock sends the segmented onboarding treatment in `init`: `steps` up to `downloadReason`, and `paths.downloadReason` with one path per reason. It also answers `requestAIModels`, `requestAISearchSettings`, `requestAdBlockingSettings` and `requestSearchOrChatMode`, with or without this param. The page doesn't read `paths` yet, so today it shows only the welcome steps.
- `page` - Sets the initial step to start the onboarding flow on (e.g., `systemSettings`).
- `adBlocking` - If set to `enabled`, adds a step for enabling ad blocking. If set to `youtube`, adds a step for enabling YouTube-only ad blocking.

- `sideloadExtensions=true` - Offers the Windows extension checkbox in the integration preview.
- `openAtStartup=true` - Offers the Windows Open at Startup checkbox in the integration preview.

Preview both at `/onboarding/?platform=windows&page=getStarted&sideloadExtensions=true&openAtStartup=true`.
