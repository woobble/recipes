#!/usr/bin/env bash
set -euo pipefail

if [[ -e .env ]]; then
  echo "Refusing to overwrite .env. Move or remove it deliberately before retrying." >&2
  exit 1
fi
if ! command -v openssl >/dev/null 2>&1; then
  echo "openssl is required to generate isolated preview credentials." >&2
  exit 1
fi

umask 077
mkdir -p secrets backups
chmod 700 secrets backups

postgres_password="$(openssl rand -hex 32)"
django_secret="$(openssl rand -hex 64)"

cat > .env <<EOF
PREVIEW_HOSTNAME=preview.example.invalid
PREVIEW_HTTP_PORT=8083
PREVIEW_IMAGE=ghcr.io/woobble/recipes:preview
POSTGRES_IMAGE=postgres:16-alpine
POSTGRES_DB=recipes_preview
POSTGRES_USER=recipes_preview
POSTGRES_PASSWORD=${postgres_password}
DJANGO_SECRET_KEY=${django_secret}
EOF
chmod 600 .env

echo "Created .env with fresh PostgreSQL and Django secrets (mode 0600)."
echo "Set PREVIEW_HOSTNAME only after the owner confirms the host configuration."
echo "Copy and edit pocket-id-providers.example.json as secrets/pocket-id-providers.json."
