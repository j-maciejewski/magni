"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { toast } from "sonner";

import {
  Button,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
} from "@/components/ui";
import { type Settings, useFormat, useSettings } from "@/hooks";
import { useNotificationPermission } from "@/hooks/useRestTimer";
import { BAR_WEIGHTS_KG, STANDARD_PLATES_KG } from "@/lib/plates";
import { REST_PRESETS_SECONDS } from "@/lib/restTimer";
import { cn, formatClock } from "@/lib/utils";

import { getPlateLook } from "./PlateCalculator";

const TOGGLES = [
  "focusSuggestions",
  "muscleBreakHints",
] as const satisfies (keyof Settings)[];

export function SettingsView() {
  const t = useTranslations("settings");
  const format = useFormat();
  const [settings, update] = useSettings();
  const id = useId();

  const restOptions = [
    ...new Set([...REST_PRESETS_SECONDS, settings.restSeconds]),
  ].sort((a, b) => a - b);
  const barOptions = [
    ...new Set<number>([...BAR_WEIGHTS_KG, settings.barKg]),
  ].sort((a, b) => b - a);

  const togglePlate = (kg: number) =>
    update({
      platesKg: settings.platesKg.includes(kg)
        ? settings.platesKg.filter((plate) => plate !== kg)
        : [...settings.platesKg, kg].sort((a, b) => b - a),
    });

  return (
    <div className="flex flex-col gap-6 pb-4">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl leading-none font-semibold">
          {t("title")}
        </h1>
        <p className="text-muted-foreground text-sm">{t("intro")}</p>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-muted-foreground text-sm font-medium">
          {t("workoutSection")}
        </h2>
        <ul className="bg-card divide-y rounded-xl border">
          {TOGGLES.map((key) => (
            <li key={key} className="flex items-center gap-4 p-4">
              <SettingText id={`${id}-${key}`} name={key} />
              <Switch
                id={`${id}-${key}`}
                aria-describedby={`${id}-${key}-hint`}
                checked={settings[key]}
                onCheckedChange={(checked) => update({ [key]: checked })}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-muted-foreground text-sm font-medium">
          {t("restSection")}
        </h2>
        <ul className="bg-card divide-y rounded-xl border">
          <li className="flex items-center gap-4 p-4">
            <SettingText id={`${id}-rest`} name="restSeconds" />
            <Select
              value={String(settings.restSeconds)}
              onValueChange={(value) => update({ restSeconds: Number(value) })}
            >
              <SelectTrigger
                id={`${id}-rest`}
                aria-describedby={`${id}-rest-hint`}
                className="tabular-nums"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {restOptions.map((seconds) => (
                  <SelectItem
                    key={seconds}
                    value={String(seconds)}
                    className="tabular-nums"
                  >
                    {seconds ? formatClock(seconds) : t("restSeconds.off")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </li>
          <li className="flex items-center gap-4 p-4">
            <NotificationSetting />
          </li>
        </ul>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-muted-foreground text-sm font-medium">
          {t("platesSection")}
        </h2>
        <ul className="bg-card divide-y rounded-xl border">
          <li className="flex items-center gap-4 p-4">
            <SettingText id={`${id}-bar`} name="barKg" />
            <Select
              value={String(settings.barKg)}
              onValueChange={(value) => update({ barKg: Number(value) })}
            >
              <SelectTrigger
                id={`${id}-bar`}
                aria-describedby={`${id}-bar-hint`}
                className="tabular-nums"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {barOptions.map((kg) => (
                  <SelectItem key={kg} value={String(kg)}>
                    {format.kg(kg)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </li>
          <li className="flex flex-col gap-3 p-4">
            <div className="flex min-w-0 flex-col gap-0.5">
              <h3 id={`${id}-plates`} className="text-sm font-medium">
                {t("platesKg.label")}
              </h3>
              <p
                id={`${id}-plates-hint`}
                className="text-muted-foreground text-xs"
              >
                {t("platesKg.hint")}
              </p>
            </div>
            <ul
              aria-labelledby={`${id}-plates`}
              aria-describedby={`${id}-plates-hint`}
              className="flex flex-wrap gap-2"
            >
              {STANDARD_PLATES_KG.map((kg) => {
                const on = settings.platesKg.includes(kg);
                return (
                  <li key={kg}>
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={t("platesKg.toggle", {
                        weight: format.kg(kg),
                      })}
                      onClick={() => togglePlate(kg)}
                      className={cn(
                        "focus-visible:ring-ring/50 flex items-center gap-2 rounded-lg border py-1.5 pr-3 pl-2 text-sm font-semibold tabular-nums transition-colors outline-none focus-visible:ring-[3px]",
                        on
                          ? "bg-foreground text-background"
                          : "text-muted-foreground",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "border-foreground/20 size-3 rounded-full border",
                          getPlateLook(kg).swatch,
                          !on && "opacity-40",
                        )}
                      />
                      {format.number(kg)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        </ul>
      </section>
    </div>
  );
}

function SettingText({
  id,
  name,
}: {
  id: string;
  name: (typeof TOGGLES)[number] | "restSeconds" | "barKg";
}) {
  const t = useTranslations("settings");

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <Label htmlFor={id} className="font-medium">
        {t(`${name}.label`)}
      </Label>
      <p id={`${id}-hint`} className="text-muted-foreground text-xs">
        {t(`${name}.hint`)}
      </p>
    </div>
  );
}

/** Asks only when tapped, and explains a block instead of asking again */
function NotificationSetting() {
  const t = useTranslations("settings.notifications");
  const tRest = useTranslations("restTimer");
  const [permission, request] = useNotificationPermission();
  const id = useId();

  const allow = async () => {
    if ((await request()) === "denied") toast(tRest("blocked"));
  };

  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span id={id} className="text-sm font-medium">
          {t("label")}
        </span>
        <p className="text-muted-foreground text-xs">{t("hint")}</p>
      </div>
      {permission === "default" ? (
        <Button
          variant="secondary"
          size="sm"
          aria-describedby={id}
          onClick={allow}
        >
          {t("allow")}
        </Button>
      ) : (
        <span
          className={cn(
            "max-w-32 text-right text-xs",
            permission === "granted"
              ? "text-foreground font-medium"
              : "text-muted-foreground",
          )}
        >
          {t(
            permission === "granted"
              ? "allowed"
              : permission === "denied"
                ? "blocked"
                : "unsupported",
          )}
        </span>
      )}
    </>
  );
}
