/// <reference lib="webworker" />
import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { NetworkOnly, Serwist } from "serwist";

import { isNetworkOnlyPath } from "@/lib/offlineData";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // New versions wait until the user taps "Update" (see UpdatePrompt)
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    // tRPC queries are GETs that the default `apis` cache would key by URL
    // alone, so one account's workouts could be served to the next. Offline
    // data comes from the query persister instead.
    {
      matcher: ({ sameOrigin, url }) =>
        sameOrigin && isNetworkOnlyPath(url.pathname),
      handler: new NetworkOnly(),
    },
    // Page and RSC caches stay for the offline app shell; they are cleared on
    // sign-out and account switch (see clearRuntimeCaches)
    ...defaultCache,
  ],
  fallbacks: {
    entries: [
      {
        url: "/~offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

serwist.addEventListeners();

// Tapping the rest-timer notification brings the workout back on screen
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windows) => windows[0]?.focus() ?? self.clients.openWindow("/")),
  );
});
