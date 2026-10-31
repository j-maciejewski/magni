import { MAX_REPS, MAX_WEIGHT_KG, type WorkoutSaveInput } from "@/constants";
import type { RouterOutputs } from "@/trpc/react";

/** Inputs stay strings while typing so "82," or "" don't get coerced */
export interface DraftSet {
  id: string;
  weightKg: string;
  reps: string;
}

export interface DraftExercise {
  id: string;
  exerciseId: string;
  note: string;
  sets: DraftSet[];
}

export interface WorkoutDraft {
  id: string;
  /** ISO string so the draft survives JSON in localStorage */
  startedAt: string;
  note: string;
  exercises: DraftExercise[];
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
});

export const createDraftExercise = (exerciseId: string): DraftExercise => ({
  id: crypto.randomUUID(),
  exerciseId,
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

const isBlank = (s: DraftSet) =>
  s.weightKg.trim() === "" && s.reps.trim() === "";

export type SetIssue = "weight" | "reps";

/** Why a set can't be saved, or null when it's fine or left blank */
export function getSetIssue(s: DraftSet): SetIssue | null {
  if (isBlank(s)) return null;

  const weightKg = parseDecimal(s.weightKg);
  const reps = parseDecimal(s.reps);

  if (
    weightKg === null ||
    Number.isNaN(weightKg) ||
    weightKg < 0 ||
    weightKg > MAX_WEIGHT_KG ||
    Math.abs(weightKg * 100 - Math.round(weightKg * 100)) > 1e-6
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
 * Blank sets and exercises without sets are dropped. Returns an error message
 * when a half-filled set or an empty workout blocks saving.
 */
export function toSaveInput(
  draft: WorkoutDraft,
  finishedAt: Date,
): { input: WorkoutSaveInput } | { error: string } {
  if (draft.exercises.some((e) => e.sets.some(getSetIssue))) {
    return { error: "Fix the highlighted sets first" };
  }

  const exercises = draft.exercises
    .map((e) => ({
      id: e.id,
      exerciseId: e.exerciseId,
      note: e.note,
      sets: e.sets
        .filter((s) => !isBlank(s))
        .map((s) => ({
          id: s.id,
          weightKg: parseDecimal(s.weightKg)!,
          reps: parseDecimal(s.reps)!,
        })),
    }))
    .filter((e) => e.sets.length > 0);

  if (exercises.length === 0) {
    return { error: "Log at least one set" };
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

/** Turns a saved workout back into an editable draft */
export function fromWorkout(
  workout: RouterOutputs["workout"]["byId"],
): WorkoutDraft {
  return {
    id: workout.id,
    startedAt: workout.startedAt.toISOString(),
    note: workout.note ?? "",
    finishedAt: workout.finishedAt?.toISOString() ?? null,
    exercises: workout.exercises.map((e) => ({
      id: e.id,
      exerciseId: e.exerciseId,
      note: e.note ?? "",
      sets: e.sets.map((s) => ({
        id: s.id,
        weightKg: String(s.weightKg).replace(".", ","),
        reps: String(s.reps),
      })),
    })),
  };
}
