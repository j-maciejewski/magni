import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AppHeader } from "@/components/app/AppHeader";
import { DraftSync } from "@/components/app/DraftSync";
import { TabBar } from "@/components/app/TabBar";
import { Path } from "@/config";
import { SessionUserProvider } from "@/context";
import { auth } from "@/server/auth";

export default async function ({ children }: React.PropsWithChildren) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect(Path.LOGIN);

  return (
    <SessionUserProvider user={session.user}>
      <div className="flex min-h-dvh flex-col">
        <AppHeader user={session.user} />
        <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-2 pb-32">
          {children}
        </main>
        <TabBar />
      </div>
      <DraftSync />
    </SessionUserProvider>
  );
}
