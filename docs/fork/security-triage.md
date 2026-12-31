# Security triage — Goal 00c

## Starting snapshot

The starting snapshot was taken on 2026-12-31 from `main` at `1c1837034b99053809fe54ac426c5c20c9a578b0` and `dev/modern-ui` at `e8be3231ccc977615c1c81b126b03530ee7885c1`. The newest published stable upstream release remained `2.7.12` at `53a109d37087ebc96d10cb2dbcb05b62b338cd30`; upstream `develop` was `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`.

The GitHub Dependabot API returned 40 open alert rows across 15 unique GHSA advisories. Alert rows include duplicate records for `vue3/yarn.lock` and `vue3/package-lock.json`.

| Severity | Open rows | Unique advisories | Main affected components |
| --- | ---: | ---: | --- |
| Critical | 4 | 2 | Vite, `cross-spawn` |
| High | 16 | 4 | Vue I18n/Intlify, `cross-spawn` |
| Moderate | 18 | 8 | Vue I18n/Intlify, Terser, `brace-expansion`, `glob`, `minimatch`, Bleach, Pillow |
| Low | 2 | 1 | `glob` |
| **Total** | **40** | **15** | |

The unfiltered endpoint contained 61 alert rows: 11 fixed, 40 open, and 10 auto-dismissed. Auto-dismissal was not treated as proof that an installed version is safe. The GitHub dependency graph/SBOM endpoint returned 1,166 package entries. The six open Dependabot proposals at the start were PRs #1 through #6, all targeting `main`; their heads were stale and did not have current Fork CI results.

## Remediation and lockfile evidence

The baseline npm lock did not match the manifest: its root metadata omitted `driver.js`, declared Vuetify `^3.13.7` instead of `^3.13.8`, and declared TypeScript `^7.0.2` instead of `^6.0.3`. Its resolved `driver.js` entry was missing. A clean `npm ci` therefore failed before the reconciliation. Both lockfiles are retained because upstream also tracks both and both are dependency-graph alert surfaces.

| Package | Starting installed version(s) | Candidate installed version(s) | Scope and dependency path | Action and evidence |
| --- | --- | --- | --- | --- |
| Vite | `8.3.5` in both locks | `8.4.4` in both locks | Direct development dependency; Vite development server and build tool | Fixed above the advisory threshold `8.3.7`. Matches upstream `develop` and upstream PR #5008. Vite 8.4's Rolldown build emits a 2.14 MB main asset, so `injectManifest.maximumFileSizeToCacheInBytes` is set to 3 MiB to keep that asset in the service-worker precache. Loopback-only dev-server smoke and both production builds passed. |
| `@vitejs/plugin-vue` | `6.0.10` | `6.1.2` | Direct development dependency; Vue SFC compilation | Upstream PR #4974. Frontend install and production build passed. |
| `cross-spawn` | `7.0.6` | `7.1.2` | Transitive development dependency through `glob`/`foreground-child` in the npm graph; the Yarn lock has one resolved `7.1.2` entry | Upstream PR #4987 resolves GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, and GHSA-w3gc-668g-rf8f. Linux build and backend CI ran; Windows behavior was not tested. No direct dependency was added. |
| `vue-i18n`, `@intlify/core-base`, `@intlify/shared` | `11.4.16` | `11.4.22` | Direct runtime `vue-i18n`; two transitive runtime packages | Upstream PR #5035 resolves the two high advisories and the related moderate advisory. Named interpolation and plural selection passed a Vue I18n smoke check. No translation, Markdown, HTML, or authorization code was changed. |
| Terser | Yarn `5.51.2`; npm `5.48.0` | `5.51.4` in both locks | Transitive development dependency used by frontend tooling | Upstream PR #4993; fixed version is `5.51.3`. The production build passed and emitted no `.map` files. |
| `parse5` | `8.0.1` | `8.1.1` | Transitive development dependency through `jsdom` and `@types/jsdom` | Lock-only patch update resolves the auto-dismissed advisory; package-manager-generated metadata is retained. |
| `semver` | `6.3.1` | `6.3.2` | Transitive development dependency through Babel/Workbox build tooling | Lock-only patch update resolves the auto-dismissed advisory. |
| `brace-expansion` | Yarn `2.1.7`, `5.0.12`; npm `2.1.4`, `5.0.9` | Yarn `2.1.7`, `5.1.6`; npm `2.1.8`, `5.1.6` | Transitive development dependencies through `filelist` and Workbox tooling | Reconciled with Yarn and npm; every installed copy is at or above the advisory fix. Yarn frozen install stays at `2.1.7`; npm resolves `2.1.8`. No direct dependency or override was added. |
| `glob` | `11.1.0` | `11.1.0` | Development/build tooling through `workbox-build` and `vite-plugin-pwa` | Remains in GHSA-3g3m-2fjr-6pw4, GHSA-ph72-6qx5-m2gq, and GHSA-w4g8-mp59-hhc3 ranges. The supported upstream Workbox version requires `glob ^11.0.1`; available patched `glob` versions are major 13/15. The affected code runs during local asset discovery in the build, not in the Django runtime, and its patterns are repository build configuration rather than user input. Do not force a major override. |
| `minimatch` | `10.2.5`, plus unaffected nested `5.1.9` | `10.2.6` in both locks, plus unaffected nested `5.1.9` | Development/build dependency under `glob`; `filelist` also has `minimatch@5.1.9` | The npm lock was regenerated with npm 11.21.3 to match Yarn's `10.2.6` resolution. GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4 list fixes in `11.x`. Moving Workbox's `glob@11` dependency to `minimatch@11` is outside its declared compatible range; no global override was added. The `5.1.9` copy is outside both affected ranges. |
| Bleach | `6.4.0` | `6.4.0` | Direct runtime dependency; application calls `bleach.clean()` for rendered content | GHSA-g75f-g53v-794x has no patched version. Its affected path requires `bleach.linkify(parse_email=True)`; no `linkify` or `parse_email=True` call exists in the repository. Existing `bleach.clean()` sanitization remains and was not weakened. |
| Pillow | `13.0.0` | `13.0.0` | Direct runtime dependency; image loading, orientation, resize, and metadata processing are used | GHSA-rr9w-vmjp-9cg9 has no patched version. The affected operation is `PIL.ImageMath` integer division/modulo; no `ImageMath` import or call exists. Existing image processing remains unchanged. |

