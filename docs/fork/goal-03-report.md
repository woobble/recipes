# Goal 03 report — Tandoor Modern Branding and Application Shell

## Scope and repository state

Goal 03 establishes the owner-approved Tandoor Modern working identity,
original logo assets, source/legal information and a modestly refreshed
shared application shell. It preserves the original Goal 01 design
specification, the Goal 02 token system, user and space customization, route
behavior and internal identifiers. It does not redesign navigation or
individual pages.

The recorded starting `dev/modern-ui` head is
`a8f12a7d8fde1bdfda347a0d884d95068ba8c638`. The starting `main` head is
`c67abc92375e462d31b901f45df1be21604897cb`; `main` remains unchanged.
The Goal 03 feature candidate validated locally is
`c06732ee19c04221ac19169dbe508237a23b8992`. The original approved design
specification is unchanged at SHA-256
`1af292abc6ba4012a11ce23b66fc87dea838315712f22c8de56a1777bd7e5bb3`.

## Brand and shell decisions

- Application display name is **Tandoor** and the owner-approved working
  designation is **Tandoor Modern**. The lowercase wordmark is set in the
  Goal 02 local Inter family. An owner-approved amendment records this later
  decision separately from the unchanged original specification.
- Original, hand-authored vector art uses a compact recipe-page and cooking
  vessel silhouette in the approved sage palette. No upstream or third-party
  artwork was copied or traced. Light, dark, monochrome, horizontal wordmark,
  favicon, PWA-size and maskable variants are in
  [`branding.md`](ui/branding.md), with checksums and a review sheet.
- `vue3/src/apps/tandoor/Tandoor.vue` remains the single upstream shell.
  Fork-owned `BrandLockup` and `AboutDialog` are small presentation
  components. The app bar receives a restrained divider and uses the existing
  semantic surfaces. A shared card-subtitle text-opacity default resolves
  sampled light-theme contrast findings without moving page code.
- Existing global search, create/import controls, account and space menus,
  route destinations, dynamic navigation, plugin extension entries, mobile
  navigation, setup redirects, banners, callbacks and print suppression stay
  in the existing shell. No route, breakpoint, API contract or business
  behavior changed.
- Space names, logos, navigation colors, custom PWA icons, user logo
  preferences, space themes and custom CSS keep precedence. User/space logo
  files are passed through as configured; only the fork-owned fallback mark
  changes with theme or supported background luminance. The existing
  materialized user navigation-color default is preserved because the API
  cannot distinguish it from the same color selected intentionally.
- Django base, authentication, setup, account and error surfaces use the
  fallback identity and unofficial-fork label. Manifest URL, scope, start
  URL, service-worker registration, shortcuts and share target are preserved;
  no new installed-app identity was introduced. Print recipe content and
  upstream-owned outgoing mail templates were left in place.
- The authenticated user menu exposes an accessible About/legal dialog. It
  identifies the upstream project and unofficial fork, retains attribution
  and warranty language, links to both repositories and displays the exact
  source revision when build metadata is verified. Source and license links
  are pinned to that full SHA. No runtime network call is used. The existing
  full `LICENSE.md`, AGPLv3 and Commons Clause text and third-party notices
  remain intact.
- No Python, JavaScript, font, icon, component-framework or other production
  dependency was added. Package manifests and lockfiles remain unchanged.

The owner approval establishes the working identity only. Upstream trademark
permission, trademark clearance and endorsement have not been established.
Public distribution must continue to identify this as an unofficial modified
fork. The legal surface is an implementation of the documented conservative
attribution requirements, not completed legal review. Print branding and
outgoing email presentation remain deferred because those templates are
upstream-owned and were not needed for this shell foundation.

## Build provenance and preview

