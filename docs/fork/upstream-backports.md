# Upstream baseline backports

## Candidate and source review

The temporary branch `fix/upstream-2.7.12-baseline` is based on `dev/modern-ui` at `41b04b77d004e7aa0145cbddbfe7e8d8d89764e8`. It contains the minimum source commits required from upstream PRs #5002, #5003, and #5004, plus a one-line Django security update to 5.2.20. No upstream merge commit was cherry-picked. Upstream prerequisites referenced by these source commits are already ancestors of the `2.7.12` baseline.

Cherry-picks used `git cherry-pick -S -x`. Each retains the original author and adds a source commit trailer; the local committer signatures were verified with `git verify-commit`. The exact local commit list and source provenance are:

| Local signed commit | Upstream source commit | Change |
| --- | --- | --- |
| `19a86d4ececbcfc0fabdee1bb5d3851043d35f84` | Local narrow dependency fix, based on audited upstream `develop` requirements | Django `5.2.18` → `5.2.20`; fixes the critical SQL injection advisory and other Django advisories fixed by that release |
| `2e1c5b46549ad56112537ddd3102b94753fd5abf` | `10128d97e4e2ca39ab8ee95721421dbc6c501ce0` | Import-log guest list expectation |
| `eacb3848621d07381de7320461ac7727c89ff995` | `29e6869ee735bcad505a595fb18ce48e8e56cde9` | Import-log creator visibility and edit expectation |
| `81ecd978832dc6c297b717d41003be2305672a68` | `eece4b4e948b654730f8819e3cd8f7c29fdff493` | Guest shopping-list write denial expectation |
| `89ea7fb2c7df48481a98d7c60f74c66f5f96f9e5` | `71b91058d3572d3f3615ac54160f472fc392d0cc` | Headless signup route expectation |
| `91a01af728dd2a922d7b5063afd1e3e4ae651675` | `16ac7460068d7058e2538f6ee8fd64304da8a96d` | Markdown rendering fixture |
| `d3633c1c4b98c082079553df455c0456d4f0e4c0` | `7a0e04f167c3dca2bb00666ae52fa4647a5705dd` | Cross-space unit conversion fixture |
| `30fd73154f0e6564b3b8012604502e170d38a4b6` | `872632d0b9d309da84c04997da3372baa2744a57` | Signup and social-auth adapter expectations |
| `cffd5761f5c52421646d7bf40be8c32120d56691` | `a1d2438c864df76875cd0ee4176d2c3ecfe1c0ee` | Anonymous Markdown documentation redirect expectation |
| `03241d547d8e0d8a3552c20655c18a23276d1eaa` | `06c43e0cbda3e7d91b7fecd44f42ec846658edec` | DST-independent meal-plan test |
| `590bea1beac91cc6d54b62ed5d8aa31ad8b27ea9` | `f6fc10e1a158ea5b4c862ed46dae5301de71bbef` | Image helper test input contract |
| `f877e12d7f84bc23f18404193864668799c154f2` | `c82362c41f45f0384ad6d663c3effe290c934d22` | Guest view and cook logging permissions |
| `f2665d497430783d2fee6fd4b8f505adaf19b663` | `d282136e4d05ac4d531d72f37e2436faf4b39625` | Validate invite before signup redirect |
| `2be5eb46260ae1419366484b3f16b47f6be8ac09` | `0299d36147e407dcb97c36cdb0665c57ded54173` | Correct invite lookup scope |
| `369f5dbdea3d4eb9f60e3bc9304b3004943127c6` | `5aeba74eb95158ef00286242702a7e4d49d3284c` | Headless login route |
| `61964f33ee9c671bf2054edca9088643957ec934` | `a5f2e80b436a842b164291d0661ace4e25611b04` | Recipe-book partial update |
| `07b69c22fc846db03b711a16eb094fab391ad9cc` | `8b22f0ac564d95e8eead21fcf40846df513deeb8` | Empty default for omitted shopping-list IDs |
| `70c774f60f3e086ddabce7ac0451dde82836edf5` | `195dbebc63f5aaec8821be8dcc591072f228a0ea` | Shopping-recipe ingredient ID handling |

