<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Gym Log: agent guide

## Commands
- New worktree: `scripts/agent/setup.sh` installs deps, starts the shared local Docker DB (`docker-compose.yml`, port 5433), applies migrations, seeds, and writes `.env.local` pointing at it. The main checkout's `.env` points at Neon: never run migrations, seeds or tests against it.
- Verify: `scripts/agent/verify.sh` runs CI's checks (biome ci, tsc, test; `--build` adds the build) and prints `ok <step>` or only the failure's tail.

## Token-saving tips
- Next.js docs (the block above): grep `node_modules/next/dist/docs/` for the API you are changing and read only that section, once per thread. Don't read whole guides; agents here read them hundreds of times a month.
- Grep before reading; pipe long output through `tail`/`grep`.
