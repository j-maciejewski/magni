<img src="assets/icon.svg" width="64" height="64" alt="">

# Barbell Log

Log workouts on your phone, see your history, and graph your progress per exercise. An installable PWA built with Next.js, deployed on Vercel.

- **Workout**: start a session, add exercises, log kg × reps. The workout in progress is saved on the phone as you type and uploads when you tap Finish, retrying until there's a connection. Each exercise shows what you did last time.
- **Routines**: save a past workout as a named routine, then start a workout from it with the same exercises and set counts. Rename or delete routines from the home screen.
- **History**: every finished workout, which you can view, edit (including the date) or delete.
- **Progress**: estimated 1RM, top set, volume or max reps over time, with up to 3 exercises overlaid. The Muscles tab paints a body map with each muscle's weekly sets against a 10–20 set target, helper muscles counting as half a set.
- **Exercises**: 208 built-in exercises with form cues, start and end photos, main and helper muscles, and MuscleWiki tutorial links (Polish pages when the app is in Polish), plus your own custom exercises.

Stack: Next.js 16, tRPC, Drizzle on Neon Postgres, Better Auth (Google), Tailwind + shadcn/ui, Recharts, Serwist.

## Setup

### 1. Database (Neon)

In the Vercel project, open **Storage → Create → Neon** and connect it to the project. Copy the pooled connection string into `DATABASE_URL`.

### 2. Google sign-in

In [Google Cloud Console](https://console.cloud.google.com/apis/credentials):

1. **OAuth consent screen**: user type *External*, scopes `openid`, `email` and `profile` only, then **Publish app** so any Google account can sign in. Basic scopes don't need Google's verification.
2. **Credentials → Create credentials → OAuth client ID → Web application**:
   - Authorised JavaScript origins: `https://<app>.vercel.app`, `http://localhost:3000`
   - Authorised redirect URIs: `https://<app>.vercel.app/api/auth/callback/google`, `http://localhost:3000/api/auth/callback/google`
3. Copy the client ID and secret.

### 3. Environment variables

Copy `.env.example` to `.env` for local development, and add the same variables in Vercel → Settings → Environment Variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | `http://localhost:3000` locally, `https://<app>.vercel.app` in production |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | from step 2 |

### 4. Run locally

```sh
bun install
bun run db:migrate   # create tables
bun run db:seed      # built-in exercise library, safe to re-run
bun run dev
```

### 5. Deploy

Push to GitHub and import the repo in Vercel. The `vercel-build` script runs migrations and the seed before `next build`, so every deploy keeps the database in step.

### Install on Android

Open the deployed URL in Chrome and choose **⋮ → Add to Home screen → Install**.

## Scripts

| Script | Does |
| --- | --- |
| `bun run dev` | dev server |
| `bun run lint` | Biome check with fixes |
| `bun run tsc` | typecheck |
| `bun run db:generate` | new migration after changing `src/server/db/schema.ts` |
| `bun run db:migrate` / `db:seed` / `db:studio` | database tasks |
