# Upstream compatibility strategy

## Approved presentation contract

The design source is [v1.0](design-specification.md), SHA-256
`1af292abc6ba4012a11ce23b66fc87dea838315712f22c8de56a1777bd7e5bb3`.
It requires a complete visual and UX modernization while keeping all
upstream functions, permissions, plugin and integration behavior. The
presentation target includes Light/Dark/System, a responsive dynamic shell,
discovery/library modes, recipe detail/editor flows, planning/shopping and
cross-cutting states. No product name or final logo art is selected.

This specification changes presentation expectations, not upstream
interfaces. A fork implementation must not adapt its architecture by
replacing route definitions, data stores, generated clients, API behavior,
permission rules or plugin contracts.

## Baseline and source of truth

The audit compares fork branch `dev/modern-ui` at
`035dee3c3812b64392b699f3eaf0b3c486259e64` with stable release `2.7.12` at
`53a109d37087ebc96d10cb2dbcb05b62b338cd30` and the recorded upstream
development snapshot `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`. Repeat the
comparison against the exact upstream SHA used by each future sync PR; the
development branch is moving.

The upstream application remains the source of truth for routes, page
behavior, models, API clients, stores, permissions and extension points. Fork
work should add presentation around these contracts and keep independent
changes in a small set of files. A clean merge is only a starting point:
review changed behavior, route reachability, API shape, permissions and
screenshots after every upstream integration.

## Change isolation

Keep Vue 3, Vuetify 3, TypeScript, Pinia, Vue Router, Vue I18n, generated
OpenAPI clients and Django. Keep stores and route identities intact. Use
existing shared components and Vuetify configuration for visual changes
before adapting individual upstream pages. The recommended fork-owned
presentation module is `vue3/src/modern-ui/` with `theme/`, `styles/`,
`components/`, `layouts/`, `composables/` and `assets/`. It remains inside the
current application and imports no separate runtime or domain layer. See
[frontend architecture](frontend-architecture.md) for alternatives and
tradeoffs.

Do not fork a second application, copy whole upstream pages, change generated
clients by hand, or reproduce plugin-provided route/nav entries in a fixed
fork-only list. Route and component changes that are unavoidable should be
small enough to compare with upstream and carry a functional regression test.

## Files with high overlap

| Area | Likely overlapping paths | Compatibility review |
|---|---|---|
| Shell, route registration and extension points | `vue3/src/apps/tandoor/Tandoor.vue`, `vue3/src/apps/tandoor/main.ts`, `vue3/src/composables/useNavigation.ts`, `vue3/src/types/Plugins.ts` | Compare shell startup, setup/auth redirects, all route names and props, plugin routes, menus, settings/database components, print mode and space switching. |
| Home and discovery | `vue3/src/pages/StartPage.vue`, `vue3/src/components/display/RecipeCard.vue`, `vue3/src/components/display/RecipeImage.vue` | Review empty states, imports/create actions, recipe visibility, plugin tours and scrollers; compare behavior in addition to visual output. |
| Recipe details and cooking | `vue3/src/pages/RecipeViewPage.vue`, `vue3/src/components/display/RecipeView.vue`, `vue3/src/components/display/StepView.vue`, `vue3/src/stores/RecipeStore.ts` | Preserve share-token policy, scaled amounts, ingredient groups, timers, checklists, Markdown sanitation, comments, print and wake lock. |
| Data and settings surfaces | `vue3/src/pages/DatabasePage.vue`, `vue3/src/pages/SettingsPage.vue`, `vue3/src/components/settings/CosmeticSettings.vue`, `vue3/src/components/model_editors/ModelEditorBase.vue` | Preserve generic model metadata, unsaved-change guards, plugin mounts, server preference values and role conditions. |
| Generated contracts | `vue3/src/openapi/**`, `vue3/src/authapi/**`, `vue3/src/types/**` | Regenerate from the upstream schemas when schemas change. Never edit generated output as a substitute for API changes. Review new and removed fields, enum values and permissions. |
| Theme crossover | `vue3/src/vuetify.ts`, `vue3/src/stores/UserPreferenceStore.ts`, `vue3/src/types/settings.ts`, `cookbook/templates/frontend/tandoor.html`, `cookbook/templatetags/theming_tags.py` | Check light/dark initialization, user/device/space settings, custom CSS, logos, server-rendered metadata and legacy templates together. |
| Calendar, shopping and offline | `vue3/src/components/display/MealPlanView.vue`, `ShoppingListView.vue`, `vue3/src/service-worker.ts`, `vue3/vite.config.ts` | Review date ranges, drag/drop, sync APIs, cache invalidation, PWA update behavior and offline routes. |

The recorded upstream `develop` comparison touched 31 frontend files. In
particular it changed shell and tour code, `StartPage`, `DatabasePage`, recipe
import and generated preferences. The observed `StartPage` change comments
out an empty-state create/import card, so that behavior needs an explicit
decision during merge review even if the patch is conflict-free.

## Detect upstream additions

`route-inventory.json` records route names, paths, source, navigation,
preferences, API/store references and tests. At each sync:

1. Extract route definitions from the exact base and proposed merge tree.
2. Compare added, removed and changed `{name, path, redirect, component,
   parent}` records, including settings children and catch-all behavior.
3. Compare plugin registration and the `useNavigation.ts` contribution fields.
4. Compare the Vue component path set to detect newly introduced or removed
   components.
5. Review the diff against the inventory and refresh the JSON only after
   verifying the corresponding source.

This should be a report-only checker, not an automatic rewrite. Runtime plugin
routes cannot be enumerated from this repository because `vue3/src/plugins`
is ignored and deployment-local. The checker should flag that extension point
and let a deployment test provide its plugin tree. Inventory differences
detect additions but do not determine their permissions or whether a route is
reachable.

