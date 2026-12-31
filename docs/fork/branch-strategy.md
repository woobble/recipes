# Branch strategy

## Permanent lines

| Branch | Purpose | Integration policy |
| --- | --- | --- |
| `main` | Stable, tested production line and repository default | Pull requests only; require `application`, `docker`, and `workflow-validation`; no force pushes or deletion |
| `dev/modern-ui` | Development and integration line | Pull requests only; require `application`, `docker`, and `workflow-validation`; no force pushes or deletion |

The Goal 00 baseline is upstream release `2.7.12` at `53a109d37087ebc96d10cb2dbcb05b62b338cd30`. Both fork branches were initially created at `b1d483b1b322296969e5083ff0cf447edb841488`, whose parent is the release tag commit. That setup commit adds only the initial sync workflow.

After a protected promotion PR creates a merge commit on `main`, bring that exact `main` history back into `dev/modern-ui` through a protected PR before the next promotion. This keeps strict branch protection's up-to-date requirement satisfied while preserving the merge graph; do not push the permanent branch directly.

## Temporary branches

Use `feature/*` for product work, `fix/*` for corrections, `sync/upstream-<tag>` for a validated stable upstream merge, and `release/*` for release preparation. Merge requests target `dev/modern-ui`, except a reviewed production release pull request, which targets `main`. No workflow pushes an upstream update to `main`.

Upstream development and release branches are accessed from the `upstream` remote. Do not maintain fork copies of those branches. Preserve upstream merge commits and tag names; do not rebase or rewrite imported history.

## Audited branch cleanup

Before cleanup, every listed fork branch had the exact same commit SHA as the identically named upstream branch. At that audit point the fork had no open pull requests. The matching upstream ref preserves the complete history after each fork ref is removed.

| Fork branch | Exact SHA shared with upstream |
| --- | --- |
| `beta` | `c929a85684295b7b6c873571dcf08318477ea7f7` |
| `dependabot/github_actions/actions/setup-python-7` | `f13ada348527ee2ccc578c47c0ded77e15483777` |
| `dependabot/npm_and_yarn/vue3/multi-581aeff57e` | `5472052f7c4c59c55dfef26ee0d568a338df2679` |
| `dependabot/npm_and_yarn/vue3/serialize-javascript-7.1.4` | `466e32d54f9fde11e8f43cff406902e6dec24a54` |
| `dependabot/npm_and_yarn/vue3/types/node-26.6.11` | `79b0e9846ee934425089cbff804c46e1e182f817` |
| `dependabot/npm_and_yarn/vue3/vue-i18n-11.4.22` | `49e1211af142e83c3f426c2cc8ceee6b37222fb5` |
| `dependabot/npm_and_yarn/vue3/vuetify-4.3.5` | `1a962a291381690da3a5a568898567e7b16e7cca` |
| `dependabot/npm_and_yarn/vue3/vueuse/router-15.1.0` | `9ffd3573f0d380b5c51e7f7d66e89e39ea1ed6e2` |
| `dependabot/pip/django-3.2.6` | `15c07658381de49bd270a9f11c04455c8ead8050` |
| `dependabot/pip/django-6.1.2` | `0dfd01fcdb93874458f5f4f0fd9833a9fb0ace06` |
| `dependabot/pip/markdown-3.11.2` | `052d6c0e3a5638846696ddea0d1730886016505e` |
| `dependabot/pip/pillow-13.0.0` | `b93defa16b1346c7df0298d13d499aaf7e09a59d` |
| `dependabot/pip/pytubefix-11.2.1` | `6d28ca14dbc45133284aa4e5ca8ebf0168622cc2` |
| `develop` | `5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924` |
| `develop-fix` | `9b0b9274eb127c681f028f677dab12eedd2d512e` |
| `feature/cooking-machines` | `bc82049f42765d3b9cf2a17aab2be07491f7db9d` |
| `feature/uv` | `b9acf6573aff6d9ad722615fcb53f76cbfa22c42` |
| `gh-pages` | `32f43b58827de30287a669d78704b88d06ad802d` |
| `master` | `53a109d37087ebc96d10cb2dbcb05b62b338cd30` |
| `revert-4289-ollama` | `79b028168b2d87934c79c06700478f6a7032ef91` |
| `revert-4762-fix/cooklog-decimal-servings` | `828360d72c0e3d3976a83842872377096084db9c` |
| `tandoor-1` | `03b8e39917e54d29effb1eaea945e8ca9cc8347c` |

`main` and `dev/modern-ui` were not cleanup candidates. Both were retained because they contain the fork's setup workflow commit. No unique product changes were found on the removed candidates.

After the cleanup audit, Dependabot security updates were enabled. Dependabot opened six pull requests against `main` and created the following unique head branches. Their heads contained dependency updates that were reviewed and superseded by the signed, upstream-compatible Goal 00c changes:

| PR | Head branch | Exact head SHA | Purpose |
| --- | --- | --- | --- |
| #1 | `dependabot/npm_and_yarn/vue3/cross-spawn-7.1.2` | `b12fd4e95759062a335ccbbb460a10068f5bd709` | Security/version update for `cross-spawn` |
| #2 | `dependabot/npm_and_yarn/vue3/multi-7645978d84` | `49f0032ef17b69584801a2f0285574c39013012f` | `@intlify/shared` and `vue-i18n` updates |
| #3 | `dependabot/npm_and_yarn/vue3/terser-5.51.4` | `9985c389adb59ee459dcf4f69b58bfa93b80509b` | `terser` update |
| #4 | `dependabot/npm_and_yarn/vue3/vite-8.4.6` | `8c138283dfe9d6dd626c294df041eccf6c994aa8` | `vite` update |
| #5 | `dependabot/npm_and_yarn/vue3/multi-7c4e6dce03` | `2b651ef66e4d5d872973a21876ee82c613a6964e` | `@intlify/core-base` and `vue-i18n` updates |
| #6 | `dependabot/npm_and_yarn/vue3/multi-6c0a73ff1a` | `29e7f1b09172e1f8783dbdbe17e9fb77c19eeeee` | `brace-expansion` update |

PRs #1–#6 were closed after PR #17 integrated their covered dependency changes and PR #20 promoted them to `main`. Their Dependabot head branches were deleted after confirming that the replacement versions and both lockfiles were present in the protected main history. The consolidated Vue I18n proposals (#2 and #5) were closed together; the Vite 8.4.6 proposal (#4) was superseded by upstream-compatible Vite 8.4.4. No unique work was lost.

PR #7 merged the Goal 00 report and sync workflow authentication correction into `dev/modern-ui`; PR #8 merged the signed baseline backports and PR #9 promoted the tested foundation to `main`. For Goal 00c, PR #17 added the security fixes to `dev/modern-ui`, PR #18 reconciled main history into development, PR #19 corrected the npm `minimatch` lock resolution, PR #20 promoted the security baseline, and PR #21 brought the promotion merge history back to `dev/modern-ui`. Their exact merge SHAs and required check runs are recorded in [the Goal 00c report](goal-00c-report.md). Temporary baseline-comparison refs are retained only until their recorded test evidence is complete, then removed; no product changes from those refs are part of the permanent lines.
