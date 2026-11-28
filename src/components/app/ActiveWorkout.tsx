"use client";

import {
  CheckIcon,
  ChevronRightIcon,
  CloudOffIcon,
  Loader2Icon,
  PlayIcon,
  RepeatIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "@/components/ui";
import { getHistoryWorkoutPath } from "@/config";
import {
  useErrorMessage,
  useExerciseText,
  useFormat,
  useOnline,
  useWakeLock,
  useWorkoutDraft,
} from "@/hooks";
import { formatClock } from "@/lib/utils";
import {
  createDraft,
  isBlank,
  parseDecimal,
  repeatWorkout,
  toSaveInput,
  type WorkoutDraft,
} from "@/lib/workoutDraft";
import { api } from "@/trpc/react";

import { RoutineList, StartWorkoutSheet } from "./RoutineList";
import { WorkoutEditor } from "./WorkoutEditor";

export function ActiveWorkout() {
  const t = useTranslations("workout");
  const tCommon = useTranslations("common");
  const errorMessage = useErrorMessage();
  const [draft, setDraft] = useWorkoutDraft();
  const isOnline = useOnline();
  const { data: routines } = api.routine.list.useQuery();
  const [choosing, setChoosing] = useState(false);
  useWakeLock(Boolean(draft && !draft.finishedAt));

  if (!draft) {
    return (
      <div className="flex flex-col gap-6 pt-10">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-6xl leading-[0.9] font-bold">
            {t("readyTitle")}
          </h1>
          <p className="text-muted-foreground max-w-xs">{t("readyBody")}</p>
        </div>
        <Button
          size="lg"
          className="h-14 text-lg"
          onClick={() =>
            routines?.length ? setChoosing(true) : setDraft(createDraft())
          }
        >
          <PlayIcon className="fill-current" />
          {t("start")}
        </Button>
        <StartWorkoutSheet
          open={choosing}
          onOpenChange={setChoosing}
          onStart={setDraft}
        />
        <RoutineList onStart={setDraft} />
        <LastWorkout onRepeat={setDraft} />
      </div>
    );
  }

  if (draft.finishedAt) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        {isOnline ? (
          <Loader2Icon className="text-primary size-10 animate-spin" />
        ) : (
          <CloudOffIcon className="text-muted-foreground size-10" />
        )}
        <h1 className="font-display text-3xl font-bold">
          {isOnline ? t("saving") : t("waiting")}
        </h1>
        <p className="text-muted-foreground max-w-xs text-sm">
          {isOnline ? t("hangOn") : t("safeOffline")}
        </p>
      </div>
    );
  }

  const finish = () => {
    const finishedAt = new Date();
    const result = toSaveInput(draft, finishedAt);

    if ("error" in result) {
      toast.error(errorMessage(result.error));
      return;
    }

    // DraftSync picks it up from here
    setDraft({ ...draft, finishedAt: finishedAt.toISOString() });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-background/85 sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-30 -mx-4 flex items-center justify-between gap-3 px-4 py-2 backdrop-blur-lg">
        <div className="flex min-w-0 flex-col">
          <h1 className="text-muted-foreground text-sm font-medium">
            {t("heading")}
          </h1>
          <Elapsed since={draft.startedAt} />
        </div>
        <div className="flex gap-1.5">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("discardLabel")}
              >
                <Trash2Icon />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("discardTitle")}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t("loseEverything")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{tCommon("keepIt")}</AlertDialogCancel>
                <AlertDialogAction onClick={() => setDraft(null)}>
                  {t("discard")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button onClick={finish}>
            <CheckIcon />
            {t("finish")}
          </Button>
        </div>
      </div>
      <Tally draft={draft} />
      <WorkoutEditor value={draft} onChange={setDraft} coach />
    </div>
  );
}

/** Running clock since the workout started, ticking each second */
function Elapsed({ since }: { since: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const seconds = Math.max(
    0,
    Math.floor((now - new Date(since).getTime()) / 1000),
  );

  return (
    <time
      dateTime={since}
      className="font-display text-3xl leading-none font-bold tabular-nums"
    >
      {formatClock(seconds)}
    </time>
  );
}

/** Exercises, completed sets and lifted volume so far */
function Tally({ draft }: { draft: WorkoutDraft }) {
  const t = useTranslations("workout");
  const format = useFormat();
  let sets = 0;
  let volume = 0;

  for (const exercise of draft.exercises) {
    for (const s of exercise.sets) {
      const weight = parseDecimal(s.weightKg);
      const reps = parseDecimal(s.reps);
      if (s.done && !isBlank(s, !!exercise.cardio)) sets++;
      if (!exercise.cardio && weight && reps) volume += weight * reps;
    }
  }

  const stats = [
    { label: t("exercises"), value: format.number(draft.exercises.length) },
    { label: t("sets"), value: format.number(sets) },
    { label: t("volume"), value: format.kg(Math.round(volume)) },
  ];

  return (
    <dl className="bg-card grid grid-cols-3 divide-x rounded-2xl border py-3">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col items-center gap-0.5">
          <dt className="text-muted-foreground text-xs">{stat.label}</dt>
          <dd className="font-display text-2xl leading-none font-semibold tabular-nums">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Shares its cache with the history list, so it's usually instant */
function LastWorkout({
  onRepeat,
}: {
  onRepeat: (draft: WorkoutDraft) => void;
}) {
  const t = useTranslations("workout");
  const format = useFormat();
  const exerciseText = useExerciseText();
  const utils = api.useUtils();
  const { data } = api.workout.list.useInfiniteQuery(
    {},
    { getNextPageParam: (page) => page.nextCursor },
  );
  const [repeating, setRepeating] = useState(false);
  const last = data?.pages[0]?.items[0];

  if (!last) return null;

  // The list only has exercise names, so the full workout is fetched on tap
  const repeat = async () => {
    setRepeating(true);
    try {
      onRepeat(repeatWorkout(await utils.workout.byId.fetch({ id: last.id })));
    } catch {
      toast.error(t("lastWorkoutFailed"));
      setRepeating(false);
    }
  };

  return (
    <div className="bg-card flex items-center rounded-2xl border">
      <Link
        href={getHistoryWorkoutPath(last.id)}
        className="active:bg-accent flex min-w-0 flex-1 items-center gap-3 rounded-l-2xl p-4"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-muted-foreground text-xs">
            {t("lastWorkout", {
              date: format.date(last.startedAt),
              time: format.time(last.startedAt),
            })}
          </span>
          <span className="truncate font-medium">
            {last.exercises
              .map((e) => exerciseText.name(e.exercise))
              .join(", ")}
          </span>
        </div>
        <ChevronRightIcon className="text-muted-foreground size-4" />
      </Link>
      <Button
        variant="ghost"
        className="mr-2"
        onClick={repeat}
        disabled={repeating}
      >
        {repeating ? <Loader2Icon className="animate-spin" /> : <RepeatIcon />}
        {t("repeat")}
      </Button>
    </div>
  );
}
