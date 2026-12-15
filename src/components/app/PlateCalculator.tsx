"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import {
  Button,
  Input,
  Label,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui";
import { useFormat, useSettings } from "@/hooks";
import type { Format } from "@/lib/format";
import {
  BAR_WEIGHTS_KG,
  calculatePlates,
  MAX_TARGET_KG,
  type PlateResult,
} from "@/lib/plates";
import { cn } from "@/lib/utils";
import { parseDecimal } from "@/lib/workoutDraft";

import { SegmentedControl } from "./SegmentedControl";

/**
 * IWF colours: 25 red, 20 blue, 15 yellow, 10 green, 5 white, then the small
 * red 2.5 and chrome 1.25 change plates. Bumpers from 10 kg up share the full
 * 450 mm diameter; change plates shrink with weight.
 */
const PLATE_LOOKS: Record<
  number,
  { fill: string; swatch: string; height: number; width: number }
> = {
  25: {
    fill: "fill-plate-red",
    swatch: "bg-plate-red",
    height: 100,
    width: 16,
  },
  20: {
    fill: "fill-plate-blue",
    swatch: "bg-plate-blue",
    height: 100,
    width: 14,
  },
  15: {
    fill: "fill-plate-yellow",
    swatch: "bg-plate-yellow",
    height: 100,
    width: 12,
  },
  10: {
    fill: "fill-[oklch(0.64_0.15_150)]",
    swatch: "bg-[oklch(0.64_0.15_150)]",
    height: 100,
    width: 10,
  },
  5: {
    fill: "fill-[oklch(0.97_0_0)]",
    swatch: "bg-[oklch(0.97_0_0)]",
    height: 66,
    width: 8,
  },
  2.5: { fill: "fill-plate-red", swatch: "bg-plate-red", height: 50, width: 7 },
  1.25: {
    fill: "fill-[oklch(0.8_0.01_260)]",
    swatch: "bg-[oklch(0.8_0.01_260)]",
    height: 40,
    width: 6,
  },
};

const OTHER_PLATE = {
  fill: "fill-muted-foreground",
  swatch: "bg-muted-foreground",
  height: 40,
  width: 6,
};

export const getPlateLook = (kg: number) => PLATE_LOOKS[kg] ?? OTHER_PLATE;

/** Plates per side for a target weight, drawn on a bar */
export function PlateCalculator({
  open,
  onOpenChange,
  initialKg,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Prefills the target, e.g. with the weight of the next set */
  initialKg: number | null;
}) {
  const t = useTranslations("plates");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <SheetDescription>{t("description")}</SheetDescription>
        </SheetHeader>
        {/* Mounted per opening, so each one starts from the current set */}
        <Calculator initialKg={initialKg} />
      </SheetContent>
    </Sheet>
  );
}

function Calculator({ initialKg }: { initialKg: number | null }) {
  const t = useTranslations("plates");
  const format = useFormat();
  const [settings] = useSettings();
  const id = useId();
  const [target, setTarget] = useState(() =>
    initialKg ? format.decimal(initialKg) : "",
  );
  const [barKg, setBarKg] = useState(settings.barKg);

  const barOptions = [...new Set<number>([...BAR_WEIGHTS_KG, settings.barKg])]
    .sort((a, b) => b - a)
    .map((kg) => ({ value: String(kg), label: format.kg(kg) }));

  const targetKg = parseDecimal(target);
  const valid = targetKg !== null && Number.isFinite(targetKg) && targetKg > 0;
  const tooHeavy = valid && targetKg > MAX_TARGET_KG;
  const result =
    valid && !tooHeavy
      ? calculatePlates({ targetKg, barKg, platesKg: settings.platesKg })
      : null;
  const perSide = result?.status === "exact" ? result.perSide : [];

  return (
    <div className="flex flex-col gap-5 px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex items-end gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Label htmlFor={`${id}-target`}>{t("target")}</Label>
          <div className="relative">
            <Input
              id={`${id}-target`}
              inputMode="decimal"
              enterKeyHint="done"
              autoComplete="off"
              placeholder="0"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              aria-invalid={tooHeavy || undefined}
              aria-describedby={`${id}-result`}
              className="font-display placeholder:text-muted-foreground/60 h-12 pr-10 text-xl font-semibold tabular-nums placeholder:font-normal md:text-xl"
            />
            <span
              aria-hidden
              className="text-muted-foreground pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm"
            >
              kg
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium" aria-hidden>
            {t("bar")}
          </span>
          <div className="flex h-12 items-center">
            <SegmentedControl
              label={t("bar")}
              value={String(barKg)}
              onChange={(value) => setBarKg(Number(value))}
              options={barOptions}
            />
          </div>
        </div>
      </div>

      <Barbell perSide={perSide} />

      <div
        id={`${id}-result`}
        aria-live="polite"
        className="flex min-h-16 flex-col gap-3"
      >
        <ResultMessage
          result={result}
          tooHeavy={tooHeavy}
          barKg={barKg}
          targetKg={valid ? targetKg : null}
          noPlates={settings.platesKg.length === 0}
          format={format}
          onPick={(kg) => setTarget(format.decimal(kg))}
        />
      </div>
    </div>
  );
}

