import { type DraftExercise, isBlank } from "./workoutDraft";

/**
 * A rest countdown kept as wall-clock timestamps, not ticks, so it stays
 * right after the phone sleeps, the tab is throttled or the page reloads.
 */
export interface RestTimer {
  /** Epoch ms when the rest is over */
  endsAt: number;
  /** Full length in ms, for the progress bar; grows and shrinks with ±15 s */
  durationMs: number;
}

/** Choices offered in settings; 0 turns the automatic timer off */
export const REST_PRESETS_SECONDS = [0, 30, 60, 90, 120, 150, 180, 240, 300];

export const DEFAULT_REST_SECONDS = 90;

export const REST_STEP_SECONDS = 15;

/** Never runs longer than this, however often +15 s is tapped */
export const MAX_REST_SECONDS = 15 * 60;

/**
 * A timer that ran out more than this long ago, say while the app was closed,
 * is dropped quietly instead of buzzing about a rest that's long over.
 */
export const STALE_AFTER_MS = 30_000;

export function startRest(seconds: number, now: number): RestTimer {
  const durationMs = Math.min(seconds, MAX_REST_SECONDS) * 1000;
  return { endsAt: now + durationMs, durationMs };
}

/** Moves the end by `seconds`; null once there's no time left */
export function adjustRest(
  timer: RestTimer,
  seconds: number,
  now: number,
): RestTimer | null {
  const remaining = Math.min(
    getRemainingMs(timer, now) + seconds * 1000,
    MAX_REST_SECONDS * 1000,
  );
  if (remaining <= 0) return null;

  const elapsed = Math.max(0, timer.durationMs - getRemainingMs(timer, now));
  return { endsAt: now + remaining, durationMs: elapsed + remaining };
}

export function getRemainingMs(timer: RestTimer, now: number) {
  return Math.max(0, timer.endsAt - now);
}

/** Whole seconds left, rounded up so 0:00 shows only once it's over */
export function getRemainingSeconds(timer: RestTimer, now: number) {
  return Math.ceil(getRemainingMs(timer, now) / 1000);
}

/** Share of the rest still to go, from 1 down to 0 */
export function getRemainingShare(timer: RestTimer, now: number) {
  if (timer.durationMs <= 0) return 0;
  return Math.min(1, getRemainingMs(timer, now) / timer.durationMs);
}

export function isOver(timer: RestTimer, now: number) {
  return now >= timer.endsAt;
}

export function isStale(timer: RestTimer, now: number) {
  return now - timer.endsAt > STALE_AFTER_MS;
}

/** Reads a stored timer, ignoring anything malformed */
export function parseRestTimer(raw: string | null): RestTimer | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      value &&
      typeof value === "object" &&
      "endsAt" in value &&
      "durationMs" in value &&
      Number.isFinite(value.endsAt) &&
      Number.isFinite(value.durationMs)
    ) {
      return {
        endsAt: value.endsAt as number,
        durationMs: value.durationMs as number,
      };
    }
  } catch {}
  return null;
}

/**
 * How many strength sets are ticked off. The timer starts when this goes up,
 * so un-ticking a set, editing weights or finishing a cardio interval doesn't.
 */
export function countLiftedSets(exercises: DraftExercise[]) {
  let done = 0;
  for (const exercise of exercises) {
    if (exercise.cardio) continue;
    for (const s of exercise.sets) if (s.done && !isBlank(s, false)) done++;
  }
  return done;
}
