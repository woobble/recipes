# Goal 01 report — frontend architecture and regression baseline

## Status

Goal 01 is **not complete**. The requested source
`Tandoor-UI-Design-Specification-v1.0.md` was not present in the repository,
`/tmp` or the checked Downloads directory. Its exact approved content cannot
be imported until the user supplies it. The intake marker in
`docs/fork/ui/design-specification.md` is not a substitute. Design-dependent
decisions, final architecture approval and protected integration remain
blocked on that document.

No product UI, frontend business logic or backend behavior was changed. The
local branch has not been merged into `dev/modern-ui` or `main`; `main`
remains at its verified starting head. Draft PR [#25](https://github.com/woobble/recipes/pull/25)
targets `dev/modern-ui`. It stays draft and unmerged until the approved
specification is supplied and the remaining report review is complete.

## Exact repository state

Audit date: 2026-12-31 UTC.

| Ref | Starting/current SHA | State |
|---|---|---|
| `main` / `origin/main` | `c67abc92375e462d31b901f45df1be21604897cb` | Unchanged by Goal 01 |
| `dev/modern-ui` / `origin/dev/modern-ui` | `035dee3c3812b64392b699f3eaf0b3c486259e64` | Unchanged by Goal 01 |
| `feature/goal-01-frontend-baseline` | Started at `035dee3c3812b64392b699f3eaf0b3c486259e64` | Goal work; commits are recorded in Git history |
| `upstream/develop` | `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924` | Read-only compatibility comparison |
| Upstream stable release `2.7.12` | tag commit `53a109d37087ebc96d10cb2dbcb05b62b338cd30` | Latest listed stable release at audit |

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
stores, shared components, responsive notes, coverage and phase placeholder.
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

The exact `modern-ui/` module shape and token map were not finalized because
the approved design specification is missing. Theme state currently spans
Vuetify, local-storage cache, server user preferences, space branding, the
Django SPA template and older Django templates. The upstream preference enum
does not support `System`; device-local storage is a candidate if the spec
allows it, but no implementation decision was made.

The app shell must keep its existing core and plugin navigation providers,
route registrations, setup/auth redirects, user and space menus, print mode,
create/import and global search actions. Navigation visibility is not
authorization; API and page permission behavior remains authoritative.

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
or frontend dependencies. The repository retains AGPLv3, Commons Clause and
third-party notices. The running app has no obvious legal/about entry or
exact source revision link; distribution/source-link placement and font/logo
licenses need later review. This is not a legal compliance opinion.

## Commits, PR and CI

The architecture/inventory commit is
`b861bed2a07a69f89a4f5bb52c79affe7ca4e1d3`; the browser harness commit is
`13fea469bf42da33af5e5d9fc170ebf60408d204`; and the deterministic loading
capture update is `98c6db8b760cef292bf804e11f3138aafb9915fb`. All three were
verified as SSH-signed with the existing
local signing configuration. The draft PR is
[#25](https://github.com/woobble/recipes/pull/25), base
`dev/modern-ui`, head `feature/goal-01-frontend-baseline`. Its `application`,
`docker` and `workflow-validation` checks were triggered in Fork CI workflow
runs `53038910091` (push) and `53038962143` (pull request) at head
`13fea469bf42da33af5e5d9fc170ebf60408d204`; all three required checks passed
in both runs. The 74-screenshot visual capture passed locally at the updated
test head. At pushed head `8e47f51bc`, all required checks also passed on push
run `53040811808` and PR run `53040818491`: `application`, `docker`, and
`workflow-validation` succeeded in both. The Docker job built without
publishing. No permanent-branch integration has occurred. The specification
commit and final integration cannot be completed until the user provides the
authoritative source document.

## Remaining blockers and next scope

Goal 01 cannot be closed while the approved specification is missing. After
it is supplied:

1. Import it verbatim, record source/checksum and confirm the design
   specification commit is signed.
2. Resolve remaining design-dependent architecture boundaries and update the
   roadmap without selecting the unchosen product name or logo.
3. Add a dedicated disposable Pocket ID OIDC provider and rerun browser
   authentication smoke checks when that fixture is available.
4. Push the completed temporary branch, open/finish a protected PR to
   `dev/modern-ui`, require `application`, `docker` and
   `workflow-validation`, then verify the merged SHA. Leave `main` unchanged.

The next implementation goal should begin with the shared theme/token layer
and application-shell boundary only after Goal 01 is complete. It should not
begin automatically from this report.
