# Goal 02 report — Design System, Typography and Appearance

## Scope and repository state

Goal 02 applies the approved design foundation to the existing Tandoor
application. It does not redesign pages, navigation or application behavior.
No backend schema, generated API client, frontend dependency manifest or
lockfile changed. No production image was published.

The reported starting development baseline was `dev/modern-ui` at
`bb08e4a738ccd18dc3597b39984752ab5b8283a8`; `main` remained at
`c67abc92375e462d31b901f45df1be21604897cb`. While Goal 02 was being
validated, protected PR #27 advanced `dev/modern-ui` to
`64ac577d24764d24736fdd037a17f669b16eeb38` with preview-deployment files
and a Fork CI workflow adjustment. The Goal 02 branch incorporated that
exact current target head through a signed merge commit before push. The
requested temporary branch is `feature/goal-02-design-system`; its PR diff
therefore contains only Goal 02 changes. The approved specification remains
byte-for-byte unchanged at SHA-256
`1af292abc6ba4012a11ce23b66fc87dea838315712f22c8de56a1777bd7e5bb3`.

## Architecture and implementation decisions

- The application retains the existing Vue 3, Vuetify 3, TypeScript, Pinia,
  Vue Router, generated OpenAPI clients and Django architecture. The isolated
  `vue3/src/modern-ui/` module supplies tokens, Vuetify theme definitions,
  component defaults, appearance resolution and a shared foundation import;
  it is not a second UI runtime.
- `cookbook/static/css/modern-ui-foundation.css` is the canonical palette and
  semantic-token source. Vuetify reads the same CSS token declarations at
  build time, avoiding separate hand-maintained component palettes. Approved
  semantic status, action and recipe-placeholder aliases remain available.
- Inter 4.1 variable WOFF2 regular and italic assets are bundled locally.
  The complete SIL OFL 1.1 notice is retained under
  `cookbook/static/fonts/`; checksums, distribution source and coverage notes
  are in [design-system.md](ui/design-system.md). No runtime font CDN or
  production dependency was added.
- Shared Vuetify defaults use the specified 8 px control radius and 12 px
  card class, with 16 px dialog-card styling and restrained elevation. Caller
  variants, densities, intentional styling and domain components remain
  supported. Calendar styling is scoped to the existing view.
- Light/Dark continue using upstream's `TANDOOR` and `TANDOOR_DARK` server
  values. System is stored only in `TANDOOR_DEVICE_SETTINGS`; no unsupported
  value is sent to upstream serializers. Existing values remain unchanged,
  print resolves Light, OS changes apply only in System, and a revision guard
  prevents stale asynchronous preference responses from replacing a newer
  selection.
- A small external bootstrap script runs before the app and CSS mount. It
  reads only the device appearance and a non-sensitive server theme marker,
  sets `data-appearance` and browser `color-scheme`, and leaves the single
  runtime media-query listener to the preference store. Legacy Django pages
  use the same local font and foundation stylesheet while preserving explicit
  space custom CSS, logos and names.
- Existing upstream `.bg-*` `!important` rules overrode Vuetify status
  foregrounds on buttons and snackbars. A narrowly scoped SPA bridge now
  pairs those backgrounds with the matching semantic on-colors. Rendered
  calendar vendor styles also use scoped deep selectors so existing calendar
  events, slots and controls continue to run.

The implementation adds no API contract, migration, route, new runtime
dependency or new product branding. `main` was not edited.

## Validation results

| Area | Result |
|---|---|
| Django tests (SQLite) | 1,334 passed; 18 known PostgreSQL-only tests skipped; 1,352 collected |
| Django tests (PostgreSQL 16) | 1,352 passed; 0 skipped |
| Django system checks | Passed |
| Frozen Yarn install | Passed; dependency manifests and lockfiles unchanged |
| Vite production build | Passed; 1,421 modules, 3.66 s wall time in one local run; no source maps |
| Browser regression | 17 passed, including existing smoke tests, appearance flows and visual capture |
| Visual screenshots | 76 generated outside Git at `/tmp/recipes-goal02-browser-final3/` |
| Axe rendered scans | 15 Light/Dark states; zero color-contrast nodes; remaining existing ARIA/name/label/heading findings are documented |
| Rendered palette checks | Light text 13.69:1, Save 7.34:1, snackbar 7.34:1; Dark text 15.30:1, Save 7.27:1, snackbar 9.10:1 |
| TypeScript advisory check | Clean base and candidate each report 1,166 diagnostics in 94 files; source-file/error-code counts match with no new diagnostic signature |
| Local lint/config | actionlint and repository workflow/config validation passed |
| Docker | Non-publishing local build passed; no image was pushed |

The browser fixture used synthetic users, recipes, roles and spaces with a
disposable SQLite database bound to loopback. Node was `v22.22.2` and
Playwright Chromium was `161.0.8219.4` on Linux `7.0.0-56-generic x64`.
Service workers were blocked, so PWA update/offline lifecycle was not tested.
The 76 captures comprise the existing 74 baseline cases plus System settings
with emulated light and dark OS themes. Representative artifacts:

- [Light phone home capture](/tmp/recipes-goal02-browser-final3/screenshots/light/390x844/home.png)
- [Dark desktop recipe detail capture](/tmp/recipes-goal02-browser-final3/screenshots/dark/1280x900/recipe-detail.png)
- [System dark settings capture](/tmp/recipes-goal02-browser-final3/screenshots/system/1280x900/settings-system-dark.png)

