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

const numberFormatter = new Intl.NumberFormat("de-DE", {
  maximumFractionDigits: 2,
});

/** 1.250,5 with a decimal comma, matching what the keypad types */
export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

/** 82,5 kg */
export function formatKg(kg: number) {
  return `${formatNumber(kg)} kg`;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Local time in the `YYYY-MM-DDTHH:mm` format `datetime-local` inputs use */
export function toDateTimeLocal(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "1 h 05 min" or "42 min" */
export function formatDuration(from: Date, to: Date) {
  const minutes = Math.max(
    0,
    Math.round((to.getTime() - from.getTime()) / 60_000),
  );
  const hours = Math.floor(minutes / 60);

  return hours > 0 ? `${hours} h ${pad(minutes % 60)} min` : `${minutes} min`;
}

/** 5,25 km */
export function formatKm(km: number) {
  return `${formatNumber(km)} km`;
}

/** "25:30" or "1:05:00", like a treadmill display */
export function formatClock(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`;
}

/** "5:30 /km", or null when there's no distance to pace against */
export function formatPace(durationSeconds: number, distanceKm: number | null) {
  if (!distanceKm) return null;
  return `${formatClock(Math.round(durationSeconds / distanceKm))} /km`;
}
