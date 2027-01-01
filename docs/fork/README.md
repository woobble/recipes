# Fork foundation

This repository is an independently maintained distribution of Tandoor Recipes. The application remains based on the upstream project and preserves upstream history, tags, licenses, and third-party notices.

The current product baseline is upstream release `2.7.12`, tag commit `53a109d37087ebc96d10cb2dbcb05b62b338cd30`. The initial fork setup commit `b1d483b1b322296969e5083ff0cf447edb841488` is a child of that upstream tag and adds the first fork automation workflow.

## Permanent branches

- `main` is the stable production line and the repository default branch.
- `dev/modern-ui` is the development and integration line.
- `feature/*`, `fix/*`, `sync/upstream-*`, and `release/*` are temporary branches. Merged temporary branches are deleted automatically.

Upstream branches are read through the `upstream` remote. They are not mirrored as permanent fork branches. Official upstream tags remain in the fork and can be compared to their source commits.

## Remotes

```text
origin   https://github.com/woobble/recipes.git
upstream https://github.com/TandoorRecipes/recipes.git (fetch only)
```

The local `upstream` push URL is disabled to prevent accidental writes to the official repository.

## Automation

- `fork-upstream-sync.yml` checks the newest published stable upstream release daily and on manual dispatch. It validates a merge into `dev/modern-ui`, then opens a sync pull request only when the release is not already integrated.
- `fork-ci.yml` checks the frontend, Django backend, Docker image build, and workflow/configuration files. It runs `vue-tsc` as an advisory diagnostic because the current upstream baseline has existing type errors. It does not publish images.
- `preview-image.yml` publishes only validated `dev/modern-ui` commits to the fork's GHCR preview package. Deployment remains manual; see [preview deployment](preview-deployment.md) and the [Goal P01 report](goal-p01-report.md).
- `upstream-develop-compatibility.yml` checks a temporary merge of upstream `develop` weekly. It never pushes or opens a pull request.
- `fork-upstream-sync-selftest.yml` is a manual, isolated check of stable-release detection, merge conflicts, stale-base detection, authenticated proposal creation, candidate CI dispatch, idempotency, and cleanup. It only opens a temporary test PR against a `test/*` branch.

See [branch strategy](branch-strategy.md), [upstream sync](upstream-sync.md), [release process](release-process.md), [dependency management](dependency-management.md), and [security triage](security-triage.md) for operating details. Goal-specific close-out reports are [Goal 00](goal-00-report.md), [Goal 00b](goal-00b-report.md), [Goal 00c](goal-00c-report.md), and [Goal 01](goal-01-report.md). The [frontend modernization baseline](ui/README.md) contains the route, component, parity, regression and compatibility inventories.

## Repository controls

`main` and `dev/modern-ui` require pull requests and strict `application`, `docker`, and `workflow-validation` checks. Force pushes and branch deletion are disabled, administrator enforcement is enabled, and conversations must be resolved. The repository Actions workflow token defaults to read-only permissions. GitHub's setting that allows workflows to create pull requests is enabled for stable sync; only the proposal job receives `contents: write` and `pull-requests: write`, and a separate dispatch job receives `actions: write` only to start candidate CI. No workflow approves or merges pull requests.

The inherited Dependabot manifest remains enabled for version updates, and Dependabot security updates are enabled. Upstream Pages deployment remains owner-gated; the fork has no Pages site configured.
