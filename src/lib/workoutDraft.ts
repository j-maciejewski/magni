import {
  type ErrorCode,
  isCardio,
  MAX_DISTANCE_KM,
  MAX_DURATION_SECONDS,
  MAX_REPS,
  MAX_WEIGHT_KG,
  type MuscleGroup,
  type WorkoutSaveInput,
} from "@/constants";
import { formatClock } from "@/lib/utils";
import type { RouterOutputs } from "@/trpc/react";

/** Inputs stay strings while typing so "82," or "" don't get coerced */
export interface DraftSet {
  id: string;
  weightKg: string;
  reps: string;
  /** Cardio only, typed as minutes or "mm:ss" */
  duration: string;
  distanceKm: string;
  /** Ticked off in the editor; drafts from before this leave it out */
  done?: boolean;
}

export interface DraftExercise {
  id: string;
  exerciseId: string;
  /** Picks which set fields apply; drafts from before cardio leave it out */
  cardio?: boolean;
  note: string;
  sets: DraftSet[];
}

export interface WorkoutDraft {
  id: string;
  /** ISO string so the draft survives JSON in localStorage */
  startedAt: string;
  note: string;
  exercises: DraftExercise[];
  /** Muscle groups planned for this workout; only used for suggestions */
  focus?: MuscleGroup[];
  /** Set once Finish is tapped; the draft is kept until the server has it */
  finishedAt: string | null;
}

export const createDraft = (): WorkoutDraft => ({
  id: crypto.randomUUID(),
  startedAt: new Date().toISOString(),
  note: "",
  exercises: [],
  finishedAt: null,
});

export const createDraftSet = (from?: DraftSet): DraftSet => ({
  id: crypto.randomUUID(),
  weightKg: from?.weightKg ?? "",
  reps: from?.reps ?? "",
  duration: from?.duration ?? "",
  distanceKm: from?.distanceKm ?? "",
});

export const createDraftExercise = (
  exerciseId: string,
  cardio: boolean,
): DraftExercise => ({
  id: crypto.randomUUID(),
  exerciseId,
  cardio,
  note: "",
  sets: [createDraftSet()],
});

/** Accepts a decimal comma, which Android keypads often type */
export function parseDecimal(value: string) {
  const trimmed = value.trim().replace(",", ".");
  if (trimmed === "") return null;
  const number = Number(trimmed);
  return Number.isFinite(number) ? number : Number.NaN;
}

/** Minutes ("30", "12,5"), "mm:ss" or "h:mm:ss", in whole seconds */
export function parseDuration(value: string) {
  const trimmed = value.trim();
  if (trimmed === "") return null;

  if (!trimmed.includes(":")) {
    const minutes = parseDecimal(trimmed);
    return minutes === null ? null : Math.round(minutes * 60);
  }

  const parts = trimmed.split(":");
  if (parts.length > 3 || parts.some((p) => !/^\d+$/.test(p))) {
    return Number.NaN;
  }

  const [first, ...rest] = parts.map(Number);
  if (rest.some((n) => n >= 60)) return Number.NaN;

  return rest.reduce((total, n) => total * 60 + n, first!);
}

export const isBlank = (s: DraftSet, cardio: boolean) =>
  cardio
    ? s.duration.trim() === "" && s.distanceKm.trim() === ""
    : s.weightKg.trim() === "" && s.reps.trim() === "";

export type SetIssue = "weight" | "reps" | "duration" | "distance";

const hasAtMostTwoDecimals = (n: number) =>
  Math.abs(n * 100 - Math.round(n * 100)) <= 1e-6;

function getCardioSetIssue(s: DraftSet): SetIssue | null {
  const durationSeconds = parseDuration(s.duration);
  const distanceKm = parseDecimal(s.distanceKm);

  if (
    durationSeconds === null ||
    Number.isNaN(durationSeconds) ||
    durationSeconds < 1 ||
    durationSeconds > MAX_DURATION_SECONDS
  ) {
    return "duration";
  }

  if (
    distanceKm !== null &&
    (Number.isNaN(distanceKm) ||
      distanceKm < 0 ||
      distanceKm > MAX_DISTANCE_KM ||
      !hasAtMostTwoDecimals(distanceKm))
  ) {
    return "distance";
  }

  return null;
}

