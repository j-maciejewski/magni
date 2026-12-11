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
      {/* A floating bar over the content, only the active tab shows its label */}
      <ul className="bg-popover/95 pointer-events-auto mx-auto flex max-w-md rounded-[20px] border p-1.5 shadow-[0_4px_16px_-4px_oklch(0_0_0/0.5)] backdrop-blur-md">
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
                  "text-muted-foreground flex h-11 items-center justify-center gap-2 rounded-[14px] text-[13px] font-medium transition-colors",
                  isActive && "bg-accent text-foreground",
                )}
              >
                <Icon
                  className={cn("size-5", isActive && "text-primary")}
                  strokeWidth={1.75}
                />
                {isActive && <span className="truncate">{t(label)}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