Performance figures and limitations are retained in
[performance-baseline.md](ui/performance-baseline.md). Accessibility findings
and contrast scope are in [accessibility-baseline.md](ui/accessibility-baseline.md).
The rendered browser JSON, contrast JSON, performance JSON and screenshots
remain under `/tmp/recipes-goal02-browser-final3/` and are not tracked.

## Remaining limitations

- Upstream cannot distinguish an intentional Light preference from its old
  `TANDOOR` default. Such an existing value remains Light; a genuinely unset
  value resolves to System. This is documented rather than silently
  migrating user preferences.
- If browser storage is blocked, the System choice is kept only in the
  in-memory session. Custom space styles can override foundation colors and
  need deployment-specific contrast review.
- This run covers Chromium/Linux synthetic data. Pocket ID/OIDC, real SSO,
  ignored deployment plugins, all browsers, Windows and service-worker
  offline/update flows were not exercised. Legacy authenticated Django
  rendering was exercised; authentication semantics were not changed.
- Axe continues to find upstream ARIA, accessible-name, label and heading
  problems. Zero contrast findings in this sample is not a WCAG conformance
  claim and does not cover every interaction state.
- The build retains upstream warnings for a large JavaScript chunk, editor
  `eval`, locale import analysis, Vite config compatibility and deprecated
  PWA configuration. This goal does not attempt broad build optimization.

## Protected integration record

The feature was integrated by [PR #28](https://github.com/woobble/recipes/pull/28)
into `dev/modern-ui` with merge commit
`0411ff27047cef61ba4a80da7474c28f86fe2ac1`. Its exact feature head was
`20d077ba10f908efb9e00d1613a22bee2154439e`. GitHub deleted the remote
`feature/goal-02-design-system` branch after the protected merge.

All Goal 02 commits were verified as signed (`git verify-commit` reported
Good/valid SSH signatures):

| Purpose | Signed commit |
|---|---|
| Semantic theme, tokens, local font assets and shared styling | `b0af74db69350a784a2b9912b699f80206ad5839` |
| Light/Dark/System preference and bootstrap behavior | `e0a68716e2b4380ca04a7d4702a231f45eba4efd` |
| Browser regression coverage | `6ddf8c4c916fe787f231b750bc185a62c6312265` |
| Design system and validation documentation | `701f02c0bb7037f043fe5264fcdaf4a0cc324125` |
| Signed refresh from the latest protected development base | `8e3a0ea1b5bfe7e7da66a36d01b0fff1426d5454` |
| Record the updated base before PR submission | `20d077ba10f908efb9e00d1613a22bee2154439e` |
| Record Goal 02 CI closeout evidence | `84be13f688a0c34c6b73f7acd2d7b0bd2459a0b6` |

Required check names stayed `application`, `docker` and
`workflow-validation`; all three passed on the exact PR head in both the
push-triggered [run 53177771393](https://github.com/woobble/recipes/actions/runs/53177771393)
and PR-triggered [run 53177809220](https://github.com/woobble/recipes/actions/runs/53177809220).
After merge, all three passed on `0411ff27047cef61ba4a80da7474c28f86fe2ac1`
in [post-merge run 53178319253](https://github.com/woobble/recipes/actions/runs/53178319253).
No production image was published. Local and GitHub Docker checks were
non-publishing.

The report-only [PR #30](https://github.com/woobble/recipes/pull/30) is based
on the subsequently protected development head `f1decce537dc73e9cc0a72736ae03c6c11f0c387`.
Its first PR check run, `53179496801`, stalled for about 13 minutes in the
runner's backend system-package installation step. That run was cancelled
because the step stopped making progress; it did not report a code failure.
GitHub rejected rerunning that cancelled attempt, so the supported
`workflow_dispatch` trigger was run once against the identical report head
`dec023a33c37d77e95aed0128b36f76dc0cf6f17`. Run
[53181286040](https://github.com/woobble/recipes/actions/runs/53181286040)
passed `application`, `docker` and `workflow-validation` on the same report
tree. PR #30 then passed all three configured required checks on its final
head `84be13f688a0c34c6b73f7acd2d7b0bd2459a0b6` in
[PR run 53182010622](https://github.com/woobble/recipes/actions/runs/53182010622)
and merged through the protected workflow as
`6b02ba3e1c0b493cd00665d1f6e7ceec062e5c43`. Post-merge Fork CI passed all
three required checks on that merge commit in
[run 53182517188](https://github.com/woobble/recipes/actions/runs/53182517188).

The merge also triggered the existing non-production Preview Image workflow.
[Run 53182517195](https://github.com/woobble/recipes/actions/runs/53182517195)
published `ghcr.io/woobble/recipes:sha-6b02ba3e1c0b493cd00665d1f6e7ceec062e5c43`
with digest `sha256:4ac74d7c537208be334127b2414f844214899ed722015674c2f079efa6685a10`
and updated the `preview` tag. The workflow set `latest=false`; no production
tag or production image was published.

At Goal 02 implementation PR #28 integration, `dev/modern-ui` was
`0411ff27047cef61ba4a80da7474c28f86fe2ac1`; `main` remained
`c67abc92375e462d31b901f45df1be21604897cb`. PR #30 later advanced
`dev/modern-ui` to `6b02ba3e1c0b493cd00665d1f6e7ceec062e5c43`; both permanent
branches remain protected.

## Recommended next scope

After Goal 02 has passed protected integration, Goal 03 can begin the
application shell and navigation work described as Phase 2 in
[implementation-roadmap.md](ui/implementation-roadmap.md). Keep existing
route identities, permission checks, dynamic plugin entries, setup and
authentication routing intact. Do not mix in the discovery page, recipe
library, recipe detail or editor redesign reserved for later phases.
