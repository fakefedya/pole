#!/usr/bin/env bash
set -Eeuo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
exec sudo docker compose --env-file .env.production -f docker-compose.production.yml "$@"
