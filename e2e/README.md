# End-to-end tests

Playwright drives a **production build** (`next build` + `next start`) on an emulated Pixel 7. It has to be a production build because the service worker, and so everything offline, only exists there.

## Running locally

You need a migrated and seeded Postgres. A throwaway container works:

```sh
docker run -d --name magni-e2e-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=magni \
  -p 127.0.0.1:5432:5432 postgres:17-alpine

export DATABASE_URL=postgres://postgres:postgres@localhost:5432/magni
BETTER_AUTH_URL=http://localhost:4317 GOOGLE_CLIENT_ID=x GOOGLE_CLIENT_SECRET=x \
  sh -c 'bun run db:migrate && bun run db:seed'

bunx playwright install chromium   # once
bun run test:e2e                    # builds, starts on :4317, runs the specs
E2E_SKIP_BUILD=1 bun run test:e2e   # reuse the existing .next build
bunx playwright show-report         # traces, videos and screenshots of failures
```

Every value the server and the tests must agree on (port, secret, database URL, test users, the seeded share id) lives in [`env.ts`](env.ts) and can be overridden from the environment.

## Signing in without Google

Google OAuth can't run in CI, so [`global-setup.ts`](global-setup.ts) does what a sign-in would have done:

1. Upserts a test user and inserts a `session` row with a random token.
2. Signs the token the way better-auth does, `encodeURIComponent(token + "." + base64(HMAC-SHA256(BETTER_AUTH_SECRET, token)))`, see [`auth.ts`](auth.ts). This mirrors `signCookieValue` in `better-call`, which better-auth uses for `setSignedCookie`.
3. Saves it as the `better-auth.session_token` cookie in Playwright's storage state.

The server then checks the cookie exactly as it checks a real one: the signature against `BETTER_AUTH_SECRET`, then the session row in Postgres. There's no test-only backdoor in the app.

## Specs

| Spec | What it proves |
| --- | --- |
| `log-workout.spec.ts` | Start a workout, add an exercise, log and tick off sets, finish; the exact weights and reps are in Postgres |
| `offline-sync.spec.ts` | Go offline mid-workout, log more sets, reload (the response must come from the service worker and the draft must survive), finish while offline (nothing reaches the server), reconnect; the server holds **exactly one** workout, under the id the device generated, with all three sets, and a later reload doesn't upload it again |
| `share-page.spec.ts` | A seeded public share renders for a visitor with no cookies, an unknown id shows the not-shared message, and the app itself still redirects to `/login` |

The specs share one user and assert on its rows, so they run serially and each one starts by clearing that user's history.

## Lighthouse CI

[`lighthouserc.json`](../lighthouserc.json) runs Lighthouse three times on `/login` and the seeded share page (`bun e2e/seed-share.ts` creates it) and asserts on the median run. The JavaScript budgets are set just above what was measured on 2026-12-15; tighten them whenever a change shrinks the bundle.

```sh
bun run build
bun e2e/seed-share.ts
CHROME_PATH="$(bun -e 'console.log(require("playwright-core").chromium.executablePath())')" \
  BETTER_AUTH_URL=http://localhost:4318 BETTER_AUTH_SECRET=local-placeholder-secret \
  GOOGLE_CLIENT_ID=x GOOGLE_CLIENT_SECRET=x bun run test:lhci
```
