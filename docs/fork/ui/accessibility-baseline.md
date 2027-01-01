# Accessibility baseline

## Approved acceptance target

The v1.0 specification sets WCAG 2.2 AA as the design target, without claiming
conformance before testing. It requires normal-text contrast of at least
4.5:1, large-text contrast of at least 3:1, and required meaningful control
indicators of at least 3:1 against adjacent surfaces. It also calls for
keyboard traversal and visible focus, semantic headings, accessible names,
dialog focus management, live announcements where appropriate, color-neutral
status/error communication, zoom and text resizing, reduced motion,
touch usability, localization/RTL preservation and no hover-only or
drag-only actions.

The baseline findings below already include serious contrast failures. The
future implementation must address the failures in its scoped UI work and
measure actual rendered states; changing token values alone will not satisfy
the target. This audit leaves the existing UI unchanged and makes no
conformance claim.

## Scope and method

The unchanged frontend was scanned with Playwright Chromium and
`@axe-core/playwright` at 1280 × 900 using the synthetic fixture. The scan
covers the login page, home, recipe library, recipe detail, recipe editor,
meal planner, shopping and cosmetic settings. Findings are a baseline for
future comparison, not a conformance claim. Automated checks do not replace
keyboard, screen-reader, zoom or assistive-technology review.

The latest captured JSON report is written outside Git at
`/tmp/recipes-goal01-browser-accessibility/accessibility-baseline.json` when
run with the command below. Playwright clears its configured output directory
at test startup, so use a separate artifact path for each suite.

```sh
LD_LIBRARY_PATH=/tmp/goal01-browser-deps/usr/lib/x86_64-linux-gnu \
PYTHON=/tmp/goal01-browser-env/bin/python \
UI_ARTIFACT_DIR=/tmp/recipes-goal01-browser-accessibility \
npm --prefix tests/browser run test:accessibility
```

## Observed findings

The scan reported between 4 and 9 axe rules and between 5 and 44 affected
nodes per page:

| Screen | Rules | Nodes |
|---|---:|---:|
| Login | 4 | 5 |
| Home | 8 | 17 |
| Recipe library | 8 | 12 |
| Recipe detail | 7 | 9 |
| Recipe editor | 9 | 16 |
| Meal planner | 7 | 44 |
| Shopping | 8 | 19 |
| Cosmetic settings | 7 | 20 |

Findings include:

- `aria-*` values that do not match valid roles or required ARIA properties.
- Buttons, links or images without an accessible name or text alternative.
- Form controls without associated labels.
- Pages without a level-one heading.
- Serious color-contrast failures.

The number of nodes varies substantially by page; the meal planner had the
largest node count in this sample. Review the machine-readable output for
selectors and axe help links. These findings are pre-existing in the audited
application. This goal does not change application UI or claim WCAG
conformance.

## Manual review checklist

The automated baseline does not provide complete coverage for:

- Keyboard-only traversal and visible focus across menus, dialogs, tables,
  custom editors, calendar and drag/drop controls.
- Dialog focus entry, trapping, restoration and escape behavior.
- Accessible names for icon-only actions and screen-reader announcements for
  loading, saved, error and permission-denied states.
- Heading hierarchy, landmarks and reading order across Vue and Django pages.
- Text, controls and focus contrast in both available themes, including
  space custom CSS and recipe image overlays.
- Touch target sizes and orientation/zoom behavior at mobile breakpoints.
- Horizontal overflow on long recipe titles, translated strings, tables and
  calendar views.
- Reduced motion and animation behavior.
- Required 4.5:1/3:1 contrast pairs and the separate 3:1 non-text indicator
  target across default, hover, pressed, selected, disabled, focus and custom
  space-theme states.

Use the same fixture, browser version, viewport and theme for later
comparisons. Fix findings in scoped implementation work and record new
results; do not lower or suppress the baseline to make counts look better.

## Goal 02 rendered-theme results

The Goal 02 run scanned 15 rendered states at 1280 × 900: login in Light,
plus home, library, recipe detail, recipe editor, meal plan, shopping and
settings in Light and Dark. Axe reported 96 rule occurrences across 200
nodes and nine distinct non-contrast rule IDs. It reported **zero
`color-contrast` nodes** in these captures. Remaining findings include
invalid or incomplete ARIA, unnamed buttons/links/images, missing labels and
missing level-one headings. Those issues were present in upstream pages and
are not treated as resolved by the theme work.

The separate browser check measured actual rendered text and filled status
controls, including the legacy `.bg-*` styles that otherwise override
Vuetify colors:

| Rendered combination | Light | Dark | Target |
|---|---:|---:|---:|
| Representative primary text | 13.69:1 | 15.30:1 | 4.5:1 |
| Filled Save action | 7.34:1 | 7.27:1 | 4.5:1 |
| Updated snackbar | 7.34:1 | 9.10:1 | 4.5:1 |

The palette check also verified the 8 px button and 12 px card radii. These
measurements cover the rendered fixture states only; custom space CSS,
every control state, all locales, keyboard/screen-reader behavior, zoom and
all browser combinations were not exhaustively audited. They do not
establish WCAG 2.2 AA conformance. The machine-readable report is at
`/tmp/recipes-goal02-browser-final3/accessibility-baseline.json`, and
rendered color measurements are at
`/tmp/recipes-goal02-browser-final3/appearance-contrast.json`.

## Goal 03 branded shell comparison

The Goal 03 Chromium/axe capture scanned 16 synthetic application states at
1280 × 900: login, About/legal, home, library, recipe detail and editor, meal
plan, shopping and settings; the authenticated states were captured in Light
and Dark where applicable. The final run found 68 rule occurrences on 174
nodes across six rule IDs: `page-has-heading-one`, `aria-allowed-attr`,
`aria-required-children`, `button-name`, `aria-progressbar-name` and `label`.
It found zero `color-contrast` nodes. The shared card-subtitle opacity change
made the remaining light-theme recipe-detail and editor subtitles readable.
A narrowly scoped disabled file-upload prompt opacity adjustment raised its
light-surface contrast from 1.97:1 to above the 3:1 non-text target while
retaining its disabled affordance. The About/legal surface also had no
contrast finding. This is a scoped automated sample, not a complete audit or
a WCAG conformance claim.

The artifact is `/tmp/recipes-goal03-final4-browser-artifacts/accessibility-baseline.json`.
The 80 visual screenshots from the same run are under
`/tmp/recipes-goal03-final4-browser-artifacts/screenshots/`. Remaining axe
findings are inherited ARIA role/attribute structure, unnamed controls,
missing level-one headings, progress indicators without names and missing
form labels. Pocket ID/OIDC and a production plugin deployment were not part
of this disposable fixture. Manual keyboard, screen-reader, zoom, touch,
locale and custom-space-CSS review remains necessary.
