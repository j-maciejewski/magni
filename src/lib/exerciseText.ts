import type { Locale } from "@/i18n/config";
import { exercisesPl } from "@/messages/exercises.pl";

/** Built-in exercises have a slug; the user's own are shown as typed */
interface ExerciseText {
  slug: string | null;
  name: string;
}

const translationFor = (exercise: ExerciseText, locale: Locale) =>
  locale === "pl" && exercise.slug ? exercisesPl[exercise.slug] : undefined;

export const getExerciseName = (exercise: ExerciseText, locale: Locale) =>
  translationFor(exercise, locale)?.name ?? exercise.name;

export const getExerciseCue = (
  exercise: ExerciseText & { cue: string | null },
  locale: Locale,
) => translationFor(exercise, locale)?.cue ?? exercise.cue;
