# Goal P01 report — continuous preview builds and staging deployment

## Status

P01's repository-side preview workflow, deployment templates, scripts, and
documentation are prepared on `feature/preview-deployment`. The changes are
intended for a protected pull request into `dev/modern-ui`. `main` and the
Goal 02 working directory were not modified.

The deployment host was not inspected because the owner selected templates
only and no host access. `vps01` and `recipes-dev.fstbrg.de` remain proposed
values. No server, Caddy configuration, Pocket ID client, production database,
production volume, or production authentication setting was changed. No
production data was copied.

No image has been published yet. The workflow is intentionally gated on a
successful `Fork CI` run for a commit already integrated in
`dev/modern-ui`; it cannot publish this feature branch. After the protected PR
is merged, the integration push should validate and publish the image. Record
the exact source SHA and immutable registry digest from that run here.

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

- Added `.github/workflows/preview-image.yml` for manual and integration-push
  publishing to GHCR. It gates on the exact successful `Fork CI` run and all
  three required jobs; accepts only the integration branch; builds the
  production Dockerfile for AMD64 and ARM64; publishes `sha-<full-sha>`; and
  updates `preview` only when that SHA is still the integration head.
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

- Only a push to `dev/modern-ui` or a manual dispatch from that branch is
  accepted. A manual source SHA must be a full commit ancestor of the current
  integration branch.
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

## Validation and pending checks

Initial read-only audit found local `HEAD` at
`bb08e4a738ccd18dc3597b39984752ab5b8283a8`. The required latest-branch fetch
was completed in an isolated temporary Git repository and returned that same
`dev/modern-ui` head. There were no intervening Goal 02 commits to merge or
review. A fetch attempt through the P01 worktree was blocked because its Git
index/ref metadata lives under the Goal 02 checkout; no Goal 02 files or refs
were changed.

PR [#27](https://github.com/woobble/recipes/pull/27) is open and clean against
`dev/modern-ui`; it has not been merged. On the initial signed P01 head
`3da450963a8bbbbe2da577f1abdbdeb26cc92d56`, and again on the final report
update head `e9056975ac57986db97954caaab64983934eeffd`, all required checks
passed in both push and PR runs. The final-head runs are
[53169553502](https://github.com/woobble/recipes/actions/runs/53169553502)
and [53169559927](https://github.com/woobble/recipes/actions/runs/53169559927);
each passed `application`, `docker`, and `workflow-validation`.

The post-merge publishing run, actual image digest, registry metadata,
two-architecture pull, running-app checks, Caddy/OIDC smoke checks, and
production-isolation checks remain pending. Full app and host validation needs
the confirmed preview host and a disposable Pocket ID client. Synthetic
validation must happen before any owner-approved real data refresh.

Local validation passed: actionlint 1.7.12 accepted both fork CI and the new
publisher workflow; PyYAML parsed the workflow and Compose files; Docker
Compose accepted the preview config with synthetic environment values; the
initializer and sanitizer passed shell/Python syntax checks; and an isolated
initializer smoke test created `.env` with mode `0600`. These checks do not
replace protected PR CI or the later multi-architecture publisher run.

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

1. Keep PR #27 open for owner review. Before integration, fetch the latest
   `dev/modern-ui`, review any intervening changes, update only within P01's
   scope if needed, and keep integration behind the protected PR checks.
2. After protected integration, capture the successful image digest and
   inspect SBOM/provenance metadata. Do not publish from the feature branch.
3. Obtain owner confirmation of host name and server configuration before
   installing Compose or Caddy. Do not change production authentication.
4. Complete synthetic app, theme, image, OIDC, logout, space membership, and
   permission validation on the isolated preview before considering any
   real-data snapshot. Real-data copy requires separate explicit approval.
