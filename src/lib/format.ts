import { INTL_LOCALES, type Locale } from "@/i18n/config";

import { formatClock, pad } from "./utils";

/** Units stay metric in every language; only separators and names change */
function createFormat(locale: Locale) {
  const tag = INTL_LOCALES[locale];

  const date = new Intl.DateTimeFormat(tag, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const shortDate = new Intl.DateTimeFormat(tag, {
    day: "2-digit",
    month: "2-digit",
  });
  const time = new Intl.DateTimeFormat(tag, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const weekday = new Intl.DateTimeFormat(tag, { weekday: "short" });
  const longDate = new Intl.DateTimeFormat(tag, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const month = new Intl.DateTimeFormat(tag, {
    month: "long",
    year: "numeric",
  });
  const number = new Intl.NumberFormat(tag, { maximumFractionDigits: 2 });
  const decimal = new Intl.NumberFormat(tag, {
    maximumFractionDigits: 2,
    useGrouping: false,
  });

  return {
    /** 31/10/2026 or 31.10.2026 */
    date: (value: Date | number) => date.format(value),
    /** Saturday 31 October or sobota, 31 października */
    longDate: (value: Date | number) => longDate.format(value),
    /** 31/10 or 31.10 */
    shortDate: (value: Date | number) => shortDate.format(value),
    /** 18:05 */
    time: (value: Date) => time.format(value),
    /** Sat or sob. */
    weekday: (value: Date) => weekday.format(value),
    /** October 2026 or październik 2026 */
    month: (value: Date) => month.format(value),
    /** 1,250.5 or 1 250,5 */
    number: (value: number) => number.format(value),
    /** 1250.5 or 1250,5: no grouping, so `parseDecimal` reads it back */
    decimal: (value: number) => decimal.format(value),
    /** 82.5 kg or 82,5 kg */
    kg: (kg: number) => `${number.format(kg)} kg`,
    /** 5.25 km or 5,25 km */
    km: (km: number) => `${number.format(km)} km`,
    /** "1 h 05 min" or "42 min" */
    duration: (from: Date, to: Date) => {
      const minutes = Math.max(
        0,
        Math.round((to.getTime() - from.getTime()) / 60_000),
      );
      const hours = Math.floor(minutes / 60);

      return hours > 0
        ? `${hours} h ${pad(minutes % 60)} min`
        : `${minutes} min`;
    },
    /** "5:30 /km", or null when there's no distance to pace against */
    pace: (durationSeconds: number, distanceKm: number | null) =>
      distanceKm
        ? `${formatClock(Math.round(durationSeconds / distanceKm))} /km`
        : null,
  };
}

export type Format = ReturnType<typeof createFormat>;

const cache = new Map<Locale, Format>();

export function getFormat(locale: Locale): Format {
  let format = cache.get(locale);
  if (!format) cache.set(locale, (format = createFormat(locale)));
  return format;
}
