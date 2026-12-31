# Upstream release synchronization

## Scheduled workflow

`.github/workflows/fork-upstream-sync.yml` runs daily at 04:17 UTC and supports manual dispatch. It reads all upstream release API pages, filters out drafts and prereleases, and selects the published stable release with the latest `published_at` value. It validates the tag name, fetches that exact Git tag, peels it to a commit, and records the tag, commit SHA, and current `dev/modern-ui` base SHA in the workflow summary.

The release is already integrated when its peeled commit is an ancestor of `dev/modern-ui`. In that case the workflow does not create a branch or pull request. Otherwise it attempts a no-fast-forward merge and runs advisory TypeScript diagnostics, the frontend production build, Django checks, backend tests, and a Docker build before creating anything on the fork. The current upstream baseline has `vue-tsc` errors, so that diagnostic is reported but does not block stable updates; the production frontend build remains required. The 2.7.12 backend failures were resolved with reviewed backports from upstream PRs #5002, #5003, and #5004. The backported line now passes the complete 1,352-test collection with 1,334 passed and 18 PostgreSQL-only skips.

If the merge conflicts, the workflow reports the release and base SHAs and lists unresolved paths. It aborts the local merge and exits before pushing a branch or opening a pull request. Resolve the conflict in a temporary `sync/upstream-<tag>` branch and open a reviewed pull request manually, or update the fork's `dev/modern-ui` code and rerun the workflow.

## Branch and pull request behavior

The propose job verifies that `dev/modern-ui` has not moved since validation, fetches the tag again, checks its commit SHA, and reproduces the candidate merge tree. It creates `sync/upstream-<tag>` with a normal merge commit; it never force-pushes. If the branch already exists, the workflow compares its tree and parent SHAs and stops if they differ. It checks all pull request states to avoid duplicate pull requests, reopens an existing closed sync pull request when safe, and does not merge automatically. The pull request targets `dev/modern-ui`; `main` is not changed by this workflow.

On a new pull request, a separate `dispatch-ci` job dispatches `fork-ci.yml` on the candidate branch so the required status checks are attached to the candidate commit. Repeated or recovered executions look for an existing dispatch run and do not create duplicate runs. The validation before branch creation is deliberate; the dispatched run supplies branch-protection checks.

## Token behavior

Repository workflow permissions default to read-only. The GitHub Actions setting that allows workflows to create pull requests is enabled because stable sync must open a proposal. GitHub couples this setting with the capability to submit approving reviews. The workflow code never approves or merges a pull request, and branch protections retain strict required checks and administrator enforcement. The sync prepare job has only read permissions and disables checkout credential persistence. The proposal job receives `contents: write` and `pull-requests: write` to push the candidate and create or reopen its pull request. Its `actions/checkout` step explicitly uses `github.token` and persists credentials only in the proposal job; checkout removes that credential during job cleanup. A separate `dispatch-ci` job receives `actions: write` and `contents: read`; candidate validation receives no write permission.

