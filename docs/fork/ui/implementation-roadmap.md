# Frontend modernization roadmap

This roadmap follows the approved v1.0 specification and keeps the existing
Tandoor application, routes, APIs and domain behavior. It sequences
presentation work; it does not authorize removal of functionality or a
framework rewrite. The canonical spec is
[design-specification.md](design-specification.md).

## Phase 0: baseline and decisions

- Keep the audited route, component, parity, upstream and test inventories
  current against each exact upstream merge SHA.
- Keep the product name and final logo artwork open. Use a neutral working
  label in design artifacts and preserve user/space branding.
- Preserve pre-existing `TANDOOR` and `TANDOOR_DARK` records. Upstream does
  not distinguish an explicit Light selection from its old default; do not
  silently migrate either. A genuinely unset value resolves to System.
- Inter provenance and OFL 1.1 notices are recorded in
  [design-system.md](design-system.md). The deployment-specific URL for a
  running-instance corresponding-source link remains to be determined.
- Establish a disposable Pocket ID OIDC provider and plugin fixture for
  later authentication and extension-point regression work.

## Phase 1: shared theme, tokens and appearance

**Goal 02 implementation:** completed on `feature/goal-02-design-system`,
pending protected integration to `dev/modern-ui`. Vuetify remains the
renderer; the approved semantic palette, Inter 4.1 WOFF2 assets and OFL 1.1
notice, shared geometry/defaults and Light/Dark/System resolver are
implemented. Existing Font Awesome/Vuetify icons and status/action aliases
remain. System is device-local and never sent to the server. An external
early bootstrap aligns the Vue and Django template foundation. Actual
appearance browser tests, visual captures, axe scans, build and backend
validation are recorded in [goal-02-report.md](../goal-02-report.md). The
new-account System default remains constrained by upstream's ambiguous
`TANDOOR` default; existing values are preserved.

## Phase 2: application shell and navigation

Adapt `Tandoor.vue` and `useNavigation.ts` around their existing route and
plugin contributions. Target the spec's desktop sidebar (expanded 232–256 px,
collapsed rail 64–72 px), compact 64 px top bar, four mobile primary routes,
secondary menu and safe-area handling. Use Vuetify breakpoints and intrinsic
layout rather than device detection.

Expose global search, quick create/import, active space and profile actions
where specified. Keep admin/database/food/unit/keyword entries accessible in
secondary or expandable navigation. Preserve plugin drawer, bottom-sheet and
user contributions, role checks, setup/login redirects, space-switch reset,
alerts and print suppression. Diff routes and plugin contributions against
upstream before considering the shell complete.

## Phase 3: discovery and recipe library

Reorder the home presentation to the approved discovery sequence using
existing recipe results and metadata. A featured recipe is selected from
existing discoverable results; do not add a recommendation service or
fabricate rating, time, effort or dietary data. Keep empty-state create/import
actions, tours and optional meal-plan preview. Use a content width up to about
1440 px for discovery and recipe browsing, avoid oversized margins, and keep
the featured image from overwhelming the phone layout. Use actual recipe
photos and an original neutral placeholder when no image exists.

Add comfortable grid (default), compact grid and list to the existing search
page. All views use the same search result set, filters, permissions and API
calls. Normalize old device values (`grid` to comfortable and `table` to
list), and persist the new display preference per device. Test long names,
missing images, filters, private/external markers and menus without hover.
Use the approved subtle card borders and minimal shadows; keep metadata
truthful and omit unavailable values.

## Phase 4: recipe detail, cooking, editor and import

Adapt shared recipe components before duplicating page markup. Use a
side-by-side image/title header on larger screens, image above title on
phones, and a 35–40% ingredient / 60–65% instruction split where space allows.
Keep normal document flow when sticky ingredients would obstruct reading,
print or assistive technology.

Keep one normal recipe view with improved instruction readability and touch
targets. Preserve any upstream cooking-related controls, scaling, units,
fractions, grouped ingredients, checklists, timers, notes, comments, ratings,
history, sharing, properties, print and sanitization. Do not introduce a
separate cooking mode, new calculations or a second recipe data model.

