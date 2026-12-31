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

The permanent branch heads at the code-promotion validation point were `dev/modern-ui` at `b196dc9e1082b606b1c731c737b7173b7cc82b4f` and `main` at `404ad25d3e0562f2b7d7b87094ad738343639b53`. The documentation-only PR that carries this report is tracked separately from those code-promotion SHAs; the final response records the live branch heads after that PR is merged.

## Baseline classification and backports

The controlled source trees each collected 1,352 tests. Upstream `2.7.12` and the original fork baseline each had 40 failures, 1,294 passes, and 18 skips. Audited upstream `develop` had 1,334 passes and the same 18 skips. The 40 failures were classified individually: upstream application regressions, upstream test expectation/fixture corrections, and DST-dependent test behavior. None was fork-specific or left unresolved after the selected upstream fixes. Details and exact test IDs are in [baseline failures](baseline-failures.md).

The signed temporary branch `fix/upstream-2.7.12-baseline` was based on `dev/modern-ui` and merged by protected PR #8. It contains the narrow Django `5.2.20` patch and individual `-S -x` cherry-picks from upstream PRs #5002, #5003, and #5004. Upstream authorship and source trailers are retained. The source commit mapping, the reviewed equivalent behavior that made one PR #5004 cherry-pick empty, and future-release reconciliation policy are in [upstream backports](upstream-backports.md).

Release reconciliation was checked with an actual equivalent pair: upstream PR #5002 commit `195dbebc63f5aaec8821be8dcc591072f228a0ea` and backport `70c774f60f3e086ddabce7ac0451dde82836edf5` share patch ID `899f1fe155f7837b58185aaeaac4a68d89d2a817`, but the upstream SHA is not an ancestor of `dev/modern-ui`. The exact stable tag commit is an ancestor. The workflow's tag-commit ancestry check therefore cannot skip a future release merely because this patch was already backported.

## CI and compatibility validation

