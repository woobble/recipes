# Navigation and application shell audit

## Current shell

`vue3/src/apps/tandoor/Tandoor.vue` owns the global authenticated and
unauthenticated app bars, create/import menu, global search trigger, user
avatar/menu, desktop navigation drawer, mobile bottom navigation and
bottom-sheet navigation. The layout also renders hosted/free-tier, space
limit and active-space message banners. Print mode hides app navigation.

At the current Vuetify display breakpoint, authenticated desktop sessions use
the drawer (`lgAndUp`); smaller sessions use three direct bottom-navigation
destinations (home, meal plan, shopping) and a bottom sheet for the other
entries. This is a source fact, not a target design decision.

## How entries are produced

`vue3/src/composables/useNavigation.ts` returns three different navigation
collections:

- `getNavigationDrawer()` starts with the core home, search, meal-plan,
  shopping, import, pantry, books and database entries, then appends each
  enabled plugin's `navigationDrawer` items.
- `getBottomNavigation()` returns the overflow/bottom-sheet entries and then
  appends plugin `bottomNavigation` items. The three persistent mobile tabs
  are currently written directly in `Tandoor.vue`.
- `getUserNavigation()` supplies Settings and Help, adds the Django Admin
  link for a superuser, adds space-switch rows when the user has more than one
  space, and appends plugin `userNavigation` items.

The application registers core and plugin routes in
`vue3/src/apps/tandoor/main.ts`. Plugin modules may also add nested settings
routes, a settings component, a database component and build inputs. Current
tracked source has no plugin module because `vue3/src/plugins` is gitignored;
the extension point is still part of the upstream-compatible architecture.

Navigation entries are not a complete authorization system. The user menu
has a direct superuser condition and the shell hides navigation when signed
out, but most role-specific actions are determined by page/model metadata and
the Django API. Backend permission checks must remain authoritative.

## Approved shell and responsive target

The v1.0 specification selects an expanded/collapsible desktop sidebar, a
compact top bar, a mobile bottom navigation with secondary menu, global search,
quick create/import, active-space selection and user profile. This is a
presentation target for the existing `Tandoor.vue` shell and route system.

| Viewport reference | Target shell |
|---|---|
| 360–599 px | Single-column reading layouts; bottom tabs for Discover, Recipes, Meal Planner and Shopping Lists; remaining entries through the existing secondary/overflow menu; safe-area padding |
| 600–959 px | Two to three recipe columns when text remains legible; use an existing drawer or bottom navigation that preserves all routes |
| 960–1279 px | Collapsible sidebar or 64–72 px rail; two to four recipe columns according to content width |
| 1280 px and above | Expanded sidebar approximately 232–256 px and top bar approximately 64 px; three to five cards when content width supports them |

Use Vuetify layout primitives and breakpoints before adding custom breakpoint
logic. These are reference widths, not device detection rules. On desktop,
group administration, database, food, unit and keyword management under
secondary/expandable sections only if each existing route remains findable.
Keep the top-bar actions accessible in tablet/mobile layouts; theme control
belongs in the user menu.

## Integration strategy for future shell work

The shell should consume existing route identities and navigation providers;
it must not replace them with a fixed mockup-only list. The four mobile
destinations map to existing routes: Discover `/`, Recipes
`/advanced-search`, Meal Planner `/mealplan`, and Shopping Lists `/shopping`.
The current three direct mobile tabs therefore need a fourth Recipes
destination. Promote the existing search/library route into that visual
navigation while retaining the current bottom-sheet destinations and every
plugin `bottomNavigation` contribution.

The desktop sidebar should present core discovery, recipes, meal planning,
shopping, cookbooks, and pantry/inventory, then preserve all additional
upstream and plugin destinations. Use the existing labels and permission
filters. The top bar should expose search, create/import, active space and
profile; preserve alerts, setup flow, context menus and all existing action
callbacks. The new shell is an adapter around these sources, not a second
navigation model.

Preserve these source contracts:

1. Core named route identity and page props in `main.ts`.
2. `TANDOOR_PLUGINS` route and settings-route registration.
3. Plugin drawer, bottom-sheet and user-menu entries, including callbacks.
4. The `DatabasePage` and `SettingsPage` plugin component mounts.
5. Authentication/setup redirect behavior in `Tandoor.vue`.
6. User/space settings and role checks in pages and APIs.
7. Print-mode suppression and space/user logo/color behavior.
8. Mobile overflow, space switching reset/reload and accessible state for a
   collapsed rail.

## Explicit compatibility issues

- The current shell hard-codes three direct mobile tabs; the approved design
  requires four. Add Recipes by promoting the current library route and keep
  its result filters, route/query parameters and mobile overflow behavior.
- Plugin mobile entries currently flow through the secondary bottom sheet.
  Keep that extension surface instead of trying to fit every plugin into four
  fixed tabs.
- Current admin/database/food/unit/keyword entries may be moved into a
  secondary or expandable group, but their existing permission rules and
  destinations remain unchanged. Navigation visibility is not authorization.
- A plugin route with no navigation item must remain reachable through its
  route or plugin UI; the shell must not infer that it is safe to remove.
- Keep logo and navigation colors supplied by user/space preferences. The
  product palette must not erase configured branding.
- Search, import, admin, setup, account and public/share destinations cross
  Vue and Django. Route changes need tests against both shell and server
  entry points.

## Detecting upstream additions

The current router is a single explicit array plus dynamic plugin modules. A
lightweight route diff is useful because upstream can add a route or change a
route name without creating a merge conflict. The inventory JSON records
route name, path, source and plugin extension points. For each upstream sync,
compare the extracted route identity set from both merge parents and review
added, removed and changed records. Also compare `useNavigation.ts` and
plugin manifest fields so that new pages remain reachable.

A future checker should report a diff rather than rewrite the committed
inventory. It must include `/settings` children, route redirects, the Vue
catch-all and deployment-local plugin routes when available. It should not
infer access rights from navigation visibility.

## Regression risks

- `Tandoor.vue` and `useNavigation.ts` overlap with upstream changes in the
  audited `develop` snapshot.
- Plugin entries supply Vue component objects, titles, destinations and
  optional callbacks; new shell wrappers must preserve those bindings.
- The mobile bottom tabs are separate from plugin-provided bottom-sheet items.
- Space switching calls the backend, refreshes the active-space store, clears
  shopping selections and reloads the document.
- Route guards are not centralized. A navigation redesign must not introduce
  a visual-only authorization rule or remove API enforcement.
- Search and create are global actions, but recipe import, settings, admin,
  invite and setup links cross Vue and Django routes.

## Goal 03 shell update

Goal 03 keeps `Tandoor.vue`, `useNavigation.ts`, plugin route registration,
dynamic navigation component rendering, menu callbacks, global search, space
switching, existing mobile tabs and print suppression in place. The About and
legal dialog is a small additional item in the existing authenticated user
menu. It does not replace or filter plugin entries. The public SPA app bar
shows the unofficial-fork label. Expanded sidebar and mobile-navigation
reorganization remain Goal 04 work.