The existing P01 preview workflow remains the source of verified deployment
metadata. It checks out full history, verifies the source SHA is on
`dev/modern-ui`, waits for successful `application`, `docker` and
`workflow-validation` jobs, and passes the immutable source SHA, normalized
UTC committer timestamp and nearest reachable numeric stable release tag to
the frontend build. The About dialog reports only values that pass its
validation. Local builds without supplied metadata explicitly show that the
revision/release is unverified. No new release numbering scheme was added.

Local Docker build metadata uses the exact candidate SHA in Django's existing
version record. Because a feature checkout does not have a tag exactly at
that commit, `version.py` logs the commit and no exact tag; the UI's upstream
release display comes from P01's separate nearest-ancestor release-tag
metadata. No credentials or deployment settings are exposed.

No image was published or deployed during local validation. A protected push
to the development branch may run the existing automated non-production
preview publisher; it is restricted to that branch, emits immutable
`sha-<full-sha>` plus `preview` tags, and does not create `latest` or stable
tags. Any resulting tag and digest will be added to the final integration
record. No production image is built or published by this goal.

## Validation results

| Area | Result |
|---|---|
| Approved design document | SHA-256 exactly matches the approved value above |
| Django full suite | 1,353 passed against PostgreSQL 16; 18 warnings; no skips, from the latest full backend run on this implementation (no backend changes followed) |
| Django system check | Passed; no issues |
| Frozen Yarn install | Passed with `yarn install --frozen-lockfile`; manifests and lockfiles unchanged |
| Vite production build | Passed; 1,430 client modules, 2.50 s client build plus 42 ms service-worker build (3.38 s total); 171 precache assets; no source maps |
| Browser regression | 23/23 Playwright tests passed, including existing Goal 02 coverage, user Show Logo preference, and custom space-logo rendering after a simulated space switch |
| Visual capture | 80 screenshots generated outside Git, including the Goal 01/02 capture matrix and Goal 03 shell, mobile, About and custom-space logo states |
| Axe rendered scan | 16 states, 68 rule occurrences on 174 nodes; zero color-contrast nodes after shared subtitle and disabled upload-prompt contrast adjustments |
| TypeScript advisory baseline | Identical base and candidate: 1,166 diagnostics in 94 total files (93 under `src/` plus `vite.config.ts`); the existing `Tandoor.vue` error moved with added lines but retains the same message; no new diagnostic location or count |
| Workflow/config checks | Modified preview workflow passed actionlint; preview workflow, Dependabot, MkDocs and preview Compose YAML parsed successfully |
| Docker | Local `linux/amd64` image build passed (`sha256:c814e3e2960c905fd06774a3acf6dca13e4d4878b979beadc8b532287c54f2b0`); the local image was removed after inspection and was not pushed |
| Dependency/security | No production dependency or lockfile changes |
| Git signatures | All Goal 03 commits are SSH-signed and `git verify-commit` succeeds |

The browser fixture used synthetic content, a disposable SQLite database,
local Django, Playwright Chromium 161.0.8219.4 and Node 22.22.2 on Linux
`7.0.0-56-generic x64`. It did not use production data or real SSO
credentials. The new browser suite verifies default and custom-space logo
behavior across appearance changes, About/source text, global search,
space-switch controls, custom logo rendering after a simulated space switch,
the existing user Show Logo preference, mobile navigation availability and
print suppression.
It does not establish real deployment Pocket ID/OIDC or plugin coverage.

Remaining axe findings are inherited ARIA role/attribute structure, unnamed
controls, missing level-one headings, progress indicators without names and
missing labels. No full manual keyboard or screen-reader audit was performed;
zero sampled contrast findings are not a WCAG conformance claim. More
environment-specific limitations and the visual/performance measurements
are recorded in
[`accessibility-baseline.md`](ui/accessibility-baseline.md) and
[`performance-baseline.md`](ui/performance-baseline.md).

Visual assets and representative captures:

