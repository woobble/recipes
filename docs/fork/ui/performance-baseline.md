# Performance baseline

The approved specification requires equivalent datasets, device profiles and
build configuration for comparisons, and prohibits claiming an improvement
without measurement. The observations below are the recorded comparison
baseline only; they do not imply a performance target or expected gain.

## Controlled build measurement

The production frontend build completed successfully on the audited tree.
Vite processed 1,415 modules in approximately 4.2 seconds in the local
Playwright runner; this is one build observation, not a statistically
controlled benchmark. The build emitted 188 files totaling 6,712,714 bytes:

| Output | File count | Bytes |
|---|---:|---:|
| JavaScript | 148 | 4,964,139 |
| CSS | 23 | 593,741 |
| Font files (`.eot`, `.woff`, `.woff2`, `.ttf`) | 12 | 1,070,776 |
| SVG | 3 | 35,562 |
| JSON manifest | 1 | 48,342 |
| Web manifest | 1 | 154 |

The main JavaScript asset was 2,136,490 bytes and main CSS was 482,663 bytes.
No source-map files were emitted. The PWA worker precached 171 entries
(approximately 5.4 MiB). Build output includes warnings about a chunk over
500 kB, `eval` in `mavon-editor`, a locale dynamic import that cannot be
statically analyzed, Vite config loader compatibility and deprecated PWA
`inlineDynamicImports` configuration. They are baseline observations, not
optimization tasks in this goal.

## Browser observations

Use the synthetic disposable SQLite fixture and local Django runserver with a
production Vite bundle. At 1280 × 900, one first navigation and four warmed
direct navigations were recorded per route, with cache enabled, service
workers blocked and visible content readiness asserted. The warm median uses
the middle two of four samples.

| Page | Warm median to visible fixture content | First navigation request count | First navigation transferred bytes |
|---|---:|---:|---:|
| Home | 479 ms | 32 | 44,369 |
| Recipe library | 376 ms | 33 | 47,892 |
| Recipe detail | 539 ms | 40 | 75,705 |

First navigation DOM-content-loaded/load event timings were 141/168 ms for
home, 139/142 ms for library and 78/92 ms for recipe detail. The
measurement artifact includes every sample and resource type. Timings are
single-machine local observations with a warm browser cache, not network or
population performance estimates.

## Environment and reproduction

Recorded host: Chromium 161.0.8219.4, Node 22.22.1, Linux
`7.0.0-56-generic x64`, Intel Xeon W-2133 (8 logical CPUs), 15 GiB memory.
The fixture has synthetic recipes with and without images, a long title,
ingredient groups, two steps, a cookbook, meal plan, shopping list, pantry,
three roles and two spaces. Database and media are temporary and removed by
the test runner.

```sh
LD_LIBRARY_PATH=/tmp/goal01-browser-deps/usr/lib/x86_64-linux-gnu \
PYTHON=/tmp/goal01-browser-env/bin/python \
UI_ARTIFACT_DIR=/tmp/recipes-goal01-browser-performance \
npm --prefix tests/browser run test:performance
```

Build sizes can be recalculated from `cookbook/static/vue3` after
`cd vue3 && yarn install --frozen-lockfile && yarn build`. The production
bundle's bytes and file grouping should be captured with each later baseline;
do not compare gzip sizes from the terminal output with the raw-byte totals
above.

## Limits

This baseline does not isolate cold-cache behavior, remote database latency,
production proxy/CDN behavior, concurrent users, low-end mobile devices or
image CDN performance. Browser fixture meal-plan dates are relative to the
run date, so screenshots should be compared with the recorded capture time.
No production code was changed to optimize these results.

## Goal 02 design-system comparison

The same disposable SQLite fixture, 1280 × 900 Chromium setup and route
readiness measurement were used after the shared theme and font changes.
This is a single local comparison run, not a population performance claim.

| Page | Warm median to visible fixture content | First navigation request count | First navigation transferred bytes |
|---|---:|---:|---:|
| Home | 423 ms | 34 | 42,244 |
| Recipe library | 383 ms | 35 | 47,303 |
| Recipe detail | 492 ms | 43 | 463,986 |

The detail first-navigation byte count includes the fixture image and
first-use resources; its four warm navigations transferred about 13–14 KB
each. Compared with Goal 01, the first navigation added two requests on home
and library and three on recipe detail. Home and detail warm medians were
lower in this run; library was 7 ms higher. Such small local timing
differences are within the noise of these single-run observations. The
different first-use recipe image transfer also means the detail first-byte
totals should not be read as a same-image comparison.

The final Vite build processed 1,421 modules and took 3.66 seconds of wall
time in one run. Raw main assets were 2,150,000-byte JavaScript and
493,997-byte CSS, compared with Goal 01's 2,136,490 and 482,663 bytes
(increases of 13,510 bytes / 0.63% and 11,334 bytes / 2.35%). Inter's local
regular and italic WOFF2 assets are 352,240 and 387,976 bytes (740,216 total)
and are included in the existing asset pipeline. The build remains free of
source-map output. Existing large-chunk, editor `eval`, locale-import,
Vite-config and PWA deprecation warnings remain; this goal did not broaden
into build optimization.

The full per-route samples and environment are recorded in
`/tmp/recipes-goal02-browser-final3/performance-baseline.json`. The
Goal 01 measurements above remain intact as the historical comparison.

## Goal 03 branding and shell comparison

The Goal 03 production Vite build completed in 4.06 seconds total: 2.81
seconds for 1,430 client modules and 57 ms for the service worker. The raw
main JavaScript asset is 2,162,623 bytes versus 2,150,000 after Goal 02
(+12,623 bytes, 0.59%). Main CSS is 496,020 bytes versus 493,997 (+2,023
bytes, 0.41%). The new shared artwork totals 35,556 bytes across the light,
dark, monochrome, maskable and wordmark SVG/PNG assets. Inter was already
bundled in Goal 02, so this goal adds no font request or runtime dependency.
No additional initial request was measured: at the same three routes the
single run recorded 33 requests for home, 34 for library and 42 for recipe
detail, compared with Goal 02's 34, 35 and 43.

The current first-navigation functional-ready times were 534 ms, 433 ms and
746 ms; four warmed navigations gave medians of 423 ms, 385 ms and 549 ms.
Goal 02 medians were 423 ms, 383 ms and 492 ms. In this one-run local sample,
home was unchanged, library was 2 ms higher and recipe detail 57 ms higher.
These differences are too small and too noisy to support a performance
regression claim. First-transfer byte totals vary with cached and image
resources, so they are not treated as a controlled comparison.

Measurement environment: Playwright Chromium 161.0.8219.4, Node 22.22.2,
Linux `7.0.0-56-generic x64`, 8 reported CPUs and 15 GiB memory; 1280 × 900,
synthetic disposable SQLite fixture, local Django runserver, production
bundle, cache enabled and service workers blocked. The JSON is at
`/tmp/recipes-goal03-final2-browser-artifacts/performance-baseline.json`.
The 80 screenshot suite is under
`/tmp/recipes-goal03-final2-browser-artifacts/screenshots/`. The captured
timings are local reproducibility evidence, not a device-population or
network benchmark.
