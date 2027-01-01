# Preview deployment

## Purpose and current state

This guide describes a manual, isolated preview of the `dev/modern-ui`
integration line. The image is published as
`ghcr.io/woobble/recipes:preview` and
`ghcr.io/woobble/recipes:sha-<full-commit-sha>`. The exact image digest is
recorded in the successful publishing workflow summary and can be deployed
with an immutable `@sha256:...` reference.

The host and server configuration have not been inspected. `vps01` and
`recipes-dev.fstbrg.de` remain suggestions. Do not install this deployment or
change Caddy until the owner confirms the host, hostname, current Caddy setup,
and the intended filesystem and network layout. No production Compose file,
database, volume, OIDC client, or authentication configuration is changed by
these templates.

## Image workflow

`.github/workflows/preview-image.yml` runs for pushes to `dev/modern-ui` and
contains a `workflow_dispatch` input for selecting a full source SHA. The
automatic push path is active and has published the first preview image.
GitHub only enables manual dispatch when the workflow file also exists on the
default branch. This workflow is absent from `main`, so its Actions UI
dispatch button is not available yet. No `workflow_run` trigger is configured.
The dispatch limitation can be resolved with a separate protected PR to
`main` that contains only `.github/workflows/preview-image.yml`; keep the
workflow job guard restricted to `dev/modern-ui`. No UI changes are needed
for that proposal, and no such `main` PR has been opened.

A manual source SHA, once dispatch is enabled, must be a full commit SHA
reachable from `dev/modern-ui`; pull-request heads and the
`test/sync-selftest-*` branches cannot pass the publishing gate.

Before a build, the workflow waits for a successful `Fork CI` push run for
that exact SHA and confirms the `application`, `docker`, and
`workflow-validation` jobs all succeeded. Those are the protected integration
branch's required checks. A failed, missing, or timed-out run prevents
publishing.

The publisher checks out the selected commit, builds frontend assets with the
same Node 24/Yarn procedure as the production Docker build, then uses the
existing root `Dockerfile`. Buildx publishes `linux/amd64` and `linux/arm64`
and generates BuildKit SBOM and provenance attestations. A signed GitHub
provenance attestation is also attached to the image digest.

For the SPA About/legal surface, the workflow embeds the checked full source
SHA, its normalized UTC committer timestamp, and the nearest reachable
numeric stable upstream release tag. The upstream release value comes from
Git ancestry via `git describe --tags --abbrev=0`; it is not guessed from a
fork commit hash. Builds without a verified source SHA or reachable stable
tag identify the corresponding value as unavailable. No runtime registry or
GitHub lookup is needed to render this information.

Each commit tag is `sha-<40-character-commit-sha>`. The workflow refuses to
replace a commit tag that already exists. The moving `preview` tag is updated
only when the source SHA is still the current `dev/modern-ui` head after the
build. No `latest` or `stable` tag is produced. Publication does not deploy to
any server.

The image includes OCI source, revision, version, and ref labels. The
corresponding source is the exact public repository commit named by
`org.opencontainers.image.revision`; the image page also links to the source
repository. The root `LICENSE.md`, including the upstream AGPLv3 and Commons
Clause text, remains part of that source. Keep all existing copyright,
attribution, warranty, and third-party notices when redistributing the image
or source. The preview is not a stable release or a production image.

