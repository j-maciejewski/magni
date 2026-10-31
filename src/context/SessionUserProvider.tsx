"use client";

import { createContext, useContext } from "react";

import type { Session } from "@/server/auth";

const SessionUserContext = createContext<Session["user"] | null>(null);

export function SessionUserProvider({
  user,
  children,
}: React.PropsWithChildren<{ user: Session["user"] }>) {
  return (
    <SessionUserContext.Provider value={user}>
      {children}
    </SessionUserContext.Provider>
  );
}

/** Only usable inside the authenticated `(app)` layout */
export function useSessionUser() {
  const user = useContext(SessionUserContext);
  if (!user) throw new Error("useSessionUser used outside the (app) layout");
  return user;
}
