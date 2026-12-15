import type { TRPCError } from "@trpc/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { getHTTPStatusCodeFromError } from "@trpc/server/http";
import type { NextRequest } from "next/server";

import { env } from "@/env";
import { appRouter } from "@/server/api/root";
import { createTRPCContext } from "@/server/api/trpc";

/**
 * This wraps the `createTRPCContext` helper and provides the required context for the tRPC API when
 * handling a HTTP request (e.g. when you make requests from Client Components).
 */
const createContext = async (req: NextRequest) => {
  return createTRPCContext({
    headers: req.headers,
  });
};

type ErrorCause = Error & { code?: unknown; constraint_name?: unknown };

/**
 * What a server error leaves in the logs outside development. Messages are
 * left out on purpose: Drizzle's quote the query parameters (notes, names)
 * and Postgres' can quote row values, so only the error classes, the
 * SQLSTATE, the constraint and stack frames are kept.
 */
function describeServerError(error: TRPCError) {
  const causes: string[] = [];
  let sqlState: string | null = null;
  let constraint: string | null = null;
  let frames: string[] = [];

  // tRPC wraps the thrown error, Drizzle wraps the driver's
  for (
    let cause = error.cause as ErrorCause | undefined;
    cause instanceof Error && causes.length < 5;
    cause = cause.cause as ErrorCause | undefined
  ) {
    causes.push(cause.constructor.name);
    if (typeof cause.code === "string") sqlState ??= cause.code;
    if (typeof cause.constraint_name === "string") {
      constraint ??= cause.constraint_name;
    }
    // The first line of a stack repeats the message
    if (frames.length === 0 && cause.stack) {
      frames = cause.stack
        .split("\n")
        .slice(1, 6)
        .map((line) => line.trim());
    }
  }

  return { code: error.code, causes, sqlState, constraint, frames };
}

const handler = (req: NextRequest) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => createContext(req),
    onError: ({ path, type, error }) => {
      if (env.NODE_ENV === "development") {
        console.error(
          `❌ tRPC failed on ${path ?? "<no-path>"}: ${error.message}`,
        );
        return;
      }

      // Bad input, NOT_FOUND and the like are the client's problem
      if (getHTTPStatusCodeFromError(error) < 500) return;

      console.error(
        JSON.stringify({
          msg: "tRPC server error",
          path: path ?? null,
          type,
          ...describeServerError(error),
        }),
      );
    },
  });

export { handler as GET, handler as POST };
