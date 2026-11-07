export const LOCALES = ["en", "pl"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Only written when the user picks a language; until then it's negotiated */
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Regional tags for `Intl`, so English gets day-month dates and 24 h time */
export const INTL_LOCALES: Record<Locale, string> = {
  en: "en-GB",
  pl: "pl-PL",
};

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  pl: "Polski",
};

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.includes(value as Locale);

/** Polish when the browser lists it at all, otherwise English */
export function negotiateLocale(languages: readonly string[]): Locale {
  return languages.some((language) => /^pl\b/i.test(language.trim()))
    ? "pl"
    : DEFAULT_LOCALE;
}

/** `pl-PL,pl;q=0.9,en;q=0.8` → `["pl-PL", "pl", "en"]`, ignoring q = 0 */
export const parseAcceptLanguage = (header: string | null) =>
  (header ?? "")
    .split(",")
    .map((part) => part.split(";"))
    .filter(([, q]) => !q || Number(q.trim().replace(/^q=/, "")) > 0)
    .map(([tag]) => tag!.trim())
    .filter(Boolean);
