import { APP_DESCRIPTION, APP_NAME } from "@/consts";

import { GoogleSignInButton } from "./GoogleSignInButton";

export default function () {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 p-6">
      <div className="flex flex-col items-center gap-4 text-center">
        {/* biome-ignore lint/performance/noImgElement: static svg */}
        <img src="/icon.svg" alt="" className="size-20" />
        <h1 className="text-3xl font-semibold tracking-tight">{APP_NAME}</h1>
        <p className="text-muted-foreground max-w-xs">{APP_DESCRIPTION}</p>
      </div>
      <GoogleSignInButton />
    </main>
  );
}
