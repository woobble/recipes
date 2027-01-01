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

## Goal 02 appearance test update

The Goal 01 results above remain the unchanged-app reference. The current
appearance suite adds checks for:

- Explicit Light/Dark API values, reload persistence and independence from OS
  changes.
- Device-local System selection, supported server enum preservation, reload,
  live OS changes and selected control state.
- Early cached System bootstrap, unrelated local settings preservation,
  genuinely unset server preferences and failed save recovery.
- Switching between synthetic users, Light print output, reduced motion,
  the authenticated legacy Django template, rendered text/action contrast,
  and shared button/card radii.

The existing axe test scans Login plus Home, Library, Recipe Detail, Editor,
Meal Plan, Shopping and Cosmetic Settings under both Light and Dark. It
records axe findings rather than asserting zero violations; the design-system
test asserts representative rendered foreground/background contrast and
shared geometry. This is not a WCAG conformance claim.

The same 74 Goal 01 visual artifacts remain the baseline. Goal 02 adds two
System-mode captures for Settings with emulated Light and Dark OS preferences,
for 76 generated artifacts total. All screenshots and performance JSON remain
outside Git.

The final Goal 02 run completed **17 browser tests with 17 passing**. This
includes the existing visible smoke flows, 15 Light/Dark axe scan states,
appearance selection and persistence, cached first paint, live OS changes,
save failure, account transition, print mode, legacy Django template, reduced
motion, rendered contrast, and the 76-screen capture suite. Artifacts are in
`/tmp/recipes-goal02-browser-final3/`. Representative captures include:

- Light phone home: `screenshots/light/390x844/home.png`
- Dark desktop recipe detail: `screenshots/dark/1280x900/recipe-detail.png`
- System-following dark settings: `screenshots/system/1280x900/settings-system-dark.png`

The final runner used Node `v22.22.2`, Playwright Chromium `161.0.8219.4`,
Linux `7.0.0-56-generic x64`, locale `en-US`, timezone UTC and one worker.
The run used the isolated loopback Django server and synthetic SQLite data;
service workers were blocked. No live credentials, production data or
external identity provider were used. The screenshots are repeatable
artifacts, not committed files.

For this local container, Node 22.22.1 did not satisfy the locked jsdom
engine range, so the pinned Playwright suite was run with Node 22.22.2 and a
temporary Playwright browser shared-library path. The Python browser runner
used the repository-pinned requirements except optional LDAP packages because
`LDAP_AUTH` is false in this isolated test settings module. The test runner
still builds the production Vite output and starts a disposable SQLite Django
fixture on loopback. CI uses its regular pinned setup-node/setup-python and
system packages.

```sh
PATH=/tmp/node-v22.22.2-linux-x64/bin:$PATH \
LD_LIBRARY_PATH=/tmp/goal02-browser-deps/rootfs/usr/lib/x86_64-linux-gnu \
PYTHON=/tmp/goal02-browser-env/bin/python \
UI_ARTIFACT_DIR=/tmp/recipes-goal02-browser-final3 \
npm --prefix tests/browser test

The existing advisory `vue-tsc --build --noEmit` baseline remains nonzero:
both the clean Goal 02 base and candidate produced 1,166 diagnostics in 94
files. Diagnostic counts by source file and TypeScript error code matched;
the apparent changed line locations in the modified app entry and preference
store moved with inserted code. No new diagnostic signature was introduced.
```

## Goal 03 branding coverage

`tests/browser/specs/branding-shell.spec.ts` extends the existing isolated
fixture with default public branding in light/dark System mode, existing
explicit appearance behavior, custom space logo passthrough, About/source
details, search, two-space switching, current mobile navigation availability,
and print suppression. It does not claim production plugin or OIDC coverage.
The accessibility scan also includes the About dialog. The canonical logo
source and deterministic PNG/preview renderer are in the repository; generated
brand and UI screenshots remain artifacts unless explicitly retained as the
small review sheet at `assets/goal-03-branding/branding-overview.png`.

Use the shared browser-library path recorded above to execute the browser
tests in this local container. To test verified provenance, build the frontend
with `VITE_FORK_SOURCE_REVISION` set to the exact committed full SHA,
`VITE_FORK_SOURCE_DATE` set to that commit's UTC committer timestamp, and
`VITE_FORK_UPSTREAM_VERSION` set from a reachable stable release tag. The
About test checks the immutable source link, rendered timestamp and release
label. Without a verified full SHA the UI must state that a local revision is
unverified; without a valid reachable upstream tag, it must not claim an
integrated release.
