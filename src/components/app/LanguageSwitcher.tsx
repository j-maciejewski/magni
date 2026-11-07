"use client";

import { LanguagesIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import {
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui";
import { useSwitchLocale } from "@/hooks";
import { isLocale, LOCALE_NAMES, LOCALES } from "@/i18n/config";
import { cn } from "@/lib/utils";

/** Radio items for the account menu */
export function LanguageMenuItems() {
  const t = useTranslations("language");
  const locale = useLocale();
  const [switchLocale] = useSwitchLocale();

  return (
    <>
      <DropdownMenuLabel className="text-muted-foreground flex items-center gap-2 text-xs font-normal">
        <LanguagesIcon className="size-3.5" />
        {t("label")}
      </DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={locale}
        onValueChange={(value) => {
          if (isLocale(value)) switchLocale(value);
        }}
      >
        {LOCALES.map((option) => (
          <DropdownMenuRadioItem
            key={option}
            value={option}
            lang={option}
            // Keeps the menu open so the switch is visible as it happens
            onSelect={(event) => event.preventDefault()}
          >
            {LOCALE_NAMES[option]}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </>
  );
}

/** Compact PL | EN toggle for screens without the account menu */
export function LanguageToggle({ className }: { className?: string }) {
  const t = useTranslations("language");
  const locale = useLocale();
  const [switchLocale, isPending] = useSwitchLocale();

  return (
    <div
      role="radiogroup"
      aria-label={t("label")}
      className={cn("bg-muted inline-flex rounded-lg p-1", className)}
    >
      {[...LOCALES].reverse().map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          lang={option}
          aria-checked={option === locale}
          aria-label={LOCALE_NAMES[option]}
          disabled={isPending}
          onClick={() => switchLocale(option)}
          className={cn(
            "text-muted-foreground rounded-md px-2.5 py-1 text-xs font-semibold uppercase transition-colors",
            option === locale && "bg-foreground text-background shadow-sm",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
