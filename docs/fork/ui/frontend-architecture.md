# Frontend architecture audit

## Audit baseline

| Item | Verified state |
|---|---|
| Branch | `dev/modern-ui` |
| Commit | `035dee3c3812b64392b699f3eaf0b3c486259e64` |
| Shared tree with `main` | `2a3ef381a254251efeaa7fb715e45d3d6ddf67ed` |
| Upstream stable | tag `2.7.12`, `53a109d37087ebc96d10cb2dbcb05b62b338cd30` |
| Upstream develop at audit | `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924` |
| Stable release status | `2.7.12` remains the latest stable GitHub release at the time checked |

The signed/merged foundation work has changed frontend dependencies and build
configuration for security maintenance. Comparing the fork to tag `2.7.12`,
the frontend changes are `vue3/package.json`, both frontend lockfiles and
`vue3/vite.config.ts`. No product UI or business logic changes were found in
that comparison.

## Application surfaces

`vue3` is the primary interactive application, but it is not the whole
user-facing product. Django mounts the Vue app through
`cookbook/templates/frontend/tandoor.html`; Django and django-allauth still
render account, social login, setup, error, offline, API documentation, PDF,
and administrative surfaces. The complete route and template inventory is in
[route-inventory.json](route-inventory.json).

The current Vue source tree contains 157 `.vue` files: 1 app shell, 28 route
page components, and 128 components. Component categories and direct import
consumers are listed in [component-inventory.json](component-inventory.json).

## Stack and dependencies

The versions below are the resolved lockfile versions at this baseline.

| Concern | Current implementation |
|---|---|
| Runtime and UI | Vue `3.5.44`, Vuetify `3.13.8`, TypeScript `6.0.3`, Vite `8.4.4`, `@vitejs/plugin-vue` `6.1.2`, `vite-plugin-vuetify` `2.1.3` |
| State and routing | Pinia `4.1.0`; Vue Router `5.4.0` |
| Localization | Vue I18n `11.4.22`; locale JSON in `vue3/src/locales`; Vuetify locale mapping in `vue3/src/vuetify.ts` |
| API clients | Generated Tandoor OpenAPI client in `vue3/src/openapi`; generated django-allauth headless client in `vue3/src/authapi` |
| Icons | Font Awesome Free `6.7.2`, imported by `vue3/src/vuetify.ts`, plus Vuetify aliases |
| Rich text | `mavon-editor` `3.0.2`, registered globally in `main.ts`, used in step and model editors |
| Calendar | `vue-simple-calendar` `7.1.0`, wrapped by `MealPlanView`, `MealPlanCalendarHeader` and `MealPlanCalendarItem` |
| Drag and drop | `vue-draggable-plus` `0.6.1` and `vuedraggable` `4.1.0`; both are used in domain editors/import flows |
| Dates and utility state | Luxon `3.7.2`; VueUse `15.0.0` and `@vueuse/router` `15.0.0` |
| Product tour | `driver.js` `1.14.0` through `vue3/src/composables/tours` |
| Charts | No chart/visualization library appears in the frontend manifest or source imports |
| PWA | `vite-plugin-pwa` `2.0.0`; Workbox `7.4.1` family; custom worker at `vue3/src/service-worker.ts` |
| Browser tests | No current Playwright, Cypress, Vitest or Jest runner. `jsdom` and TypeScript config scaffolding exist but no frontend test script or browser suite is present. |

The production frontend uses the upstream Vite build. `yarn build` writes the
manifest and assets to `cookbook/static/vue3/`. The build has one tracked entry
point, `src/apps/tandoor/main.ts`; `vite.config.ts` can append deployment-local
plugin build inputs. The project keeps both `yarn.lock` and
`package-lock.json`; the canonical CI install is Yarn Classic with
`yarn install --frozen-lockfile`. Yarn warns that the npm lockfile is also
present. Goal 00c documentation records the reconciliation; the install path
warning remains a visible maintenance detail.