Organize the existing editor into clear sections with visible saved/unsaved
state and predictable validation/save/cancel actions. Improve ingredient-row
density and reorder affordances while preserving all fields and model
contracts. Make URL, file and other existing import sources distinguishable;
keep parsing and transformation logic in existing services.

## Phase 5: meal planning, shopping, cookbooks and pantry

Keep the current calendar and its weekly/monthly logic, categories, recurrence,
drag/drop, copy, integrations and APIs. Explore a day/week mobile agenda only
if adding/editing/moving/serving actions and an accessible non-drag path remain
available. Keep the existing calendar reachable until parity is proven.

Apply store-friendly shopping presentation with large frequent-action targets,
clear completion state, grouped entries, units/quantities, quick add and list
switching. Preserve synchronization, batch state, categories, sharing,
exports and current PWA/offline behavior; do not promise new offline
capabilities.

Use real covers and available metadata for cookbook cards. Keep list options,
sharing and access rules. Present pantry/inventory with a searchable table or
compact mobile cards; keep booking, locations, conversions, expiry, history,
shopping integration and backend stock rules.

## Phase 6: settings, management, authentication and legacy surfaces

Use reusable table, filter, dialog and editor presentation for database,
foods, units, keywords, properties, space settings and administration. Keep
generic model pages, model metadata, batch operations and plugin-provided
components. Preserve Django-owned account, setup, admin, system, error,
invite, PDF and API documentation routes even where they do not become Vue
pages.

Group settings without losing user, space, device, recipe, search, shopping,
meal, localization, API and export settings. Keep sign-in, signup, reset,
provider callbacks, redirects, session semantics and Pocket ID OIDC behavior
unchanged. Add a prominent accessible legal/about surface with exact
applicable license information, unofficial-fork attribution, source revision
and corresponding-source URL after the deployment URL is known.

## Phase 7: parity and release review

For all route-inventory entries, compare the feature-parity matrix, role and
space rules, localization, plugins, PWA, print, empty/loading/error states,
screenshots at all four recorded viewports and both themes, accessibility and
performance against the baseline. Add Pocket ID, plugin and multi-role
fixtures before claiming those paths are covered. Review upstream route,
component, theme, generated-client and dependency diffs against exact SHAs.

For any distributed build, preserve complete licensing notices and make the
corresponding source available for the exact revision. Do not publish images
from this architecture phase. Do not claim WCAG conformance or performance
improvement without applicable measurements.

## Known conflicts and unresolved implementation decisions

- Upstream stores only Light/Dark. A genuinely unset value resolves to System;
  existing `TANDOOR` values remain Light because the schema cannot distinguish
  an explicit choice from the previous default. The `DeviceSettings` System
  override remains per-device.
- `SearchPage` currently persists only `grid`/`table`; three views require a
  compatible local-setting normalization and a third presentation.
- The shell currently has three direct phone tabs; the spec requires four.
  Plugin entries and other routes must remain reachable through existing
  secondary navigation.
- The mobile agenda is conditional on preserving the complete calendar action
  set. Retain the current calendar until tests establish parity.
- The spec asks for an original icon/wordmark but leaves final logo artwork
  and product name unselected. Do not invent either.
- The Inter files and OFL notice are recorded. The source URL for a running
  deployment and trademark clearance remain. Legal questions need qualified
  counsel; this is not a legal opinion.

## Next recommended scope

The design-system and appearance foundation in Phase 1 is complete once its
protected PR and required CI finish. A later goal can implement the
application shell/navigation from Phase 2, starting with upstream route and
plugin parity checks. Keep Phase 3+ page redesign, branding and all other
explicitly excluded Goal 02 work out of this phase. Do not begin it
automatically.

## Cross-phase acceptance gates

- No frontend store, API contract, permission rule or route identity is
  replaced for presentation convenience.
- New upstream routes and plugin contributions remain discoverable.
- Features absent from mockups remain available.
- Keyboard and role flows are tested in the browser, not inferred from
  screenshots.
- Visual, accessibility and performance changes are compared with the
  baseline documented in this directory.
- UI changes remain isolated from upstream-sensitive domain files wherever
  practical, and unavoidable overlap is called out in each PR.
