import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";

import { messages } from "@/messages";

import {
  isLocale,
  LOCALE_COOKIE,
  negotiateLocale,
  parseAcceptLanguage,
} from "./config";

/** No locale in the URL: the cookie wins, then the browser's languages */
export default getRequestConfig(async () => {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(stored)
    ? stored
    : negotiateLocale(
        parseAcceptLanguage((await headers()).get("accept-language")),
      );

  return { locale, messages: messages[locale] };
});