## Runtime topology

1. Django resolves explicit server routes and then serves the SPA shell from
   `cookbook/templates/frontend/tandoor.html` for the frontend catch-all.
2. The template supplies language, Django Vite hooks, server-side theme
   values and the `#app` mount point.
3. `vue3/src/apps/tandoor/main.ts` creates the Vue app, Pinia, Vuetify, Vue
   Router, Vue I18n and the global Markdown editor plugin.
4. `Tandoor.vue` initializes `UserPreferenceStore`, applies onboarding/login
   redirects after mount, updates document title, and renders navigation plus
   the active route.
5. Page components call generated clients or domain stores. Generated API
   clients and Django serializers remain the API contract; there is no
   separate frontend data layer to replace.

The Vue router has 40 records including the settings parent and ten settings
children. It does not register a global authentication or permission guard.
The shell initializes authentication state after mount; protected data and
mutations rely on backend/API permissions and page-level conditions. This
means a shell redesign must preserve API scope behavior and redirects rather
than treating route visibility as authorization.

The extension mechanism uses `import.meta.glob('@/plugins/*/plugin.ts',
{ eager: true })`. Plugin modules may contribute routes, nested settings
routes, desktop/mobile/user navigation entries, locale files, settings and
database components, and additional build inputs. `vue3/src/plugins` is
gitignored and absent from the tracked tree, so the audited local route list
contains no plugin routes. Deployments can still provide modules there.

## Shared component boundaries

| Surface | Boundary and maintenance risk |
|---|---|
| `apps/tandoor/Tandoor.vue` | Global shell, auth/setup state, navigation, plugin menu rendering, print suppression and theme-specific global CSS. Very high overlap with upstream shell work. |
| `components/display/RecipeCard.vue` | Shared recipe card used by search, homepage scrollers and meal-plan editing. Props control route target, serving query, menu, keywords and loading state. |
| `components/display/RecipeImage.vue` | Shared image/fallback and `overlay` slot used by recipe cards, details, books and meal-plan entries. |
| `components/display/RecipeView.vue` | Recipe and cooking display, scaled ingredient factor, steps, properties, external recipe conversion, print and comments. `RecipeViewPage` owns fetching and sharing. |
| `components/inputs/GlobalSearchDialog.vue` | Global route outlet entry, keyboard shortcut, quick result navigation and mobile fullscreen dialog. |
| `components/display/MealPlanView.vue` | Calendar library wrapper, date/drag behavior, plan creation and preference use. |
| `components/display/ShoppingListView.vue` | Shared synchronized shopping surface, embedded meal-plan mode, selection, filtering and list actions. |
| `components/model_editors/ModelEditorBase.vue` | Used by 28 domain editors; owns common save/delete/close actions, unsaved-change route guard and Ctrl+S. |
| Settings and database pages | Mount plugin settings and database components. These are upstream extension points, not safe places for a fork-only fixed list. |

Verified props, events, slots, stores, APIs and direct consumers for the major
shared components are recorded in the machine-readable component inventory.
Existing duplication and design-specific component changes are not refactored
in this audit.

## Approved design contract

The authoritative reference is `docs/fork/ui/design-specification.md`, an
unchanged copy of the supplied v1.0 file (SHA-256
`1af292abc6ba4012a11ce23b66fc87dea838315712f22c8de56a1777bd7e5bb3`). It
selects the Modern Culinary/Clean & Neutral direction, Inter, sage accents,
Light/Dark/System themes, balanced density, responsive sidebar and bottom
navigation, discovery-first home, three library presentations, a split
recipe view and a complete redesign with upstream functional parity.

The product name and final logo artwork remain unselected. The future logo
must be original and distinct from Tandoor's artwork; the UI must identify
Tandoor as upstream without implying endorsement. The spec also forbids a
new recommendation engine, separate cooking mode, replacement data/auth
systems, removed upstream workflows, commercial distribution and paid
hosting.

