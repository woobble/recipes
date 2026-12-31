# Goal 00b report — Baseline Stabilization & Upstream Automation Validation

## Result

The backend baseline was repaired, the fork CI checks pass, the stable foundation was promoted through protected pull requests, and both production no-update and isolated upstream proposal/recovery paths were exercised. Goal 00b made no UI modernization changes and published no Docker image.

The repository is not being declared production-ready: GitHub still lists critical Vite and `cross-spawn` findings for development environments, and the six Dependabot PRs remain open for separate review. Django `5.2.20` is on `main` and GitHub reports the runtime critical advisory as fixed. See [security triage](security-triage.md).

## Exact starting and integration refs

- Starting `main` and `dev/modern-ui`: `41b04b77d004e7aa0145cbddbfe7e8d8d89764e8`.
- Stable upstream tag: `2.7.12` → `53a109d37087ebc96d10cb2dbcb05b62b338cd30`.
- Audited upstream `develop`: `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`.
- PR #8, baseline fixes into `dev/modern-ui`: merge commit `adcfd3f2c8aa7d48f2582a1d8f79d7dafda81df6`; its source branch tip was `32d894f101c60b312da9c202a1b5c4378b8bb414`.
- PR #7, corrected sync workflow into `dev/modern-ui`: head `39da6455c662bc525582d17bcdbb235f02b68f59`; merge commit `b196dc9e1082b606b1c731c737b7173b7cc82b4f`.
- PR #9, stable foundation promoted to `main`: head `b196dc9e1082b606b1c731c737b7173b7cc82b4f`; merge commit `404ad25d3e0562f2b7d7b87094ad738343639b53`.
- PR #11, self-test fixture-cycle hardening and Goal 00b report: merge commit `474f4155ffc16c987d313886051c4e525df2e153`.
- PR #13, protected main history integrated back into dev: merge commit `3ca223c654d06fcbee0853e603066bccba099804`.
- PR #12, updated dev foundation promoted to `main`: merge commit `76c58c1b9c50ee62112dd8c431d53d92033ed8da`.

The final code-promotion heads before the report-only close-out are `dev/modern-ui` at `3ca223c654d06fcbee0853e603066bccba099804` and `main` at `76c58c1b9c50ee62112dd8c431d53d92033ed8da`. The close-out PRs carry this final report and do not change application or UI source; the final response records the live branch heads after those report-only merges.

## Baseline classification and backports

The controlled source trees each collected 1,352 tests. Upstream `2.7.12` and the original fork baseline each had 40 failures, 1,294 passes, and 18 skips. Audited upstream `develop` had 1,334 passes and the same 18 skips. The 40 failures were classified individually: upstream application regressions, upstream test expectation/fixture corrections, and DST-dependent test behavior. None was fork-specific or left unresolved after the selected upstream fixes. Details and exact test IDs are in [baseline failures](baseline-failures.md).

The signed temporary branch `fix/upstream-2.7.12-baseline` was based on `dev/modern-ui` and merged by protected PR #8. It contains the narrow Django `5.2.20` patch and individual `-S -x` cherry-picks from upstream PRs #5002, #5003, and #5004. Upstream authorship and source trailers are retained. The source commit mapping, the reviewed equivalent behavior that made one PR #5004 cherry-pick empty, and future-release reconciliation policy are in [upstream backports](upstream-backports.md).

Release reconciliation was checked with an actual equivalent pair: upstream PR #5002 commit `195dbebc63f5aaec8821be8dcc591072f228a0ea` and backport `70c774f60f3e086ddabce7ac0451dde82836edf5` share patch ID `899f1fe155f7837b58185aaeaac4a68d89d2a817`, but the upstream SHA is not an ancestor of `dev/modern-ui`. The exact stable tag commit is an ancestor. The workflow's tag-commit ancestry check therefore cannot skip a future release merely because this patch was already backported.

## CI and compatibility validation

