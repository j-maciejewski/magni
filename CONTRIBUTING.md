# Contributing

This is a personal project, but issues and small pull requests are welcome.

1. Follow [Local setup](README.md#local-setup) in the README.
2. Branch off `main` (`feat/…`, `fix/…`, `chore/…`).
3. Before opening a PR, run:

   ```sh
   bun run lint   # Biome: format and lint, with fixes
   bun run tsc    # typecheck
   bun run test   # Vitest unit tests
   ```

4. Schema changes: edit `src/server/db/schema.ts`, then run `bun run db:generate` and commit the new migration under `drizzle/`.
5. User-facing text goes in both `src/messages/en.ts` and `src/messages/pl.ts`.
6. Use [Conventional Commits](https://www.conventionalcommits.org/) for messages (`feat:`, `fix:`, `chore:`, …).

CI runs the same checks, plus a migration and seed run against a fresh Postgres.
