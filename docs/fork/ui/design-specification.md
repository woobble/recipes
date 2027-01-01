# Modern recipe manager: UI/UX design specification

**Version:** 1.0  
**Date:** 2026-12-31  
**Repository:** https://github.com/woobble/recipes  
**Upstream:** https://github.com/TandoorRecipes/recipes  
**Status:** Selected design direction and implementation reference; no implementation or Codex goals authorized by this document.

## 1. Product vision

Build a visually independent, modern, recipe-first distribution of Tandoor. Combine the warmth of a premium digital cookbook with the clarity and efficiency of a professional application. Preserve every existing upstream workflow, including less frequently used administrative features, permissions, plugins and integrations. The new interface must remain practical with a large recipe collection and on desktop, tablet and phone.

Priorities, in order:
1. Preserve functionality, data, security and upstream compatibility.
2. Make common cooking, recipe discovery, planning and shopping workflows easier to use.
3. Establish a coherent visual identity across all screens in both themes.
4. Keep presentation changes isolated and maintainable.

Non-goals: a frontend rewrite; a replacement API, authentication system or persistence layer; a separate cooking mode; a new recommendation engine; commercial distribution or paid hosting; a redesign that removes upstream functions.

## 2. Confirmed design decisions

| Topic | Decision |
|---|---|
| Visual direction | Hybrid Modern Culinary and Clean & Neutral |
| Brand | Independent identity with clear Tandoor attribution |
| Logo | Original minimalist icon and wordmark, distinct from official Tandoor artwork |
| Typography | Inter throughout |
| Accent | Sage green |
| Themes | Light, Dark and System; System by default |
| Density | Balanced |
| Desktop navigation | Expanded/collapsible sidebar and compact top bar |
| Mobile navigation | Bottom navigation with secondary menu |
| Homepage | Discovery-first, featured recipe followed by collections |
| Recipe library | Comfortable grid, compact grid and list |
| Recipe cards | Subtle borders, minimal shadows |
| Recipe header | Image alongside recipe title and metadata |
| Recipe details | Split ingredients/instructions on larger screens |
| Cooking | Enhanced standard recipe view, no separate cooking mode |
| Redesign scope | Complete interface and UX modernization, preserving upstream functionality |

The product name and final logo artwork remain unselected. Use a neutral working label such as "Modern recipe manager" or "recipes" only in mockups. Do not treat either as a cleared trademark. The existing repository name stays unchanged.

## 3. Visual identity and theme tokens

Design should use neutral surfaces, subtle dividers, readable text and natural food photography. Use green to indicate primary actions, active navigation, focus and selected states rather than tinting every visible element.

### 3.1 Core semantic colors

| Token | Light | Dark | Purpose |
|---|---|---|---|
| background | #F7F8F5 | #141715 | App canvas |
| surface | #FFFFFF | #1D221E | Cards, dialogs, primary surfaces |
| surface-secondary | #EDF0EB | #272E29 | Secondary surfaces |
| primary | #41694E | #A4CDA9 | Primary actions, active navigation |
| on-primary | #FFFFFF | #19291B | Text/icons on primary fill |
| primary-container | #E5EEE4 | #2A3D2E | Selected and tonal controls |
| on-primary-container | #41694E | #A4CDA9 | Content on selected fill |
| text-primary | #222B24 | #F1F4F1 | Main text |
| text-secondary | #606D63 | #ABB6AC | Secondary and metadata text |
| border-subtle | #E0E6DF | #343D36 | Decorative boundaries |
| border-control | #78867B | #7D8B80 | Necessary control outlines |
| focus-ring | #41694E | #A4CDA9 | Keyboard focus |

Semantic success, info, warning and error roles must remain separate from branding and map to existing Vuetify and Tandoor semantic names. Proposed semantic text colors on normal surfaces: success #27613B / #9DD5A7, info #245C9C / #A9CCF6, warning #85540A / #F5CA79, error #A52D2D / #FFB4AB. The final implementation must validate filled states and on-color pairs too. Preserve existing status/action aliases and map them semantically, not by mechanically replacing every color.

The subtle border is intentionally low contrast and is decorative only. Use the stronger control outline where a boundary is necessary to identify a control. Do not convey error, selection or status by color alone. Validate actual foreground/background pairings, including disabled, hover, pressed, selected and focus states.

### 3.2 Typography