The first successful post-merge image was built from
`f1decce537dc73e9cc0a72736ae03c6c11f0c387` in publishing run
[53179345748](https://github.com/woobble/recipes/actions/runs/53179345748).
Its validating Fork CI run was
[53179345707](https://github.com/woobble/recipes/actions/runs/53179345707);
the `application`, `docker`, and `workflow-validation` jobs all passed.
The immutable image reference is:

```text
source commit: f1decce537dc73e9cc0a72736ae03c6c11f0c387
commit tag: ghcr.io/woobble/recipes:sha-f1decce537dc73e9cc0a72736ae03c6c11f0c387
preview tag: ghcr.io/woobble/recipes:preview
immutable image: ghcr.io/woobble/recipes@sha256:dbecc8d31987caee086613dca5a9880a96394ba3bbc752cd3a8a39891033219d
linux/amd64 manifest: sha256:1c1fb54c8cd0f6d09baf2e6dab704c4b70ae1beeeedd4acbd144b48b782ba0cb
linux/arm64 manifest: sha256:6741e1df59002cce9cd59526f94dfaa7391b00e5db6a23ce9191f7f93ea9d683
```

Inspect the registry manifest and verify the signed provenance with:

```sh
docker buildx imagetools inspect ghcr.io/woobble/recipes:sha-f1decce537dc73e9cc0a72736ae03c6c11f0c387
gh attestation verify oci://ghcr.io/woobble/recipes@sha256:dbecc8d31987caee086613dca5a9880a96394ba3bbc752cd3a8a39891033219d \
  --repo woobble/recipes
```

Registry inspection confirmed both tags resolve to the same OCI index digest.
The index has AMD64 and ARM64 image manifests plus BuildKit attestation
manifests. Each platform's attestation layers identify SPDX SBOM and SLSA
provenance predicates. GitHub artifact attestation
[89858380](https://github.com/woobble/recipes/attestations/89858380) is signed
for the image index digest and names the source commit and publishing workflow.
Use the immutable digest for checks and deployment. The publisher emits no
`latest`, `stable`, or production tag.

## Deployment layout and isolation

`deploy/preview/compose.yml` defines a separate Compose project named
`recipes-preview` with:

- a dedicated PostgreSQL service, database, username, password, and named data
  volume; PostgreSQL has no published host port;
- a dedicated writable media volume and a separate static-files volume;
- a private internal database network and a separate app egress network;
- the web service published only on `127.0.0.1:8083` for a host Caddy proxy;
- a separate Django secret key and an OIDC provider secret mounted read-only;
- no production Compose file, production volume, database endpoint, or shared
  Docker network.

The egress network is needed for the app to reach Pocket ID during OIDC login.
It is a separate Compose bridge, not an outbound firewall. Once the actual
host is confirmed, check host routes and firewall policy so the app has only
the required egress and cannot reach any production database endpoint. No
production credentials are put in the preview environment.

The Compose file disables outbound email, AI features, external connectors,
and S3 configuration. A database refresh must also scrub stored connector,
cloud storage, AI, Telegram, token, session, share, and invitation credentials
before testers use the restored data. The local `.env`, Pocket ID provider
file, backups, and media staging directory are git-ignored; keep them outside
Git and set restrictive permissions.

## Initial installation

Complete the host and Caddy review before running these commands on a server.
The commands below are manual and do not alter production services.

1. Copy the `deploy/preview/` directory from a successful protected merge to
   the confirmed preview directory, suggested as `/opt/docker/tandoor-preview`.
   Pin the configuration source to that exact `dev/modern-ui` integration
   commit. Do not copy production `.env` files or Compose files.
2. In the directory containing `compose.yml`, run:

   ```sh
   chmod 700 .
   ./init-preview-env.sh
   ```

   This creates `.env` with fresh random PostgreSQL and Django secrets and
   mode `0600`. Keep the hostname placeholder until it has been confirmed.
   Set `POSTGRES_IMAGE` to the PostgreSQL major version reviewed for the
   intended snapshot procedure.
3. Copy and edit the Pocket ID example:

   ```sh
   mkdir -p secrets
   cp pocket-id-providers.example.json secrets/pocket-id-providers.json
   chmod 700 secrets
   chmod 600 secrets/pocket-id-providers.json
   ```

   Use a new Pocket ID client and secret for the preview. Do not reuse the
   production client credentials.
4. Set `PREVIEW_IMAGE` in `.env` to the digest from the successful workflow
   summary, for example
   `ghcr.io/woobble/recipes@sha256:<recorded-digest>`. Confirm that the image
   revision label matches the validated source SHA.
5. Review the rendered configuration without sharing its output, because it
   includes secrets, and validate the Compose syntax:

   ```sh
   docker compose -f compose.yml config --quiet
   ```

6. Prepare the Caddy site block below only after the hostname and existing
   Caddy installation are confirmed. Generate a bcrypt hash for a preview-only
   tester password with `caddy hash-password`, replace the placeholder in the
   local Caddy copy, then run `caddy validate` against the confirmed full
   config before a controlled reload.
7. Pull and start the isolated project manually:

   ```sh
   docker compose -f compose.yml pull
   docker compose -f compose.yml up -d
   docker compose -f compose.yml ps
   docker compose -f compose.yml logs --tail=100 db_recipes web_recipes
   ```

The app container runs Tandoor's normal startup migrations and static-file
collection against the preview database. Check for successful migration and
asset collection in `web_recipes` logs before using the site.

For an initially empty synthetic database, create a preview-only local
administrator after startup:

```sh
docker compose -f compose.yml exec web_recipes python manage.py createsuperuser
```

Use a new credential that is not used in production. The Caddy password and
Pocket ID group still restrict who can reach the site.

## Caddy and Pocket ID

`deploy/preview/Caddyfile` is a standalone template site block. It uses
standard Caddy v2 [`basic_auth`](https://caddyserver.com/docs/caddyfile/directives/basic_auth)
with a bcrypt hash and proxies only to the preview port bound to host
loopback. Keep the existing production Caddy site block unchanged. Do not
paste the template into production Caddy until the owner confirms the live
config path, imports, version, hostname, and reload method.

Create a separate confidential OIDC client in Pocket ID, named for the
preview. With the configured `provider_id` value `preview`, the
[django-allauth OIDC callback](https://docs.allauth.org/en/latest/socialaccount/providers/openid_connect.html)
URL is:

```text
https://<confirmed-preview-host>/accounts/oidc/preview/login/callback/
```

Use the preview host's HTTPS origin exactly; do not use a wildcard or the
production callback. Set the allauth `server_url` to Pocket ID's issuer/base
URL (the app discovers `/.well-known/openid-configuration`). Follow the
[Pocket ID client setup guide](https://pocket-id.org/docs/setup/connect-an-app)
and restrict the client's allowed user groups to a dedicated preview-testers
group. The Caddy password and the Pocket ID group are separate access gates.
Only add approved testers to that group. The JSON client credentials stay in
`secrets/pocket-id-providers.json` and are not committed.

`SOCIAL_DEFAULT_ACCESS=0` keeps newly authenticated users from receiving
default space access. Assign test users to spaces and roles deliberately.
Since email is disabled, do not depend on email invites or password-reset
messages for access; use the approved local admin/bootstrap procedure and
verify the resulting membership in the UI and API.

## Synthetic validation

Start with the empty preview database and synthetic users, recipes, and
images. Before inviting testers, verify:

1. `docker compose ps` shows the app running and PostgreSQL healthy, and
   `docker compose logs web_recipes` has no migration or static collection
   failures.
2. The browser loads the SPA and its static assets through the confirmed HTTPS
   host. Check light and dark themes, responsive navigation, and recipe image
   upload/display using synthetic content.
3. Caddy prompts for its preview-only password. A Pocket ID user outside the
   allowed preview group cannot enter the OIDC client; an approved tester can
   sign in. Confirm logout clears the Tandoor session; Pocket ID may retain
   its own identity-provider session for later sign-in.
4. Test switching spaces, membership roles, invite handling, and API
   permissions with synthetic users. Confirm a user without membership cannot
   read or mutate the other test space.
5. Verify uploads persist in the preview media volume and email, connector,
   AI, and cloud-storage actions do not contact production services.
6. Confirm the preview containers use only the preview Compose project,
   database volume, media volume, and network. Check that the app has no
   production credentials or route to a production database.

The app-level authentication, visual, and permission checks require the
confirmed host and a disposable Pocket ID client. They have not been exercised
by creating these templates.

## Manual updates, checks, and rollback

Run all commands from the confirmed preview directory. Deployment remains a
manual operator action; no workflow connects to the server.

Update to the current validated preview image:

```sh
docker compose pull web_recipes
docker compose up -d --no-deps web_recipes
docker compose ps
docker compose logs -f --tail=100 web_recipes
```

To select an exact validated commit tag or immutable digest, set the value in
`.env` and run the same pull/up commands:

```dotenv
PREVIEW_IMAGE=ghcr.io/woobble/recipes:sha-<full-commit-sha>
# Or, preferably for a recorded deployment:
PREVIEW_IMAGE=ghcr.io/woobble/recipes@sha256:<digest>
```

Check the app and Django configuration:

```sh
docker compose ps
curl -sS -o /dev/null -w 'HTTP %{http_code}\n' http://127.0.0.1:8083/
docker compose exec web_recipes python manage.py check
docker compose exec web_recipes python manage.py showmigrations --plan
```

Create a preview snapshot. Keep the directory outside Git with mode `0700`;
the dump and media archive contain user data and should be mode `0600`:

```sh
install -d -m 700 backups
umask 077
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
docker compose exec -T db_recipes sh -ec \
  'PGPASSWORD="$POSTGRES_PASSWORD" pg_dump -Fc --no-owner --no-acl -U "$POSTGRES_USER" "$POSTGRES_DB"' \
  > "backups/preview-${stamp}.dump"
mkdir -m 700 "backups/media-${stamp}"
docker cp -a "$(docker compose ps -q web_recipes):/opt/recipes/mediafiles/." \
  "backups/media-${stamp}/"
chmod 600 "backups/preview-${stamp}.dump"
chmod -R go-rwx "backups/media-${stamp}"
sha256sum "backups/preview-${stamp}.dump"
```

Restore a compatible preview snapshot only after stopping the app. This
replaces preview data and never sends data to production:

```sh
docker compose stop web_recipes
cat backups/preview-<stamp>.dump | docker compose exec -T db_recipes sh -ec \
  'PGPASSWORD="$POSTGRES_PASSWORD" pg_restore --clean --if-exists --no-owner --no-acl -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

Before starting the app, check the migration plan against the exact selected
image, sanitize copied credentials through a one-off command that bypasses
the normal startup entrypoint, and review the result. Run this from the
preview directory while PostgreSQL is up and `web_recipes` is stopped:

```sh
docker compose run --rm --no-deps \
  --entrypoint /opt/recipes/venv/bin/python web_recipes manage.py showmigrations --plan
docker compose run --rm --no-deps \
  --entrypoint /opt/recipes/venv/bin/python web_recipes manage.py shell \
  < sanitize-restored-credentials.py
docker compose up -d web_recipes
```

Then verify the app's automatic migrations and health. Never restore a
database snapshot from an incompatible schema or an older image after newer
migrations have run. Django migrations do not provide an automatic downgrade
path.

Rollback to a previously recorded image digest by putting the old digest in
`.env`, then running:

```sh
docker compose pull web_recipes
docker compose up -d --no-deps web_recipes
docker compose logs -f --tail=100 web_recipes
```

If the database has already migrated forward, restore a snapshot made with a
compatible image/schema before starting that older image. Never assume an
image-only rollback can reverse database migrations.

## One-way production snapshot procedure

Do not run this procedure until the owner explicitly approves the exact
snapshot, the production and preview endpoints, and the data handling plan.
This preview has no reverse synchronization command and must never write to
the production database or media directory.

1. Confirm production's PostgreSQL major version, database service and name,
   source application revision, Django migration state, media path, and the
   preview host's independent volume and network layout. Use authorized local
   or SSH read-only inspection. Do not copy production `.env` files,
   credentials, Compose files, or Docker volumes.
2. Make a logical custom-format dump from the production database container.
   Run the command on the production host with the confirmed Compose service
   name; the container's own PostgreSQL credentials are used and are not
   printed:

   ```sh
   umask 077
   docker compose exec -T <production-db-service> sh -ec \
     'PGPASSWORD="$POSTGRES_PASSWORD" pg_dump -Fc --no-owner --no-acl -U "$POSTGRES_USER" "$POSTGRES_DB"' \
     > /secure/temporary/path/tandoor-preview.dump
   chmod 600 /secure/temporary/path/tandoor-preview.dump
   pg_restore --list /secure/temporary/path/tandoor-preview.dump >/dev/null
   ```

   Store the dump in a restricted directory, transfer it over the approved
   SSH/SCP channel, verify its SHA-256 after transfer, and delete temporary
   copies according to the agreed retention period. Do not put it in Git or a
   public artifact store.
3. Use a preview PostgreSQL image at the same major version as production (or
   a specifically reviewed newer target). Confirm the preview image's Django
   migration graph can load the production `django_migrations` history. Run
   the preview image's migration plan against the restored preview DB before
   starting the normal web service. Stop if the source has unknown migrations,
   unsafe data migrations, unsupported extensions, or incompatible schema.
4. Synchronize media in one direction from the confirmed production media
   directory to a private preview staging directory, then copy that staging
   content into the preview container's mounted media volume. Use a read-only
   source account and never reverse the rsync source/destination order. Keep
   ownership and permissions appropriate for the app container; do not mount
   the production media directory into the preview. For example, after
   replacing both placeholders with confirmed paths:

   ```sh
   mkdir -m 700 -p /opt/docker/tandoor-preview/media-staging
   rsync -a --no-owner --no-group --partial --info=progress2 \
     <production-read-only-ssh>:/<confirmed-production-media-path>/ \
     /opt/docker/tandoor-preview/media-staging/
   docker compose run --rm --no-deps \
     -v /opt/docker/tandoor-preview/media-staging:/restore:ro \
     --entrypoint /bin/sh web_recipes \
     -c 'cp -a /restore/. /opt/recipes/mediafiles/'
   ```
5. Restore the dump only into the preview database service while the preview
   web service is stopped. Run `sanitize-restored-credentials.py` against
   preview before starting the web service. Use the one-off Python entrypoint
   command shown in the restore section so the normal startup migrations do
   not run before sanitization. The script invalidates copied
   passwords, disables copied users, removes existing social bindings, API
   tokens, sessions, shares, invitations and Telegram bots, clears connector,
   AI and cloud-storage credentials, and disables sync records. Create fresh
   preview tester accounts and assign permissions separately.
6. Treat recipes, comments, uploaded images, and other copied content as
   sensitive even after credential sanitization. Owner approval must cover
   tester access to that content. Verify logs and environment settings do not
   contain production credentials. Confirm the preview can reach only the
   approved Pocket ID endpoint and cannot connect to the production database.
7. Record source and preview database versions, source commit, dump/media
   checksums, preview image digest, sanitization time, and validation outcome
   in the private operations record. Delete the transferred production dump
   when its approved retention window ends.

The restore is one-way. Never synchronize preview database or media changes
back to production.
