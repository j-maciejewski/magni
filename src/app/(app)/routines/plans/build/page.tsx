import { PlanBuilder } from "@/components/app/PlanBuilder";
import {
  isDaysPerWeek,
  isEquipmentSetup,
  isPlanSplit,
} from "@/lib/planTemplates";

export default async function ({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { days, split, setup } = await searchParams;
  const dayCount = Number(days);

  return (
    <PlanBuilder
      initialDays={isDaysPerWeek(dayCount) ? dayCount : undefined}
      initialSplit={isPlanSplit(split) ? split : undefined}
      initialSetup={isEquipmentSetup(setup) ? setup : undefined}
    />
  );
}