- Inter, locally bundled with its applicable license notices; fallback: system sans-serif.
- Base body: 14–16 px; primary reading text: 16 px; recipe instructions: 16–18 px.
- Metadata and field hints: 12–14 px, without sacrificing readability.
- Main page heading: 28–32 px, 600–700 weight.
- Section heading: 20–24 px, 600 weight.
- Card title: 16–18 px, 600 weight.
- Body line height: approximately 1.5; headings: 1.2–1.35.
- Use sentence case in labels and titles; avoid all-caps except where required.
- Numeric columns and nutrition tables use tabular figures when available.
- Long translated strings and recipe names must wrap, truncate only where essential, and remain discoverable.

### 3.3 Geometry and interaction

| Element | Baseline |
|---|---|
| Spacing scale | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px |
| Default card radius | 12 px |
| Button and field radius | 8 px |
| Dialog radius | 16 px |
| Chips | Pill-shaped or small 6–8 px radius according to role |
| Border | 1 px by default |
| Elevation | Flat cards; light shadows for temporary floating surfaces |
| Desktop content padding | 24–32 px |
| Mobile content padding | 16 px |
| Touch target | Aim for at least 44 × 44 CSS px for frequent touch actions |
| Icon size | 18–24 px in regular controls |
| Motion | 150–250 ms, reduced or disabled for prefers-reduced-motion |
| Images | 4:3 recipe cards; preserve contrast and crop gracefully |

Use the upstream icon system initially. Do not add a competing icon framework merely for visual consistency. Show tooltip or accessible name for icon-only actions. Avoid gradients, glass effects, gratuitous shadows, badges and decorative text. Use photos from actual recipe data; for recipes without an image, use a neutral original placeholder.

### 3.4 Theme behavior

Light, Dark and System are explicit user choices. System follows the OS color-scheme preference and responds to changes while active. Persist the preference through the existing settings mechanism when possible. If the upstream server enum cannot represent System, use an isolated frontend preference and preserve existing server compatibility; do not introduce a database migration solely for appearance.

All surfaces, including dialogs, menus, forms, tooltips, charts, calendar, editor, notifications and authentication, must have coherent themes. Avoid flash of incorrect theme at startup where feasible. Preserve existing space-specific preferences and logos; define product-default fallback without silently overwriting user-selected configuration.

## 4. App shell and responsive behavior

### 4.1 Desktop

Use a permanent left sidebar when sufficient width is available. Suggested expanded width 232–256 px; collapsed rail 64–72 px. Top bar approximately 64 px. Native breakpoints and upstream layout primitives take priority over a custom breakpoint system.

Primary navigation: Discover/Home, Recipes, Meal Planner, Shopping Lists, Cookbooks, Pantry & Inventory. Use upstream labels, routes, permission filters, ordering and plugin-provided entries. Group administration, database, food, unit and keyword management under secondary or expandable sections wherever existing navigation structure supports it. Do not hard-code a reduced navigation list.

Top bar: global search, quick create/import, active space switcher and user profile; theme preference accessible through the user menu. Maintain alerts, setup flows and context menus. Sidebar must collapse without losing accessibility or navigation state.

Suggested max content width: 1440 px for discovery and recipe browsing; management tables and calendars may expand when their content benefits. Avoid oversized empty margins on wide screens.

### 4.2 Tablet and phone

Use a collapsible sidebar, navigation drawer or bottom navigation as appropriate to available width. On phones, primary bottom destinations are Discover, Recipes, Meal Planner and Shopping Lists; additional destinations accessible through the existing menu structure. Ensure safe-area handling and no content obscured by fixed navigation.

Reference responsive targets:
- 360–599 px: single-column reading layouts; two recipe cards only if titles/metadata remain legible.
- 600–959 px: two to three card columns; flexible split layouts if space permits.
- 960–1279 px: sidebar rail or collapsible sidebar; two to four card columns.
- 1280 px and above: full sidebar; three to five card columns depending on content width.

Use intrinsic component and viewport sizing, not device detection. These are reference widths, not a requirement to replace Vuetify breakpoints.

## 5. Screen designs

### 5.1 Discover (homepage)

Purpose: find something to cook quickly, without making the homepage a management dashboard.

