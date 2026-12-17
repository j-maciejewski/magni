#!/usr/bin/env bash
# One-call setup for a worktree: deps, a local Docker DB (shared by all worktrees), migrations, seed,
# and a .env.local pointing at it, so nothing here ever runs against the Neon DB in the main .env.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
main=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
url="postgres://postgres:postgres@localhost:${LOCAL_DB_PORT:-5433}/magni"

if [[ ! -d node_modules || bun.lock -nt node_modules ]]; then
  bun install --frozen-lockfile 2>&1 | tail -2
fi
# --env-file /dev/null: compose would otherwise parse the app's .env
out=$(docker compose --env-file /dev/null up -d --wait 2>&1) || {
  tail -5 <<<"$out" >&2; echo "docker compose up failed: is Docker running?" >&2; exit 1; }

# .env.local beats .env for both Next and bun; only written in worktrees, the main checkout keeps its own setup
if [[ $PWD != "$main" && ! -f .env.local ]]; then
  cat > .env.local <<ENV
DATABASE_URL=$url
BETTER_AUTH_SECRET=local-dev-placeholder-not-a-secret
BETTER_AUTH_URL=http://localhost:3000
# no Google OAuth keys locally: email login only
SKIP_ENV_VALIDATION=1
ENV
  echo ".env.local written (local DB)"
fi
export DATABASE_URL=$url SKIP_ENV_VALIDATION=1
bun run db:migrate 2>&1 | tail -3
bun run db:seed 2>&1 | tail -1
echo "ready (db: $url)"
