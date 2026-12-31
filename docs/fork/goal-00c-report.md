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

Backend authentication and recipe access are covered by the full Django/API suite. The repository does not have a browser automation harness, so this report does not claim a browser login/recipe-navigation test.

## Protected integration evidence

The candidate is ready for its protected pull request to `dev/modern-ui`, followed by protected promotion to `main` and a protected history catch-up to `dev/modern-ui`. PR #17, [fix/deps: resolve frontend critical advisories and reconcile locks](https://github.com/woobble/recipes/pull/17), targets `dev/modern-ui` from `fix/security-critical-dependencies` at `7f391ded0fe8185a25eaa861c26ff85fcd22f46b`. Its Fork CI pull-request run [53015827079](https://github.com/woobble/recipes/actions/runs/53015827079) passed `application`, `docker`, and `workflow-validation`; the matching push run [53015787548](https://github.com/woobble/recipes/actions/runs/53015787548) passed the same checks. PR #17 has not yet been merged. The promotion and history catch-up PRs, their run IDs, final branch heads, post-integration alert counts, and closure of Dependabot PRs #1–#6 are pending. This report must be updated after those protected integrations before Goal 00c is declared complete.

No branch protection or Actions token permission was changed. Current settings remain: `main` as default, strict required checks `application`, `docker`, and `workflow-validation` on both permanent branches, no force pushes or deletion, Actions token default read-only, Dependabot security updates enabled, and deletion of merged temporary branches enabled. The workflow permission to create PRs remains enabled because upstream synchronization requires proposal PR creation; no approval or merge action was added.

## Remaining limits

The candidate has no unresolved applicable critical or high advisory in its audited npm dependency graph. Moderate/low Workbox `glob`/`minimatch` findings remain until an upstream-compatible fix is available. The `cross-spawn` Windows-specific behavior was not tested on Windows. Bleach `6.4.0` and Pillow `13.0.0` have no patched versions in the refreshed alert records; the affected `bleach.linkify(parse_email=True)` and `PIL.ImageMath` paths are not called in this repository. No image was published, and this work does not declare unconditional production readiness.