function ResultMessage({
  result,
  tooHeavy,
  barKg,
  targetKg,
  noPlates,
  format,
  onPick,
}: {
  result: PlateResult | null;
  tooHeavy: boolean;
  barKg: number;
  targetKg: number | null;
  noPlates: boolean;
  format: Format;
  onPick: (kg: number) => void;
}) {
  const t = useTranslations("plates");
  const muted = "text-muted-foreground text-sm";

  if (tooHeavy) {
    return (
      <p className="text-destructive text-sm">
        {t("tooHeavy", { max: format.kg(MAX_TARGET_KG) })}
      </p>
    );
  }

  if (!result || targetKg === null) {
    return <p className={muted}>{t("enterTarget")}</p>;
  }

  if (result.status === "belowBar") {
    return <p className={muted}>{t("belowBar", { bar: format.kg(barKg) })}</p>;
  }

  if (result.status === "exact") {
    if (result.perSide.length === 0) {
      return <p className={muted}>{t("emptyBar")}</p>;
    }

    const groups = groupPlates(result.perSide);
    const sentence = t("exact", {
      plates: groups
        .map(({ kg, count }) =>
          count > 1
            ? t("plateCount", { weight: format.kg(kg), count })
            : format.kg(kg),
        )
        .join(" + "),
    });

    return (
      <div className="flex flex-col gap-2">
        <p className="sr-only">{sentence}</p>
        <span aria-hidden className="text-muted-foreground text-xs">
          {t("perSide")}
        </span>
        <ul aria-hidden className="flex flex-wrap gap-2">
          {groups.map(({ kg, count }) => (
            <li
              key={kg}
              className="bg-card flex items-center gap-2 rounded-lg border py-1.5 pr-3 pl-2"
            >
              <span
                className={cn(
                  "border-foreground/20 size-3 rounded-full border",
                  getPlateLook(kg).swatch,
                )}
              />
              <span className="font-display text-lg leading-none font-semibold tabular-nums">
                {format.number(kg)}
              </span>
              {count > 1 && (
                <span className="text-muted-foreground text-sm tabular-nums">
                  × {count}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (noPlates) return <p className={muted}>{t("noPlates")}</p>;

  const options = [result.lighter, result.heavier].filter(
    (load) => load !== null,
  );

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm">{t("inexact", { target: format.kg(targetKg) })}</p>
      <p className={muted}>{t("closest")}</p>
      <div className="flex gap-2">
        {options.map((load) => (
          <Button
            key={load.totalKg}
            variant="secondary"
            className="flex-1 tabular-nums"
            onClick={() => onPick(load.totalKg)}
          >
            {format.kg(load.totalKg)}
          </Button>
        ))}
      </div>
    </div>
  );
}

function groupPlates(perSide: number[]) {
  const groups: { kg: number; count: number }[] = [];
  for (const kg of perSide) {
    const last = groups.at(-1);
    if (last?.kg === kg) last.count++;
    else groups.push({ kg, count: 1 });
  }
  return groups;
}

const VIEW_WIDTH = 360;
const VIEW_HEIGHT = 116;
const MID = VIEW_HEIGHT / 2;
const SLEEVE_START = 104;
const SLEEVE_LENGTH = 86;
const PLATE_GAP = 1;

/**
 * A loaded bar, drawn symmetrically. Plates go on from the inner collar
 * outwards and squeeze together if a heavy load wouldn't fit the sleeve.
 * Decorative: the result text carries the same information.
 */
function Barbell({ perSide }: { perSide: number[] }) {
  const widths = perSide.map((kg) => getPlateLook(kg).width + PLATE_GAP);
  const needed = widths.reduce((sum, width) => sum + width, 0);
  const scale = Math.min(1, (SLEEVE_LENGTH - 6) / Math.max(needed, 1));

  let offset = 0;
  const plates = perSide.map((kg, index) => {
    const look = getPlateLook(kg);
    const width = look.width * scale;
    const x = SLEEVE_START - offset - width;
    offset += width + PLATE_GAP * scale;
    return { kg, look, x, width, index };
  });
  const collarX = SLEEVE_START - offset - 5;

  const side = (
    <>
      {plates.map(({ kg, look, x, width, index }) => (
        <rect
          // Plates only stack and unstack from the outside, so index is stable
          key={`${index}-${kg}`}
          x={x}
          y={MID - look.height / 2}
          width={width}
          height={look.height}
          rx={2}
          className={cn(
            "stroke-foreground/25 animate-in fade-in zoom-in-95 duration-200 motion-reduce:animate-none",
            look.fill,
          )}
          strokeWidth={1}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      ))}
      {plates.length > 0 && (
        <rect
          x={collarX}
          y={MID - 9}
          width={4}
          height={18}
          rx={1}
          className="fill-muted-foreground"
        />
      )}
    </>
  );

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      className="bg-muted/50 w-full rounded-xl"
      aria-hidden
    >
      {/* Shaft, inner collars and sleeves */}
      <rect
        x={SLEEVE_START}
        y={MID - 3}
        width={VIEW_WIDTH - 2 * SLEEVE_START}
        height={6}
        className="fill-muted-foreground/70"
      />
      <rect
        x={SLEEVE_START - SLEEVE_LENGTH}
        y={MID - 6}
        width={SLEEVE_LENGTH}
        height={12}
        rx={2}
        className="fill-muted-foreground"
      />
      <rect
        x={VIEW_WIDTH - SLEEVE_START}
        y={MID - 6}
        width={SLEEVE_LENGTH}
        height={12}
        rx={2}
        className="fill-muted-foreground"
      />
      <rect
        x={SLEEVE_START}
        y={MID - 13}
        width={6}
        height={26}
        rx={1}
        className="fill-foreground/70"
      />
      <rect
        x={VIEW_WIDTH - SLEEVE_START - 6}
        y={MID - 13}
        width={6}
        height={26}
        rx={1}
        className="fill-foreground/70"
      />
      {side}
      {/* The right side mirrors the left */}
      <g transform={`translate(${VIEW_WIDTH} 0) scale(-1 1)`}>{side}</g>
    </svg>
  );
}
