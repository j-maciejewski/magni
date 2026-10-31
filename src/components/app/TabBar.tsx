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

import { Path } from "@/config";
import { cn } from "@/lib/utils";

const tabs: { href: Path; label: string; icon: LucideIcon }[] = [
  { href: Path.WORKOUT, label: "Workout", icon: NotebookPenIcon },
  { href: Path.HISTORY, label: "History", icon: HistoryIcon },
  { href: Path.PROGRESS, label: "Progress", icon: ChartLineIcon },
  { href: Path.EXERCISES, label: "Exercises", icon: DumbbellIcon },
];

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="pb-safe bg-background/90 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur">
      <ul className="mx-auto grid max-w-xl grid-cols-4">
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
                  "text-muted-foreground flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors",
                  isActive && "text-primary",
                )}
              >
                <Icon className="size-5" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
