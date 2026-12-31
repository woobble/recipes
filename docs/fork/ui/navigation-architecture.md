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

## Integration strategy for future shell work

The eventual shell should consume the existing route identities and navigation
providers. It should not copy a fixed list into a separate app or hard-code
only the entries visible in a design mockup. A future route should remain
discoverable if it is registered by upstream or a plugin, including routes
without a current core navigation row.

The source extension points to preserve are:

1. Core named route identity and page props in `main.ts`.
2. `TANDOOR_PLUGINS` route and settings-route registration.
3. Plugin drawer, bottom-sheet and user-menu entries.
4. The `DatabasePage` and `SettingsPage` plugin component mounts.
5. Authentication/setup redirect behavior in `Tandoor.vue`.
6. User/space settings and role checks in pages and APIs.
7. Print-mode suppression and space/user logo/color behavior.

The desktop sidebar, collapsed rail, tablet behavior, mobile bottom bar,
secondary navigation, global search, create/import, space selector and user
menu will need to be specified against the approved design document before
implementation. Their future placement is not finalized here.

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