A clean npm 11.21.3 install and audit on Node 24 reported zero critical and zero high issues, plus four moderate package paths: `glob`, `minimatch`, `vite-plugin-pwa`, and `workbox-build`. The last two reach the same Workbox/glob build dependency path. npm's proposed audit fix changes `vite-plugin-pwa` to `1.1.0` and `workbox-build` to `7.3.0`, both major downgrades; it was not applied. The retained Workbox versions are the upstream-supported versions and these findings are development/build tooling, not application runtime dependencies.

## Existing Dependabot proposals

| PR | Starting proposal | Disposition |
| --- | --- | --- |
| #1 | `cross-spawn` `7.1.2` | Closed as superseded by upstream PR #4987's signed cherry-pick in PR #17; both locks contain `7.1.2`, and PR #17 plus promotion PR #20 passed required checks. Dependabot branch deleted. |
| #2 | Vue I18n/Intlify update | Closed and consolidated with #5 at the smaller upstream-supported security fix `11.4.22` in PR #17. Dependabot branch deleted. |
| #3 | Terser `5.51.4` | Closed as superseded by upstream PR #4993's signed cherry-pick in PR #17; production asset/source-map checks passed. Dependabot branch deleted. |
| #4 | Vite `8.4.6` | Closed as superseded by upstream PR #5008's `8.4.4` in PR #17. The chosen version matches upstream `develop`, exceeds the patched threshold, and passed the frontend build with the required PWA precache limit. Dependabot branch deleted. |
| #5 | Overlapping Vue I18n/Intlify update | Closed and consolidated with #2 at upstream `11.4.22` in PR #17. Dependabot branch deleted. |
| #6 | `brace-expansion` lock update | Closed as superseded by reconciled locks in PR #17: Yarn resolves `2.1.7`/`5.1.6`, npm resolves `2.1.8`/`5.1.6`; all copies are patched. Dependabot branch deleted. |

## Refreshed default-branch alert state

After PR #20 promoted the security baseline to `main`, the Dependabot API returned 61 total rows: 49 fixed, 10 open, and 2 auto-dismissed. The 10 open rows represent 6 unique advisories: 0 critical, 0 high, 8 moderate rows across 5 advisories, and 2 low rows for one advisory. The duplicate rows are the retained Yarn and npm lockfiles. No alert was manually dismissed to reduce the count.

The remaining open rows are GHSA-ph72-6qx5-m2gq and GHSA-w4g8-mp59-hhc3 for `glob@11.1.0`; GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4 for `minimatch@10.2.6`; GHSA-g75f-g53v-794x for Bleach `6.4.0`; and GHSA-rr9w-vmjp-9cg9 for Pillow `13.0.0`. The application-specific Bleach and Pillow affected operations remain unused as described in the table above. The npm audit also reports the older glob GHSA-3g3m-2fjr-6pw4 as auto-dismissed in both lockfiles even though `glob@11.1.0` remains inside its published affected range (`>=9.0.0, <13.0.7`). That advisory is not counted as resolved: the affected glob code is reachable only from Workbox build tooling, while the app runtime has no glob dependency. The package-manager audit confirms the build chain remains moderate-only.

GitHub marks the previously vulnerable `parse5` and `semver` rows fixed at `8.1.1` and `6.3.2`; the `brace-expansion` advisories are fixed at `2.1.7`/`2.1.8` and `5.1.6`. These states match the installed lockfile versions. Exact rows and PR integration evidence are in [the Goal 00c report](goal-00c-report.md).

## Remaining limits

No applicable critical or high advisory remains in either permanent branch. Moderate and low advisories remain for Workbox's `glob`/`minimatch` build dependencies; upstream's supported Workbox range does not accept the patched major versions, and the affected paths are confined to the frontend build. Bleach/Pillow have no published patched version in the refreshed alert records, but their advisory-specific functions are not called. The `cross-spawn` Windows-specific behavior was not exercised on Windows. The repository has no frontend test script or browser-test harness; full Django/API tests, production builds, a loopback Vite server smoke, and targeted translation checks were run. This assessment is not an unconditional production-readiness declaration.
