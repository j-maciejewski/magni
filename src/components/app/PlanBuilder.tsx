"use client";

import { ArrowLeftIcon, CheckIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button, Skeleton } from "@/components/ui";
import { Path } from "@/config";
import {
  DAYS_PER_WEEK,
  type DaysPerWeek,
  type EquipmentSetup,
  getSchedule,
  type PlanSplit,
  splitsFor,
} from "@/lib/planTemplates";
import { cn } from "@/lib/utils";
import { api } from "@/trpc/react";

import {
  buildPlan,
  builtWeek,
  Field,
  PlanDayCard,
  PlanSummary,
  SETUPS,
  Segmented,
  useSavePlan,
  WeeklySets,
} from "./PlanParts";

/** Suggests a week of routines from days per week, split and equipment */
export function PlanBuilder({
  initialDays = 3,
  initialSplit = "fullBody",
  initialSetup = "gym",
}: {
  initialDays?: DaysPerWeek;
  initialSplit?: PlanSplit;
  initialSetup?: EquipmentSetup;
}) {
  const t = useTranslations("plan");
  const { data: library } = api.exercise.list.useQuery();
  const [days, setDays] = useState(initialDays);
  const [chosenSplit, setChosenSplit] = useState(initialSplit);
  const [setup, setSetup] = useState(initialSetup);
  /** Swapped exercise ids by setup and slot, so they survive other changes */
  const [swaps, setSwaps] = useState<Record<string, string>>({});
  const [savePlan, saving] = useSavePlan();

  const splits = splitsFor(days);
  const split = splits.includes(chosenSplit) ? chosenSplit : splits[0]!;
  const schedule = getSchedule(split, days) ?? [];
  const plan = library ? buildPlan(schedule, library, setup, swaps) : [];

  return (
    <div className="flex flex-col gap-6 pb-4">
      <div className="flex flex-col gap-2">
        <Button asChild variant="ghost" size="sm" className="-ml-3 self-start">
          <Link href={Path.PLANS}>
            <ArrowLeftIcon />
            {t("browseTitle")}
          </Link>
        </Button>
        <h1 className="font-display text-4xl leading-none font-bold">
          {t("title")}
        </h1>
        <p className="text-muted-foreground text-sm">{t("intro")}</p>
      </div>

      <Field label={t("daysLabel")}>
        <Segmented
          label={t("daysLabel")}
          options={DAYS_PER_WEEK.map((n) => ({
            value: n,
            label: String(n),
            ariaLabel: t("days", { count: n }),
          }))}
          value={days}
          onChange={setDays}
        />
      </Field>

      <Field label={t("splitLabel")}>
        <div
          role="radiogroup"
          aria-label={t("splitLabel")}
          className="bg-card divide-y rounded-2xl border"
        >
          {splits.map((option, index) => {
            const checked = option === split;

            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => setChosenSplit(option)}
                className="active:bg-accent flex w-full items-center gap-3 p-4 text-left first:rounded-t-2xl last:rounded-b-2xl"
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                    checked &&
                      "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {checked && <CheckIcon className="size-3" strokeWidth={3} />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 font-medium">
                    {t(`splits.${option}`)}
                    {index === 0 && splits.length > 1 && (
                      <span className="bg-primary/15 text-primary rounded-full px-2 py-0.5 text-xs">
                        {t("recommended")}
                      </span>
                    )}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {t(`splitHints.${option}`)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Field>

      <Field label={t("equipmentLabel")}>
        <Segmented
          label={t("equipmentLabel")}
          options={SETUPS.map((s) => ({
            value: s,
            label: t(`equipment.${s}`),
          }))}
          value={setup}
          onChange={setSetup}
        />
      </Field>

      <Field label={t("previewLabel")}>
        {library ? (
          <div className="flex flex-col gap-3">
            <PlanSummary week={builtWeek(plan, schedule)} />
            {plan.map((day) => (
              <PlanDayCard
                key={day.day}
                {...day}
                schedule={schedule}
                library={library}
                setup={setup}
                onSwap={(key, exerciseId) =>
                  setSwaps((current) => ({
                    ...current,
                    [`${setup}:${key}`]: exerciseId,
                  }))
                }
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        )}
      </Field>

      {library && (
        <WeeklySets plan={plan} schedule={schedule} library={library} />
      )}

      <Button
        size="lg"
        onClick={() => savePlan(plan)}
        disabled={!library || saving || plan.length === 0}
      >
        {t("save", { count: plan.length })}
      </Button>
    </div>
  );
}
