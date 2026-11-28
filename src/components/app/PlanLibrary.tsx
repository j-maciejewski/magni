"use client";

import {
  ArrowLeftIcon,
  ChevronRightIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Skeleton,
} from "@/components/ui";
import { getPlanBuilderPath, Path } from "@/config";
import {
  DAYS_PER_WEEK,
  type DaysPerWeek,
  type EquipmentSetup,
  PLANS,
  type Plan,
  templateWeek,
} from "@/lib/planTemplates";
import { api } from "@/trpc/react";

import {
  buildPlan,
  builtWeek,
  PlanDayCard,
  PlanSummary,
  SETUPS,
  Segmented,
  useSavePlan,
  WeeklySets,
} from "./PlanParts";

/** Every ready-made plan, filterable by days per week, each previewable */
export function PlanLibrary() {
  const t = useTranslations("plan");
  const tAll = useTranslations();
  const [days, setDays] = useState<DaysPerWeek | "all">("all");
  const [previewing, setPreviewing] = useState<Plan | null>(null);
  const [open, setOpen] = useState(false);

  const plans = days === "all" ? PLANS : PLANS.filter((p) => p.days === days);

  return (
    <div className="flex flex-col gap-6 pb-4">
      <div className="flex flex-col gap-2">
        <Button asChild variant="ghost" size="sm" className="-ml-3 self-start">
          <Link href={Path.WORKOUT}>
            <ArrowLeftIcon />
            {tAll("routines.back")}
          </Link>
        </Button>
        <h1 className="font-display text-4xl leading-none font-bold">
          {t("browseTitle")}
        </h1>
        <p className="text-muted-foreground text-sm">{t("browseIntro")}</p>
      </div>

      <Link
        href={Path.PLAN_BUILDER}
        className="bg-card active:bg-accent flex items-center gap-3 rounded-2xl border p-4"
      >
        <SlidersHorizontalIcon className="text-primary size-5 shrink-0" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium">{t("buildOwn")}</span>
          <span className="text-muted-foreground text-xs">
            {t("buildOwnHint")}
          </span>
        </span>
        <ChevronRightIcon className="text-muted-foreground size-4" />
      </Link>

      <Segmented
        label={t("daysLabel")}
        options={[
          { value: "all" as const, label: t("all") },
          ...DAYS_PER_WEEK.map((n) => ({
            value: n,
            label: String(n),
            ariaLabel: t("days", { count: n }),
          })),
        ]}
        value={days}
        onChange={setDays}
      />

      <ul className="flex flex-col gap-3">
        {plans.map((plan) => (
          <li key={`${plan.days}-${plan.split}`}>
            <button
              type="button"
              onClick={() => {
                setPreviewing(plan);
                setOpen(true);
              }}
              className="bg-card active:bg-accent flex w-full flex-col gap-2 rounded-2xl border p-4 text-left"
            >
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">
                  {t(`splits.${plan.split}`)}
                </span>
                <span className="bg-accent rounded-full px-2 py-0.5 text-xs font-medium">
                  {t("days", { count: plan.days })}
                </span>
                {plan.recommended && (
                  <span className="bg-primary/15 text-primary rounded-full px-2 py-0.5 text-xs">
                    {t("recommended")}
                  </span>
                )}
              </span>
              <span className="text-muted-foreground text-xs">
                {t(`splitHints.${plan.split}`)}
              </span>
              <span className="flex flex-wrap gap-1.5">
                {plan.schedule.map((day, index) => (
                  <span
                    // Days repeat in some schedules
                    key={index}
                    className="rounded-md border px-2 py-0.5 text-xs"
                  >
                    {t(`dayNames.${day}`)}
                  </span>
                ))}
              </span>
              <PlanSummary week={templateWeek(plan.schedule)} />
            </button>
          </li>
        ))}
      </ul>

      <PlanPreview plan={previewing} open={open} onOpenChange={setOpen} />
    </div>
  );
}

function PlanPreview({
  plan,
  open,
  onOpenChange,
}: {
  plan: Plan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("plan");
  const { data: library } = api.exercise.list.useQuery();
  const [setup, setSetup] = useState<EquipmentSetup>("gym");
  /** Swapped exercise ids by setup and slot, cleared for each new plan */
  const [swaps, setSwaps] = useState<Record<string, string>>({});
  const [swapsFor, setSwapsFor] = useState(plan);
  const [savePlan, saving] = useSavePlan();

  if (swapsFor !== plan) {
    setSwapsFor(plan);
    setSwaps({});
  }

  const built =
    plan && library && buildPlan(plan.schedule, library, setup, swaps);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="flex max-h-[90dvh] flex-col">
        {plan && (
          <>
            <SheetHeader>
              <SheetTitle>
                {t(`splits.${plan.split}`)} · {t("days", { count: plan.days })}
              </SheetTitle>
              <SheetDescription>
                {t(`splitHints.${plan.split}`)}
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4">
              <Segmented
                label={t("equipmentLabel")}
                options={SETUPS.map((s) => ({
                  value: s,
                  label: t(`equipment.${s}`),
                }))}
                value={setup}
                onChange={setSetup}
              />
              {built && <PlanSummary week={builtWeek(built, plan.schedule)} />}
              {built && library ? (
                <>
                  {built.map((day) => (
                    <PlanDayCard
                      key={day.day}
                      {...day}
                      schedule={plan.schedule}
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
                  <WeeklySets
                    plan={built}
                    schedule={plan.schedule}
                    library={library}
                  />
                </>
              ) : (
                <Skeleton className="h-64 rounded-2xl" />
              )}
            </div>

            <div className="flex gap-2 border-t p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Button asChild variant="outline" size="lg" className="flex-1">
                <Link
                  href={getPlanBuilderPath({
                    days: plan.days,
                    split: plan.split,
                    setup,
                  })}
                >
                  {t("customize")}
                </Link>
              </Button>
              <Button
                size="lg"
                className="flex-1"
                disabled={!built || saving}
                onClick={() => built && savePlan(built)}
              >
                {t("save", { count: built?.length ?? 0 })}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
