"use client";

import { LogOutIcon } from "lucide-react";
import { useRouter } from "next/navigation";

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
import type { Session } from "@/server/auth";
import { clearPersistedQueries } from "@/trpc/react";

export function AppHeader({ user }: { user: Session["user"] }) {
  const router = useRouter();

  const signOut = async () => {
    await authClient.signOut();
    clearPersistedQueries();
    router.replace(Path.LOGIN);
  };

  return (
    <header className="pt-safe bg-background/90 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
        <span className="flex items-center gap-2 font-semibold">
          {/* biome-ignore lint/performance/noImgElement: static svg */}
          <img src="/icon.svg" alt="" className="size-7" />
          {APP_NAME}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger
            className="rounded-full"
            aria-label="Account menu"
          >
            <Avatar className="size-8">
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
            <DropdownMenuItem onSelect={signOut}>
              <LogOutIcon />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
