import { createHmac } from "node:crypto";

/**
 * better-auth's session cookie is `better-auth.session_token`, with the
 * `__Secure-` prefix only when BETTER_AUTH_URL is https (the e2e server runs
 * on plain http://localhost).
 * See node_modules/better-auth/dist/cookies/index.mjs (createCookieGetter).
 */
export const SESSION_COOKIE = "better-auth.session_token";

/**
 * Signs a session token the way better-auth does when it sets the cookie:
 * `encodeURIComponent(token + "." + base64(HMAC-SHA256(secret, token)))`.
 * Mirrors better-call's `signCookieValue` (dist/crypto.mjs), which
 * `getSignedCookie` verifies on every request, so a wrong secret or encoding
 * shows up as a signed-out redirect rather than passing silently.
 */
export function signSessionToken(token: string, secret: string) {
  const signature = createHmac("sha256", secret).update(token).digest("base64");
  return encodeURIComponent(`${token}.${signature}`);
}
