# Frontend modernization roadmap

This roadmap follows the approved v1.0 specification and keeps the existing
Tandoor application, routes, APIs and domain behavior. It sequences
presentation work; it does not authorize removal of functionality or a
framework rewrite. The canonical spec is
[design-specification.md](design-specification.md).

## Phase 0: baseline and decisions

- Keep the audited route, component, parity, upstream and test inventories
  current against each exact upstream merge SHA.
- The name and final artwork were open at the Goal 01/02 baseline. Goal 03's
  owner-approved [branding amendment](branding-amendment.md) now records
  Tandoor / Tandoor Modern and the original mark without changing the v1.0
  specification. Preserve user/space branding.
- Preserve pre-existing `TANDOOR` and `TANDOOR_DARK` records. Upstream does
  not distinguish an explicit Light selection from its old default; do not
  silently migrate either. A genuinely unset value resolves to System.
- Inter provenance and OFL 1.1 notices are recorded in
  [design-system.md](design-system.md). Goal 03 embeds exact source and
  license links when a build receives a verified full SHA. Local builds
  explicitly report unverified provenance; any future distribution still
  needs a no-charge corresponding-source path alongside that distribution.
- Establish a disposable Pocket ID OIDC provider and plugin fixture for
  later authentication and extension-point regression work.

## Phase 1: shared theme, tokens and appearance

**Goal 02 implementation:** completed and integrated through protected PR #28
into `dev/modern-ui`; later report and P01 integration changes are recorded
in the Goal 02 and P01 reports. Vuetify remains the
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
unchanged. Keep the Goal 03 About/legal surface and build provenance accurate
as distribution details evolve. The dialog exposes a source link pinned to
the verified build SHA; local builds identify unverified provenance.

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
- The v1.0 file still says name and artwork were unselected because it is
  preserved verbatim. Goal 03's separate amendment supplies the later
  approved identity. Trademark clearance and upstream permission remain
  unresolved; public distribution must retain unofficial-fork identification.
- Inter files and the OFL notice are recorded. Verified builds expose the
  exact source URL. Equivalent source access must still accompany any future
  distribution channel. Legal questions need qualified counsel; this is not
  a legal opinion.

## Goal 03 result and next scope

Goal 03 establishes the approved Tandoor/Tandoor Modern working identity,
original assets, a modest shared shell foundation, legal/source information,
and preview build provenance. It does not reorganize navigation. The next
recommended scope is Goal 04's responsive navigation foundation, beginning
with current upstream route/plugin parity and custom-space behavior. Do not
start that goal automatically.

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
