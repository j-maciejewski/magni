"use client";

import { ExternalLinkIcon, LightbulbIcon, PlayIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Badge, Button } from "@/components/ui";
import { isCardio, type MuscleGroup } from "@/constants";
import { useExerciseText } from "@/hooks";
import { cn } from "@/lib/utils";
import type { RouterOutputs } from "@/trpc/react";

import { ExerciseImage } from "./ExerciseImage";
import { BodyMap } from "./MuscleFigure";

type Exercise = RouterOutputs["exercise"]["list"][number];

const FRAME_MS = 1400;

/** MuscleWiki has a Polish copy of every exercise page under /pl-pl */
const localizedTutorialUrl = (url: string, locale: string) => {
  const parsed = new URL(url);
  const isMuscleWiki =
    parsed.hostname.replace(/^www\./, "") === "musclewiki.com";
  if (
    locale === "pl" &&
    isMuscleWiki &&
    parsed.pathname.startsWith("/exercise/")
  )
    parsed.pathname = `/pl-pl${parsed.pathname}`;
  return parsed.toString();
};

const youtubeSearchUrl = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

/** Library photos come in start and end frames, `0.jpg` and `1.jpg` */
const secondFrame = (imageUrl: string | null) =>
  imageUrl?.endsWith("/0.jpg") ? imageUrl.replace(/0\.jpg$/, "1.jpg") : null;

/**
 * Flips between the start and end photo like a slow GIF. Stays on the start
 * frame for reduced motion; tapping always switches frames.
 */
function ExerciseDemo({ exercise, alt }: { exercise: Exercise; alt: string }) {
  const t = useTranslations("tutorial");
  const endUrl = secondFrame(exercise.imageUrl);
  const [frame, setFrame] = useState<0 | 1>(0);
  const [playing, setPlaying] = useState(true);
  const [endFailed, setEndFailed] = useState(false);
  const canAnimate = !!endUrl && !endFailed;

  useEffect(() => {
    if (!canAnimate || !playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setFrame((f) => (f ? 0 : 1)), FRAME_MS);
    return () => clearInterval(id);
  }, [canAnimate, playing]);

  if (!canAnimate)
    return (
      <ExerciseImage
        exercise={exercise}
        alt={alt}
        className="aspect-[4/3] w-full rounded-xl"
      />
    );

  return (
    <button
      type="button"
      onClick={() => {
        setPlaying(false);
        setFrame((f) => (f ? 0 : 1));
      }}
      aria-label={t("switchFrame")}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white"
    >
      <ExerciseImage exercise={exercise} alt={alt} className="size-full" />
      {/* biome-ignore lint/performance/noImgElement: same as ExerciseImage */}
      <img
        src={endUrl}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setEndFailed(true)}
        className={cn(
          "absolute inset-0 size-full object-cover transition-opacity duration-500",
          frame ? "opacity-100" : "opacity-0",
        )}
      />
      <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white">
        {!playing && <PlayIcon className="size-3" />}
        {frame ? t("endPosition") : t("startPosition")}
      </span>
    </button>
  );
}

/** Main group solid, helpers lighter, on a front and back figure */
function MusclesWorked({ exercise }: { exercise: Exercise }) {
  const t = useTranslations();
  const primary = exercise.muscleGroup;
  const secondary = exercise.secondaryMuscles.filter((g) => g !== primary);
  const fills: Partial<Record<MuscleGroup, string>> = {};
  for (const group of secondary) fills[group] = "fill-figure-light";
  // Full body and cardio aren't one place on the figure, their helpers show it
  if (primary !== "full_body" && !isCardio(primary))
    fills[primary] = "fill-plate-red";

  return (
    <div className="flex items-center gap-4">
      <BodyMap
        fills={fills}
        heart={isCardio(primary) ? "fill-plate-red" : undefined}
        className="h-36 w-28 shrink-0"
      />
      <div className="flex min-w-0 flex-col gap-2.5 text-sm">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <span className="bg-plate-red size-2.5 rounded-full" />
            {t("tutorial.primary")}
          </span>
          <span className="font-semibold">{t(`muscleGroups.${primary}`)}</span>
        </div>
        {secondary.length > 0 && (
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <span className="bg-figure-light size-2.5 rounded-full" />
              {t("tutorial.secondary")}
            </span>
            <span className="font-medium">
              {secondary.map((g) => t(`muscleGroups.${g}`)).join(", ")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/** MuscleWiki blocks iframes, so the tutorial is a link-out card */
export function TutorialCard({ exercise }: { exercise: Exercise }) {
  const t = useTranslations();
  const locale = useLocale();
  const exerciseText = useExerciseText();
  const name = exerciseText.name(exercise);
  const cue = exerciseText.cue(exercise);
  const tutorialUrl = exercise.musclewikiUrl
    ? localizedTutorialUrl(exercise.musclewikiUrl, locale)
    : null;
  const tutorialHost = tutorialUrl
    ? new URL(tutorialUrl).hostname.replace(/^www\./, "")
    : null;
  const videoSearch = youtubeSearchUrl(`${name} ${t("tutorial.searchSuffix")}`);

  return (
    <div className="bg-card flex flex-col gap-4 rounded-2xl border p-4">
      {exercise.imageUrl && <ExerciseDemo exercise={exercise} alt={name} />}
      <div className="flex flex-wrap gap-1.5">
        <Badge variant="secondary">
          {t(`equipment.${exercise.equipment}`)}
        </Badge>
        {exercise.isBodyweight && (
          <Badge variant="outline">{t("tutorial.addedWeight")}</Badge>
        )}
        {exercise.oneRepPerSet && (
          <Badge variant="outline">{t("tutorial.weightOnly")}</Badge>
        )}
      </div>
      <MusclesWorked exercise={exercise} />
      {cue && (
        <div className="bg-primary/10 flex gap-2.5 rounded-xl p-3 text-sm">
          <LightbulbIcon className="text-primary mt-0.5 size-4 shrink-0" />
          <p>
            <span className="text-primary font-semibold">
              {t("tutorial.cue")}
            </span>{" "}
            {cue}
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {tutorialUrl && (
          <Button asChild variant="outline">
            <a href={tutorialUrl} target="_blank" rel="noreferrer">
              {tutorialHost === "musclewiki.com"
                ? t("tutorial.watchOnMuscleWiki")
                : t("tutorial.openOn", { host: tutorialHost ?? "" })}
              <ExternalLinkIcon />
            </a>
          </Button>
        )}
        <Button asChild variant={tutorialUrl ? "ghost" : "outline"}>
          <a href={videoSearch} target="_blank" rel="noreferrer">
            {t("tutorial.searchVideos")}
            <ExternalLinkIcon />
          </a>
        </Button>
      </div>
    </div>
  );
}
