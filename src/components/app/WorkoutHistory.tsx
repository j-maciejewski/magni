"use client";

import { ChevronRightIcon, HistoryIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button, Skeleton } from "@/components/ui";
import { getHistoryWorkoutPath, Path } from "@/config";
import { useExerciseText, useFormat } from "@/hooks";
import type { Format } from "@/lib/format";
import { api, type RouterOutputs } from "@/trpc/react";

import { SaveAsRoutineButton } from "./SaveAsRoutineButton";

type Workout = RouterOutputs["workout"]["list"]["items"][number];

/** Newest first in, newest first out: consecutive runs of the same month */
function groupByMonth(workouts: Workout[], format: Format) {
  const groups: { month: string; items: Workout[] }[] = [];

  for (const workout of workouts) {
    const month = format.month(workout.startedAt);
    const group = groups.at(-1);
    if (group?.month === month) group.items.push(workout);
    else groups.push({ month, items: [workout] });
  }

  return groups;
}

export function WorkoutHistory() {
  const t = useTranslations("history");
  const format = useFormat();
  const exerciseText = useExerciseText();
  const { data, isPending, hasNextPage, fetchNextPage, isFetchingNextPage } =
    api.workout.list.useInfiniteQuery(
      {},
      { getNextPageParam: (page) => page.nextCursor },
    );

  const workouts = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-3xl leading-none font-semibold">
        {t("heading")}
      </h1>
      {isPending ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : workouts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <HistoryIcon className="text-muted-foreground size-10" />
          <p className="text-muted-foreground">{t("empty")}</p>
          <Button asChild>
            <Link href={Path.WORKOUT}>{t("startFirst")}</Link>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {groupByMonth(workouts, format).map(({ month, items }) => (
            <section key={month} className="flex flex-col gap-2">
              <h2 className="text-muted-foreground px-1 text-sm font-medium">
                {month}
              </h2>
              <ul className="flex flex-col gap-2">
                {items.map((workout) => {
                  const volume = workout.exercises.reduce(
                    (sum, e) =>
                      sum +
                      e.sets.reduce((s, set) => s + set.weightKg * set.reps, 0),
                    0,
                  );
                  const cardioSeconds = workout.exercises.reduce(
                    (sum, e) =>
                      sum +
                      e.sets.reduce(
                        (s, set) => s + (set.durationSeconds ?? 0),
                        0,
                      ),
                    0,
                  );

                  return (
                    <li
                      key={workout.id}
                      className="bg-card flex items-center rounded-xl border pr-2"
                    >
                      <Link
                        href={getHistoryWorkoutPath(workout.id)}
                        className="active:bg-accent flex min-w-0 flex-1 items-center gap-4 rounded-l-2xl p-3 pr-2"
                      >
                        <div className="bg-secondary flex w-14 shrink-0 flex-col items-center rounded-lg py-1.5">
                          <span className="text-muted-foreground text-[11px] font-medium">
                            {format.weekday(workout.startedAt)}
                          </span>
                          <span className="font-display text-3xl leading-none font-semibold tabular-nums">
                            {workout.startedAt.getDate()}
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <p className="line-clamp-2 text-sm leading-snug font-medium">
                            {workout.exercises
                              .map(
                                (e) =>
                                  `${exerciseText.name(e.exercise)} ×${e.sets.length}`,
                              )
                              .join(", ")}
                          </p>
                          <span className="text-muted-foreground text-xs tabular-nums">
                            {[
                              format.time(workout.startedAt),
                              workout.finishedAt &&
                                format.duration(
                                  workout.startedAt,
                                  workout.finishedAt,
                                ),
                              volume > 0 && format.kg(Math.round(volume)),
                              cardioSeconds > 0 &&
                                t("cardio", {
                                  minutes: Math.round(cardioSeconds / 60),
                                }),
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </div>
                        <ChevronRightIcon className="text-muted-foreground size-4" />
                      </Link>
                      <SaveAsRoutineButton
                        compact
                        exercises={workout.exercises.map((e) => ({
                          exerciseId: e.exerciseId,
                          setCount: e.sets.length,
                        }))}
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
      {hasNextPage && (
        <Button
          variant="outline"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {t("loadOlder")}
        </Button>
      )}
    </div>
  );
}