The PR #5004 commit `da4c05f46736347ee31925e241caabf01332c89b` was reviewed and produced an empty cherry-pick because the stable baseline already contains the equivalent `return super().update(...)` behavior from upstream commit `6f69769277c4635fa7cf3986183eb6d2b6caca85`. It was not added as an empty commit. No other source commit was omitted from the selected PR changes.

## Security and behavior review

PR #5002 fixes the ingredient-list argument path and covers selected ingredients, private recipes, and cross-space visibility. PR #5003 updates expectations for intentional behavior and environment-sensitive tests; it does not remove authorization or sanitization checks. PR #5004 repairs guest logging for readable recipes, invite validation and lookup scope, headless login routing, recipe-book partial updates, and shopping-list defaults. The invite and serializer changes preserve authorization and space boundaries. The Django patch is the narrowly scoped upstream-maintained security release, not a broad dependency update.

`git diff --check` passed on the candidate. The changed paths are backend code, backend tests and the Django requirement. No UI files were changed. Final check results, merge SHA, and signature verification after integration are recorded in [the Goal 00b report](goal-00b-report.md).

## Reconciliation with a future stable release

Cherry-picking these patches does not make the original upstream commit SHAs ancestors of the fork. The sync workflow must continue to decide “already integrated” only by testing whether the exact peeled stable release commit is an ancestor of the target branch. When a later official stable release contains these fixes, the normal upstream merge still runs. Git may recognize equivalent patches during the merge, or a conflict can be resolved while preserving the original stable tag and merge ancestry. Do not replace ancestry checks with patch-presence heuristics; that could incorrectly skip a release and lose its traceable upstream history.

This was checked against the real PR #5002 ingredient fix: upstream commit `195dbebc63f5aaec8821be8dcc591072f228a0ea` and local cherry-pick `70c774f60f3e086ddabce7ac0451dde82836edf5` have the same stable patch ID (`899f1fe155f7837b58185aaeaac4a68d89d2a817`), while the original upstream commit SHA is not an ancestor of `dev/modern-ui`. The exact `2.7.12` tag commit is an ancestor. The release workflow checks that exact tag commit, so equivalent backport content cannot cause a future release tag to be skipped.

## Protected integration and signing result

