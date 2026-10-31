import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AppHeader, TabBar } from "@/components/app";
import { Path } from "@/config";
import { auth } from "@/server/auth";

export default async function ({ children }: React.PropsWithChildren) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect(Path.LOGIN);

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader user={session.user} />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-4 pb-28">
        {children}
      </main>
      <TabBar />
    </div>
  );
}