- Backport candidate run [52974697659](https://github.com/woobble/recipes/actions/runs/52974697659): 1,334 passed, 18 PostgreSQL-only skips; Django checks, frontend production build, Docker build, and workflow/configuration validation passed.
- PR #8 required checks passed in [52975243395](https://github.com/woobble/recipes/actions/runs/52975243395).
- PR #7 final-head runs [52977185177](https://github.com/woobble/recipes/actions/runs/52977185177) and [52977187220](https://github.com/woobble/recipes/actions/runs/52977187220): application, Docker, and workflow-validation passed.
- PR #9 runs [52978011587](https://github.com/woobble/recipes/actions/runs/52978011587) and [52978101646](https://github.com/woobble/recipes/actions/runs/52978101646): all required checks passed on the promotion head.
- PR #11 runs [52986034888](https://github.com/woobble/recipes/actions/runs/52986034888) and [52986041026](https://github.com/woobble/recipes/actions/runs/52986041026): all required checks passed on the final workflow self-test and documentation head.
- PR #13 runs [52986940133](https://github.com/woobble/recipes/actions/runs/52986940133) and [52986958901](https://github.com/woobble/recipes/actions/runs/52986958901): application, Docker, and workflow-validation passed for the history-only promotion catch-up.
- PR #12 runs [52987567402](https://github.com/woobble/recipes/actions/runs/52987567402) and [52987569793](https://github.com/woobble/recipes/actions/runs/52987569793): all required checks passed after dev had been brought up to date with main.
- Upstream `develop` compatibility run [52978060116](https://github.com/woobble/recipes/actions/runs/52978060116): temporary merge, frontend install/build, advisory TypeScript pass, Django checks/tests, Docker build, actionlint, and YAML validation passed. It did not push or open a PR.
- The post-merge `main` Fork CI run [52988128306](https://github.com/woobble/recipes/actions/runs/52988128306) passed `application`, `docker`, and `workflow-validation` on `76c58c1b9c50ee62112dd8c431d53d92033ed8da`.
- Manual production release-sync run [52988147127](https://github.com/woobble/recipes/actions/runs/52988147127), on `main` SHA `76c58c1b9c50ee62112dd8c431d53d92033ed8da`: detected release `2.7.12` at `53a109d37087ebc96d10cb2dbcb05b62b338cd30`, found it ancestral to `dev/modern-ui` at `3ca223c654d06fcbee0853e603066bccba099804`, and passed frontend build, Django checks/tests, and non-publishing Docker build. Proposal and CI-dispatch jobs were skipped. No `sync/upstream-*` branch or sync PR was created; `main` was not changed by synchronization.
- `vue-tsc --build --noEmit` still reports existing upstream diagnostics (about 1,166 diagnostic lines across roughly 94 files). It remains advisory; the production build passes. No UI source or unrelated TypeScript diagnostics were changed.

Before/after collection and the exact 18 PostgreSQL-only skip IDs are in [baseline failures](baseline-failures.md). No unexpected skip or xfail was introduced.

## End-to-end synchronization self-test

The original self-test was dispatched from `main` and successfully exercised one interrupted proposal/recovery cycle. A later repeat after cleanup exposed that its static test ref names were tied to closed PR #10: cleanup had deleted the test PR head ref, so GitHub refused to reopen the closed PR. Run [52983577035](https://github.com/woobble/recipes/actions/runs/52983577035) safely stopped after creating only synthetic fixture refs; it did not create another PR. The fixture commits were inspected and the refs were removed. PR #11 added a required per-cycle `fixture_id`, retaining retry idempotency within a cycle and allowing fresh refs after cleanup.

The corrected self-test was dispatched from the default `main` at `76c58c1b9c50ee62112dd8c431d53d92033ed8da`, without creating or changing any official upstream tag:

1. Run [52988184713](https://github.com/woobble/recipes/actions/runs/52988184713) used fixture ID `goal00b-retry`, `simulate_interruption=true`, and `keep_fixtures=true`. It verified stable `2.7.12`, the exact tag commit, and release ancestry, exercised local conflict-abort and moved-base fixtures, pushed the isolated candidate with the proposal-job token, and created test-only [PR #14](https://github.com/woobble/recipes/pull/14). The PR targeted `test/sync-selftest-goal00b-retry-base`, never a permanent branch.
2. The fixture base, source, and candidate SHAs were `3ca223c654d06fcbee0853e603066bccba099804`, `a2d2aa2d2eb7edc9932bed54c86cfb0939bc9b79`, and `0a5a3df2800f3b3b55f3afa2f3cbdf3981943ab7`.
3. Recovery run [52988363023](https://github.com/woobble/recipes/actions/runs/52988363023) reused those refs and PR #14. It dispatched one Fork CI run, [52988474613](https://github.com/woobble/recipes/actions/runs/52988474613), which passed `application`, `docker`, and `workflow-validation` on the exact candidate SHA.
4. Repeat run [52989079459](https://github.com/woobble/recipes/actions/runs/52989079459) reused PR #14 and the already successful Fork CI run. The candidate branch still had one `workflow_dispatch` Fork CI run; no second run or PR was created.
5. Cleanup run [52989219430](https://github.com/woobble/recipes/actions/runs/52989219430) reused the candidate, verified all three fixture SHAs, closed PR #14, and deleted only those refs. No `test/sync-selftest-*` refs remain.

The test PR's `GITHUB_TOKEN`-generated `pull_request` events also appeared for inherited `Continuous Integration` and `Code scanning - action` workflows (runs [52988273056](https://github.com/woobble/recipes/actions/runs/52988273056) and [52988272990](https://github.com/woobble/recipes/actions/runs/52988272990)); both had zero jobs. The `Fork CI` pull-request trigger only includes `main` and `dev/modern-ui`, so the test PR did not trigger it. The explicit `workflow_dispatch` run completed successfully. The production sync workflow uses that explicit dispatch for its candidate PR.

## Temporary branch cleanup

After saving comparison run evidence and confirming there were no open PRs or unique application/UI changes, the three disposable baseline-comparison refs were removed from the fork: `test/baseline-stable-common-deps` (`ead9c6c056ff2b7dd2422aa139e31d3138471075`), `test/baseline-fork-dev-common-deps` (`80611f615bc5d0fa572a507f60216199e256131c`), and `test/baseline-upstream-develop-common-deps` (`b96348d4bb39fbbbb6e3964963328300600456a2`). They contained only CI harness/dependency-alignment comparison commits; their measured results are preserved above. PR #10 and PR #14 are closed, and all test refs were removed after their SHAs were verified. The temporary backport, PR #7, and main-history branches are represented in protected merge history and can be removed after final documentation integration.

This validates the proposal path with a controlled synthetic fixture. It does not claim that a real new upstream release proposal occurred: stable `2.7.12` was already integrated. Conflict and movement checks used isolated local fixtures; no protected branch was moved to manufacture a race.

## Repository settings and signatures

- Default branch is `main`; automatic deletion of merged branches is enabled.
- `main` and `dev/modern-ui` remain protected with strict required checks `application`, `docker`, and `workflow-validation`; force pushes and deletion are disabled; administrator enforcement is enabled.
- Repository-wide Actions default token permission is `read`. The setting to allow workflow-created/approved PRs is enabled because sync must create PRs. The prepare and validation jobs are read-only; the proposal job alone gets `contents: write` and `pull-requests: write`; only the separate dispatch job gets `actions: write`. No workflow approves or merges a PR.
- Locally created backport, workflow, documentation, and history-preservation commits were signed with the configured SSH key and passed `git verify-commit`. GitHub's API reports protected PR merge commits `adcfd3f`, `b196dc9`, `404ad25`, `474f415`, `3ca223c`, and `76c58c1` as signed and `verified: true`; local verification lacks GitHub's signing public key.
- PRs #1–#6 are still open and unmerged. Their old statuses are not treated as passing checks; refresh Fork CI on their current base before any security update is merged.

## Security and licensing

The refreshed GitHub Dependabot API `state=open` query returned 40 alert rows across 15 advisories: 4 critical, 16 high, 18 medium, and 2 low. Eleven alert records are fixed, including the Django runtime critical advisory; ten are auto-dismissed. Three auto-dismissed advisories (`parse5`, `glob`, and `semver`) still have affected versions in the Yarn lock, and two auto-dismissed `brace-expansion` findings still match the npm lock. Vite's network-exposed development server and `cross-spawn` on Windows remain the two unique open critical advisories (four alert rows across both lockfiles). Narrow proposed remediations are open in PRs #4 and #1; no dependency PR was merged as part of this stabilization. All six old Dependabot PR heads lack current successful Fork CI, and their npm lockfiles include unrelated root metadata changes, so each needs a scoped lockfile review before merge. The full classification and remaining high/medium/low items are in [security triage](security-triage.md).

The AGPL v3 and Commons Clause v1.0 terms, copyright/attribution notices, and third-party licenses remain intact. No commercial distribution, paid hosting, or production container publishing was introduced.

## Remaining limits

- The no-update path was exercised against the real current stable release. The new-release proposal was exercised with isolated synthetic commits/refs, not an official release. Moving-base detection used a temporary local branch fixture and the live proposal guard compares the exact fetched dev SHA; no protected branch was moved to manufacture a race.
- Existing TypeScript diagnostics remain advisory.
- Security review is complete, but production readiness is withheld until the applicable Vite and `cross-spawn` critical development risks are resolved or their use is constrained and verified. GitHub now reports the Django alert as fixed.
- Actions-created `pull_request` events may need approval, and inherited upstream workflows may not provide fork checks. The workflow's explicit Fork CI dispatch was verified and passed.
