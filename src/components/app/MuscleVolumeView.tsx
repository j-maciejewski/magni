"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { Button, Skeleton } from "@/components/ui";
import type { MuscleGroup } from "@/constants";
import { useFormat } from "@/hooks";
import {
  TRAINED_GROUPS,
  type VolumeLevel,
  volumeLevel,
  WEEKLY_SET_TARGET,
  weekStart,
} from "@/lib/muscleVolume";
import { cn } from "@/lib/utils";
import { api } from "@/trpc/react";

import { BodyMap } from "./MuscleFigure";

/** Body map fill and list swatch per level, literal for Tailwind */
const LEVEL_STYLES: Record<
  Exclude<VolumeLevel, 0>,
  { fill: string; bg: string }
> = {
  1: { fill: "fill-figure-light", bg: "bg-figure-light" },
  2: { fill: "fill-figure-mid", bg: "bg-figure-mid" },
  3: { fill: "fill-plate-red", bg: "bg-plate-red" },
  4: { fill: "fill-plate-yellow", bg: "bg-plate-yellow" },
};

/** The bar runs a little past the top of the target so overshoot shows */
const BAR_MAX = WEEKLY_SET_TARGET.high * 1.25;

const useWeek = (offset: number) =>
  useMemo(
    () => ({ from: weekStart(offset), to: weekStart(offset + 1) }),
    [offset],
  );

/** Weekly sets per muscle on a body map, against the 10–20 set target */
export function MuscleVolumeView() {
  const t = useTranslations("muscleVolume");
  const tGroups = useTranslations("muscleGroups");
  const format = useFormat();
  const [offset, setOffset] = useState(0);
  const week = useWeek(offset);
  const previousWeek = useWeek(offset - 1);

  const { data, isPending } = api.progress.muscleVolume.useQuery(week, {
    placeholderData: (previous) => previous,
  });
  const { data: previous } = api.progress.muscleVolume.useQuery(previousWeek, {
    placeholderData: (prev) => prev,
  });

  const sets = data?.sets ?? {};
  const fills: Partial<Record<MuscleGroup, string>> = {};
  for (const group of TRAINED_GROUPS) {
    const level = volumeLevel(sets[group] ?? 0);
    if (level) fills[group] = LEVEL_STYLES[level].fill;
  }

  const lastDay = new Date(week.to);
  lastDay.setDate(lastDay.getDate() - 1);
  const totalSets = TRAINED_GROUPS.reduce((sum, g) => sum + (sets[g] ?? 0), 0);
  const inTarget = TRAINED_GROUPS.filter(
    (g) => volumeLevel(sets[g] ?? 0) === 3,
  ).length;

  // Fractional sets read as "7.5", whole ones without a decimal
  const formatSets = (value: number) =>
    format.number(Math.round(value * 2) / 2);

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-card flex items-center justify-between gap-2 rounded-xl border p-1.5">
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("previousWeek")}
          onClick={() => setOffset((o) => o - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <div className="flex flex-col items-center leading-tight">
          <span className="text-sm font-semibold">
            {offset === 0
              ? t("thisWeek")
              : offset === -1
                ? t("lastWeek")
                : t("weeksAgo", { count: -offset })}
          </span>
          <span className="text-muted-foreground text-xs tabular-nums">
            {format.shortDate(week.from)} – {format.shortDate(lastDay)}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("nextWeek")}
          disabled={offset >= 0}
          onClick={() => setOffset((o) => Math.min(0, o + 1))}
        >
          <ChevronRightIcon />
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: t("workouts"), value: data?.workouts ?? 0 },
          { label: t("sets"), value: formatSets(totalSets) },
          {
            label: t("inTarget"),
            value: `${inTarget}/${TRAINED_GROUPS.length}`,
          },
        ].map((stat) => (
          <div key={stat.label} className="bg-card rounded-xl border p-2.5">
            {isPending ? (
              <Skeleton className="mx-auto h-7 w-10" />
            ) : (
              <div className="font-display text-2xl leading-tight font-semibold tabular-nums">
                {stat.value}
              </div>
            )}
            <div className="text-muted-foreground text-xs">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-card flex flex-col items-center gap-3 rounded-xl border p-4">
        <BodyMap
          fills={fills}
          className={cn(
            "h-72 w-full max-w-64 transition-opacity",
            isPending && "opacity-50",
          )}
        />
        <ul className="text-muted-foreground flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px]">
          {([1, 2, 3, 4] as const).map((level) => (
            <li key={level} className="flex items-center gap-1.5">
              <span
                className={cn("size-2.5 rounded-full", LEVEL_STYLES[level].bg)}
              />
              {t(`levels.${level}`)}
            </li>
          ))}
        </ul>
      </div>

      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold">
            {t("perMuscle")}
          </h2>
          <span className="text-muted-foreground text-xs">
            {t("target", WEEKLY_SET_TARGET)}
          </span>
        </div>
        <ul className="bg-card flex flex-col divide-y rounded-xl border">
          {TRAINED_GROUPS.map((group) => {
            const value = sets[group] ?? 0;
            const level = volumeLevel(value);
            const change = previous ? value - (previous.sets[group] ?? 0) : 0;

            return (
              <li key={group} className="flex flex-col gap-1.5 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium">{tGroups(group)}</span>
                  <span className="flex items-center gap-2 tabular-nums">
                    {change !== 0 && (
                      <span
                        className={cn(
                          "flex items-center text-xs",
                          change > 0 ? "text-primary" : "text-muted-foreground",
                        )}
                        title={t("vsPreviousWeek")}
                      >
                        {change > 0 ? (
                          <ArrowUpIcon className="size-3" />
                        ) : (
                          <ArrowDownIcon className="size-3" />
                        )}
                        {formatSets(Math.abs(change))}
                      </span>
                    )}
                    <span className={cn(!value && "text-muted-foreground")}>
                      {t("setCount", { count: Math.round(value * 2) / 2 })}
                    </span>
                  </span>
                </div>
                <div className="bg-muted relative h-1.5 overflow-hidden rounded-full">
                  {/* Target band */}
                  <div
                    className="bg-foreground/10 absolute inset-y-0"
                    style={{
                      left: `${(WEEKLY_SET_TARGET.low / BAR_MAX) * 100}%`,
                      width: `${((WEEKLY_SET_TARGET.high - WEEKLY_SET_TARGET.low) / BAR_MAX) * 100}%`,
                    }}
                  />
                  {level > 0 && (
                    <div
                      className={cn(
                        "absolute inset-y-0 left-0 rounded-full transition-[width]",
                        LEVEL_STYLES[level as Exclude<VolumeLevel, 0>].bg,
                      )}
                      style={{
                        width: `${Math.min(value / BAR_MAX, 1) * 100}%`,
                      }}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="text-muted-foreground text-xs">{t("footnote")}</p>
      </section>
    </div>
  );
}
