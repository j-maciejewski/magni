import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const dateFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("de-DE", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** 31.10.2026 */
export function formatDate(date: Date) {
  return dateFormatter.format(date);
}

/** 18:05 */
export function formatTime(date: Date) {
  return timeFormatter.format(date);
}

/** 82.5 kg, trailing zeros dropped */
export function formatKg(kg: number) {
  return `${Number(kg.toFixed(2))} kg`;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Local time in the `YYYY-MM-DDTHH:mm` format `datetime-local` inputs use */
export function toDateTimeLocal(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
