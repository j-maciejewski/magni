"use client";

import {
  ChartLineIcon,
  DumbbellIcon,
  HistoryIcon,
  type LucideIcon,
  NotebookPenIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { Path } from "@/config";
import { cn } from "@/lib/utils";

const tabs = [
  { href: Path.WORKOUT, label: "workout", icon: NotebookPenIcon },
  { href: Path.HISTORY, label: "history", icon: HistoryIcon },
  { href: Path.PROGRESS, label: "progress", icon: ChartLineIcon },
  { href: Path.EXERCISES, label: "exercises", icon: DumbbellIcon },
] as const satisfies readonly {
  href: Path;
  label: string;
  icon: LucideIcon;
}[];

export function TabBar() {
  const t = useTranslations("tabs");
  const pathname = usePathname();

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(calc(env(safe-area-inset-bottom)-1rem),0.75rem)]">
      {/* Ember: a frosted pill, only the active tab shows its label */}
      <ul className="pointer-events-auto mx-auto flex max-w-md rounded-full border bg-[oklch(0.24_0.015_50/0.75)] p-1.5 shadow-[0_8px_32px_-8px_oklch(0_0_0/0.6)] backdrop-blur-xl">
        {tabs.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === Path.WORKOUT
              ? pathname === href
              : pathname.startsWith(href);

          return (
            <li
              key={href}
              className={cn(
                "transition-[flex-grow] duration-300 motion-reduce:transition-none",
                isActive ? "grow-[1.8]" : "grow",
              )}
              style={{ flexBasis: 0 }}
            >
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                aria-label={t(label)}
                className={cn(
                  "text-muted-foreground flex h-11 items-center justify-center gap-2 rounded-full text-[13px] font-medium transition-colors",
                  isActive && "bg-primary/15 text-primary",
                )}
              >
                <Icon className="size-5" strokeWidth={isActive ? 2.25 : 2} />
                {isActive && <span className="truncate">{t(label)}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
