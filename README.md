<img src="assets/icon.svg" width="64" height="64" alt="">

# Magni

**An offline-first strength training log you install on your phone. Sets you log in a basement gym with no signal are never lost.**

Named after Magni, the Norse god of strength, whose name means "might".

[![CI](https://github.com/j-maciejewski/magni/actions/workflows/ci.yml/badge.svg)](https://github.com/j-maciejewski/magni/actions/workflows/ci.yml)
[![E2E](https://github.com/j-maciejewski/magni/actions/workflows/e2e.yml/badge.svg)](https://github.com/j-maciejewski/magni/actions/workflows/e2e.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)

**Live demo:** [magni-lift.vercel.app](https://magni-lift.vercel.app) (sign in with Google)

<p>
  <img src="docs/screenshots/workout.png" width="220" alt="Logging sets during a workout">
  <img src="docs/screenshots/progress.png" width="220" alt="Estimated 1RM chart for three exercises">
  <img src="docs/screenshots/muscles.png" width="220" alt="Body map of weekly sets per muscle">
  <img src="docs/screenshots/plan.png" width="220" alt="Plan builder with exercise swaps">
</p>

## Why it's more than a CRUD tracker

- **Logging works offline.** The workout in progress lives on the device as you type. Tapping *Finish* queues an upload that retries with backoff until there's a connection, even after the app is closed and reopened. Workout, exercise and set IDs are UUIDs generated on the device, so a retried save is an idempotent upsert and never creates a duplicate.
- **Personal records come from SQL.** Saving a workout runs one grouped query that finds each exercise's previous best (estimated 1RM, heaviest set, max bodyweight reps), then compares the new sets against it in the same transaction. The result is a toast like *"New record: Bench Press 105 kg"*.
- **Training-science features.** Weekly sets per muscle are painted on an SVG body map, with helper muscles counted as half a set (the usual fractional-sets convention) and compared against a 10–20 set target. While you train, the app suggests the next exercise based on your planned focus and warns you after three exercises in a row for the same muscle.
- **Plan builder.** You pick 2–6 days per week, a split and the equipment you have. The app fills every slot with the best exercise your equipment allows, lets you swap through ranked alternatives, and saves each day as an editable routine.
- **Installable PWA.** A Serwist service worker precaches the app and serves an offline fallback page. Updates wait for the user to tap *Update* instead of reloading mid-set. The screen wake lock keeps the phone awake during a workout.
- **Share links without leaking data.** A workout can get a public, revocable link (`/s/<uuid>`) that shows only exercises and sets: no owner name and no notes.
- **Bilingual.** English and Polish with ICU plurals via `next-intl`, including translated names and form cues for the built-in exercises.

## Features

| Area | What you can do |
| --- | --- |
| Workout | Start empty, from a routine or by repeating a past workout. Log kg × reps (or time and distance for cardio). Each exercise shows what you did last time. Decimal commas from Android keypads are accepted. |
| Routines & plans | Save any workout as a routine, reorder exercises with drag and drop, or generate a whole week from the plan builder. |
| History | Every finished workout, which you can view, edit (including the date), delete or share. |
| Progress | Estimated 1RM (Epley), top set, volume or max reps over 1 month / 3 months / 1 year / all time, with up to 3 exercises overlaid. Weekly muscle-volume map. |
| Exercises | 208 built-in exercises with main and helper muscles, form cues, photos and demo clips, plus your own custom exercises. |

Units are metric throughout: weights in kg, distances in km.

## Architecture

```mermaid
flowchart LR
  subgraph Phone["Phone (installed PWA)"]
    UI["React 19 UI<br/>(App Router, RSC + client components)"]
    Draft[("Workout draft<br/>localStorage")]
    Cache[("Persisted query cache<br/>TanStack Query")]
    SW["Service worker<br/>(Serwist precache + offline page)"]
    UI <--> Draft
    UI <--> Cache
  end

  subgraph Vercel["Vercel"]
    Proxy["proxy.ts<br/>(cookie check, redirect)"]
    TRPC["tRPC routers<br/>workout · exercise · routine · progress"]
    Auth["Better Auth<br/>(Google OAuth, DB sessions)"]
    Share["/s/[shareId]<br/>public read-only view"]
  end

  DB[("Neon Postgres<br/>Drizzle ORM + SQL migrations")]

  UI -- "tRPC over HTTP<br/>(batched, streamed, SuperJSON)" --> TRPC
  UI --> Auth
  SW -. "caches app shell" .- UI
  Proxy --> TRPC
  TRPC --> DB
  Auth --> DB
  Share --> DB
```

### What happens when you tap Finish with no signal

```mermaid
sequenceDiagram
  participant U as User
  participant D as Draft (localStorage)
  participant S as DraftSync (React Query mutation)
  participant API as workout.save (tRPC)
  participant DB as Postgres

  U->>D: Finish → set finishedAt
  D->>S: finished draft detected
  S->>API: save(draft with device-generated UUIDs)
  API--xS: network error
  Note over S: paused while offline,<br/>retried with exponential backoff (≤30 s)
  S->>API: save(same payload)
  API->>DB: BEGIN · upsert workout · replace exercises and sets · find PRs · COMMIT
  API-->>S: { id, records }
  S->>D: clear draft only if it's still the same workout
  S-->>U: "Saved, 2 new records"
```

### Data model

`exercise` rows are either built-in (`user_id IS NULL`, stable `slug` for re-seeding, enforced by a partial unique index) or custom per user. A `workout` has ordered `workout_exercise` rows, each with ordered `set` rows. Weights are `numeric(6,2)` in kg. Cardio sets store `duration_seconds` and an optional `distance_km` instead. A `routine` is an ordered list of exercises with set counts. All user-owned tables cascade on user deletion, while exercise references use `restrict` so history can't silently lose its exercises.

## Engineering decisions and trade-offs

- **The device owns the draft, the server owns history.** One in-progress workout in `localStorage` (read through `useSyncExternalStore`, kept in step across tabs) is much simpler than a general sync engine, and it covers the real failure mode: no signal mid-workout. The trade-off is that a draft started on one device doesn't follow you to another.
- **Idempotent saves instead of a queue.** Because IDs are generated on the client, the server can upsert the workout and replace its children in one transaction. Retries, edits of past workouts and duplicate submits all take the same code path.
- **Inputs stay strings until save.** Set fields keep raw text (`"82,"`, `""`) so typing never fights number coercion. Validation (`getSetIssue`) runs on the client for instant feedback and again on the server with Zod.
- **tRPC over REST.** There is one client (this app), so end-to-end types matter more than a public API contract. The same router is called from React Server Components through a server-side caller.
- **Records computed on write and on read.** PR detection runs in SQL over earlier workouts rather than being stored, so editing or deleting an old workout can never leave stale "record" flags behind.
- **Persisted query cache, scoped.** Only the queries the workout screen needs offline (exercise list, last performance) are persisted, and the cache is cleared on sign-out so one account's data never shows for the next.
- **Migrations run on every deploy.** `vercel-build` runs `drizzle-kit migrate` and an idempotent seed before `next build`. CI checks the same steps against an empty Postgres.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React Compiler, Turbopack), React 19, TypeScript (strict, `noUncheckedIndexedAccess`) |
| API | tRPC 11, TanStack Query 5 (with persisted cache), Zod 4, SuperJSON |
| Data | PostgreSQL (Neon), Drizzle ORM and drizzle-kit migrations |
| Auth | Better Auth (Google OAuth, database sessions) |
| UI | Tailwind CSS 4, shadcn/ui on Radix, Recharts, dnd-kit, Sonner |
| PWA | Serwist service worker, Web App Manifest, Screen Wake Lock API |
| i18n | next-intl (English, Polish) |
| Tooling | Bun, Biome, Vitest, Playwright, Lighthouse CI, GitHub Actions, Vercel |

## Local setup

Requirements: [Bun](https://bun.sh) 1.4+ and a Postgres database (a free [Neon](https://neon.tech) project or a local Postgres both work).

```sh
cp .env.example .env   # fill in the values below
bun install
bun run db:migrate     # create tables
bun run db:seed        # built-in exercise library, safe to re-run
bun run dev            # http://localhost:3000
```

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string. On Neon, use the pooled URL. |
| `BETTER_AUTH_SECRET` | in production | Session signing secret: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | yes | `http://localhost:3000` locally, your deployed URL in production |
| `GOOGLE_CLIENT_ID` | yes | Google OAuth client (see below) |
| `GOOGLE_CLIENT_SECRET` | yes | Google OAuth client secret |
| `SKIP_ENV_VALIDATION` | no | Set to `1` to build without the variables above (CI does this) |

The variables are validated at startup by `src/env.js`.

<details>
<summary>Setting up Google sign-in</summary>

In [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials):

1. **OAuth consent screen**: user type *External*, scopes `openid`, `email` and `profile` only, then **Publish app**. These basic scopes don't need Google's verification.
2. **Create credentials → OAuth client ID → Web application**:
   - Authorised JavaScript origins: `http://localhost:3000` and your deployed origin
   - Authorised redirect URIs: `<origin>/api/auth/callback/google` for each origin
3. Copy the client ID and secret into `.env`.

</details>

<details>
<summary>Deploying to Vercel</summary>

Import the repo in Vercel, add a Neon database under **Storage**, and set the environment variables above. The `vercel-build` script runs migrations and the seed before `next build`, so every deploy keeps the database schema in step.

</details>

### Scripts

| Script | Does |
| --- | --- |
| `bun run dev` | Dev server (Turbopack) |
| `bun run build` | Production build |
| `bun run lint` / `bun run check` | Biome format and lint, with or without fixes |
| `bun run tsc` | Typecheck |
| `bun run test` / `bun run test:watch` | Vitest unit tests |
| `bun run test:e2e` | Playwright end-to-end tests against a production build (needs a migrated, seeded database) |
| `bun run test:lhci` | Lighthouse CI budgets on `/login` and a public share page (needs `bun run build` first) |
| `bun run db:generate` | New migration after changing `src/server/db/schema.ts` |
| `bun run db:migrate` / `db:seed` / `db:studio` | Database tasks |

## Testing and CI

- **Unit tests (Vitest)** cover the domain logic that's easy to get subtly wrong: parsing set input (decimal commas, `mm:ss` durations, precision limits), turning a draft into a save payload, estimated 1RM and PR detection, fractional muscle-set counting and week boundaries, and the next-exercise suggestions.
- **End-to-end tests (Playwright)** run a production build (the service worker only exists there) on an emulated phone, signed in with a real, correctly signed better-auth session minted in the global setup, since Google OAuth can't run in CI. They cover logging a workout, the offline path (go offline mid-workout, log more sets, reload with no network so the shell comes from the service worker, finish, reconnect, and assert the server holds exactly one workout with every set), and the public share page without an account. See [`e2e/README.md`](e2e/README.md).
- **Lighthouse CI** asserts performance, accessibility and best-practices scores, Core Web Vitals, and a JavaScript budget on `/login` and a public share page ([`lighthouserc.json`](lighthouserc.json)).
- **GitHub Actions** runs on every push to `main` and on every pull request:
  1. Biome lint and format check, typecheck, unit tests and a production build without secrets.
  2. Migrations on a fresh Postgres 17 container, then the seed twice to prove it's idempotent.
  3. Playwright and Lighthouse CI against a production build and a migrated, seeded Postgres 17, uploading the reports when something fails.

## Roadmap

- [x] Playwright end-to-end tests: log a workout offline, reconnect, and assert it syncs once
- [ ] Natural-language set logging ("3×5 at 100, last set 4") with an LLM, structured output and an eval suite
- [ ] CSV import from other training apps
- [ ] Docker image and infrastructure-as-code deploy to AWS as an alternative to Vercel
- [ ] Multi-device draft sync

## Credits

- Exercise photos: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain)
- Exercise tutorials and demo clips are linked from [MuscleWiki](https://musclewiki.com)

## License

[MIT](LICENSE)
