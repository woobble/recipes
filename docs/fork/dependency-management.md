# Dependency management

## Supported dependency sources

Dependabot monitors the existing upstream ecosystems and manifest paths:

| Ecosystem | Directory | Schedule | Files covered |
| --- | --- | --- | --- |
| `devcontainers` | `/` | Weekly | `.devcontainer` definitions |
| `pip` | `/` | Monthly | `requirements.txt` |
| `npm` | `/vue3/` | Monthly | `package.json`, `yarn.lock`, and `package-lock.json` |
| `docker` | `/` | Monthly | The root `Dockerfile` base image |
| `github-actions` | `/` | Monthly | Workflow actions and reusable workflow references |

GitHub Dependabot security updates and the dependency graph are enabled. Security alerts are reviewed from both the Dependabot API and the committed dependency graph; an auto-dismissed alert is not considered resolved if an affected version remains installed. There is no separate dependency-review workflow in this repository. No external dependency service or second update system was added.

Version-update pull requests do not merge automatically. They use the temporary `fix/*` or Dependabot branch workflow and must pass the protected `application`, `docker`, and `workflow-validation` checks before integration. `main` and `dev/modern-ui` remain protected, with force pushes and deletion disabled and strict required checks enforced.

## Frontend lockfile policy

Upstream maintains both frontend lockfiles, so this fork retains both to avoid unnecessary upstream synchronization conflicts and to keep both dependency-graph surfaces auditable.

The canonical CI path is Node 24 with Yarn Classic 1.22.22:

```sh
cd vue3
corepack enable
corepack prepare yarn@1.22.22 --activate
yarn install --frozen-lockfile
yarn build
```

The npm lockfile is a supported secondary install path and must stay consistent with `package.json`:

```sh
cd vue3
npm ci
npm run build
```

Do not use npm to update the Yarn lock or Yarn to update the npm lock. Do not hand-write resolved package metadata or integrity hashes. Regenerate each lock with its package manager, inspect the complete diff, and run both install paths before proposing a change. The two lockfiles may select different versions within the same manifest range; record and review those differences rather than assuming byte-for-byte lock equivalence.

The Goal 00c reconciliation fixed previously stale npm root metadata and missing `driver.js` resolution. It aligns the lock root with the manifest (`driver.js ^1.14.0`, Vuetify `^3.13.8`, TypeScript `^6.0.3`) and updates the security-sensitive transitive resolutions. Clean Yarn and npm installs and builds pass. `parse5` resolves to `8.1.1` and `semver` to `6.3.2` in both lockfiles. Yarn resolves `brace-expansion` to `2.1.7` and `5.1.6`; npm resolves it to `2.1.8` and `5.1.6`. Each version is patched, and the clean frozen Yarn install leaves the lockfile hash unchanged.

## Security update review procedure

For each Dependabot proposal:

1. Refresh the upstream stable tag, `develop` head, advisory affected range, and patched version.
2. Compare upstream dependency commits and manifests before changing fork-specific dependency ranges.
3. Classify the dependency as runtime, build, development, or final-container input, and record its full dependency path and every installed copy.
4. Check whether package-manager audit findings match the GitHub alert graph. Do not infer safety from alert closure or auto-dismissal alone.
5. Prefer an applicable upstream commit with original authorship and a `-x` source trailer. For lock-only changes, regenerate through the owning package manager and do not add a direct dependency just to force a transitive package.
6. Run clean installs, backend checks/tests, frontend build and development smoke, dependency audit, Docker build, workflow validation, and all required protected PR checks.
7. Merge through PRs. Do not automatically merge updates, suppress alerts, force a major transitive override, or bypass required checks.

The Goal 00c updates have no dependency `overrides`. The Vite 8.4.4 build changed the generated main asset to 2.14 MB; `vite.config.ts` sets the documented Workbox `injectManifest.maximumFileSizeToCacheInBytes` to 3 MiB so the existing production asset remains in the offline precache. This is a build configuration adjustment, not an application UI change.

## Temporary upstream fixes and future releases

Cherry-picked upstream dependency fixes retain their original author and include the source commit SHA. When a later official stable release includes them, the release sync workflow must still use exact release-tag commit ancestry. A cherry-picked patch is not a reason to skip a stable release, and patch-presence heuristics must not replace the ancestry check. Resolve any eventual duplicate patch or lockfile conflict while preserving the original tag and merge history.

No dependency override is currently temporary. If a compatible upstream fix becomes available for Workbox's `glob`/`minimatch` path, update the parent dependency through upstream-compatible releases and remove any temporary exception in the same reviewed PR. Do not force `glob` 15 or `minimatch` 11 through Workbox's current declared ranges.

## Validation notes

The front-end package has no `test` script or browser test harness. The repository's frontend checks are frozen Yarn installation, production build, advisory `vue-tsc` comparison, a loopback-only Vite startup smoke, and translation interpolation/pluralization smoke. Backend endpoint tests cover authentication and recipe access. CI's `vue-tsc` step remains advisory because the existing baseline has 1,166 diagnostics across 94 files; Goal 00c introduced no diagnostic differences.
