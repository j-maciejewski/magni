"use client";

import { ChevronRightIcon, HistoryIcon } from "lucide-react";
import Link from "next/link";

import { Button, Skeleton } from "@/components/ui";
import { getHistoryWorkoutPath, Path } from "@/config";
import { formatDuration, formatKg, formatTime } from "@/lib/utils";
import { api, type RouterOutputs } from "@/trpc/react";

type Workout = RouterOutputs["workout"]["list"]["items"][number];

const weekdayFormatter = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const monthFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
});

/** Newest first in, newest first out: consecutive runs of the same month */
function groupByMonth(workouts: Workout[]) {
  const groups: { month: string; items: Workout[] }[] = [];

  for (const workout of workouts) {
    const month = monthFormatter.format(workout.startedAt);
    const group = groups.at(-1);
    if (group?.month === month) group.items.push(workout);
    else groups.push({ month, items: [workout] });
  }

  return groups;
}

export function WorkoutHistory() {
  const { data, isPending, hasNextPage, fetchNextPage, isFetchingNextPage } =
    api.workout.list.useInfiniteQuery(
      {},
      { getNextPageParam: (page) => page.nextCursor },
    );

  const workouts = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-4xl font-bold">History</h1>
      {isPending ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : workouts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <HistoryIcon className="text-muted-foreground size-10" />
          <p className="text-muted-foreground">No workouts logged yet.</p>
          <Button asChild>
            <Link href={Path.WORKOUT}>Start your first workout</Link>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {groupByMonth(workouts).map(({ month, items }) => (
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
                    <li key={workout.id}>
                      <Link
                        href={getHistoryWorkoutPath(workout.id)}
                        className="bg-card active:bg-accent flex items-center gap-4 rounded-2xl border p-3 pr-4"
                      >
                        <div className="bg-secondary flex w-14 shrink-0 flex-col items-center rounded-xl py-1.5">
                          <span className="text-muted-foreground text-[11px] font-medium">
                            {weekdayFormatter.format(workout.startedAt)}
                          </span>
                          <span className="font-display text-3xl leading-none font-bold tabular-nums">
                            {workout.startedAt.getDate()}
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <p className="line-clamp-2 text-sm leading-snug font-medium">
                            {workout.exercises
                              .map(
                                (e) => `${e.exercise.name} ×${e.sets.length}`,
                              )
                              .join(", ")}
                          </p>
                          <span className="text-muted-foreground text-xs tabular-nums">
                            {[
                              formatTime(workout.startedAt),
                              workout.finishedAt &&
                                formatDuration(
                                  workout.startedAt,
                                  workout.finishedAt,
                                ),
                              volume > 0 && formatKg(Math.round(volume)),
                              cardioSeconds > 0 &&
                                `${Math.round(cardioSeconds / 60)} min cardio`,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </div>
                        <ChevronRightIcon className="text-muted-foreground size-4" />
                      </Link>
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
          Load older workouts
        </Button>
      )}
    </div>
  );
}
