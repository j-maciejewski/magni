"use client";

import {
  ChartLineIcon,
  PlusIcon,
  TableIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import {
  Button,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Skeleton,
} from "@/components/ui";
import { getHistoryWorkoutPath, Path } from "@/config";
import { isCardio } from "@/constants";
import { useExerciseText, useFormat } from "@/hooks";
import {
  CARDIO_METRICS,
  MAX_COMPARED_EXERCISES,
  METRIC_UNITS,
  type Metric,
  RANGES,
  type RangeKey,
  SERIES_COLORS,
  STRENGTH_METRICS,
} from "@/lib/metrics";
import { cn } from "@/lib/utils";
import { api } from "@/trpc/react";

import { type ChartSeries, ProgressChart } from "./ProgressChart";

/** Colour sticks to the exercise: removing one never repaints the others */
interface Selected {
  id: string;
  slot: number;
}

const nextFreeSlot = (selected: Selected[]) =>
  [0, 1, 2].find((slot) => !selected.some((s) => s.slot === slot)) ?? 0;

export function ProgressView() {
  const t = useTranslations();
  const format = useFormat();
  const exerciseText = useExerciseText();
  const searchParams = useSearchParams();
  const { data: logged, isPending } = api.progress.loggedExercises.useQuery();

  const [picked, setPicked] = useState<Selected[] | null>(null);
  const [metricChoice, setMetricChoice] = useState<Metric | null>(null);
  const [range, setRange] = useState<RangeKey>("3m");
  const [showTable, setShowTable] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Until the user picks, show the exercise from the URL or the latest trained
  const selected = useMemo<Selected[]>(() => {
    if (picked) return picked;
    const fromUrl = searchParams.get("exercise");
    const initial =
      logged?.find((e) => e.id === fromUrl)?.id ?? logged?.[0]?.id;
    return initial ? [{ id: initial, slot: 0 }] : [];
  }, [picked, logged, searchParams]);

  const selectedExercises = selected.flatMap((s) => {
    const exercise = logged?.find((e) => e.id === s.id);
    return exercise ? [{ ...exercise, color: SERIES_COLORS[s.slot]! }] : [];
  });

  // Only exercises of the same kind can be compared, so the first decides
  const cardio =
    !!selectedExercises[0] && isCardio(selectedExercises[0].muscleGroup);
  const metrics: readonly Metric[] = cardio ? CARDIO_METRICS : STRENGTH_METRICS;

  // Bodyweight lifts default to reps; added weight alone says little. Carries
  // are always one rep, so an estimated max says nothing over the top set.
  const allSelected = (
    test: (e: (typeof selectedExercises)[number]) => boolean,
  ) => selectedExercises.length > 0 && selectedExercises.every(test);
  const metric: Metric =
    metricChoice && metrics.includes(metricChoice)
      ? metricChoice
      : cardio
        ? "duration"
        : allSelected((e) => e.isBodyweight)
          ? "maxReps"
          : allSelected((e) => e.oneRepPerSet)
            ? "topSet"
            : "e1rm";

  const from = useMemo(() => {
    const months = RANGES.find((r) => r.key === range)?.months;
    if (!months) return null;
    const date = new Date();
    date.setMonth(date.getMonth() - months);
    date.setHours(0, 0, 0, 0);
    return date;
  }, [range]);

  const { data: sessions, isFetching } = api.progress.sessions.useQuery(
    { exerciseIds: selected.map((s) => s.id), from },
    { enabled: selected.length > 0, placeholderData: (previous) => previous },
  );

  const unit = METRIC_UNITS[metric];
  const formatValue = (value: number) => {
    switch (unit) {
      case "kg":
        return format.kg(Math.round(value * 10) / 10);
      case "km":
        return format.km(Math.round(value * 100) / 100);
      case "min":
        return `${format.number(Math.round(value * 10) / 10)} min`;
      case "reps":
        return t("progress.reps", { count: value });
    }
  };

  const series: ChartSeries[] = selectedExercises.map((e) => ({
    id: e.id,
    name: exerciseText.name(e),
    color: e.color,
    points: (sessions?.[e.id] ?? []).map((p) => ({
      date: p.date,
      value: p[metric],
    })),
  }));

  const toggle = (id: string) => {
    setPicked((current) => {
      const base = current ?? selected;
      if (base.some((s) => s.id === id)) {
        return base.filter((s) => s.id !== id);
      }
      if (base.length >= MAX_COMPARED_EXERCISES) return base;
      return [...base, { id, slot: nextFreeSlot(base) }];
    });
  };

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (!logged?.length) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <ChartLineIcon className="text-muted-foreground size-10" />
        <h1 className="font-display text-3xl font-bold">
          {t("progress.emptyTitle")}
        </h1>
        <p className="text-muted-foreground max-w-xs">
          {t("progress.emptyBody")}
        </p>
        <Button asChild>
          <Link href={Path.WORKOUT}>{t("progress.start")}</Link>
        </Button>
      </div>
    );
  }

  const hasPoints = series.some((s) => s.points.length > 0);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-4xl leading-none font-bold">
        {t("progress.heading")}
      </h1>

      {/* Doubles as the legend: line key, name, latest value and change */}
      <div className="flex flex-col gap-2">
        {series.map((s) => {
          const first = s.points[0]?.value;
          const last = s.points.at(-1)?.value;
          const change =
            first !== undefined && last !== undefined ? last - first : null;

          return (
            <div
              key={s.id}
              className="bg-card flex items-center gap-3 rounded-2xl border px-3 py-2.5"
            >
              <span
                className="h-8 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{s.name}</span>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {last === undefined ? (
                    t("progress.noSessionsInRange")
                  ) : (
                    <>
                      {t("progress.latest")}{" "}
                      <strong className="text-foreground font-display text-base font-semibold">
                        {formatValue(last)}
                      </strong>
                      {change !== null && s.points.length > 1 && (
                        <span className="ml-2 inline-flex items-center gap-1">
                          {change >= 0 ? (
                            <TrendingUpIcon className="size-3" />
                          ) : (
                            <TrendingDownIcon className="size-3" />
                          )}
                          {change >= 0 ? "+" : "−"}
                          {formatValue(Math.abs(change))}
                        </span>
                      )}
                    </>
                  )}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("progress.remove", { name: s.name })}
                onClick={() => toggle(s.id)}
              >
                <XIcon />
              </Button>
            </div>
          );
        })}
        {selected.length < MAX_COMPARED_EXERCISES && (
          <Sheet open={pickerOpen} onOpenChange={setPickerOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="border-dashed">
                <PlusIcon />
                {selected.length === 0
                  ? t("progress.pick")
                  : t("progress.compare")}
              </Button>
            </SheetTrigger>
            <SheetContent
              side="bottom"
              className="flex max-h-[85dvh] flex-col gap-0"
            >
              <SheetHeader>
                <SheetTitle>{t("progress.compare")}</SheetTitle>
              </SheetHeader>
              <ul className="flex-1 divide-y overflow-y-auto border-t">
                {logged
                  .filter(
                    (e) =>
                      !selected.some((s) => s.id === e.id) &&
                      (!selectedExercises.length ||
                        isCardio(e.muscleGroup) === cardio),
                  )
                  .map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => {
                          toggle(e.id);
                          setPickerOpen(false);
                        }}
                        className="active:bg-accent flex w-full flex-col px-4 py-3 text-left"
                      >
                        <span className="font-medium">
                          {exerciseText.name(e)}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {t(`muscleGroups.${e.muscleGroup}`)} ·{" "}
                          {t("progress.sessions", { count: e.sessions })}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </SheetContent>
          </Sheet>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <SegmentedControl
          label={t("progress.metric")}
          value={metric}
          onChange={setMetricChoice}
          options={metrics.map((m) => ({
            value: m,
            label: t(`metrics.${m}`),
          }))}
        />
        <p className="text-muted-foreground text-xs">
          {t(`metricDescriptions.${metric}`)}
        </p>
      </div>

      <div className="bg-card flex flex-col gap-3 rounded-2xl border p-3">
        <div className="flex items-center justify-between gap-2">
          <SegmentedControl
            label={t("progress.timeRange")}
            value={range}
            onChange={setRange}
            options={RANGES.map((r) => ({
              value: r.key,
              label: t(`ranges.${r.key}`),
            }))}
          />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={
              showTable ? t("progress.showChart") : t("progress.showTable")
            }
            aria-pressed={showTable}
            onClick={() => setShowTable(!showTable)}
          >
            {showTable ? <ChartLineIcon /> : <TableIcon />}
          </Button>
        </div>

        {selected.length === 0 ? (
          <p className="text-muted-foreground py-16 text-center text-sm">
            {t("progress.pickPrompt")}
          </p>
        ) : !sessions && isFetching ? (
          <Skeleton className="h-64" />
        ) : !hasPoints ? (
          <p className="text-muted-foreground py-16 text-center text-sm">
            {t("progress.noSessions")}
          </p>
        ) : showTable ? (
          <ProgressTable
            series={series}
            formatValue={formatValue}
            sessions={sessions}
          />
        ) : (
          <ProgressChart series={series} formatValue={formatValue} />
        )}
      </div>
    </div>
  );
}

function ProgressTable({
  series,
  formatValue,
  sessions,
}: {
  series: ChartSeries[];
  formatValue: (value: number) => string;
  sessions: Record<string, { workoutId: string }[]> | undefined;
}) {
  const t = useTranslations("progress");
  const format = useFormat();
  const rows = series
    .flatMap((s) =>
      s.points.map((p, i) => ({
        series: s,
        date: p.date,
        value: p.value,
        workoutId: sessions?.[s.id]?.[i]?.workoutId,
      })),
    )
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <table className="w-full text-sm">
      <thead className="text-muted-foreground text-left text-xs">
        <tr>
          <th className="py-1 font-normal">{t("date")}</th>
          <th className="py-1 font-normal">{t("exercise")}</th>
          <th className="py-1 text-right font-normal">{t("value")}</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {rows.map((row) => (
          <tr key={`${row.series.id}-${row.date.getTime()}`}>
            <td className="py-2 tabular-nums">
              {row.workoutId ? (
                <Link
                  href={getHistoryWorkoutPath(row.workoutId)}
                  className="underline-offset-4 hover:underline"
                >
                  {format.date(row.date)}
                </Link>
              ) : (
                format.date(row.date)
              )}
            </td>
            <td className="py-2">
              <span className="flex items-center gap-2">
                <span
                  className="h-0.5 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: row.series.color }}
                />
                <span className="truncate">{row.series.name}</span>
              </span>
            </td>
            <td className="py-2 text-right font-medium tabular-nums">
              {formatValue(row.value)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SegmentedControl<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="bg-muted inline-flex rounded-lg p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "text-muted-foreground rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
            option.value === value && "bg-foreground text-background shadow-sm",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
