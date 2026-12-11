"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";

import { Label, Switch } from "@/components/ui";
import { type Settings, useSettings } from "@/hooks";

const TOGGLES = [
  "focusSuggestions",
  "muscleBreakHints",
] as const satisfies (keyof Settings)[];

export function SettingsView() {
  const t = useTranslations("settings");
  const [settings, update] = useSettings();
  const id = useId();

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
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <Label htmlFor={`${id}-${key}`} className="font-medium">
                  {t(`${key}.label`)}
                </Label>
                <p
                  id={`${id}-${key}-hint`}
                  className="text-muted-foreground text-xs"
                >
                  {t(`${key}.hint`)}
                </p>
              </div>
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
    </div>
  );
}
