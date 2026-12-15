"use client";

import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { QueryClient } from "@tanstack/react-query";
import {
  type Persister,
  PersistQueryClientProvider,
} from "@tanstack/react-query-persist-client";
import { httpBatchStreamLink, loggerLink } from "@trpc/client";
import { createTRPCReact } from "@trpc/react-query";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import { useState } from "react";
import SuperJSON from "superjson";

import {
  limitPersistedQueries,
  matchRule,
  PERSIST_BUSTER,
} from "@/lib/persistedQueries";
import { migrateStorageKeys, STORAGE_PREFIX } from "@/lib/storageKeys";
import type { AppRouter } from "@/server/api/root";

const PERSIST_MAX_AGE = 1000 * 60 * 60 * 24 * 7;
const PERSIST_KEY = `${STORAGE_PREFIX}queries`;
const EXERCISE_STALE_TIME = 1000 * 60 * 60;

// Runs when the root layout loads this module, before anything reads storage
if (typeof window !== "undefined") migrateStorageKeys(window.localStorage);

// Short stale time so tab switches reuse data without refetching every time;
// long gc time so persisted queries outlive an unmounted screen
const createQueryClient = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30 * 1000, gcTime: PERSIST_MAX_AGE },
    },
  });
  // Exercises only change through this app's own mutations, which invalidate
  // them, so the seven screens that read them needn't refetch on every mount
  for (const path of [
    ["exercise", "list"],
    ["exercise", "byId"],
  ]) {
    queryClient.setQueryDefaults([path], { staleTime: EXERCISE_STALE_TIME });
  }
  return queryClient;
};

/**
 * Writes at most once a second (the persister's default throttle), after
 * trimming entries that would otherwise pile up for the whole max age
 */
const persister: Persister | undefined = (() => {
  if (typeof window === "undefined") return undefined;
  const storagePersister = createSyncStoragePersister({
    storage: window.localStorage,
    key: PERSIST_KEY,
    serialize: SuperJSON.stringify,
    deserialize: SuperJSON.parse,
  });
  return {
    ...storagePersister,
    persistClient: (client) =>
      storagePersister.persistClient({
        ...client,
        clientState: {
          ...client.clientState,
          queries: limitPersistedQueries(client.clientState.queries),
        },
      }),
  };
})();

/** Signing out must not leave one account's exercises for the next */
export function clearPersistedQueries() {
  getQueryClient().clear();
  localStorage.removeItem(PERSIST_KEY);
}

let clientQueryClientSingleton: QueryClient | undefined;
const getQueryClient = () => {
  if (typeof window === "undefined") {
    // Server: always make a new query client
    return createQueryClient();
  }
  // Browser: use singleton pattern to keep the same query client
  return (clientQueryClientSingleton ??= createQueryClient());
};

export const api = createTRPCReact<AppRouter>();

/**
 * Inference helper for inputs.
 *
 * @example type HelloInput = RouterInputs['example']['hello']
 */
export type RouterInputs = inferRouterInputs<AppRouter>;

/**
 * Inference helper for outputs.
 *
 * @example type HelloOutput = RouterOutputs['example']['hello']
 */
export type RouterOutputs = inferRouterOutputs<AppRouter>;

const rawTrpcClient = api.createClient({
  links: [
    loggerLink({
      enabled: (op) =>
        process.env.NODE_ENV === "development" ||
        (op.direction === "down" && op.result instanceof Error),
    }),
    httpBatchStreamLink({
      transformer: SuperJSON,
      url: getBaseUrl() + "/api/trpc",
    }),
  ],
});

export function TRPCReactProvider(props: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  const [trpcClient] = useState(() => rawTrpcClient);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: persister!,
        maxAge: PERSIST_MAX_AGE,
        buster: PERSIST_BUSTER,
        dehydrateOptions: {
          shouldDehydrateQuery: ({ queryKey, state }) =>
            state.status === "success" && !!matchRule(queryKey),
        },
      }}
    >
      <api.Provider client={trpcClient} queryClient={queryClient}>
        {props.children}
      </api.Provider>
    </PersistQueryClientProvider>
  );
}

function getBaseUrl() {
  if (typeof window !== "undefined") return window.location.origin;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:${process.env.PORT ?? 3000}`;
}
