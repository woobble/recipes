# Upstream release synchronization

## Scheduled workflow

`.github/workflows/fork-upstream-sync.yml` runs daily at 04:17 UTC and supports manual dispatch. It reads all upstream release API pages, filters out drafts and prereleases, and selects the published stable release with the latest `published_at` value. It validates the tag name, fetches that exact Git tag, peels it to a commit, and records the tag, commit SHA, and current `dev/modern-ui` base SHA in the workflow summary.

The release is already integrated when its peeled commit is an ancestor of `dev/modern-ui`. In that case the workflow does not create a branch or pull request. Otherwise it attempts a no-fast-forward merge and runs advisory TypeScript diagnostics, the frontend production build, Django checks, backend tests, and a Docker build before creating anything on the fork. The current upstream baseline has `vue-tsc` errors, so that diagnostic is reported but does not block stable updates; the production frontend build remains required. Backend tests remain a required gate: the upstream `2.7.12` release baseline currently has failing backend tests, so a candidate with that baseline cannot be proposed until the failures are resolved upstream or in reviewed fork work.

If the merge conflicts, the workflow reports the release and base SHAs and lists unresolved paths. It aborts the local merge and exits before pushing a branch or opening a pull request. Resolve the conflict in a temporary `sync/upstream-<tag>` branch and open a reviewed pull request manually, or update the fork's `dev/modern-ui` code and rerun the workflow.

## Branch and pull request behavior

The propose job verifies that `dev/modern-ui` has not moved since validation, fetches the tag again, checks its commit SHA, and reproduces the candidate merge tree. It creates `sync/upstream-<tag>` with a normal merge commit; it never force-pushes. If the branch already exists, the workflow compares its tree and parent SHAs and stops if they differ. It checks all pull request states to avoid duplicate pull requests, reopens an existing closed sync pull request when safe, and does not merge automatically. The pull request targets `dev/modern-ui`; `main` is not changed by this workflow.

On a new pull request, the workflow dispatches `fork-ci.yml` on the candidate branch so the required status checks are attached to the candidate commit. Repeated or recovered executions look for an existing dispatch run and do not create duplicate runs. The validation before branch creation is deliberate; the dispatched run supplies branch-protection checks.

## Token behavior

Repository workflow permissions default to read-only. The sync prepare job has only read permissions and disables checkout credential persistence. The propose job receives only `contents: write`, `pull-requests: write`, and `actions: write` for publishing the candidate branch, opening or reopening its pull request, and dispatching Fork CI. Its checkout retains the job token so the `git push` to the fork can authenticate; checkout removes that credential during job cleanup.

GitHub documents that pull request events caused by a pull request created with `GITHUB_TOKEN` enter an approval-required state. `workflow_dispatch` events are an exception and always create a run. The explicit `fork-ci.yml` dispatch avoids leaving the sync PR dependent on a maintainer approving a token-created event. The workflow token cannot approve pull requests, and no PAT or app token is required.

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