GitHub documents that `pull_request` events with `opened`, `synchronize`, or `reopened` activity caused by a `GITHUB_TOKEN`-created or updated PR enter an approval-required state, while `workflow_dispatch` events always create a run ([GITHUB_TOKEN event behavior](https://docs.github.com/en/actions/concepts/security/github_token)). The explicit `fork-ci.yml` dispatch attaches required checks to the candidate independently of that approval state. The repository-level setting technically enables approving reviews ([Actions repository settings](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)), but the workflow never submits one; no PAT or app token is used.

## Isolated proposal self-test

`fork-upstream-sync-selftest.yml` is a manual workflow that can be dispatched only from the fork's default `main` branch. It confirms the current non-draft stable release tag and peeled commit, checks the release-ancestry decision against `dev/modern-ui`, and uses local synthetic Git branches to exercise conflict abort and moving-base detection. It does not create an upstream tag or modify `main` or `dev/modern-ui`.

The self-test takes a required `fixture_id`, which must be 1–21 lowercase letters, digits, or hyphens and begin with a letter or digit. For `goal00b-retry`, its proposal job creates `test/sync-selftest-goal00b-retry-base`, `test/sync-selftest-goal00b-retry-source`, and `test/sync-selftest-goal00b-retry-candidate`. It opens one PR from the candidate to the test base, then a job with only `actions: write` dispatches Fork CI. The test waits for `application`, `docker`, and `workflow-validation`. It validates existing refs against their expected parents and tree before reusing them, and checks for an existing PR before opening another. Use the same ID while recovering an interrupted run or repeating validation against the still-open fixture; use a new ID after cleanup has closed the PR and deleted its refs.

To exercise recovery, dispatch once with a new `fixture_id`, `simulate_interruption=true`, and `keep_fixtures=true`. That run creates the isolated candidate PR but intentionally skips CI dispatch. Dispatch again with the same ID, `simulate_interruption=false`, and `keep_fixtures=true`; the recovery run must reuse the refs and PR, dispatch CI, and validate the candidate while keeping the fixture open. Repeat once more with those same inputs; the repeated run should reuse the successful CI run for the same candidate SHA without dispatching a duplicate. Finally, run with the same ID and both booleans false to close the test PR and delete only refs whose SHAs match the verified test outputs. If a run is interrupted, leave its refs for inspection and repeat with the same ID. Never manually retarget the test PR to a permanent branch.

## Recovery and manual synchronization

If a branch moves while a candidate is being validated, no branch is pushed; rerun the workflow against the updated base. If a candidate branch exists with different parents or tree, leave it in place for inspection and use a new version-specific branch only after resolving why it differs. Do not force-push over it.

To synchronize manually:

1. Fetch `upstream` branches and tags and identify the newest non-draft, non-prerelease release.
2. Verify the release tag and peeled commit SHA against the upstream repository.
3. Create `sync/upstream-<tag>` from `origin/dev/modern-ui` and merge the exact tag with `--no-ff`.
4. Run `yarn install --frozen-lockfile`, record `yarn vue-tsc --build --noEmit` diagnostics, then run `yarn build`, `python manage.py check`, `python manage.py collectstatic --noinput`, `pytest`, and a Docker build.
5. Push the branch without force and open a pull request targeting `dev/modern-ui`.
6. Merge only after required Fork CI checks pass and conflicts are resolved. Open a separate reviewed release pull request to `main` when the product release is ready.

The current stable baseline is `2.7.12` at `53a109d37087ebc96d10cb2dbcb05b62b338cd30`.

## Development compatibility check

`upstream-develop-compatibility.yml` runs weekly and on manual dispatch. It fetches the exact upstream `develop` head and attempts an uncommitted merge into `dev/modern-ui`. A conflict or failed build/test is reported. It has read-only permissions and never pushes, opens a pull request, or changes the stable production line.

## Goal 00b production and recovery evidence

The corrected workflow is live on the default `main` after protected PR #12 merged at `76c58c1b9c50ee62112dd8c431d53d92033ed8da`. The latest manual production run [52988147127](https://github.com/woobble/recipes/actions/runs/52988147127) detected stable tag `2.7.12` at `53a109d37087ebc96d10cb2dbcb05b62b338cd30` as an ancestor of `dev/modern-ui` at `3ca223c654d06fcbee0853e603066bccba099804`. Frontend build, Django checks/tests, and non-publishing Docker build passed. Proposal and CI-dispatch jobs were skipped. No `sync/upstream-*` branch or sync PR was created. The earlier no-update run [52978866971](https://github.com/woobble/recipes/actions/runs/52978866971) exercised the same path before the final report promotions.

The first isolated proposal cycle used static fixture refs. Run [52979348940](https://github.com/woobble/recipes/actions/runs/52979348940) created test-only [PR #10](https://github.com/woobble/recipes/pull/10) from `test/sync-selftest-candidate` to `test/sync-selftest-base` after stable detection, conflict-abort testing, local moved-base testing, and authenticated ref pushes. Its base, source, and candidate SHAs were `b196dc9e1082b606b1c731c737b7173b7cc82b4f`, `29ded1521c5f3597c18edabf65bc569f3ab90571`, and `e7b8db87be48b5c91e2e9986e21a1b22c027518b`. Recovery run [52979793827](https://github.com/woobble/recipes/actions/runs/52979793827) reused those refs and PR #10; Fork CI run [52979868360](https://github.com/woobble/recipes/actions/runs/52979868360) passed all three required jobs. Cleanup closed PR #10 and deleted only its verified refs.

After cleanup, repeat run [52983577035](https://github.com/woobble/recipes/actions/runs/52983577035) recreated only synthetic refs but could not reopen closed PR #10 because cleanup had deleted its head ref. GitHub reported `Could not open the pull request` at `gh pr reopen`; no duplicate PR was created. We inspected the refs and removed them. PR #11 then added a required `fixture_id`: retries share one ID and fixture, while a new cycle uses a new ID after cleanup. The corrected workflow also validates the ID before using it in branch names.

The corrected proposal path was then exercised with fixture ID `goal00b-retry` on the default `main` at `76c58c1b9c50ee62112dd8c431d53d92033ed8da`:

- Run [52988184713](https://github.com/woobble/recipes/actions/runs/52988184713) simulated interruption after authenticated pushes and created test-only [PR #14](https://github.com/woobble/recipes/pull/14), targeting `test/sync-selftest-goal00b-retry-base`. Its base, source, and candidate SHAs were `3ca223c654d06fcbee0853e603066bccba099804`, `a2d2aa2d2eb7edc9932bed54c86cfb0939bc9b79`, and `0a5a3df2800f3b3b55f3afa2f3cbdf3981943ab7`.
- Recovery run [52988363023](https://github.com/woobble/recipes/actions/runs/52988363023) reused the same refs and PR #14, dispatched Fork CI once, and waited for `application`, `docker`, and `workflow-validation`. Candidate CI run [52988474613](https://github.com/woobble/recipes/actions/runs/52988474613) passed all three jobs.
- Repeat run [52989079459](https://github.com/woobble/recipes/actions/runs/52989079459) reused PR #14 and the successful CI result for the exact candidate SHA. The candidate had one workflow-dispatch CI run before and after the repeat; no duplicate CI run or PR appeared.
- Cleanup run [52989219430](https://github.com/woobble/recipes/actions/runs/52989219430) reused the candidate, verified all three SHAs, closed PR #14, and removed only the test refs. PR #14 is closed and no `test/sync-selftest-*` refs remain.

Both test PRs targeted isolated `test/*` branches. No official upstream tag was fabricated, no update targeted `main` or `dev/modern-ui`, and no image was published. The test PRs' GITHUB_TOKEN-generated `pull_request` events appeared for inherited `Continuous Integration` and `Code scanning - action` workflows with zero jobs. Fork CI's PR trigger only includes `main` and `dev/modern-ui`; its explicit `workflow_dispatch` ran against the candidate and passed. This confirms why production sync dispatches Fork CI separately.