Order:
1. Page heading and prominent global recipe search.
2. Featured recipe: high-quality image, title, genuine available metadata and primary open action. Choose from existing discovery results rather than implement a new recommender; cleanly hide or simplify when no suitable recipe exists.
3. Quick and easy recipes, using existing filters/time metadata when supported.
4. Recently added recipes.
5. Favorites or high-rated recipes, according to existing model semantics.
6. Keyword/category collections.
7. Recently cooked recipes and random inspiration where data exists.
8. Today's meal plan as a secondary section, respecting existing display preferences.

Use reusable card components and existing upstream data queries. Do not add fabricated ratings, times, effort labels, dietary categories or statistics. Omit unavailable metadata. Keep product tours, empty-state creation/import actions and relevant upstream sections available. Avoid heavy hero imagery overwhelming mobile screens or blocking immediate discovery.

### 5.2 Recipe library and search

Provide three view modes, all showing the same result set:
- Comfortable grid (default): 4:3 photos, title, time/rating where available, keyword indicators and recipe menu.
- Compact grid: tighter image and text hierarchy, reduced metadata.
- List: thumbnail, title, useful available metadata, context actions; suitable for large collections.

Selection should persist per device when practical. Keep search, filters, sorting, pagination, custom filters, books, keywords, ingredient/on-hand queries and permission constraints intact. Advanced filters belong in a panel or drawer with mobile-friendly controls. Existing active filter state and result counts remain visible where relevant. Support long names, private/external recipe indicators and missing images. Menu actions must not be hidden exclusively on hover.

### 5.3 Recipe details

Header: image alongside title, description (when provided), metadata, keywords/rating and actions. On phone place image above text. Avoid an unnecessarily tall full-width banner on desktop.

Desktop content: ingredients column approximately 35–40%, instructions approximately 60–65%. Use normal document flow and preserve recipe groups/steps. Sticky ingredient sidebar only when it fits the viewport and does not interfere with scrolling, print or accessibility. On narrow screens, stack ingredients above instructions unless the existing user preference requests equivalent alternative behavior.

Keep serving adjustment, units, fractional/decimal settings, ingredient checklists, ingredient grouping, step-associated ingredients, timers, notes, external recipes, ratings, comments, properties/nutrition, activity/cooking history, sharing and printing available wherever upstream supports them. Place frequent actions (edit, meal plan, shopping list, book/save where supported) in accessible positions and overflow actions in a labeled menu.

Do not create a separate dedicated cooking mode. Improve usability of the normal view, including screen-friendly instruction sizing, generous targets and readable timing. Preserve any upstream cooking-related modes/features rather than remove them. Do not introduce new timing or nutritional calculations in the presentation layer.

### 5.4 Recipe editor and import

Preserve the complete editor feature set, including text, images, recipe links, keywords, ingredients, units, grouping, steps and upstream advanced fields. Organize existing capabilities into clear sections with visible saved/unsaved state, contextual validation and predictable save/cancel actions. Improve ingredient-row density, reorder affordances and mobile wrapping without replacing the editor's underlying data model or workflows.

Import: distinguish URL import, file import and other existing sources. Show preview, errors, imported fields and existing transformation options. Retain all import methods and permissions; do not duplicate parsers in the frontend.

### 5.5 Meal planner

Desktop: responsive existing weekly/monthly calendar views, clear day and meal-type sections, recipe thumbnails when available, readable time/serving metadata, distinguish current day and drag-and-drop states. Preserve existing calendar logic, categories, recurrence, automatic planning, editing, import/export and supported integrations.

Mobile: use a convenient day/week agenda representation where achievable with existing data and actions. Make adding, editing, moving, adjusting servings and opening recipes accessible without drag-and-drop. Preserve calendar functionality; do not replace the only existing view if parity cannot be demonstrated.

### 5.6 Shopping lists

Optimize for in-store usage: large touch targets, obvious completion state, grouped ingredients/aisles, readable quantity and unit, quick add, list switcher and easy editing. Keep list synchronization, existing category ordering, permissions, sharing, shopping export and shopping-related settings. Preserve batch/completed-item behaviors and existing offline/PWA behavior; do not promise new offline capabilities unless separately implemented and verified.

### 5.7 Cookbooks and pantry

Cookbooks: visual collection cards with actual covers, count and metadata when available; compact list as appropriate; preserve book sharing, access rules, editing and recipe membership.

