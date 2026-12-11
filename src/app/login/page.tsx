import { getTranslations } from "next-intl/server";

import { LanguageToggle } from "@/components/app/LanguageSwitcher";
import { APP_NAME } from "@/consts";

import { GoogleSignInButton } from "./GoogleSignInButton";

export default async function () {
  const t = await getTranslations("meta");

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-10 p-6">
      <LanguageToggle className="absolute top-[calc(env(safe-area-inset-top)+1rem)] right-4" />
      <div className="flex flex-col gap-5">
        {/* biome-ignore lint/performance/noImgElement: static svg */}
        <img src="/icon.svg" alt="" className="size-24" />
        <h1 className="font-display text-5xl leading-none font-semibold">
          {APP_NAME}
        </h1>
        <p className="text-muted-foreground text-lg">{t("description")}</p>
      </div>
      <GoogleSignInButton />
    </main>
  );
}
