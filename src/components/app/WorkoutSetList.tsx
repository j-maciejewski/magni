"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui";
import { isCardio, type MuscleGroup } from "@/constants";
import { useExerciseText, useFormat } from "@/hooks";
import type { RecordMetric } from "@/lib/metrics";
import { formatClock } from "@/lib/utils";

type ListedExercise = {
  id: string;
  note?: string | null;
  exercise: {
    name: string;
    slug: string | null;
    muscleGroup: MuscleGroup;
    isBodyweight: boolean;
    oneRepPerSet: boolean;
  };
  sets: {
    id: string;
    weightKg: number;
    reps: number;
    durationSeconds: number | null;
    distanceKm: number | null;
  }[];
};

/**
 * Every exercise of a logged workout with its sets and PRs. Renders on the
 * server for shared links and in the app for history.
 */
export function WorkoutSetList<T extends ListedExercise>({
  exercises,
  records,
  exerciseHref,
}: {
  exercises: T[];
  records: { setId: string; metric: RecordMetric }[];
  /** Links each exercise name when given */
  exerciseHref?: (exercise: T) => string;
}) {
  const t = useTranslations("workoutDetail");
  const tMetrics = useTranslations("metrics");
  const format = useFormat();
  const exerciseText = useExerciseText();

  const recordLabels = new Map<string, string[]>();
  for (const r of records) {
    recordLabels.set(r.setId, [
      ...(recordLabels.get(r.setId) ?? []),
      tMetrics(r.metric),
    ]);
  }

  return exercises.map((e) => (
    <section key={e.id} className="bg-card rounded-2xl border">
      <header className="border-b px-4 py-3">
        {exerciseHref ? (
          <Link href={exerciseHref(e)} className="font-semibold">
            {exerciseText.name(e.exercise)}
          </Link>
        ) : (
          <h2 className="font-semibold">{exerciseText.name(e.exercise)}</h2>
        )}
        {e.note && <p className="text-muted-foreground text-sm">{e.note}</p>}
      </header>
      <ol className="divide-y">
        {e.sets.map((set, index) => (
          <li
            key={set.id}
            className="flex items-center gap-4 px-4 py-2.5 tabular-nums"
          >
            <span className="bg-secondary text-muted-foreground font-display flex size-7 items-center justify-center rounded-full text-sm font-semibold">
              {index + 1}
            </span>
            {isCardio(e.exercise.muscleGroup) ? (
              <>
                <span className="font-display flex-1 text-xl font-semibold">
                  {formatClock(set.durationSeconds ?? 0)}
                  {set.distanceKm ? ` · ${format.km(set.distanceKm)}` : ""}
                </span>
                <span className="text-muted-foreground text-sm">
                  {format.pace(set.durationSeconds ?? 0, set.distanceKm)}
                </span>
              </>
            ) : (
              <>
                <span className="font-display flex-1 text-xl font-semibold">
                  {e.exercise.isBodyweight
                    ? set.weightKg > 0
                      ? t("bodyweightPlus", {
                          weight: format.kg(set.weightKg),
                        })
                      : t("bodyweight")
                    : format.kg(set.weightKg)}
                </span>
                {recordLabels.has(set.id) && (
                  <Badge
                    title={t("newPr", {
                      metrics: recordLabels.get(set.id)!.join(", "),
                    })}
                  >
                    {t("pr")}
                  </Badge>
                )}
                {!e.exercise.oneRepPerSet && (
                  <span className="font-display text-xl font-semibold">
                    × {set.reps}
                  </span>
                )}
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  ));
}
