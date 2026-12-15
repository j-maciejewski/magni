"use client";

import { LogOutIcon, SettingsIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui";
import { Path } from "@/config";
import { APP_NAME } from "@/consts";
import { authClient } from "@/lib/auth-client";
import {
  clearRuntimeCaches,
  forgetAccount,
  rememberAccount,
} from "@/lib/offlineData";
import type { Session } from "@/server/auth";
import { clearPersistedQueries } from "@/trpc/react";

import { LanguageMenuItems } from "./LanguageSwitcher";

export function AppHeader({ user }: { user: Session["user"] }) {
  const t = useTranslations("header");
  const router = useRouter();

  // An account signed in over another one's leftovers (its session expired
  // instead of signing out): drop what the worker and the persister kept
  useEffect(() => {
    const change = rememberAccount(user.id);
    if (change === "none") return;

    void clearRuntimeCaches().then(() => {
      if (change !== "switched") return;
      clearPersistedQueries();
      // Mounted queries may already show the previous account's data
      window.location.reload();
    });
  }, [user.id]);

  const signOut = async () => {
    await authClient.signOut();
    clearPersistedQueries();
    // Cached pages carry this account's name, email and history
    await clearRuntimeCaches();
    forgetAccount();
    router.replace(Path.LOGIN);
  };

  return (
    <header className="pt-safe bg-background/85 sticky top-0 z-40 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
        <span className="font-display flex items-center gap-2 text-lg font-semibold">
          {/* biome-ignore lint/performance/noImgElement: static svg */}
          <img src="/icon.svg" alt="" className="size-7" />
          {APP_NAME}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger
            className="rounded-full"
            aria-label={t("accountMenu")}
          >
            <Avatar className="ring-border size-9 ring-2">
              {user.image && <AvatarImage src={user.image} alt="" />}
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="truncate font-normal">
              <span className="block truncate font-medium">{user.name}</span>
              <span className="text-muted-foreground block truncate text-xs">
                {user.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <LanguageMenuItems />
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={Path.SETTINGS}>
                <SettingsIcon />
                {t("settings")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={signOut}>
              <LogOutIcon />
              {t("signOut")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
