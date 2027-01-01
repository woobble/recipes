# Goal P01 report — continuous preview builds and staging deployment

## Status

P01's repository-side workflow, deployment templates, scripts, and
documentation are merged into `dev/modern-ui`. PR [#27](https://github.com/woobble/recipes/pull/27)
added the pipeline and isolation templates; PR [#29](https://github.com/woobble/recipes/pull/29)
fixed metadata generation for the SHA-pinned detached checkout. The published
preview image was built from integration commit
`f1decce537dc73e9cc0a72736ae03c6c11f0c387`.

Goal 02's PR #28 was merged between those P01 PRs. Its UI and design-system
changes were reviewed before the P01 fix was synced; the follow-up PR diff
contained only `.github/workflows/preview-image.yml`. `main` remains unchanged
at `c67abc92375e462d31b901f45df1be21604897cb`.

The deployment host was not inspected because the owner selected templates
only and no host access. `vps01` and `recipes-dev.fstbrg.de` remain proposed
values. No server, Caddy configuration, Pocket ID client, production database,
production volume, or production authentication setting was changed. No
production data was copied.

The first successful preview image was published from the validated
integration commit listed below. Runtime deployment is still pending the
owner's host and hostname confirmation. No application was started on a
server, and no production data was copied.

The push trigger is active on `dev/modern-ui`. Manual dispatch is configured
in the workflow but is not available in GitHub's Actions UI while the workflow
file is absent from default branch `main`; see the workflow dispatch note
below. No `workflow_run` trigger is used.

## Infrastructure audit

- The fork's applicable required status checks are `application`, `docker`,
  and `workflow-validation`. Read-only GitHub branch-protection inspection
  confirmed strict up-to-date checks and administrator enforcement. No branch
  settings were changed.
- The upstream production Docker workflow builds the root `Dockerfile` for
  `linux/amd64` and `linux/arm64`. The fork's `Fork CI` Docker job uses that
  same `Dockerfile` for an AMD64 non-publishing build. The current root
  `Dockerfile` matches the fetched upstream `develop` Dockerfile.
- Upstream Docker Compose uses a PostgreSQL service, a web image on port 80,
  persistent media storage, and a static-files volume. The preview template
  follows those app paths but creates independent services and volumes.
- `LICENSE.md` preserves the upstream AGPLv3 and Commons Clause text. Existing
  upstream copyright, warranty, attribution, and third-party notices remain
  in the source. OCI source and revision labels and a full SHA image tag make
  each published image traceable to corresponding source. No stable or
  production tag is created.

## Changes

- Added `.github/workflows/preview-image.yml` for integration-push publishing
  to GHCR and configured `workflow_dispatch`. It gates on the exact successful
  `Fork CI` run and all three required jobs; accepts only the integration
  branch; builds the production Dockerfile for AMD64 and ARM64; publishes
  `sha-<full-sha>`; and updates `preview` only when that SHA is still the
  integration head. Manual dispatch remains unavailable until an entry point
  is added to `main` through a separate protected change.
- Enabled actionlint and YAML validation of the new workflow and Compose
  template in the existing fork CI validation job. This is the only shared CI
  configuration change.
- Added `deploy/preview/compose.yml`, a Caddy site template, an environment
  initializer, a Pocket ID provider example, a local ignore file, and a
  restored-credential sanitizer. PostgreSQL is not exposed on the host. App,
  DB, media, static files, secrets, and networks are separate from production.
- Added the deployment runbook and this report. The runbook covers manual
  deploy/update, digest pinning, logs/health, OIDC, synthetic validation,
  snapshots/restores, rollback, and a one-way owner-approved data refresh.

## Workflow guarantees

- The active trigger is a push to `dev/modern-ui`. A manual dispatch, once
  exposed from the default branch, accepts only the integration ref; a
  requested source SHA must be a full commit ancestor of the current branch.
  No `workflow_run` trigger is configured.
- Publishing waits for a completed successful `Fork CI` push run at that
  exact SHA and checks successful `application`, `docker`, and
  `workflow-validation` jobs.
- The workflow uses `contents: read` by default. Only the publisher job gets
  package write, OIDC token, attestation, and artifact-metadata permissions.
- `preview` and `sha-<full-sha>` are the only image tags generated. A
  pre-existing SHA tag is never replaced; an older completed build does not
  move the preview pointer after the branch has advanced.
- OCI source/revision labels, BuildKit SBOM/provenance, signed GitHub
  provenance, and a run-summary digest are generated. The image is not
  deployed automatically.

## Integration and image validation

- PR #27 merged through GitHub's protected PR endpoint as
  `64ac577d24764d24736fdd037a17f669b16eeb38`. Its integration `Fork CI` run
  `53176920068` passed `application`, `docker`, and `workflow-validation`.
- Goal 02's PR #28 advanced `dev/modern-ui` to
  `0411ff27047cef61ba4a80da7474c28f86fe2ac1`. That diff changed UI, theme,
  design documentation, and browser tests; it did not overlap the preview
  workflow or deployment templates. PR #29 was synchronized to that base and
  revalidated before merge.
- PR #29 merged through the protected endpoint as
  `f1decce537dc73e9cc0a72736ae03c6c11f0c387`. Integration `Fork CI` run
  [53179345707](https://github.com/woobble/recipes/actions/runs/53179345707)
  passed all three required jobs. Preview publisher run
  [53179345748](https://github.com/woobble/recipes/actions/runs/53179345748)
  completed successfully after validating that exact commit and CI run.
- The first publish attempt, run
  [53176920182](https://github.com/woobble/recipes/actions/runs/53176920182),
  stopped before publishing because `docker/metadata-action` could not infer
  a ref from the intentionally detached SHA checkout. PR #29 changed it to
  GitHub workflow context. No image tag was published by the failed run.

Published image:

```text
source commit: f1decce537dc73e9cc0a72736ae03c6c11f0c387
commit tag: ghcr.io/woobble/recipes:sha-f1decce537dc73e9cc0a72736ae03c6c11f0c387
preview tag: ghcr.io/woobble/recipes:preview
immutable reference: ghcr.io/woobble/recipes@sha256:dbecc8d31987caee086613dca5a9880a96394ba3bbc752cd3a8a39891033219d
```

Both tags resolve to the same OCI image index digest. Registry inspection
confirmed `linux/amd64` child digest
`sha256:1c1fb54c8cd0f6d09baf2e6dab704c4b70ae1beeeedd4acbd144b48b782ba0cb`
and `linux/arm64` child digest
`sha256:6741e1df59002cce9cd59526f94dfaa7391b00e5db6a23ce9191f7f93ea9d683`.
The actual platform configs carry the OCI source, revision, version, ref, and
title labels; revision is the source SHA above. The metadata action emitted
only the SHA tag, and the guarded post-build step moved `preview`; no `latest`
or stable/production tag was generated.

Each platform has an OCI attestation manifest containing an SPDX SBOM
(`https://spdx.dev/Document`) and SLSA provenance (`https://slsa.dev/provenance/v1`).
GitHub artifact attestation [89858380](https://github.com/woobble/recipes/attestations/89858380)
names the image index digest, source commit, `dev/modern-ui` ref, publisher
workflow, and run `53179345748`; the API response includes a Sigstore
signature and Rekor transparency-log entry. The run log also confirms the
attestation upload to both the repository and GHCR.

The initial repository checks passed: workflow YAML/actionlint validation,
Compose parsing with synthetic environment values, initializer and sanitizer
syntax checks, and a mode-`0600` environment initializer smoke test. The
protected CI and successful registry build above validated the merged
workflow. This environment did not independently verify the Sigstore bundle
with `gh attestation verify` because the installed GitHub CLI lacks that
subcommand; the signed bundle, transparency-log record, in-toto predicate,
subject digest, source SHA, and workflow invocation were inspected in the
GitHub attestations API.

Runtime app startup, database migrations, theme switching, recipe image
loading, authentication/logout, space membership, permission enforcement,
Caddy routing, and server-side isolation checks remain pending. They require
the confirmed host and a disposable Pocket ID client. Synthetic data must be
used first. Any real-data refresh still requires separate owner approval.

## Data, auth, and safety boundaries

The Compose template has its own PostgreSQL data volume and writable media
volume, uses a dedicated generated database password and Django secret, and
mounts a new Pocket ID client file read-only. Email, S3, AI, and external
connectors are disabled. The database is on an internal network; the app has
a separate egress network for OIDC. A host-specific firewall/route review is
still needed to rule out access to the production DB.

The data copy remains a manual one-way process. The runbook calls for a
custom-format `pg_dump`/`pg_restore`, media staging and copy, schema and
migration review, file permissions/checksums, and pre-start credential
sanitization. The sanitizer disables copied users and clears known local,
OAuth, allauth, connector, storage, AI, Telegram, invitation, share, and
session credentials. It does not remove all personal information from recipe
content; access to any copied content still requires explicit owner approval.

## Remaining work

1. If manual dispatch is needed, open a separate, narrowly scoped protected
   PR to `main` containing only `.github/workflows/preview-image.yml`. Keep
   its publishing guard restricted to `dev/modern-ui`; do not include UI
   changes. No such `main` PR was opened.
2. Obtain owner confirmation of the host, actual hostname, current Caddy
   configuration, filesystem paths, and firewall/routing before deploying.
3. Use synthetic data for runtime startup, migration, asset, theme, OIDC,
   logout, membership, and permission checks. Do not change production auth.
4. Copy production data only after separate owner approval, using the
   documented one-way backup/restore and credential-sanitization procedure.