/** Why a set can't be saved, or null when it's fine or left blank */
export function getSetIssue(s: DraftSet, cardio: boolean): SetIssue | null {
  if (isBlank(s, cardio)) return null;
  if (cardio) return getCardioSetIssue(s);

  const weightKg = parseDecimal(s.weightKg);
  const reps = parseDecimal(s.reps);

  if (
    weightKg === null ||
    Number.isNaN(weightKg) ||
    weightKg < 0 ||
    weightKg > MAX_WEIGHT_KG ||
    !hasAtMostTwoDecimals(weightKg)
  ) {
    return "weight";
  }

  if (
    reps === null ||
    Number.isNaN(reps) ||
    !Number.isInteger(reps) ||
    reps < 1 ||
    reps > MAX_REPS
  ) {
    return "reps";
  }

  return null;
}

/**
 * Blank sets and exercises without sets are dropped. Returns an error code
 * when a half-filled set or an empty workout blocks saving.
 */
export function toSaveInput(
  draft: WorkoutDraft,
  finishedAt: Date,
): { input: WorkoutSaveInput } | { error: ErrorCode } {
  if (
    draft.exercises.some((e) => e.sets.some((s) => getSetIssue(s, !!e.cardio)))
  ) {
    return { error: "FIX_SETS" };
  }

  const exercises = draft.exercises
    .map((e) => ({
      id: e.id,
      exerciseId: e.exerciseId,
      note: e.note,
      sets: e.sets
        .filter((s) => !isBlank(s, !!e.cardio))
        .map((s) =>
          e.cardio
            ? {
                id: s.id,
                durationSeconds: parseDuration(s.duration)!,
                distanceKm: parseDecimal(s.distanceKm),
              }
            : {
                id: s.id,
                weightKg: parseDecimal(s.weightKg)!,
                reps: parseDecimal(s.reps)!,
              },
        ),
    }))
    .filter((e) => e.sets.length > 0);

  if (exercises.length === 0) {
    return { error: "NO_SETS" };
  }

  return {
    input: {
      id: draft.id,
      startedAt: new Date(draft.startedAt),
      finishedAt,
      note: draft.note,
      exercises,
    },
  };
}

/**
 * Turns a saved workout back into an editable draft, with decimals written
 * by `formatDecimal` so they match the language's separator
 */
export function fromWorkout(
  workout: RouterOutputs["workout"]["byId"],
  formatDecimal: (value: number) => string,
): WorkoutDraft {
  return {
    id: workout.id,
    startedAt: workout.startedAt.toISOString(),
    note: workout.note ?? "",
    finishedAt: workout.finishedAt?.toISOString() ?? null,
    exercises: workout.exercises.map((e) => ({
      id: e.id,
      exerciseId: e.exerciseId,
      cardio: isCardio(e.exercise.muscleGroup),
      note: e.note ?? "",
      sets: e.sets.map((s) => ({
        id: s.id,
        weightKg: formatDecimal(s.weightKg),
        reps: String(s.reps),
        duration:
          s.durationSeconds === null ? "" : formatClock(s.durationSeconds),
        distanceKm: s.distanceKm === null ? "" : formatDecimal(s.distanceKm),
        done: true,
      })),
    })),
  };
}

export interface DraftTemplateExercise {
  exerciseId: string;
  cardio: boolean;
  note: string;
  setCount: number;
}

/** A new workout with these exercises and blank sets, ready to fill in */
export const createDraftFrom = (
  exercises: DraftTemplateExercise[],
): WorkoutDraft => ({
  ...createDraft(),
  exercises: exercises.map((e) => ({
    ...createDraftExercise(e.exerciseId, e.cardio),
    note: e.note,
    sets: Array.from({ length: Math.max(1, e.setCount) }, () =>
      createDraftSet(),
    ),
  })),
});

/** Starts a new workout with a past one's exercises, notes and set counts */
export const repeatWorkout = (workout: RouterOutputs["workout"]["byId"]) =>
  createDraftFrom(
    workout.exercises.map((e) => ({
      exerciseId: e.exerciseId,
      cardio: isCardio(e.exercise.muscleGroup),
      note: e.note ?? "",
      setCount: e.sets.length,
    })),
  );

/** Starts a new workout with a routine's exercises and set counts */
export const fromRoutine = (
  routine: RouterOutputs["routine"]["list"][number],
) =>
  createDraftFrom(
    routine.exercises.map((e) => ({
      exerciseId: e.exerciseId,
      cardio: isCardio(e.exercise.muscleGroup),
      note: "",
      setCount: e.setCount,
    })),
  );