## Reconciliation and parity review

- Preserve original upstream history and upstream dependency backport
  provenance. A cherry-picked dependency fix does not replace stable-release
  ancestry checks in the sync workflow.
- After each sync, compare route and component inventories and inspect
  generated-client diffs. Regenerate clients using the project command and
  upstream schema.
- Run backend/API checks and browser smoke flows for login, navigation,
  recipe browse/detail/edit, servings, planning, shopping, settings and role
  visibility.
- Run visual captures at all four recorded viewports and both existing
  themes. Review added routes and changed shared components manually; a
  conflict-free merge does not establish parity.
- Review theme, plugin, service worker, dependency and Django-template
  changes separately because they cross frontend/server boundaries.

## Design-specific compatibility checks

- `vue3/src/vuetify.ts` is a high-conflict seam. Reapply the approved
  semantic tokens and component defaults onto upstream's current theme
  definitions, preserving Tandoor status/action aliases and checking every
  foreground/background state.
- `DeviceSettings.search_viewMode` currently stores `grid` or `table`; the
  target adds comfortable grid, compact grid and list. Normalize existing
  values on the client and keep the preference device-local; do not touch API
  schema or search behavior.
- The current phone shell shows three direct tabs. The approved target has
  Discover, Recipes, Meal Planner and Shopping Lists. Promote the existing
  `/advanced-search` route while retaining plugin contributions and all
  secondary navigation.
- The target's mobile meal-plan agenda is conditional. Preserve the existing
  calendar and all actions until browser tests establish that any agenda
  exposes equivalent behavior.
- The discovery feature card must come from existing results/metadata. Do not
  add a recommender or fabricated recipe statistics while reconciling
  upstream `StartPage` changes; keep create/import empty-state actions and
  product-tour hooks.
- System theme is local because the upstream preference enum has only
  Light/Dark. Keep the unsupported value out of generated clients and review
  `tandoor.html`, `base.html`, user settings and space branding as one
  boundary. A clean merge cannot establish first-paint or legacy-template
  theme parity.
- Keep new routes from upstream and deployment plugins discoverable even if
  absent from design screens. The design is not a reduced route allowlist.

## Remaining limits

The v1.0 specification is imported unchanged and its structural/token
requirements are mapped in the architecture, appearance, navigation, parity
and roadmap documents. At the Goal 01/02 baseline the name and logo were
unresolved; the later owner-approved Goal 03 amendment records the working
identity and original assets separately.
The audit and fixture do not include a deployment's ignored plugin modules or
a dedicated Pocket ID/OIDC provider. The interaction between an existing
server Light/Dark choice and the new System default also needs an explicit
upgrade policy. Full route, role, print, offline, localization and mobile
calendar parity remains implementation/test work; this baseline does not
claim those behaviors have been redesigned or verified.

## Goal 02 reconciliation update

Goal 02 keeps route identities, dynamic plugin route/nav providers, generated
clients, domain stores, permissions and page structures untouched. Fork
presentation lives in the existing Vue/Vuetify runtime. Inter and the
canonical palette are shared through Django static assets; a single Vuetify
instance still owns theme state. The appearance API enum is unchanged and
System is encoded only in the pre-existing device settings JSON.

Changes with the largest upstream overlap are now the theme config and
preference store, cosmetic controls, shell/vendor theme styles, calendar
presentation styles, and Django bootstrap templates. Every future upstream
sync should compare the exact new upstream SHA in those files. In particular:

- Reconcile new Vuetify colors/aliases against
  `modern-ui/theme/themes.ts`; keep action/status roles semantic.
- Reconcile new user settings fields and account init/session lifecycle
  against the device-local System precedence and async request revision guard.
- Reconcile custom CSS, logos, space/user navigation colors and CSP/template
  changes against both bootstrap templates and the external early script.
- Reconcile calendar/editor/multiselect CSS changes with the active token
  variables while retaining events, slots and library behavior.
- Run appearance and browser regression tests after a clean merge. A clean
  Git merge still does not prove first-paint or theme parity.

The `vue3/src/modern-ui/` module currently contains only the pieces needed by
this goal. It does not duplicate routes, pages, stores, APIs or domain logic.
Route and component inventory comparisons remain useful at future upstream
syncs, but no new inventory script was added in Goal 02 because route
definitions were not changed.

The first rendered review found that upstream's legacy `.bg-*` rules use
`!important` and can override a Vuetify component's themed foreground. Goal
02 contains a narrowly scoped `.v-application` bridge for Vuetify buttons and
snackbars. Its selectors should be rechecked whenever upstream theme CSS or
Vuetify classes change. Calendar vendor selectors are scoped through the
existing `MealPlanView` component so theme updates do not alter its events,
slots or drag/drop behavior.

## Goal 03 branding and shell overlap

The new fork-owned layer is limited to `vue3/src/modern-ui/branding/**` and
`vue3/src/modern-ui/components/branding/**`. Higher-risk integration points
are `Tandoor.vue`, `cookbook/templatetags/theming_tags.py`, the Django SPA and
base templates, `cookbook/views/views.py` for the served manifest, and the
preview-image workflow. Upstream changes to those files must be reviewed
against current logo fallbacks, custom-space precedence, exact build metadata,
manifest and service-worker behavior, and the About dialog. The upstream
generated API and PWA contracts are unchanged. Existing custom logos, names,
colors and custom CSS remain higher priority than fork defaults.

No new route was added and no automatic route inventory generator was
introduced. The existing inventory and dynamic plugin route checks remain the
appropriate route-change comparison. Conflict-free Git merges do not prove
that custom branding or attribution still renders correctly; browser tests
remain required.
