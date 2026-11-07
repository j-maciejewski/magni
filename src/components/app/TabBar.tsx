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
      <ul className="bg-card/85 pointer-events-auto mx-auto grid max-w-md grid-cols-4 rounded-2xl border p-1.5 shadow-[0_8px_32px_-8px_oklch(0_0_0/0.6)] backdrop-blur-lg">
        {tabs.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === Path.WORKOUT
              ? pathname === href
              : pathname.startsWith(href);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "text-muted-foreground flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors",
                  isActive && "bg-primary/12 text-primary",
                )}
              >
                <Icon className="size-5" strokeWidth={isActive ? 2.25 : 2} />
                {t(label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
