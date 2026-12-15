import "server-only";
import { QueryClient } from "@tanstack/react-query";
import { createHydrationHelpers } from "@trpc/react-query/rsc";
import { headers } from "next/headers";
import { cache } from "react";

import { type AppRouter, createCaller } from "@/server/api/root";
import { createTRPCContext } from "@/server/api/trpc";

/**
 * This wraps the `createTRPCContext` helper and provides the required context for the tRPC API when
 * handling a tRPC call from a React Server Component.
 */
const createContext = cache(async () => {
  const heads = new Headers(await headers());
  heads.set("x-trpc-source", "rsc");

  return createTRPCContext({
    headers: heads,
  });
});

/**
 * One query client per request. Its data reaches the browser through the RSC
 * payload, which keeps Dates intact on its own, so no transformer is needed.
 * The stale time matches the browser client, so a hydrated query is not
 * refetched the moment it mounts.
 */
const getQueryClient = cache(
  () =>
    new QueryClient({ defaultOptions: { queries: { staleTime: 30 * 1000 } } }),
);

const caller = createCaller(createContext);

export const { trpc: api, HydrateClient } = createHydrationHelpers<AppRouter>(
  caller,
  getQueryClient,
);
