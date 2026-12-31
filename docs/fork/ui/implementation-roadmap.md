# Frontend modernization roadmap

This is a dependency and validation sequence, not a visual design. The
approved design specification file was not in the workspace, so the roadmap
does not assign a brand, logo, token values, screen composition or final page
order. Import the source specification before design-dependent work.

## Phase 0: baseline and specification gate

- Preserve the approved specification verbatim at
  `docs/fork/ui/design-specification.md`.
- Resolve the product name and logo with the user when they are ready; do not
  infer them from the specification's unselected fields.
- Review existing screenshots, accessibility findings, performance data,
  route inventory and feature-parity requirements.
- Establish a controlled fixture and a disposable Pocket ID/OIDC provider
  before authentication-specific changes.

## Phase 1: shared visual foundation

Use the existing Vue/Vuetify runtime. Apply the approved semantic tokens via
Vuetify theme definitions, then global component defaults and typography.
Keep server-backed Tandoor and space branding values compatible. Implement
appearance persistence only after confirming the approved System behavior and
whether the selection is per device or server-backed. Validate theme startup
and flash behavior before styling page-level layouts.

## Phase 2: shell and navigation

Adapt `Tandoor.vue` and `useNavigation.ts` around their current route and
plugin contributions. Preserve route identities, guards, setup redirects,
role conditions, space switching, create/import, global search, user menu,
print suppression and plugin destinations. Review route-inventory diffs
against upstream before fixing the presentation.

## Phase 3: shared recipe presentation

Modernize shared recipe image/card, recipe view, ingredient, step, dialog,
form and status components. Keep scaling, conversions, timers, checklists,
Markdown sanitation, comments, permissions and print behavior in existing
stores/components. Prefer shared component styling over duplicated page
markup.

## Phase 4: feature surfaces

Use the design specification to order discovery/library, recipe editing and
import/export, planning, shopping, books, pantry/inventory, database,
settings, account/admin and legacy Django surfaces. Keep generic model pages,
plugin components, all route inventory entries and backend-owned screens
reachable even when a design mockup omits them.

## Phase 5: parity and release review

For every surface, exercise the feature parity matrix, role matrix,
localization, responsive screenshot set, accessibility checklist, browser
smoke tests, generated API-client diff and performance comparison. Reconcile
upstream changes from exact SHAs, review plugin/theme changes manually and
merge only through protected PRs. Verify corresponding-source and legal
notices before distributing a release.

## Cross-phase acceptance gates

- No frontend store, API contract, permission rule or route identity is
  replaced for presentation convenience.
- New upstream routes and plugin contributions remain discoverable.
- Existing features absent from mockups remain available.
- Keyboard and role flows are tested in the browser, not inferred from
  screenshots.
- Visual, accessibility and performance changes are compared with the
  baseline documented in this directory.
- UI changes remain isolated from upstream-sensitive domain files wherever
  practical, and any unavoidable overlap is called out in the PR.