Pantry/inventory: functional searchable tables or compact cards on mobile, clear quantities, inventory locations and relevant expiry indicators. Keep booking, conversion, batch edit, history and existing stock rules. Avoid calculating inventory in UI independently of the backend.

### 5.8 Management, settings and authentication

Management screens share reusable tables, filters, pagination, dialogs and editor sections. Preserve batch operations, validation, model relationships, permission behavior and all existing settings. Data-intensive screens may be more compact than recipe browsing.

Settings: group existing preferences into clear navigation sections. Appearance offers Light/Dark/System and existing branding/device preferences; retain localization, accessibility-related options, recipe/search/shopping/meal settings, account, API and space configuration.

Authentication: minimally branded, accessible sign-in, signup and recovery; retain all upstream authentication providers and flows, including Pocket ID OIDC in the user's deployment, session handling, redirects, setup and space selection. Do not alter authentication or authorization logic for aesthetic changes.

### 5.9 Cross-cutting states

Every affected screen needs loading/skeleton, empty, error/retry, permission denied, validation, disabled, selected, focused, offline/unavailable and long-content states as applicable. Preserve original user feedback, confirmation requirements, destructive-action semantics and error handling. Use real sample fixtures in design QA, including large collections, no-image recipes, long translated text, multiple steps, private/external entries, different user/space roles and plugins.

## 6. Accessibility and performance

Target WCAG 2.2 AA for applicable web UI, with no claim of conformance before testing. Normal text contrast at least 4.5:1; large text at least 3:1; meaningful non-text controls/indicators at least 3:1 against adjacent surfaces where required. Decorative borders are not relied upon as the only control identifier.

Requirements:
- Complete keyboard navigation, visible focus, logical tab order and no focus traps outside intended modal behavior.
- Accessible names, semantic headings, dialog focus management, live announcements where appropriate.
- Error/status information communicated beyond color alone.
- Respect reduced motion, browser zoom, text resizing and screen reader behavior.
- Test touch usability on mobile; do not require hover or drag-only interaction.
- Preserve localization and right-to-left support where upstream provides it.
- Reuse existing image optimization/lazy loading and loading strategy; avoid redundant network calls, large dependencies and unnecessary global animations.
- Keep print output usable and free of navigation overlays.

Performance comparisons should use equivalent datasets, device profiles and build configuration. Do not claim performance improvements without measurement.

## 7. Upstream compatibility architecture

Tandoor already uses Vue 3, Vuetify 3, TypeScript, Pinia, Vue Router, Vite, Vue I18n, generated OpenAPI clients and Django. Keep these foundations.

Preferred order of changes:
1. Semantic theme tokens and global Vuetify component defaults.
2. Scoped stable style rules and shared presentation components.
3. Minimal adaptations to upstream templates, retaining all conditions, slots, props and events.
4. New isolated UI-only components where necessary.
5. Functional changes only where essential, separately justified and acceptance-tested.

Proposed organization: an isolated frontend directory such as vue3/src/modern-ui/ containing theme tokens, styles, layout helpers and reusable presentational components. This is an architectural proposal to validate during implementation, not a mandatory new framework or plugin.

Known upstream integration points (paths refer to the current source layout reviewed earlier):
- vue3/src/vuetify.ts
- vue3/src/apps/tandoor/main.ts
- vue3/src/apps/tandoor/Tandoor.vue
- vue3/src/pages/StartPage.vue
- vue3/src/components/display/RecipeCard.vue
- vue3/src/components/display/RecipeView.vue
- vue3/src/components/settings/CosmeticSettings.vue
- vue3/src/types/Plugins.ts

Retain routing, named routes, data stores, API clients, localization, feature flags, plugin navigation, authentication, permission checks, setup flows and product-tour hooks. Never hard-code replacement navigation that excludes future upstream entries. The upstream plugin system is useful for additive functionality, but is not assumed to be a universal component replacement API.

No unnecessary backend changes, database migrations, API changes, generated-client edits, duplicate business logic or UI-framework migration. Preserve PWA/service-worker behavior and build packaging. Keep source changes reviewable and isolated to reduce conflict surfaces.

When upstream updates arrive, verify feature discoverability in the modern shell and run compatibility, build and functional regression tests. An automatically mergeable diff does not guarantee feature parity. Keep the upstream release/commit and independent UI revision traceable in releases and diagnostics. Production releases should be gated on checks, not automatic publication of every upstream commit.

