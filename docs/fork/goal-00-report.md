# Goal 00 report

## Audited baseline

- Fork: `woobble/recipes`; upstream: `TandoorRecipes/recipes`.
- The newest upstream stable release is `2.7.12`, published 2026-12-23. Its tag peels to `53a109d37087ebc96d10cb2dbcb05b62b338cd30`.
- Initial setup commit `b1d483b1b322296969e5083ff0cf447edb841488` is directly on the release tag and adds the first fork sync workflow.
- The audited upstream `develop` head was `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`.
- `origin` points to the fork. `upstream` points to Tandoor and has a disabled push URL. All 206 upstream tags were fetched and remain available locally and on the fork.
- At audit time, the fork had no open pull requests and all 22 inherited branch candidates matched the same-named upstream branch SHA exactly. Their names and SHAs are in [branch strategy](branch-strategy.md); no unique work was removed.
- The fork had no GitHub Pages site. Its inherited Pages workflow is owner-gated. The inherited Dependabot schedule covers pip, npm, GitHub Actions, and devcontainers.
- Actions' default token permissions were read-only and branch protection was absent. The upstream-owned CI, Docker, CodeQL, and Pages workflows remain unchanged; owner-gated jobs do not provide fork CI.

## Changes and repository settings

- Created the stable `main` and development `dev/modern-ui` lines from the upstream 2.7.12 baseline. The signed foundation commit `41b04b77d004e7aa0145cbddbfe7e8d8d89764e8` is on both branches. `git verify-commit` succeeds.
- Set `main` as the default branch and enabled automatic deletion of merged temporary branches.
- Removed the 22 audited refs listed in [branch strategy](branch-strategy.md). The nonpermanent refs remaining at report time are six open Dependabot update heads and `feature/goal-00-report-finalization` in draft PR #7; the Dependabot SHAs and PR numbers are recorded there. Neither `main` nor `dev/modern-ui` has been deleted or force-updated.
- Protected `main` and `dev/modern-ui`: strict required checks are `application`, `docker`, and `workflow-validation`; pull requests are required; stale approvals are dismissed; zero human approvals are required; conversation resolution and administrator enforcement are on; force pushes and deletion are off.
- Repository Actions permissions remain read-only by default and the token cannot approve pull requests. The upstream sync propose job alone receives `contents: write`, `pull-requests: write`, and `actions: write`.
- Enabled Dependabot security updates. It opened six PRs to `main` after the initial branch audit. These branches are unique and remain open for review.
- At the final push, GitHub reported 51 repository vulnerability alerts: 5 critical, 17 high, 26 moderate, and 3 low. Dependabot is enabled, but these alerts remain unresolved and require triage.
- Added daily stable release sync, weekly upstream `develop` compatibility checking, and fork-specific application, Docker, and workflow/configuration CI. No product source code or UI was changed.
- Preserved the upstream AGPL v3 and Commons Clause v1.0 terms, copyright notices, and third-party license files. No commercial distribution, paid hosting, or image publishing was added.

## Validation results

| Check | Result |
| --- | --- |
| Local signature check for `41b04b77d004e7aa0145cbddbfe7e8d8d89764e8` | Passed |
| `git diff --check` | Passed |
| Actionlint on the three fork-owned workflows | Passed |
| Frontend install with Node 24 and frozen Yarn lockfile | Passed |
| Frontend production build | Passed |
| `vue-tsc --build --noEmit` | Reports existing baseline errors; visible but advisory |
| Django `check` and `collectstatic` | Passed in Fork CI |
| Docker image build without publish | Passed in Fork CI |
| Workflow/configuration validation | Passed in Fork CI |
| Upstream `develop` temporary compatibility merge and checks, run [52967242581](https://github.com/woobble/recipes/actions/runs/52967242581) | Passed against `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`; no ref or PR was created |
| Synthetic conflicting Git merge followed by the workflow's abort behavior | Passed; conflict path was reported, merge state aborted, temporary repository clean |

Fork CI runs [52965853011](https://github.com/woobble/recipes/actions/runs/52965853011) (`main`) and [52965853471](https://github.com/woobble/recipes/actions/runs/52965853471) (`dev/modern-ui`) passed Docker and workflow/configuration jobs. Their `application` job failed at backend tests: 40 failed, 1,294 passed, and 18 skipped. The same 2.7.12 baseline test failure appears in the upstream release CI run [51343715341](https://github.com/TandoorRecipes/recipes/actions/runs/51343715341). The current upstream `develop` CI succeeded, and the fork's compatibility run against that commit passed.

The original sync workflow run [52962567208](https://github.com/woobble/recipes/actions/runs/52962567208) exposed an Ubuntu 26.04 package-name failure. The revised workflow pins Ubuntu 24.04. Manual stable-sync runs [52967227764](https://github.com/woobble/recipes/actions/runs/52967227764) and [52967751826](https://github.com/woobble/recipes/actions/runs/52967751826) both detected that `2.7.12` is already integrated and skipped the propose job, so neither created a branch or PR. Both then failed in the manual baseline test step on the same backend test failures. A query confirmed there is no `sync/upstream-*` branch or sync PR.

The current stable release is already integrated, so an actual new-release candidate branch and sync PR could not be exercised end to end. Candidate validation is implemented before branch creation and uses the same checks as Fork CI. The compatibility workflow exercised a clean temporary merge without publishing it. Conflict handling was checked with a synthetic merge in a temporary repository because the current stable release has no conflict to resolve; the conflicting path was reported and `git merge --abort` left that repository clean.

## Remaining limitations

- The proposal job's checkout-auth correction is in signed commit `588e50b0b60c2fd56c771fbf296dc980f61eca26` on draft PR #7. `main` and `dev/modern-ui` remain at `41b04b77d004e7aa0145cbddbfe7e8d8d89764e8`, so their current sync workflow still cannot authenticate its candidate `git push`. The correction is not live until PR #7 can merge.
- The 2.7.12 backend test failures leave the required `application` check red. Branch protection therefore blocks merges to both permanent branches, including the open Dependabot PRs, until tests pass. No failing check was bypassed. The failure should be resolved in a separately reviewed upstream update or targeted fix before Goal 00 can be considered fully green.
- TypeScript diagnostics remain advisory because the unchanged upstream baseline has existing `vue-tsc` errors. The production frontend build passes.
- No newer stable release exists beyond the integrated baseline, so a real stable-release sync PR has not yet been created or tested.
- No changes were made to the official upstream repository.