The backport branch was proposed to `dev/modern-ui` in [PR #8](https://github.com/woobble/recipes/pull/8), whose merge commit is `adcfd3f2c8aa7d48f2582a1d8f79d7dafda81df6`. The application, Docker, and workflow-validation checks passed in [run 52975243395](https://github.com/woobble/recipes/actions/runs/52975243395). The PR merge preserved the backport commits as the second-parent history; the source branch was removed automatically after merge.

`git verify-commit` succeeded for all locally created backport commits and the signed candidate documentation commit `32d894f101c60b312da9c202a1b5c4378b8bb414`. The original authorship was retained for upstream cherry-picks and each cherry-pick contains `-x` source attribution. GitHub's commit API reports the PR #8, PR #7, and PR #9 merge commits as signed and verified; local `git verify-commit` cannot validate those signatures because the GitHub signing public key is not configured locally. The completed foundation was promoted to `main` through PR #9 merge commit `404ad25d3e0562f2b7d7b87094ad738343639b53` after both Fork CI push and pull-request runs passed.

## Goal 00c dependency-security backports

The Goal 00c candidate branch was based on `dev/modern-ui` at `e8be3231ccc977615c1c81b126b03530ee7885c1`. The selected package versions match the current upstream `develop` manifest (`5fe79d43ff61c7d7e1ba6bea66ebf6e9a2dbc924`); no full upstream `develop` merge was made.

| Local signed commit | Upstream source commit | Upstream PR | Change |
| --- | --- | --- | --- |
| `477dfaba3914364fa417d712a7c91328eee520e0` | `8c7c7ab263c5a6e266523b379aa5f00dca61cbaf` | [#4974](https://github.com/TandoorRecipes/recipes/pull/4974) | `@vitejs/plugin-vue` `6.0.10` → `6.1.2` |
| `e639579d47386d22d7803fa1cb185b3791d74a49` | `29742980eab691e69f90dac152936a49a960b322` | [#5008](https://github.com/TandoorRecipes/recipes/pull/5008) | Vite `8.3.5` → `8.4.4` |
| `638506127326ebf1a55b7e41685c92a4e39493f2` | `79eba7fad153d4b4c309c57176a4a9de8138dfc3` | [#4987](https://github.com/TandoorRecipes/recipes/pull/4987) | `cross-spawn` `7.0.6` → `7.1.2` |
| `b2eb0178897e00bebc33903f78e9e82535b5f5e4` | `49e1211af142e83c3f426c2cc8ceee6b37222fb5` | [#5035](https://github.com/TandoorRecipes/recipes/pull/5035) | Vue I18n and Intlify `11.4.16` → `11.4.22` |
| `a39c343249e4323485bf3f8adb64a446c1a00c84` | `4f266e56df366e27ca6d57a4f373e52352106a92` | [#4993](https://github.com/TandoorRecipes/recipes/pull/4993) | Terser → `5.51.4` |
| `775bb2606c65a67053d3e14c5b3a0dbd99613b35` | Package-manager-generated lock reconciliation | — | Reconciles `package-lock.json` and `yarn.lock`, including `driver.js`, Vuetify/TypeScript root metadata, and the scoped `parse5`, `semver`, and `brace-expansion` resolutions. |
| `8961a5f86b8c13f0830cb56d609c1fa64ef39a80` | Fork build adjustment based on the Vite PWA 2.0 documentation | — | Sets the `injectManifest` precache file limit to 3 MiB after Vite 8.4.4 emits a 2.14 MB main asset. |
| `dabf7f36a14528a7bf2000ae15e7570c9db9ec9e` | Fork configuration change | — | Adds the root Dockerfile to monthly Dependabot Docker monitoring. |
| `5334ba1038f14cc29820a50a662390ac1dfd4331` | Package-manager-generated lock reconciliation | — | npm 11.21.3 on Node 24.24.0 updates the npm lock's transitive `minimatch` resolution to `10.2.6`, matching Yarn. The `10.2.6` version remains inside current moderate advisory ranges because Workbox `glob@11` excludes the patched `minimatch@11.0.8`; no override was introduced. |

Each upstream cherry-pick used `git cherry-pick -S -x`. Original authorship and source trailers are retained; all local commits were checked with `git verify-commit`. The `cross-spawn`, Vue I18n, and Terser cherry-pick diffs have matching stable patch IDs to their source commits. The plugin-vue and Vite source changes applied without a conflict, but their npm lock hunks differ from the source patch because the fork's npm lock root did not match its manifest. The npm lock was then regenerated by npm 11.21.3, and the Yarn lock by Yarn 1.22.22. No integrity hashes or resolved metadata were hand-written. The resulting manifests match the versions in upstream `develop`.

The upstream source PRs are provenance, not validation. Their upstream check rollups included failures or skipped jobs; this fork ran clean frozen installs, frontend builds, Django checks, the full backend suite, PostgreSQL-specific tests, a Docker build, workflow linting, and required Fork CI checks on the candidate. The `cross-spawn` Windows-specific behavior could not be exercised on this Linux host.

PR #17 merged these signed changes to `dev/modern-ui` at `b2b5d06370f91a297007f4008d63ab72414fab57`. PR #19 merged the final npm lock alignment at `1437dcbce8cb5acc1aaa82530001b5de5130bbda`. PR #20 promoted the combined security baseline to `main` at `13d66347fec031a23f693e22d76d7aeb3a21a7a7`, and PR #21 preserved that protected merge history on `dev/modern-ui` at `cfcb32a67618121c5d515da8035192633041e13f`. Required `application`, `docker`, and `workflow-validation` checks passed for each integration. The corresponding Actions run IDs are in [the Goal 00c report](goal-00c-report.md).

These dependency cherry-picks do not add their original source commit SHAs as ancestors of the fork. A future stable release that contains the same dependency changes must still pass the sync workflow's exact release-tag ancestry check. Resolve any later package or lockfile overlap in a reviewed sync PR; do not use patch presence to skip the release. The PWA precache setting is a separate fork build adjustment and can be removed only if a later upstream build restores a smaller entry asset or updates the service worker configuration safely.
