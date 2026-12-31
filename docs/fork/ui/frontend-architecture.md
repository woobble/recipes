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

## Architecture decision status

The user requires retaining Vue 3, Vuetify 3, TypeScript, the current stores
and router, generated API clients and Django. Those constraints fit the
current application structure and avoid a second runtime or duplicated
business logic.

Whether to create `vue3/src/modern-ui/` and which subdirectories it should
contain is not finalized. The approved visual specification is an input to
that decision and is not yet available in the workspace. The audit therefore
does not select a token set, create a second layout, or prescribe visual
component boundaries. Any eventual module must remain imported by this same
Vue app and route/plugin system.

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
