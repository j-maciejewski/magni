import { DumbbellIcon } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { cache } from "react";

import { WorkoutSetList } from "@/components/app/WorkoutSetList";
import { Button } from "@/components/ui";
import { Path } from "@/config";
import { APP_NAME } from "@/consts";
import { isLocale } from "@/i18n/config";
import { getFormat } from "@/lib/format";
import { getWorkoutVolume } from "@/lib/workoutStats";
import { getSharedWorkout } from "@/server/api/routers/workout";
import { db } from "@/server/db";

type Props = { params: Promise<{ shareId: string }> };

// Metadata and the page read the same workout once per request
const load = cache((shareId: string) => getSharedWorkout(db, shareId));

async function getFormatForRequest() {
  const locale = await getLocale();
  return getFormat(isLocale(locale) ? locale : "en");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { shareId } = await params;
  const [workout, t, format] = await Promise.all([
    load(shareId),
    getTranslations("shared"),
    getFormatForRequest(),
  ]);

  return {
    title: workout
      ? `${t("title")} · ${format.date(workout.startedAt)} · ${APP_NAME}`
      : APP_NAME,
    // Links are unlisted, keep them out of search results
    robots: { index: false, follow: false },
  };
}

/** Public, read-only view of a workout someone shared a link to */
export default async function ({ params }: Props) {
  const { shareId } = await params;
  const [workout, t, tShare, format] = await Promise.all([
    load(shareId),
    getTranslations("shared"),
    getTranslations("share"),
    getFormatForRequest(),
  ]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-4 px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <Link
        href={Path.WORKOUT}
        className="text-muted-foreground flex items-center gap-2 self-start text-sm font-medium"
      >
        <DumbbellIcon className="text-primary size-4" />
        {APP_NAME}
      </Link>

      {workout ? (
        <>
          <div className="flex flex-col gap-1">
            <p className="text-muted-foreground text-sm">{t("title")}</p>
            <h1 className="font-display text-3xl leading-none font-semibold">
              {format.date(workout.startedAt)}
            </h1>
            {workout.finishedAt && (
              <p className="text-muted-foreground text-sm">
                {format.duration(workout.startedAt, workout.finishedAt)}
              </p>
            )}
          </div>

          <dl className="bg-card grid grid-cols-3 divide-x rounded-xl border py-3">
            {[
              {
                label: t("exercises"),
                value: format.number(workout.exercises.length),
              },
              {
                label: t("sets"),
                value: format.number(
                  workout.exercises.reduce((n, e) => n + e.sets.length, 0),
                ),
              },
              {
                label: t("volume"),
                value: format.kg(Math.round(getWorkoutVolume(workout))),
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex min-w-0 flex-col items-center gap-1 px-2"
              >
                <dt className="text-muted-foreground text-xs">{stat.label}</dt>
                <dd className="font-display text-2xl leading-none font-semibold tabular-nums">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          {workout.records.length > 0 && (
            <p className="text-primary text-sm font-medium">
              🏆{" "}
              {tShare("prs", {
                count: new Set(workout.records.map((r) => r.setId)).size,
              })}
            </p>
          )}

          <WorkoutSetList
            exercises={workout.exercises}
            records={workout.records}
          />
        </>
      ) : (
        <p className="text-muted-foreground py-16 text-center">
          {t("notFound")}
        </p>
      )}

      <Button asChild size="lg" className="mt-4">
        <Link href={Path.WORKOUT}>{t("cta")}</Link>
      </Button>
    </main>
  );
}