## 8. License, attribution and distribution

The verified repository license is GNU Affero General Public License v3 with Commons Clause License Condition v1.0 stated at the top. Retain both conditions as written and approach the project as source-available rather than describe it as an unrestricted or OSI-approved open-source distribution.

The plan assumes personal self-hosting and free publication of the fork and images, subject to compliance. Do not sell the software or operate a paid service whose value derives entirely or substantially from Tandoor functionality without separate authorization and legal review.

Required compliance measures:
- Preserve the original LICENSE.md, copyright notices, attribution, warranty disclaimers and existing applicable third-party notices.
- Mark modified versions prominently, including relevant dates, and identify the fork as unofficial.
- License covered modifications consistently with the upstream license conditions. Preserve separate third-party licensing where applicable.
- Make the complete corresponding source of distributed builds available, including relevant build scripts and source needed to generate/install/run the covered software as required by the license.
- When distributing Docker/OCI images, provide clear equivalent, no-charge source access from the distribution location and document the exact source tag/commit for each image, including source for covered components as required.
- When users remotely interact with a modified service, provide a prominent, accessible, no-charge link in the running UI to the corresponding source of that version, not simply the moving default branch.
- Provide accessible legal information in the application, including copyright, disclaimer, applicable license, fork status, source revision/link and upstream attribution. Preserve any additional required existing legal notices.
- Use an original logo and distinct name; identify Tandoor descriptively as the upstream project without implying official endorsement.
- Check final name/icon for trademark conflicts before public branding. No explicit usage policy or permission was established in the earlier review. Do not appropriate the official logo or claim formal affiliation.
- Use locally bundled fonts, licensed icons and authorized imagery; record their license notices and provenance. Do not use concept/mockup photos for distribution without verifying rights.
- Keep credentials, deployment secrets and private recipe data out of public release assets and source packages; corresponding source is not a request to publish private data.

AGPL Sections 5, 6 and 13 are central to these measures. An upstream issue discusses a potential conflict between AGPL Section 7 and the Commons Clause. This project will not rely on that ambiguity to remove the Commons Clause. This is a conservative compliance plan, not legal advice or a guarantee of trademark clearance.

References:
- Fork license: https://github.com/woobble/recipes/blob/develop/LICENSE.md
- Upstream license: https://github.com/TandoorRecipes/recipes/blob/develop/LICENSE.md
- Commons Clause: https://commonsclause.com/
- Licensing discussion: https://github.com/TandoorRecipes/recipes/issues/238
- Upstream contribution guidelines: https://docs.tandoor.dev/contribute/guidelines/

Any contribution back to upstream must separately follow its contributor rules, including its stated contributor license agreement requirements.

## 9. Design acceptance criteria

A page is not considered redesigned until:
- It matches the approved theme tokens, typography, spacing and visual direction in both light and dark.
- All existing actions and permission-dependent features remain available and correct; any new presentation mode works with the same data/logic.
- It works at representative desktop, tablet and phone widths without clipping, unintended horizontal scrolling or obscured content.
- Keyboard, touch, localization, focus and contrast checks pass for the affected UI.
- Empty, loading, error and other applicable states are tested.
- Relevant functional tests, type/build checks and visual regression checks pass.
- Existing integrations and API contracts remain unchanged unless an explicitly approved exception is justified.
- Upstream integration points are documented; no copied duplicate implementation of existing business logic.
- License notices, source link and modification attribution are correct for applicable release builds.

Global acceptance also requires smoke tests for login (including supported SSO), space selection, recipe CRUD/search/import, serving scaling, meal planning, shopping, cookbooks, pantry, management, plugins, settings, localization, PWA and print. Compare feature coverage against the selected upstream baseline, not just against the screens featured in mockups.

## 10. Remaining items before production branding

This specification is final as a design reference based on the user's selected preferences. The following are intentionally not presumed resolved:
- Public-facing product name, trademark clearance and final original logo artwork.
- Exact implementation feasibility of additional presentation modes and device-specific preferences, to be assessed against the selected upstream version.
- Final contrast validation for rendered controls, status roles, focus indicators, images and all interaction states.
- Representative design screenshots and regression baselines using real upstream behavior.
- Legal advice if monetization, trademark usage or unusual distribution practices are contemplated.

No Codex goals, GitHub branches, commits, files or repository changes are created by this specification alone.
