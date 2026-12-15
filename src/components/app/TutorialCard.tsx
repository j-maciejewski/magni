"use client";

import {
  ExternalLinkIcon,
  LightbulbIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Badge, Button, Skeleton } from "@/components/ui";
import { isCardio, type MuscleGroup } from "@/constants";
import { useExerciseText } from "@/hooks";
import { cn } from "@/lib/utils";
import { api, type RouterOutputs } from "@/trpc/react";

import { ExerciseImage } from "./ExerciseImage";
import { BodyMap } from "./MuscleFigure";
import { SegmentedControl } from "./SegmentedControl";

type ListExercise = RouterOutputs["exercise"]["list"][number];
type ExerciseVideo = RouterOutputs["exercise"]["byId"]["videos"][number];

/**
 * A row from `exercise.list` or the full `exercise.byId`. Only the list flags
 * whether there are clips; the full row has the clips themselves.
 */
type Exercise = Omit<ListExercise, "hasVideo"> & { hasVideo?: boolean };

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
        className="aspect-[4/3] w-full rounded-sm"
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
      className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-white"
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

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A muted looping clip with a front and side angle. Tapping pauses it; with
 * reduced motion it waits on the poster until tapped. Some clips are HEVC,
 * which not every browser decodes: an angle that fails is dropped, and the
 * photos come back only when none plays.
 */
function ExerciseVideo({
  exercise,
  videos,
  alt,
}: {
  exercise: Exercise;
  videos: ExerciseVideo[];
  alt: string;
}) {
  const t = useTranslations("tutorial");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState<number[]>([]);
  const playable = videos
    .map((v, i) => ({ ...v, index: i }))
    .filter((v) => !failed.includes(v.index));
  const video = playable.find((v) => v.index === index) ?? playable[0];

  const src = video?.src;

  // A new angle starts playing unless the user asked for less motion
  useEffect(() => {
    const element = videoRef.current;
    if (!element || !src || prefersReducedMotion()) return;
    element.play().catch(() => {});
  }, [src]);

  if (!video) return <ExerciseDemo exercise={exercise} alt={alt} />;

  const toggle = () => {
    const element = videoRef.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => {});
    else element.pause();
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t("pause") : t("play")}
        className="relative aspect-video w-full overflow-hidden rounded-sm bg-black"
      >
        <video
          ref={videoRef}
          key={video.src}
          src={video.src}
          poster={video.poster}
          aria-label={alt}
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setFailed((f) => [...f, video.index])}
          className="size-full object-cover"
        />
        {!playing && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-black/60 text-white">
              <PlayIcon className="size-5 fill-current" />
            </span>
          </span>
        )}
        {playing && (
          <span className="absolute right-2 bottom-2 flex size-7 items-center justify-center rounded-full bg-black/50 text-white/90">
            <PauseIcon className="size-3.5 fill-current" />
          </span>
        )}
      </button>
      {playable.length > 1 && (
        <div className="flex">
          <SegmentedControl
            label={t("angle")}
            value={String(video.index)}
            onChange={(value) => setIndex(Number(value))}
            options={playable.map((v) => ({
              value: String(v.index),
              label: t(v.angle),
            }))}
          />
        </div>
      )}
    </div>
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

/**
 * Clip or photos, muscles and cue. MuscleWiki blocks iframes, so its full
 * page stays a link-out.
 *
 * The clips and the MuscleWiki link come from `exercise.byId`, which is
 * persisted, so a card opened once keeps them offline. Until they arrive the
 * card shows what the list row has; without them it falls back to the photos.
 */
export function TutorialCard({ exercise }: { exercise: Exercise }) {
  const t = useTranslations();
  const locale = useLocale();
  const exerciseText = useExerciseText();
  const { data: details, isFetching } = api.exercise.byId.useQuery({
    id: exercise.id,
  });
  const videos = details?.videos ?? [];
  const hasVideo = details ? videos.length > 0 : !!exercise.hasVideo;
  const name = exerciseText.name(exercise);
  const cue = exerciseText.cue(exercise);
  const musclewikiUrl = details?.musclewikiUrl;
  const tutorialUrl = musclewikiUrl
    ? localizedTutorialUrl(musclewikiUrl, locale)
    : null;
  const tutorialHost = tutorialUrl
    ? new URL(tutorialUrl).hostname.replace(/^www\./, "")
    : null;
  const videoSearch = youtubeSearchUrl(`${name} ${t("tutorial.searchSuffix")}`);

  return (
    <div className="bg-card flex flex-col gap-4 rounded-xl border p-4">
      {videos.length > 0 ? (
        <ExerciseVideo exercise={exercise} videos={videos} alt={name} />
      ) : hasVideo && !details && isFetching ? (
        <Skeleton className="aspect-video w-full rounded-sm" />
      ) : (
        exercise.imageUrl && <ExerciseDemo exercise={exercise} alt={name} />
      )}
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
        <div className="bg-primary/10 flex gap-2.5 rounded-sm p-3 text-sm">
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
                ? hasVideo
                  ? t("tutorial.stepsOnMuscleWiki")
                  : t("tutorial.watchOnMuscleWiki")
                : t("tutorial.openOn", { host: tutorialHost ?? "" })}
              <ExternalLinkIcon />
            </a>
          </Button>
        )}
        {!hasVideo && (
          <Button asChild variant={tutorialUrl ? "ghost" : "outline"}>
            <a href={videoSearch} target="_blank" rel="noreferrer">
              {t("tutorial.searchVideos")}
              <ExternalLinkIcon />
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
