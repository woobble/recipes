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

PR #19 reconciled the npm lock's `minimatch` entry from `10.2.5` to `10.2.6` using npm 11.21.3 on Node 24.24.0. This now matches the canonical Yarn lock and changes only the generated package metadata and its `brace-expansion` range. `minimatch@10.2.6` remains inside two moderate advisory ranges; the Workbox `glob@11` dependency does not accept the patched `minimatch@11.0.8` major. The locks remain internally consistent without an override, and the remaining build-tool limitation is recorded in [security triage](security-triage.md).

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

The post-integration npm audit reports 0 critical, 0 high, and 4 moderate package paths (`glob`, `minimatch`, `vite-plugin-pwa`, and `workbox-build`). `glob` is also covered by a GitHub auto-dismissed alert despite `11.1.0` remaining in the advisory range; it is retained as a known build-only issue rather than treated as fixed. npm proposes major downgrades of PWA/Workbox packages, so the fork keeps the upstream-supported versions until upstream supplies a compatible fix. The final default-branch GitHub alert counts are recorded in [the Goal 00c report](goal-00c-report.md).

## Temporary upstream fixes and future releases

Cherry-picked upstream dependency fixes retain their original author and include the source commit SHA. When a later official stable release includes them, the release sync workflow must still use exact release-tag commit ancestry. A cherry-picked patch is not a reason to skip a stable release, and patch-presence heuristics must not replace the ancestry check. Resolve any eventual duplicate patch or lockfile conflict while preserving the original tag and merge history.

No dependency override is currently temporary. If a compatible upstream fix becomes available for Workbox's `glob`/`minimatch` path, update the parent dependency through upstream-compatible releases and remove any temporary exception in the same reviewed PR. Do not force `glob` 15 or `minimatch` 11 through Workbox's current declared ranges.

## Validation notes

The front-end package has no `test` script or browser test harness. The repository's frontend checks are frozen Yarn installation, production build, advisory `vue-tsc` comparison, a loopback-only Vite startup smoke, and translation interpolation/pluralization smoke. Backend endpoint tests cover authentication and recipe access. CI's `vue-tsc` step remains advisory because the existing baseline has 1,166 diagnostics across 94 files; Goal 00c introduced no diagnostic differences.

## Lockfile diff review for Goal 00c

The npm lock contains 59 changed dependency paths compared with the starting lock. Review grouped every path rather than accepting a wholesale resolver refresh:

- Vite `8.3.5` → `8.4.4` changes Rolldown `1.2.15` → `1.5.1`, its platform bindings, `@rolldown/pluginutils`, OXC type metadata, and the Vite-related PostCSS/source-map graph. These are Vite build dependencies; the fresh frontend build passed.
- Vue I18n `11.4.16` → `11.4.22` updates the four `@intlify` runtime/compiler packages together.
- The npm lock's stale TypeScript `7.0.2` and its platform packages were removed because the manifest already requires TypeScript `^6.0.3`; the lock root and installed TypeScript now agree at `6.0.3`.
- The stale npm Vuetify lock/root `3.13.7` was aligned to the manifest's `^3.13.8`, resolving `3.13.8`.
- The manifest's existing `driver.js ^1.14.0` was added to the npm lock because it had no resolved entry.
- `cross-spawn`, Terser, `parse5`/`entities`, `semver`, and `brace-expansion` changes are the reviewed security fixes listed in [security triage](security-triage.md).
- The Vite/Rolldown refresh adds platform-specific optional packages such as the Windows process-start-time helper and WASM binding. Linux builds passed; Windows runtime behavior was not tested.

No unrelated application dependency was added or upgraded. The package manifest changes are limited to the upstream Vite, Vue plugin, and Vue I18n fixes; Vuetify and TypeScript root changes correct lock metadata to the existing manifest.