## Architecture decisions

| Decision | Alternatives considered | Recommendation and benefits | Costs, compatibility and maintenance |
|---|---|---|---|
| Runtime and domain | Replace Vuetify, add React, fork a second SPA, or keep the current stack | Keep Vue 3, Vuetify 3, TypeScript, Pinia, Vue Router, Vue I18n, generated clients and Django. Existing routes, domain stores and APIs remain the single application contract. | Some Vuetify primitives may need scoped presentation adaptation. Upstream updates remain directly reviewable; no second runtime or duplicate domain maintenance is added. |
| Presentation isolation | Scatter fork styles through upstream files, or place presentation code in a fork-owned module | Use `vue3/src/modern-ui/{theme,styles,components,layouts,composables,assets}` as a small presentation-only home. Import it from the existing app and shell. Do not move upstream pages or domain files. | The directory is a boundary, not a framework. Shell and shared component seams still overlap upstream and need sync review. Keep it small so import wiring and theme contracts do not become another layer to maintain. |
| Theme and tokens | Blanket CSS overrides, per-page colors, or Vuetify theme definitions plus semantic CSS tokens | Put the approved light/dark palette in Vuetify theme definitions, add semantic CSS tokens only where Vuetify has no suitable slot, then use component defaults and scoped shared styles. Preserve status/action aliases. | Vuetify config and template theme setup are upstream-sensitive. Validate all actual states and foreground/background pairs. Avoid global `!important` and mechanical color replacement. |
| Shared presentation | Copy full upstream pages or duplicate card/recipe logic | Modernize shared `RecipeCard`, `RecipeImage`, `RecipeView`, shell and form primitives first; adapt page templates only where their layout must change. | Shared changes affect many routes and can increase conflicts. Keep props, events, slots, stores, APIs, permission conditions, print and plugin hooks intact; compare consumers and upstream diffs. |
| Navigation | Hard-code a new navigation list or replace route registration | Retain named routes, current navigation providers, guards/redirects and dynamic plugin contributions. Change presentation around those providers. | The mobile primary bar grows from three current direct tabs to the four spec destinations. Existing overflow/plugin entries and administrative routes need a deliberate grouping and route-inventory review. |
| Client/server preferences | Add a backend enum/migration for System or overload an upstream value | Keep server Light/Dark values and use existing device settings for a System selection; resolve the effective theme in the client and provide an early template-compatible initialization path. | System is device-local unless upstream adds a supported server value. Legacy Django pages and first-paint styling need parity tests. Do not send an unsupported enum or add a migration. |

The module split isolates presentation without duplicating stores or route
definitions. `layouts/` may contain shell presentation pieces only; pages
remain at their upstream paths. `composables/` must not own business rules.
Inter is bundled under Django's existing static asset path with its full OFL
1.1 notice so Vue and Django use one copy; it does not occupy a duplicate
`modern-ui/assets/` tree. Keep the existing Font Awesome/Vuetify icon system;
the specification explicitly avoids a competing icon framework.

The library has a concrete compatibility gap: `DeviceSettings.search_viewMode`
currently accepts only `grid` and `table`, while the approved library needs
comfortable grid, compact grid and list. Map existing `grid` to comfortable
and `table` to list when reading cached settings; add compact as a device
presentation preference. Keep all modes on the same search results, filters,
permissions and API calls. Do not rename or change server models. This is a
local-settings compatibility adaptation and needs reload/migration tests.

The approved specification describes an original icon and wordmark but later
states that the final artwork and product name are intentionally unresolved.
Treat originality, attribution and separation from Tandoor artwork as fixed
requirements; leave name selection and final assets open for a later explicit
decision. Existing per-space names and logos remain user-controlled.

## Baseline risks

- Upstream `develop` at `5fe79d4` currently differs from the fork in 31
  frontend files. It changes app-shell tour hooks, navigation, tours,
  `StartPage`, `DatabasePage`, recipe import and generated preference models.
  These are active merge-conflict and behavior-review areas even when the
  changes are not visual modernization.
