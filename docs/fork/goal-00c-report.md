# Goal 00c report — Dependency Security & Lockfile Reconciliation

## Scope and starting state

This work covers dependency security and frontend lockfile reconciliation only. No UI source was modernized and no production image was published.

The repository was refreshed before changes. Starting permanent heads were:

- `main`: `1c1837034b99053809fe54ac426c5c20c9a578b0`
- `dev/modern-ui`: `e8be3231ccc977615c1c81b126b03530ee7885c1`
- Upstream stable release `2.7.12`: `53a109d37087ebc96d10cb2dbcb05b62b338cd30`
- Upstream `develop`: `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`

The stable release was still `2.7.12`. GitHub Dependabot returned 40 open alert rows across 15 unique advisories: 4 critical, 16 high, 18 moderate, and 2 low. The unfiltered alert API contained 11 fixed rows and 10 auto-dismissed rows in addition to the 40 open records. `vue3/yarn.lock` and `vue3/package-lock.json` duplicate many alert rows. Six open Dependabot PRs (#1–#6) all targeted `main`; their old checks were not treated as validation. The repository dependency graph returned 1,166 package entries. Full classification and the pre-change package versions are in [security triage](security-triage.md).

## Changes and provenance

A signed temporary branch `fix/security-critical-dependencies` was based on `dev/modern-ui`. It contains upstream `-S -x` cherry-picks for plugin-vue, Vite, `cross-spawn`, Vue I18n, and Terser, followed by a package-manager-generated lockfile reconciliation. Full source and local commit SHAs are in [upstream backports](upstream-backports.md).

The retained upstream lockfiles were reconciled rather than removed. The npm lock now matches the manifest root and includes the missing `driver.js` resolution. Clean Yarn 1.22.22 frozen installation leaves `yarn.lock` unchanged; clean npm 11.21.3 installation succeeds. The Node 24 frontend manifest is aligned on `@vitejs/plugin-vue 6.1.2`, Vite `8.4.4`, Vue I18n/Intlify `11.4.22`, and Vuetify `3.13.8`; the locks also resolve `cross-spawn 7.1.2`, Terser `5.51.4`, `parse5 8.1.1`, and `semver 6.3.2`. Yarn uses `brace-expansion 2.1.7`/`5.1.6`; npm uses `2.1.8`/`5.1.6`. Both sets are patched.

Vite 8.4.4 emits a 2.14 MB production main asset, above Workbox's default injectManifest limit. A signed fork build-config commit raises only that limit to 3 MiB so the existing app asset stays in the service-worker precache. This change does not alter UI components. A signed Dependabot config change adds the Docker ecosystem for the root Dockerfile. No dependency override was added.

## Validation performed locally

All checks below used clean temporary worktrees or disposable containers. The temporary test worktrees and containers are not permanent repository refs.

- Node `v24.24.0`, npm `11.21.3`, and Yarn `1.22.22`: frozen Yarn installation passed and its lockfile SHA was unchanged.
- Yarn production build passed. npm `ci` and `npm run build` passed.
- Vite development server smoke passed when bound to `127.0.0.1`; `/static/vue3/@vite/client` and the Tandoor frontend entry returned HTTP 200. No vulnerable development server was exposed publicly.
- Production assets contained no `.map` files. Terser `5.51.4` is installed in the lock graph.
- Named interpolation and plural selection passed a Vue I18n smoke. Existing translation and sanitization source was not changed.
- `vue-tsc --build --noEmit` reported the same 1,166 diagnostics across 94 files on the clean `dev/modern-ui` base and candidate. After normalizing temporary worktree paths, there were 0 new and 0 resolved diagnostics. The repository has no frontend test script or browser-test harness.
- Python `3.12.16`, requirements installation, `python manage.py check`, `collectstatic`, and `pip check` passed. `pip check` reported no broken requirements.
- SQLite backend suite: 1,334 passed, 18 PostgreSQL-only skipped, with 1,352 collected.
- PostgreSQL 16 backend suite: 1,352 passed, including all 18 cases skipped by SQLite.
- A non-publishing `linux/amd64` Docker build completed locally as `tandoor-fork-ci:goal00c`. No image was pushed.
- Local actionlint and repository YAML validation passed.
- A clean npm audit reported 0 critical, 0 high, and 4 moderate package paths (`glob`, `minimatch`, `vite-plugin-pwa`, and `workbox-build`). `glob`/`minimatch` remain constrained by Workbox's current declared versions; details and the two runtime advisories without a patched release are in [security triage](security-triage.md).
- After PR #19, a fresh clean Node `24.24.0` / npm `11.21.3` worktree ran `npm ci`, `npm run build`, and `npm audit`. The npm lock now resolves `minimatch@10.2.6`, matching Yarn. The audit again reported 0 critical, 0 high, and 4 moderate package paths; npm's suggested repair requires major changes to `vite-plugin-pwa` and `workbox-build` and was not applied.

Backend authentication and recipe access are covered by the full Django/API suite. The repository does not have a browser automation harness, so this report does not claim a browser login/recipe-navigation test.

## Protected integration and final alert snapshot

Each integration used the required protected checks `application`, `docker`, and `workflow-validation`. Both the push and pull-request Fork CI runs passed for every PR below.

| PR | Purpose | Head/source SHA | Protected merge SHA | Fork CI runs: push / PR |
| --- | --- | --- | --- | --- |
| [#17](https://github.com/woobble/recipes/pull/17) | Upstream dependency fixes, lock reconciliation, PWA precache limit, Dependabot Docker coverage, and baseline documentation into `dev/modern-ui` | `01f9739f0738f7ab85826c128cbeeccd1855981a` | `b2b5d06370f91a297007f4008d63ab72414fab57` | [53016519903](https://github.com/woobble/recipes/actions/runs/53016519903) / [53016527775](https://github.com/woobble/recipes/actions/runs/53016527775) |
| [#18](https://github.com/woobble/recipes/pull/18) | Signed `main` history catch-up into `dev/modern-ui` | `e37ec4a434b57685de35a81c0282fd10c1a05b6b` | `9372ea6fa6b0695b24b00f32a64fd7de10ad637d` | [53017221549](https://github.com/woobble/recipes/actions/runs/53017221549) / [53017226286](https://github.com/woobble/recipes/actions/runs/53017226286) |
| [#19](https://github.com/woobble/recipes/pull/19) | npm `minimatch` lock alignment to Yarn `10.2.6` | `5334ba1038f14cc29820a50a662390ac1dfd4331` | `1437dcbce8cb5acc1aaa82530001b5de5130bbda` | [53018086769](https://github.com/woobble/recipes/actions/runs/53018086769) / [53018093878](https://github.com/woobble/recipes/actions/runs/53018093878) |
| [#20](https://github.com/woobble/recipes/pull/20) | Promote the security baseline to `main` | `1437dcbce8cb5acc1aaa82530001b5de5130bbda` | `13d66347fec031a23f693e22d76d7aeb3a21a7a7` | [53018564142](https://github.com/woobble/recipes/actions/runs/53018564142) / [53018593496](https://github.com/woobble/recipes/actions/runs/53018593496) |
| [#21](https://github.com/woobble/recipes/pull/21) | Signed promotion-history catch-up to `dev/modern-ui` | `340c54813da781ec890eedbb937838ff500af691` | `cfcb32a67618121c5d515da8035192633041e13f` | [53019495408](https://github.com/woobble/recipes/actions/runs/53019495408) / [53019502352](https://github.com/woobble/recipes/actions/runs/53019502352) |

The security-code heads after these integrations were `main` `13d66347fec031a23f693e22d76d7aeb3a21a7a7` and `dev/modern-ui` `cfcb32a67618121c5d515da8035192633041e13f`. These are the application and dependency baseline SHAs before the report-only closeout. The documentation changes do not alter application or build inputs.

After PR #20, GitHub's Dependabot API returned 61 total alert rows: 49 fixed, 10 open, and 2 auto-dismissed. Open rows represent 6 unique advisories: 0 critical, 0 high, 5 moderate, and 1 low. The severity row totals are 8 moderate and 2 low. Both permanent branches contain the same tested security baseline. The six old Dependabot proposals were closed with comments explaining their replacements, and all six redundant remote branches were deleted.

No branch protection or Actions token permission was changed. `main` remains the default. Both permanent branches retain strict `application`, `docker`, and `workflow-validation` checks, admin enforcement, and disabled force-push/deletion settings. Actions token default permissions remain read-only; `can_approve_pull_request_reviews` remains enabled for upstream proposal PR creation. Dependabot security updates and delete-on-merge remain enabled.

## Remaining limits

No applicable critical or high advisory remains unresolved. Moderate/low Workbox `glob`/`minimatch` build findings remain because supported Workbox ranges do not accept the patched major versions. GitHub auto-dismissed GHSA-3g3m-2fjr-6pw4 even though `glob@11.1.0` remains inside its affected range; this was recorded as unresolved rather than counted as fixed. Bleach `6.4.0` and Pillow `13.0.0` have no patched versions in the refreshed records; the affected `bleach.linkify(parse_email=True)` and `PIL.ImageMath` functions are not called in the repository. The `cross-spawn` Windows-specific behavior was not tested on Windows. No image was published, and this work does not declare unconditional production readiness.
