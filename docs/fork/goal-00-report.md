# Goal 00 report

## Original audit baseline

The fork `woobble/recipes` was established from upstream Tandoor Recipes release `2.7.12`, tag commit `53a109d37087ebc96d10cb2dbcb05b62b338cd30`. The audited upstream `develop` head was `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`. `origin` points to the fork and `upstream` is fetch-only. Upstream tags remain traceable.

The initial foundation commit was `41b04b77d004e7aa0145cbddbfe7e8d8d89764e8`. The original audit removed 22 inherited branch refs after confirming their exact SHAs matched same-named upstream refs; the complete evidence is in [branch strategy](branch-strategy.md). No unique work was removed. The fork had no GitHub Pages site, and inherited owner-gated workflows were retained without relying on them for fork CI.

## Goal 00 implementation

- Permanent branches are `main` and `dev/modern-ui`. `main` is the repository default.
- Both branches require `application`, `docker`, and `workflow-validation` checks. Force pushes and branch deletion are disabled; the rules are strict and administrator enforcement is enabled. Merged temporary branches are automatically deleted.
- Fork-owned workflows cover fork CI, daily stable release synchronization, upstream `develop` compatibility, and isolated sync self-testing. Upstream release history and tags remain intact.
- The complete upstream licensing terms, attribution, and third-party notices remain in the repository. No paid hosting or commercial distribution was introduced.
- No UI modernization was performed in Goal 00 or Goal 00b.

## Goal 00b resolution

The original 2.7.12 baseline had 40 backend failures. Reviewed fixes from upstream PRs #5002, #5003, and #5004 and a narrow Django 5.2.20 security patch were integrated through PR #8. PR #7's sync authentication and workflow-permission corrections were integrated into `dev/modern-ui`; PR #9 promoted that tested foundation to `main`. Current test evidence and the exact merge SHAs are in [Goal 00b report](goal-00b-report.md), with the individual upstream commit mapping in [upstream backports](upstream-backports.md).

The original failure state and the passing result are documented in [baseline failures](baseline-failures.md). Security findings were refreshed after promotion in [security triage](security-triage.md). The scheduled synchronization workflow is live on `main`; production no-update and isolated authenticated proposal/recovery runs are recorded in [upstream sync](upstream-sync.md).

## Historical limitations superseded

The original Goal 00 report recorded a red backend baseline and an untested authenticated proposal path. Those statements describe the state before Goal 00b and are superseded by the passing protected PRs and workflow runs listed in the Goal 00b report. TypeScript diagnostics remain advisory because the upstream Vue tree has existing diagnostics. Remaining security findings and the production-readiness limitation are described in the current security triage.