- In that upstream develop snapshot, `StartPage` comments out its empty-state
  create/import card, adds a tour completion condition and changes tour
  content. A merge must review this product behavior rather than assume that
  clean text merge preserves the existing homepage behavior.
- Theme state crosses Vuetify config, local-storage cache, server user
  preferences, space branding, the Django template and the global shell.
- Generic model list/edit/delete routes rely on model metadata and generated
  client methods; they are not independent handwritten pages.
- The calendar, drag/drop libraries, Markdown editor, PWA worker and auth
  templates have separate contracts outside the visual component tree.
- The upstream `develop` comparison is a moving reference. The exact commit
  above must be recorded for each compatibility review.

## Goal 02 implementation update

The original inventory and Goal 01 measurements above remain the baseline.
Goal 02 adds only the following presentation boundary under
`vue3/src/modern-ui/`: semantic theme mapping, appearance resolution,
Vuetify component defaults and a shared foundation stylesheet import. The
canonical CSS palette and locally licensed Inter files live under
`cookbook/static/` so Django and Vue share the same source. Existing Vite,
Yarn, Vue/Vuetify runtime and generated API-client build paths are unchanged.

| File | Goal 02 responsibility | Upstream overlap |
|---|---|---|
| `vue3/src/vuetify.ts` | Import semantic theme map/defaults; retain Vuetify instance and icon/locale configuration | High: upstream may change theme roles or defaults |
| `vue3/src/modern-ui/theme/**` | Fork-owned presentation tokens, role mapping and appearance helpers | Low; reconcile rather than overwrite |
| `vue3/src/modern-ui/styles/foundation.css` | Import the shared Django/Vue foundation stylesheet into the existing app | Low |
| `cookbook/static/css/modern-ui-foundation.css` | Canonical token aliases, Inter faces, legacy basics, focus and reduced motion | Medium: packaging/static collection and custom theme changes |
| `vue3/src/stores/UserPreferenceStore.ts` | Resolve/apply appearance and save device-local System while keeping supported server enums | High: preference/lifecycle changes need review |
| `vue3/src/types/settings.ts` | Optional device-local `appearance: 'system'` only | Medium: compare upstream settings type additions |
| `vue3/src/components/settings/CosmeticSettings.vue` | Three localized existing-page choices; no page structure redesign | Medium: cosmetic controls can change upstream |
| `cookbook/templates/frontend/tandoor.html`, `cookbook/templates/base.html` | Non-sensitive theme data attributes, external early bootstrap and shared CSS | High: Django Vite, CSP and custom-space changes |
| `vue3/src/apps/tandoor/Tandoor.vue`, `MealPlanView.vue` | Replace existing hard-coded vendor dark colors with active semantic variables | High: compare shell/calendar changes line by line |

No new frontend runtime dependency or manifest/lockfile change was made.
Existing Font Awesome/Vuetify icons, routes, Pinia stores, plugins, generated
clients, page sources and layouts remain in place. At the end of Goal 02 the
approved name and logo art remained open; the owner-approved Goal 03 amendment
and original artwork are recorded separately. See
[design-system.md](design-system.md) and
[appearance-implementation.md](appearance-implementation.md).

## Goal 03 branding and shell update

The Goal 03 branding amendment now sets the display name to Tandoor and
records Tandoor Modern as the working fork designation. The original design
specification remains unchanged. The shared app bar consumes
`modern-ui/components/branding/BrandLockup.vue`; About/source information is
provided by `modern-ui/components/branding/AboutDialog.vue`. Canonical artwork
is stored under `cookbook/static/assets/modern-ui/` and imported by Vite from
that same source. The root app, stores, route arrays, plugin interfaces and
API clients are not duplicated. See [branding.md](branding.md) and
[application-shell.md](application-shell.md).