- Backport candidate run [52974697659](https://github.com/woobble/recipes/actions/runs/52974697659): 1,334 passed, 18 PostgreSQL-only skips; Django checks, frontend production build, Docker build, and workflow/configuration validation passed.
- PR #8 required checks passed in [52975243395](https://github.com/woobble/recipes/actions/runs/52975243395).
- PR #7 final-head runs [52977185177](https://github.com/woobble/recipes/actions/runs/52977185177) and [52977187220](https://github.com/woobble/recipes/actions/runs/52977187220): application, Docker, and workflow-validation passed.
- PR #9 runs [52978011587](https://github.com/woobble/recipes/actions/runs/52978011587) and [52978101646](https://github.com/woobble/recipes/actions/runs/52978101646): all required checks passed on the promotion head.
- Upstream `develop` compatibility run [52978060116](https://github.com/woobble/recipes/actions/runs/52978060116): temporary merge, frontend install/build, advisory TypeScript pass, Django checks/tests, Docker build, actionlint, and YAML validation passed. It did not push or open a PR.
- Manual production release-sync run [52978866971](https://github.com/woobble/recipes/actions/runs/52978866971), on `main` SHA `404ad25d3e0562f2b7d7b87094ad738343639b53`: detected release `2.7.12` at the exact peeled SHA, found it already ancestral to `dev/modern-ui`, then passed frontend build, Django checks/tests, and non-publishing Docker build. Proposal and CI-dispatch jobs were skipped. No sync branch or sync PR was created; `main` was not changed by synchronization.
- `vue-tsc --build --noEmit` still reports existing upstream diagnostics (about 1,166 diagnostic lines across roughly 94 files). It remains advisory; the production build passes. No UI source or unrelated TypeScript diagnostics were changed.

Before/after collection and the exact 18 PostgreSQL-only skip IDs are in [baseline failures](baseline-failures.md). No unexpected skip or xfail was introduced.

## End-to-end synchronization self-test

The self-test was dispatched from the default `main` branch without creating or changing any official upstream tag:

1. Run [52979348940](https://github.com/woobble/recipes/actions/runs/52979348940) used `simulate_interruption=true` and `keep_fixtures=true`. It detected `2.7.12` and the stable commit, confirmed the no-update ancestry state, detected/aborted a synthetic merge conflict, detected a locally moved base, successfully pushed authenticated test refs, and created test-only [PR #10](https://github.com/woobble/recipes/pull/10) targeting `test/sync-selftest-base`.
2. The exact fixture refs were base `b196dc9e1082b606b1c731c737b7173b7cc82b4f`, source `29ded1521c5f3597c18edabf65bc569f3ab90571`, and candidate `e7b8db87be48b5c91e2e9986e21a1b22c027518b`.
3. Recovery run [52979793827](https://github.com/woobble/recipes/actions/runs/52979793827) reused those refs and PR #10 instead of creating duplicates. It dispatched one Fork CI run, [52979868360](https://github.com/woobble/recipes/actions/runs/52979868360), which passed `application`, `docker`, and `workflow-validation` on the exact candidate SHA.
4. Cleanup verified all three remote SHAs, closed PR #10 at 14:19 UTC, and deleted only those fixture refs. No `test/sync-selftest-*` refs remain.

The test PR's GITHUB_TOKEN-generated `pull_request` events appeared for inherited `Continuous Integration` and `Code scanning - action` workflows (runs 52979464953 and 52979464890). Both had zero jobs and ended as failures when the test PR was closed. The `Fork CI` pull-request trigger only includes `main` and `dev/modern-ui`, so it correctly did not run for a PR targeting the test base. Explicit `workflow_dispatch` did run Fork CI successfully. The production sync workflow uses that explicit dispatch for its candidate PR. These results and token behavior are documented in [upstream sync](upstream-sync.md).

## Temporary branch cleanup

After saving comparison run evidence and confirming there were no open PRs or unique application/UI changes, the three disposable baseline-comparison refs were removed from the fork: `test/baseline-stable-common-deps` (`ead9c6c056ff2b7dd2422aa139e31d3138471075`), `test/baseline-fork-dev-common-deps` (`80611f615bc5d0fa572a507f60216199e256131c`), and `test/baseline-upstream-develop-common-deps` (`b96348d4bb39fbbbb6e3964963328300600456a2`). They contained only CI harness/dependency-alignment comparison commits; their measured results are preserved above. The self-test cleanup separately verified and removed all `test/sync-selftest-*` refs after closing PR #10. Local temporary backport and PR #7 feature refs are ancestors of their protected integration commits and can be removed after documentation integration.

This validates the proposal path with a controlled synthetic fixture. It does not claim that a real new upstream release proposal occurred: stable `2.7.12` was already integrated. Conflict and movement checks used isolated local fixtures; no protected branch was moved to manufacture a race.

## Repository settings and signatures

- Default branch is `main`; automatic deletion of merged branches is enabled.
- `main` and `dev/modern-ui` remain protected with strict required checks `application`, `docker`, and `workflow-validation`; force pushes and deletion are disabled; administrator enforcement is enabled.
- Repository-wide Actions default token permission is `read`. The setting to allow workflow-created/approved PRs is enabled because sync must create PRs. The prepare and validation jobs are read-only; the proposal job alone gets `contents: write` and `pull-requests: write`; only the separate dispatch job gets `actions: write`. No workflow approves or merges a PR.
- `git verify-commit` passed for 24 locally signed commits checked across the foundation, backports, and report/workflow PRs. GitHub's API reports the protected PR merge commits `adcfd3f`, `b196dc9`, and `404ad25` as signed and `verified: true`; local verification lacks GitHub's signing public key.
- PRs #1–#6 are still open and unmerged. Their old statuses are not treated as passing checks; refresh Fork CI on their current base before any security update is merged.

## Security and licensing

The refreshed GitHub Dependabot API `state=open` query returned 40 alert rows across 15 advisories: 4 critical, 16 high, 18 medium, and 2 low. Eleven alert records are fixed, including the Django runtime critical advisory; ten are auto-dismissed. Three auto-dismissed advisories (`parse5`, `glob`, and `semver`) still have affected versions in the Yarn lock, and two auto-dismissed `brace-expansion` findings still match the npm lock. Vite's network-exposed development server and `cross-spawn` on Windows remain the two unique open critical advisories (four alert rows across both lockfiles). Narrow proposed remediations are open in PRs #4 and #1; no dependency PR was merged as part of this stabilization. All six old Dependabot PR heads lack current successful Fork CI, and their npm lockfiles include unrelated root metadata changes, so each needs a scoped lockfile review before merge. The full classification and remaining high/medium/low items are in [security triage](security-triage.md).

The AGPL v3 and Commons Clause v1.0 terms, copyright/attribution notices, and third-party licenses remain intact. No commercial distribution, paid hosting, or production container publishing was introduced.

## Remaining limits

- The no-update path was exercised against the real current stable release. The new-release proposal was exercised with isolated synthetic commits/refs, not an official release.
- Existing TypeScript diagnostics remain advisory.
- Security review is complete, but production readiness is withheld until the applicable Vite and `cross-spawn` critical development risks are resolved or their use is constrained and verified. GitHub now reports the Django alert as fixed.
- Actions-created `pull_request` events may need approval, and inherited upstream workflows may not provide fork checks. The workflow's explicit Fork CI dispatch was verified and passed.
