"use client";

import { WifiOffIcon } from "lucide-react";
import { useLocale } from "next-intl";
import { useSyncExternalStore } from "react";

import {
  isLocale,
  LOCALE_COOKIE,
  type Locale,
  negotiateLocale,
} from "@/i18n/config";
import { messages } from "@/messages";

const subscribe = () => () => {};

/** Read on the device: the precached copy may predate a language switch */
function getDeviceLocale(): Locale {
  const stored = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${LOCALE_COOKIE}=`))
    ?.slice(LOCALE_COOKIE.length + 1);

  return isLocale(stored) ? stored : negotiateLocale(navigator.languages);
}

export default function () {
  const renderedLocale = useLocale();
  const locale = useSyncExternalStore(
    subscribe,
    getDeviceLocale,
    () => renderedLocale,
  );
  const t = messages[locale].offline;

  return (
    <main
      lang={locale}
      className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center"
    >
      <WifiOffIcon className="text-muted-foreground size-10" />
      <h1 className="font-display text-2xl font-semibold">{t.title}</h1>
      <p className="text-muted-foreground max-w-xs text-sm">{t.body}</p>
    </main>
  );
}
