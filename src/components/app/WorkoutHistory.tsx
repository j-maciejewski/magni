"use client";

import { ChevronRightIcon, HistoryIcon } from "lucide-react";
import Link from "next/link";

import { Button, Skeleton } from "@/components/ui";
import { getHistoryWorkoutPath, Path } from "@/config";
import { formatDate, formatDuration, formatKg, formatTime } from "@/lib/utils";
import { api } from "@/trpc/react";

export function WorkoutHistory() {
  const { data, isPending, hasNextPage, fetchNextPage, isFetchingNextPage } =
    api.workout.list.useInfiniteQuery(
      {},
      { getNextPageParam: (page) => page.nextCursor },
    );

  const workouts = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">History</h1>
      {isPending ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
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
        <ul className="flex flex-col gap-3">
          {workouts.map((workout) => {
            const volume = workout.exercises.reduce(
              (sum, e) =>
                sum + e.sets.reduce((s, set) => s + set.weightKg * set.reps, 0),
              0,
            );
            const cardioSeconds = workout.exercises.reduce(
              (sum, e) =>
                sum +
                e.sets.reduce((s, set) => s + (set.durationSeconds ?? 0), 0),
              0,
            );

            return (
              <li key={workout.id}>
                <Link
                  href={getHistoryWorkoutPath(workout.id)}
                  className="bg-card active:bg-accent flex items-center gap-3 rounded-lg border p-4"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold">
                        {formatDate(workout.startedAt)}
                      </span>
                      <span className="text-muted-foreground text-xs">
                        {formatTime(workout.startedAt)}
                        {workout.finishedAt &&
                          ` · ${formatDuration(workout.startedAt, workout.finishedAt)}`}
                      </span>
                    </div>
                    <p className="text-muted-foreground line-clamp-2 text-sm">
                      {workout.exercises
                        .map((e) => `${e.exercise.name} ×${e.sets.length}`)
                        .join(", ")}
                    </p>
                    <span className="text-muted-foreground text-xs tabular-nums">
                      {[
                        volume > 0 && `${formatKg(Math.round(volume))} volume`,
                        cardioSeconds > 0 &&
                          `${Math.round(cardioSeconds / 60)} min cardio`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </div>
                  <ChevronRightIcon className="text-muted-foreground size-4" />
                </Link>
              </li>
            );
          })}
        </ul>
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
