---
name: verify-css-pr
description: Proves a content-scope-scripts PR works in a real DuckDuckGo app (iOS, Android or macOS), before and after, by reusing that app's own verify skill. Takes a C-S-S PR number and a platform; produces a video, screenshots, a report and a draft PR comment. Use when asked to verify, prove or demo a C-S-S PR in a native app.
disable-model-invocation: true
---

# verify-css-pr (draft, PoC)

C-S-S has no app of its own. This skill puts a C-S-S PR build into a native app checkout and runs that app's verify
skill as it is. It never changes the native skill.

Inputs: a C-S-S PR number and a platform (`ios`, `android`, `macos`). Windows has no verify skill yet.

| platform | native repo | native skill | before/after |
|---|---|---|---|
| ios | apple-browsers | `.agents/skills/verify-ios` (`bin/verify-ios`) | `prove <proof> --base <ref>` |
| macos | apple-browsers | `.agents/skills/verify-macos-browser` | `prove <proof> --target vm-1 --base <ref>` |
| android | Android | `.agents/skills/verify-android` (`verify.sh`, `prove.py`) | `$V build --base origin/develop`, then `$P compare <proof>` |

Read the native SKILL.md and its `features/` file for the feature before writing a proof.

## 1. Find the native side

Read the C-S-S PR body. Some PRs need native code too (a companion PR that turns the feature on or removes a native
copy). Then the "after" is that companion PR's head, and the "before" is its merge-base with the default branch.
A pin swap alone would show no change.

When the PR is C-S-S only, make a native worktree from the default branch (apple-browsers: `main`, Android: `develop`)
and pin the PR build there:

- Apple (SPM): `SharedPackages/BrowserServicesKit/Package.swift`,
  `.package(url: "https://github.com/duckduckgo/content-scope-scripts.git", revision: "<commit>")`. Let Xcode update
  the `Package.resolved` files.
- Android (npm): `npm i github:duckduckgo/content-scope-scripts#<commit>`.

Take `<commit>` from the PR's build bot comment (the by-commit lines), so the run can be repeated. Keep the pin local:
never commit, push or open PRs in native repos.

## 2. Make sure the PR code is in the app

Find a string only the PR diff adds (a new feature name works). Look for it in the built C-S-S file of the head build
and make sure the base build lacks it:

```bash
git show <pr-release-commit>:Sources/ContentScopeScripts/dist/contentScope.js | grep -c '<string>'   # apple: > 0
git show <base-version-tag>:Sources/ContentScopeScripts/dist/contentScope.js | grep -c '<string>'    # apple: 0
```

## 3. Write the proof

Start from the closest native example. The docstring's first line is the PR's user-visible claim. Put at least one
check that must differ between the builds in `with ios.on_base("fail"):`, so the comparison shows the PR is active.
For a pure move or refactor, the user-visible checks stay the same on both sides; that parity is the claim.

Save proofs in `proofs/` here, named `<platform>_<pr>_<what>.py`.

## 4. Run before and after

iOS, from the native worktree root:

```bash
V=.agents/skills/verify-ios/bin/verify-ios
$V --device iphone setup
$V build                         # again with --app-only after any Package.swift change
$V check <proof>
$V prove <proof> --base "$(git merge-base HEAD origin/main)" --evidence-dir <dir outside the checkout>
```

Keep `VERIFY_IOS_PACKAGES` unset: when set, packages aren't resolved and the C-S-S change never reaches the app.

## 5. Look, then report

Open `index.html`, the before/after images and the videos before saying anything. Report pass, fail and unverified
per device, the native revision, the C-S-S commit, and where the evidence is. Draft a PR comment, but publish nothing
and post nothing until the user has seen the exact text: C-S-S is public and the evidence is internal. The evidence
link goes in the Asana task by default.

## Known problems

- iOS page-context on the local fixture page (127.0.0.1): the chip shows the page attached, but the content doesn't
  reach the model. Use https://example.com.
- iOS: `prove --base` refuses a base with a different `Package.resolved` when `VERIFY_IOS_PACKAGES` is set.
- macOS: use a VM target so the run doesn't take over the screen.
