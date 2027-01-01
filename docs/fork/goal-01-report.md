# Goal 01 report — frontend architecture and regression baseline

## Status

The approved specification is imported verbatim and the design-dependent
architecture review is complete. No product UI, frontend business logic or
backend behavior was changed. The repository owner manually re-enabled GitHub
Actions. On 2027-01-01 UTC, the `Fork CI` workflow was successfully dispatched
on `52abe3e27b930ac015808c02dcbff4dfc1f55c1b`; `application`, `docker`, and
`workflow-validation` all passed in run `53160688065`. The Docker job built an
image without publishing it.

PR [#25](https://github.com/woobble/recipes/pull/25) is ready for review, but
GitHub's protected merge command did not recognize those dispatch check runs
in the PR's required-check rollup and refused the merge. Repository
auto-merge is disabled. A signed report-only commit is being pushed so the
normal feature-branch push and PR-synchronize events can run Fork CI on the
new head. Integration remains protected; no check or admin bypass was used,
and `main` remains unchanged.

The source attachment and committed copy have the same SHA-256:
`1af292abc6ba4012a11ce23b66fc87dea838315712f22c8de56a1777bd7e5bb3`.

## Exact repository state

Baseline audit date: 2026-12-31 UTC. Design-spec reconciliation and final
repository verification: 2027-01-01 UTC.

| Ref | Verified baseline SHA | State at report preparation |
|---|---|---|
| `main` / `origin/main` | `c67abc92375e462d31b901f45df1be21604897cb` | Protected production branch; Goal 01 PR does not target it |
| `dev/modern-ui` / `origin/dev/modern-ui` | `035dee3c3812b64392b699f3eaf0b3c486259e64` | Protected PR #25 base before merge |
| `feature/goal-01-frontend-baseline` | Started at `035dee3c3812b64392b699f3eaf0b3c486259e64` | Contains the signed Goal 01 commits; final pushed head is recorded in PR #25 |
| `upstream/develop` | `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924` | Read-only compatibility comparison |
| Upstream stable release `2.7.12` | tag commit `53a109d37087ebc96d10cb2dbcb05b62b338cd30` | Latest non-prerelease release at verification |

`origin` is `https://github.com/woobble/recipes.git`; `upstream` is
`https://github.com/TandoorRecipes/recipes.git` with its push URL disabled.
Both remotes were fetched before the audit. The upstream release list still
shows `2.7.12` as the newest stable release.

The default branch remains `main`. Both permanent branches retain strict
required status checks `application`, `docker`, and `workflow-validation`;
administrator enforcement is enabled, force pushes and deletion are
disabled, and conversation resolution is required. No branch setting was
changed.

## Source structure and counts

The active user interface spans Vue, Django and django-allauth. Django serves
the Vue entry through `cookbook/templates/frontend/tandoor.html`; account,
social login, setup, error, offline, API documentation, PDF and admin flows
also remain server-rendered or server-routed. The SPA cannot be treated as
the entire product.

- 40 Vue route records: 30 top-level records including the settings parent,
  plus 10 settings child records.
- 17 Django/legacy route-surface groups in the machine-readable inventory.
- 0 tracked deployment plugin routes; runtime plugin routes remain
  deployment-dependent through ignored `vue3/src/plugins/*/plugin.ts`.
- 157 tracked Vue components: 1 shell, 5 authentication pages, 23 other
  pages, 11 settings pages, 29 domain editors, 24 dialogs, 18 inputs/forms,
  39 shared display components, 4 table cells, 1 table and 2 shared actions.

The route inventory records route identity/path/source/layout, navigation,
authentication and permission behavior, feature/preferences, API methods,
stores, shared components, responsive notes, coverage and assigned
modernization phases for all 40 route records.
The component inventory classifies the complete Vue component set and gives
verified props/events/slots, dependencies, consumers and risk notes for major
shared components. The feature-parity matrix covers the existing application
including auth/SSO, recipe, planning, shopping, database, inventory, admin,
localization, plugins, PWA, print and preferences.

## Architecture findings

Keep the current Vue 3, Vuetify 3, TypeScript, Pinia, Vue Router, Vue I18n,
generated OpenAPI clients and Django architecture. Preserve stores, route
identities, API policy and plugin registration. Prefer the ordered change
surface: Vuetify theme, semantic tokens, component defaults, shared component
presentation, isolated reusable presentation components, minimal page
adaptations and indispensable functional changes.

The approved reference is preserved in
[design-specification.md](ui/design-specification.md). Recommend a small
`vue3/src/modern-ui/` presentation-only module with `theme`, `styles`,
`components`, `layouts`, `composables` and `assets`; keep pages, routes, stores,
generated clients and domain logic in upstream locations. Vuetify theme
definitions and component defaults take priority, followed by scoped shared
styles and minimal page adaptation. Do not copy upstream pages or add a
second runtime.

The appearance architecture maps the spec's sage semantic palette and
typography to Vuetify/CSS tokens. Keep server-supported Light/Dark values;
store System in existing device settings, resolve it from the OS and
initialize Vue and legacy templates consistently. Existing Tandoor and
space-specific branding remain intact. Existing `grid`/`table` search view
values need a client-side normalization to comfortable/list, plus a compact
mode. Existing mobile navigation has three direct tabs; the approved target
has four. The mobile meal-plan agenda remains conditional on proving full
calendar action parity. Product name and final logo artwork remain
unselected. These compatibility decisions and risks are documented in the
appearance, navigation, parity and roadmap files.

The responsive target uses Vuetify-native breakpoints: expanded/collapsible
desktop sidebar, compact top bar, and Discover, Recipes, Meal Planner and
Shopping Lists as phone destinations, with all remaining upstream/plugin
entries in secondary navigation. Keep existing navigation providers, named
routes, redirects, user/space actions, print suppression, search and
create/import. Navigation visibility is not authorization; API/page
permissions remain authoritative.

Upstream `develop` differs from the fork in 31 frontend files at the audited
SHA. High-overlap areas are the shell/navigation, `StartPage`, `DatabasePage`,
recipe import, tours, generated preference models, shared recipe components,
theme wiring, service worker and calendar/shopping wrappers. The recorded
`StartPage` upstream change removes an empty-state create/import card and
needs semantic review during sync even when a merge is conflict-free.

## Regression baseline

The isolated `tests/browser` package uses Playwright and axe as test-only
dependencies, outside the production frontend manifest. It creates a unique
temporary SQLite database and synthetic users, roles, two spaces, recipes,
images, steps, ingredient groups, cookbook, meal plan, shopping list and
pantry. Django listens on loopback; the test process and generated artifacts
are isolated from production data. `.serena/` was left untouched.

| Check | Result |
|---|---|
| Backend test suite | 1,334 passed; 18 PostgreSQL-only tests skipped because no PostgreSQL service was available |
| Django system check | Passed; no issues reported |
| Frontend Yarn install/build | `yarn install --frozen-lockfile` and production build passed; canonical upstream install is unchanged |
| Frontend type diagnostics | `vue-tsc` remains at 1,166 diagnostics in 94 files, matching Goal 00c baseline; no source files were changed |
| Browser smoke | 5 visible-flow tests pass: login, library, scaled recipe detail, recipe edit save/persistence, planner/shopping/books/pantry/settings, guest control visibility and logout UI |
| Accessibility | axe scanned 8 screens; see [accessibility baseline](ui/accessibility-baseline.md); findings remain and no conformance is claimed |
| Visual screenshots | 74 captures: regular app/auth screens at 390 × 844, 768 × 1024, 1280 × 900 and 1920 × 1080 across both existing themes; loading/empty-search/not-found/no-groups/offline at 1280 × 900; artifacts live under `/tmp/recipes-goal01-browser-visual-final` |
| Performance | Five samples per route on home, library and detail; local warm medians 479/376/539 ms. Raw metrics live under `/tmp/recipes-goal01-browser-performance` |
| Browser package install | `npm ci --prefix tests/browser` passed; audit reported 0 vulnerabilities |
| Docker image build | Local build passed as `local/tandoor-goal01:baseline`; image was not pushed or published |
| Workflow/config | Existing workflow validation, local actionlint and YAML checks passed; no workflow files changed |

The browser used Chromium `161.0.8219.4`, Node `22.22.1`, Linux
`7.0.0-56-generic x64`, an Intel Xeon W-2133 with 8 logical CPUs and 15 GiB
memory. Test dependencies used a temporary Python environment. The backend
suite used Python 3.12.16 and SQLite; PostgreSQL-only cases remain untested.
Service workers were blocked for repeatable capture, so offline/PWA lifecycle
behavior was not exercised. A dedicated Pocket ID/OIDC provider was not
available.

The observed allauth logout DELETE returned HTTP 401 while the UI navigated to
login and authenticated navigation disappeared after reload. The smoke test
records both the response and user-visible result; this is a follow-up
protocol observation, not an auth change.

## Accessibility and performance limitations

The axe scan found missing button/link/image names, missing editor labels,
invalid or incomplete ARIA, missing level-one headings and serious contrast
failures. Manual keyboard, screen-reader, focus, touch-size, zoom, reduced
motion and full role checks remain necessary.

The performance measurements are single-machine local observations with a
warm cache and local Django server, not statistically reliable production
benchmarks. The production build output was 188 files totaling 6,712,714
bytes, including 4,964,139 bytes JavaScript and 593,741 bytes CSS; the main JS
asset was 2,136,490 bytes. No source maps were emitted. Existing large chunk,
editor `eval`, locale-import and Vite/PWA configuration warnings remain
unoptimized.

## Security and licensing context

The Goal 00c report remains the source for the dependency advisory state: no
applicable critical or high issue remained after that remediation; moderate
and low Workbox `glob`/`minimatch` build-tool alerts and the non-applicable
Bleach/Pillow advisory paths remain documented. This audit changed no runtime
or frontend dependencies. The repository retains AGPLv3, Commons Clause,
copyright/warranty notices and third-party licenses. The design specification
requires accessible legal/about information in the running UI, exact
revision-specific corresponding-source access, visible unofficial-fork and
upstream attribution, and complete source access from any image distribution
location. These are documented future integration requirements; this baseline
does not change product UI or publish images. Inter file provenance/license,
logo/icon/photo rights, trademark clearance and the Commons Clause/AGPL
interpretation remain matters for later verification and qualified legal
review. This is not a legal compliance opinion.

## Commits, PR and CI

Signed commits on this branch:

- `b861bed2a07a69f89a4f5bb52c79affe7ca4e1d3` — architecture and initial
  inventory.
- `13fea469bf42da33af5e5d9fc170ebf60408d204` — isolated browser harness.
- `98c6db8b760cef292bf804e11f3138aafb9915fb` — deterministic loading-state
  capture.
- `8e47f51bce5f174450484003d1a4fe6a12f04475` — baseline report and artifacts.
- `e63ebf51cbe437dc4330d8470d9e166dbc48823e` — previous CI result record.
- `e26f2ec16ba4389e33ddf546f3e94aae7b7e9fc5` — verbatim design spec.
- `d39d74469f83bb17ccb79ef82bc00399c6444e42` — design-dependent architecture
  reconciliation.
- `b91ac59c77fb91063a9bac5e2c3bb9f486f17efe` — final design-dependent report
  reconciliation.
- `52abe3e27b930ac015808c02dcbff4dfc1f55c1b` — documented the temporary
  Actions restriction and protected-integration blocker.

Each local commit is SSH-signed with the configured ED25519 key and was
verified by `git verify-commit`. PR [#25](https://github.com/woobble/recipes/pull/25)
targets `dev/modern-ui`; it is the existing protected integration vehicle.
At pushed head `e63ebf51cbe437dc4330d8470d9e166dbc48823e`, `application`,
`docker` and `workflow-validation` passed in push run `53041359727` and PR
run `53041366569`. The Docker job did not publish an image. Those runs predate
the specification import and do not validate the current PR head. The
restriction resolution was validated by successful workflow-dispatch run
`53160688065` at `52abe3e27b930ac015808c02dcbff4dfc1f55c1b`: `application`
(job `164620346473`), `docker` (job `164620346583`) and
`workflow-validation` (job `164620346164`). These check runs had the correct
required names and app ID, but the protected PR merge command still reported
the base branch policy unmet and the PR check rollup was empty. Auto-merge
could not be enabled because the repository setting rejects it. Therefore
those dispatch checks are not treated as sufficient for integration; the
normal push/PR event checks on the report-updated head must pass before merge.

## Remaining limitations and Goal 02 recommendation

- A dedicated disposable Pocket ID OIDC provider is not available; SSO
  redirect/callback behavior is not covered by the browser baseline.
- No PostgreSQL service was available; 18 explicitly PostgreSQL-only tests
  remain skipped.
- No deployment plugin modules are tracked because `vue3/src/plugins` is
  ignored. Runtime plugin contributions need a deployment fixture.
- Service workers were blocked during Playwright runs; PWA/offline/update
  lifecycle is not exercised.
- The baseline has 1,166 `vue-tsc` diagnostics in 94 files and serious axe
  contrast/name/label/ARIA/heading findings. No conformance is claimed.
- The phone meal-plan agenda must remain conditional on full calendar action
  parity. Existing stored `TANDOOR` does not reveal whether Light was an
  explicit choice or a default; a System migration interpretation remains
  open.
- Product name/logo artwork, font asset provenance, trademark clearance and
  the eventual corresponding-source URL remain unresolved by design or
  deployment context.

Goal 02 should start with the shared theme/token and appearance foundation:
Vuetify mapping, Inter licensing, Light/Dark/System persistence and startup,
legacy-template agreement and representative responsive/contrast checks.
Keep shell integration minimal and preserve all current navigation
providers. Leave full route/page modernization to later phases. Goal 02 is
not started by this report.
