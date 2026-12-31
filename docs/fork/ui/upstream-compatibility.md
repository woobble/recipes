# Upstream compatibility strategy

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
before adapting individual upstream pages. Put new fork-owned reusable
presentation code in a small isolated module only after the approved design
specification has been imported; the concrete module shape is still pending
that input.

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

## Remaining limits

The approved design specification was not present in the workspace. The
visual module boundaries, final theme mapping and page-phase order remain
open. The audit and test fixture do not include a deployment's ignored plugin
modules or a dedicated OIDC provider. These items must be supplied or tested
before claiming complete parity.
