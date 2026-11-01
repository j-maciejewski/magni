"use client";

import { DumbbellIcon, UserRoundIcon } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import type { RouterOutputs } from "@/trpc/react";

type Exercise = RouterOutputs["exercise"]["list"][number];

interface ExerciseImageProps {
  exercise: Pick<Exercise, "name" | "imageUrl" | "userId">;
  /** Empty for thumbnails next to the name, which would be read twice */
  alt?: string;
  className?: string;
}

/**
 * Library exercises show their photo, custom ones (with a `userId`) never have
 * one and get their own placeholder so they stand apart. Plain `img` since the
 * photos are already sized and `next/image` would need the host allowlisted.
 */
export function ExerciseImage({
  exercise,
  alt = "",
  className,
}: ExerciseImageProps) {
  const [failed, setFailed] = useState(false);
  const isCustom = !!exercise.userId;
  const FallbackIcon = isCustom ? UserRoundIcon : DumbbellIcon;

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-lg",
        isCustom
          ? "bg-primary/10 text-primary"
          : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {exercise.imageUrl && !failed ? (
        // biome-ignore lint/performance/noImgElement: see component docs
        <img
          src={exercise.imageUrl}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="size-full bg-white object-cover"
        />
      ) : (
        <FallbackIcon className="size-1/3 min-w-4" />
      )}
    </div>
  );
}
