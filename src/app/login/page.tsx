import { APP_DESCRIPTION, APP_NAME } from "@/consts";

import { GoogleSignInButton } from "./GoogleSignInButton";

export default function () {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-10 p-6">
      <div className="flex flex-col gap-5">
        {/* biome-ignore lint/performance/noImgElement: static svg */}
        <img src="/icon.svg" alt="" className="size-24" />
        <h1 className="font-display text-6xl leading-[0.9] font-bold">
          {APP_NAME}
        </h1>
        <p className="text-muted-foreground text-lg">{APP_DESCRIPTION}</p>
      </div>
      <GoogleSignInButton />
    </main>
  );
}
