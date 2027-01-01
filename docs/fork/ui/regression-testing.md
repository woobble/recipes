# Browser regression testing

This is the unchanged-app baseline to compare against the approved v1.0
reference in [design-specification.md](design-specification.md). The current
captures record upstream Tandoor's existing Tandoor/Tandoor Dark themes; they
are comparison artifacts, not screenshots of the approved sage palette or
redesigned layouts.

## Test harness

The upstream frontend had no browser test runner or frontend test script.
This goal adds isolated Playwright test infrastructure under `tests/browser`
with `@playwright/test` and `@axe-core/playwright` as test-only dependencies.
Neither package is in `vue3/package.json` or the production frontend bundle.
The browser package has its own `package.json` and npm lock.

The runner builds the normal Vite production output, migrates a unique
temporary SQLite database, seeds synthetic users/roles/spaces/recipes and
starts Django bound only to `127.0.0.1:8000`. It removes the database and
temporary media on exit. The test settings disable
account rate limits only inside this disposable test process. No production
database, live account, recipe or identity provider is used.

Fixture data includes recipes with and without images, long title, two steps,
two ingredient groups, different units and servings, keywords, a cookbook,
meal plan, shopping list, pantry, admin/member/guest users and two spaces.
The source is `tests/browser/seed-fixtures.py`.

## Smoke coverage

`smoke.spec.ts` drives visible browser interactions for:

- Login and authenticated application navigation.
- Recipe library and long-title fixture.
- Recipe detail, serving change with scaled ingredient, recipe edit save and
  persisted title after returning to recipe detail.
- Meal planner, shopping list, cookbook, pantry and appearance settings.
- Guest role visibility for space administration controls.
- Logout and unauthenticated navigation after logout.

The current logout endpoint returned HTTP 401 after the UI initiated logout,
while the page transitioned to login and authenticated navigation disappeared
after reload. The test accepts 200 or 401 and asserts the resulting UI. This
is recorded as an existing protocol observation for follow-up, not silently
treated as proof that the endpoint's status is expected by every client.

Pocket ID compatibility is a required future integration, but this isolated
fixture has no dedicated OIDC test identity provider. The local browser smoke
does not validate any SSO redirect or callback. Add a dedicated disposable
provider fixture before changing authentication UX.

## Current commands

```sh
cd tests/browser
npm ci
```

The harness needs Python dependencies from the repository's pinned backend
requirements and Node/corepack. In the current container the supplied
temporary Python environment and browser shared-library path were:

```sh
LD_LIBRARY_PATH=/tmp/goal01-browser-deps/usr/lib/x86_64-linux-gnu \
PYTHON=/tmp/goal01-browser-env/bin/python \
UI_ARTIFACT_DIR=/tmp/recipes-goal01-browser-smoke \
npm --prefix tests/browser run test:smoke
```

Run the accessibility, visual and performance suites with separate
`UI_ARTIFACT_DIR` values so Playwright does not clear a previous suite's
output. Use `npm --prefix tests/browser run test:accessibility`,
`capture:baseline` or `test:performance` respectively. The visual suite
captures home, library, detail, editor, meal plan, shopping, settings and
authentication at 390 × 844, 768 × 1024, 1280 × 900 and 1920 × 1080 in each
existing theme. It also captures loading, zero-results, not-found, no-groups
and offline states at 1280 × 900 in both themes, for 74 screenshots total.
Future captures must keep the same fixture/viewport settings while adding
checks for the spec's System mode, four-destination phone navigation, three
library modes, long translated content, mobile planner actions and expanded
accessibility states.
Screenshots and raw metric JSON stay under `/tmp`; do not commit generated
artifacts.

Playwright pins locale `en-US`, timezone UTC, Chromium and one worker. Service
workers are blocked to keep screenshot and navigation results repeatable;
this means offline/PWA behavior is not covered. The fixture's meal-plan date
is one day after the test runner's UTC date, so the content remains visible
but screenshot labels vary by capture date.

## Results and gaps

- Smoke: 5 browser tests; covers core logged-in flows and one role visibility
  condition, not every route or permission combination.
- Visual baseline: 74 screenshots captured outside Git at the four requested
  viewport sizes and both existing themes for the main screens, plus loading,
  empty search, not-found, no-groups and offline at 1280 × 900.
- Accessibility: axe scans of eight representative screens; see
  [accessibility baseline](accessibility-baseline.md). No conformance claim.
- Performance: five samples per route on home, library and detail; see
  [performance baseline](performance-baseline.md).
- Backend: the full Django suite passed 1,334 tests and skipped 18 explicit
  PostgreSQL-only cases in this environment. No PostgreSQL service was
  available for those cases.
- TypeScript: `vue-tsc` still exits nonzero with 1,166 diagnostics in 94
  files, matching the Goal 00c baseline. No broad type cleanup was attempted.

Future tests still needed include isolated Pocket ID OIDC, invite acceptance,
space switching/data isolation, public/shared/private recipes, recipe
creation persistence and deletion, import/export uploads, timer/checklist,
calendar drag/drop, multi-user shopping synchronization, localization/RTL,
PWA/offline/update, print/PDF and the full role matrix over administration,
settings and plugin routes.
