# Goal 00 report

## Baseline audit

- Fork: `woobble/recipes`; upstream: `TandoorRecipes/recipes`.
- Baseline upstream release: `2.7.12`, published 2026-12-23, tag commit `53a109d37087ebc96d10cb2dbcb05b62b338cd30`.
- Initial fork setup commit: `b1d483b1b322296969e5083ff0cf447edb841488`, parented directly on the `2.7.12` tag and shared by `main` and `dev/modern-ui`.
- Initial workflow was reviewed rather than accepted as production-ready. It selected GitHub's `releases/latest` alias instead of explicitly selecting the newest stable release, omitted TypeScript and Docker candidate checks, did not provide a candidate CI dispatch, and failed on the current default Ubuntu runner because `libxmlsec1-openssl` is unavailable there. The revised workflows pin Ubuntu 24.04 for jobs that install this package and cover the missing checks.
- A local `vue-tsc --build --noEmit` run on the unchanged upstream baseline reports existing TypeScript errors across generated models, route typing, and plugin imports. The diagnostic remains visible but advisory so it does not block stable security and bug-fix integration. The production frontend build succeeds.
- Actionlint found pre-existing findings in the inherited upstream `build-docker.yml` and `docs.yml`; those owner-gated upstream workflows were left unchanged. Fork CI lints the three fork-owned workflows and validates Dependabot, MkDocs, Docker Compose, and Kubernetes YAML files.
- The fork had no open pull requests. All 22 inherited branch deletion candidates had exact commit SHA equality with the same-named upstream branch, with no fork-specific commits. Their history remains available through upstream. See [branch strategy](branch-strategy.md) for every branch SHA.
- The fork had no configured Pages site. Its inherited docs deployment workflow is gated to the official `TandoorRecipes` owner. Dependabot remains configured for pip, npm, GitHub Actions, and devcontainers.
- Repository Actions default workflow token permissions were read-only. Branch protections were absent at audit time.

## Implementation

- Set `main` as default and enabled deletion of merged temporary branches.
- Kept `origin` mapped to the fork and `upstream` mapped to the official repository; disabled the local upstream push URL.
- Added daily stable-release sync, weekly upstream-develop compatibility checks, and fork-specific CI for TypeScript diagnostics, frontend build, Django checks/tests, Docker image build, and workflow/config validation.
- Enabled Dependabot security updates in addition to the inherited monthly dependency version update schedule.
- Protected `main` and `dev/modern-ui` against force pushes and deletion, required pull requests and applicable Fork CI checks, and configured the Actions token with least-privilege job permissions.
- Added the requested branch, sync, release, license, and audit documentation.
- No frontend or backend product code was changed.

## Validation and final state

Final commit SHAs, branch cleanup results, and workflow run links are recorded here after the CI workflows and repository settings are applied. The production branch remains on the upstream `2.7.12` application baseline; upstream synchronization targets `dev/modern-ui` only.
