import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";

import { isErrorCode } from "@/constants/errors";
import { setLocale } from "@/i18n/actions";
import type { Locale } from "@/i18n/config";
import { getExerciseCue, getExerciseName } from "@/lib/exerciseText";
import { getFormat } from "@/lib/format";

/** Date, number and unit formatters for the active language */
export function useFormat() {
  return getFormat(useLocale());
}

/** Built-in exercise names and cues in the active language */
export function useExerciseText() {
  const locale = useLocale();

  return {
    name: (exercise: Parameters<typeof getExerciseName>[0]) =>
      getExerciseName(exercise, locale),
    cue: (exercise: Parameters<typeof getExerciseCue>[0]) =>
      getExerciseCue(exercise, locale),
  };
}

/** Error codes from the server or `workoutDraft`, anything else is generic */
export function useErrorMessage() {
  const t = useTranslations("errors");

  return (error: unknown) => {
    const code =
      typeof error === "string"
        ? error
        : (error as { message?: unknown } | null)?.message;

    return isErrorCode(code) ? t(code) : t("generic");
  };
}

/** Stores the choice in a cookie and re-renders in place, no reload */
export function useSwitchLocale() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const switchLocale = (locale: Locale) =>
    startTransition(async () => {
      await setLocale(locale);
      router.refresh();
    });

  return [switchLocale, isPending] as const;
}