- [Branding overview](ui/assets/goal-03-branding/branding-overview.png)
- [Branded desktop shell](/tmp/recipes-goal03-final4-browser-artifacts/screenshots/goal03/shell-default-light-desktop.png)
- [About/legal surface](/tmp/recipes-goal03-final4-browser-artifacts/screenshots/goal03/about-legal-desktop.png)
- [Branded mobile shell](/tmp/recipes-goal03-final4-browser-artifacts/screenshots/goal03/shell-mobile-light.png)
- [Custom space logo](/tmp/recipes-goal03-final4-browser-artifacts/screenshots/goal03/custom-space-logo-light.png)

The screenshot command and artifact location are described in
[`regression-testing.md`](ui/regression-testing.md). Browser artifacts are
outside the repository except for the compact committed logo overview.

## Signed implementation commits

Every entry below is a signed Goal 03 commit; signature verification succeeds
with the local SSH signing configuration.

| Purpose | Commit |
|---|---|
| Approved branding amendment | `4c137e5a4f256c25a42e092f73e7b3a0198e630d` |
| Original logo artwork and assets | `857d25a6acfc42d4b52c57750826c97ef5725197` |
| Default Django and PWA branding | `907e12c209a140925415adc5c8493cc5d6b0d783` |
| Shared Vue shell and exact source information | `59b3e974f88e8914fca2f1849967150f755aeb88` |
| Branding and shell browser tests | `150bbc1b4d5f794874ecd465b6e83ce697d7380f` |
| Goal 03 branding documentation | `f3e6beb7b42725239c785dcfd1d549ca6dff47d8` |
| Shared card-subtitle contrast fix | `c06732ee19c04221ac19169dbe508237a23b8992` |
| Goal 03 report and pre-merge validation baseline | `af184fa084c8aa29eff02291453e1bc0c6a64640` |

## Protected integration record

PR [#33](https://github.com/woobble/recipes/pull/33) targeted
`dev/modern-ui` from `feature/goal-03-branding-shell`. It was ready for
review and merged only after the three strict required checks succeeded on
its exact head `af184fa084c8aa29eff02291453e1bc0c6a64640`. The push-triggered
Fork CI run [53205221839](https://github.com/woobble/recipes/actions/runs/53205221839)
and PR-triggered run
[53205250216](https://github.com/woobble/recipes/actions/runs/53205250216)
both passed `application`, `docker` and `workflow-validation`. The protected
merge commit is `1cfbca8aec3f4ecb475ff6e129712d4698fa0d78`.

Post-merge Fork CI run
[53205664469](https://github.com/woobble/recipes/actions/runs/53205664469)
passed all three required jobs on that merge commit; the separate legacy
Docker notification workflow was skipped by its existing conditions. The
feature branch tip was confirmed to be an ancestor of the protected
development branch and the local and remote temporary branch names were
deleted. At the Goal 03 implementation merge, `dev/modern-ui` was
`1cfbca8aec3f4ecb475ff6e129712d4698fa0d78`; `main` remained
`c67abc92375e462d31b901f45df1be21604897cb`.

The existing non-production Preview Image workflow was triggered by the
development push as expected. Run
[53205664521](https://github.com/woobble/recipes/actions/runs/53205664521)
validated and published the multi-architecture preview image for the merge
commit. Its immutable reference is
`ghcr.io/woobble/recipes@sha256:8afb98f20d9b5e8914039a2c60dd565c928f92632077371c427efb3df4dd8ef6`;
the commit tag is
`ghcr.io/woobble/recipes:sha-1cfbca8aec3f4ecb475ff6e129712d4698fa0d78`, and
the workflow updated the `preview` tag. The preview host was not deployed or
updated, and no production image was published. No result from an older
commit was used for required checks.

## Recommended Goal 04 scope

Proceed with the responsive navigation work described by the approved design
specification and roadmap: desktop sidebar/rail, tablet navigation, mobile
bottom navigation and secondary navigation. Continue to derive entries from
existing route and plugin providers; preserve route identities, guards,
permission filters, callbacks, dynamic additions and search/create actions.
Do not treat this report's shell groundwork as completion of that responsive
navigation redesign.
