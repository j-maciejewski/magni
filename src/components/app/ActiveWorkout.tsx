"use client";

import {
  CheckIcon,
  ChevronRightIcon,
  CloudOffIcon,
  Disc3Icon,
  Loader2Icon,
  PlayIcon,
  RepeatIcon,
  Share2Icon,
  Trash2Icon,
  TrophyIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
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
  useFinishedWorkout,
  useFormat,
  useOnline,
  useSettings,
  useShareWorkout,
  useWakeLock,
  useWorkoutDraft,
} from "@/hooks";
import { useRestTimer } from "@/hooks/useRestTimer";
import { countLiftedSets } from "@/lib/restTimer";
import { formatClock } from "@/lib/utils";
import {
  createDraft,
  isBlank,
  parseDecimal,
  repeatWorkout,
  toSaveInput,
  type WorkoutDraft,
} from "@/lib/workoutDraft";
import { getWorkoutVolume } from "@/lib/workoutStats";
import { api } from "@/trpc/react";

import { PlateCalculator } from "./PlateCalculator";
import { RestTimer } from "./RestTimer";
import { RoutineList, StartWorkoutSheet } from "./RoutineList";
import { WorkoutEditor } from "./WorkoutEditor";

export function ActiveWorkout() {
  const t = useTranslations("workout");
  const tCommon = useTranslations("common");
  const tPlates = useTranslations("plates");
  const errorMessage = useErrorMessage();
  const [draft, setDraftState] = useWorkoutDraft();
  const [, setFinishedId] = useFinishedWorkout();
  const isOnline = useOnline();
  const { data: routines } = api.routine.list.useQuery();
  const [choosing, setChoosing] = useState(false);
  const format = useFormat();
  const [plateSheet, setPlateSheet] = useState<{ kg: number | null } | null>(
    null,
  );
  useWakeLock(Boolean(draft && !draft.finishedAt));
  useAutoRest(draft);

  // Starting the next workout retires the share card of the last one
  const setDraft: typeof setDraftState = (next) => {
    if (!draft && next) setFinishedId(null);
    setDraftState(next);
  };

  if (!draft) {
    return (
      <div className="flex flex-col gap-6 pt-6">
        <FinishedWorkout />
        <div className="flex flex-col gap-3">
          {/* Today's date names the page; the server may sit in another time zone */}
          <h1
            className="font-display text-3xl leading-tight font-semibold"
            suppressHydrationWarning
          >
            {format.longDate(new Date())}
          </h1>
          <p className="text-muted-foreground max-w-sm text-sm">
            {t("readyBody")}
          </p>
        </div>
        <Button
          size="lg"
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
        <h1 className="font-display text-2xl font-semibold">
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

  const progress = countSets(draft);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4 pt-1">
        <SetRing done={progress.done} total={progress.total} />
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-muted-foreground text-sm font-medium">
            {t("heading")}
          </h1>
          <Elapsed since={draft.startedAt} />
        </div>
      </div>
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-30 -mx-4 flex flex-col gap-2 px-4 py-2">
        <div className="flex gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="secondary"
                size="icon"
                className="size-12 backdrop-blur-lg"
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
          <Button
            variant="secondary"
            size="icon"
            className="size-12 backdrop-blur-lg"
            aria-label={tPlates("open")}
            onClick={() => setPlateSheet({ kg: getNextWeight(draft) })}
          >
            <Disc3Icon />
          </Button>
          <Button size="lg" className="flex-1" onClick={finish}>
            <CheckIcon />
            {t("finishWorkout")}
          </Button>
        </div>
        <RestTimer />
      </div>
      <PlateCalculator
        open={plateSheet !== null}
        onOpenChange={(open) => !open && setPlateSheet(null)}
        initialKg={plateSheet?.kg ?? null}
      />
      <Tally draft={draft} />
      <WorkoutEditor value={draft} onChange={setDraft} coach />
    </div>
  );
}

/**
 * Starts the rest countdown whenever another strength set is ticked off, by
 * diffing the draft rather than hooking into the set rows. Finishing or
 * discarding the workout stops it.
 */
function useAutoRest(draft: WorkoutDraft | null) {
  const [{ restSeconds }] = useSettings();
  const { start, stop } = useRestTimer();
  const lifted =
    draft && !draft.finishedAt ? countLiftedSets(draft.exercises) : null;
  // null until the draft is read, so a reload doesn't count as a new set
  const previous = useRef<number | null>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = lifted;

    if (lifted === null) {
      if (before !== null) stop();
    } else if (before !== null && lifted > before && restSeconds > 0) {
      start(restSeconds);
    }
  }, [lifted, restSeconds, start, stop]);
}

/**
 * Weight of the set about to be lifted: the first unticked strength set, or
 * failing that the last weight logged. Prefills the plate calculator.
 */
function getNextWeight(draft: WorkoutDraft) {
  const strength = draft.exercises.filter((e) => !e.cardio);
  const sets = strength.flatMap((e) => e.sets);
  const next = sets.find((s) => !s.done && s.weightKg.trim());
  const logged = sets.filter((s) => s.done && s.weightKg.trim()).at(-1);
  const weight = parseDecimal((next ?? logged)?.weightKg ?? "");

  return weight && Number.isFinite(weight) && weight > 0 ? weight : null;
}

/** Completed and planned sets, blank ones included so the ring has a goal */
function countSets(draft: WorkoutDraft) {
  let done = 0;
  let total = 0;

  for (const exercise of draft.exercises) {
    for (const s of exercise.sets) {
      total++;
      if (s.done && !isBlank(s, !!exercise.cardio)) done++;
    }
  }

  return { done, total };
}

/** Fills as sets are ticked off */
function SetRing({ done, total }: { done: number; total: number }) {
  const t = useTranslations("workout");
  const format = useFormat();
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const share = total ? done / total : 0;

  return (
    <div className="relative grid size-24 shrink-0 place-items-center">
      <svg
        viewBox="0 0 96 96"
        className="absolute inset-0 -rotate-90"
        aria-hidden
      >
        <circle
          cx="48"
          cy="48"
          r={radius}
          className="stroke-secondary fill-none"
          strokeWidth="6"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          className="stroke-primary fill-none transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - share)}
        />
      </svg>
      <div className="flex flex-col items-center leading-tight">
        <span className="font-display text-xl font-semibold tabular-nums">
          {format.number(done)}/{format.number(total)}
        </span>
        <span className="text-muted-foreground text-xs">{t("setsDone")}</span>
      </div>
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
      className="font-display text-4xl leading-none font-semibold tabular-nums"
    >
      {formatClock(seconds)}
    </time>
  );
}

/** Exercises, lifted volume so far and the next exercise with a set to do */
function Tally({ draft }: { draft: WorkoutDraft }) {
  const t = useTranslations("workout");
  const format = useFormat();
  const exerciseText = useExerciseText();
  const { data: exercises } = api.exercise.list.useQuery();
  let volume = 0;

  for (const exercise of draft.exercises) {
    for (const s of exercise.sets) {
      const weight = parseDecimal(s.weightKg);
      const reps = parseDecimal(s.reps);
      if (!exercise.cardio && weight && reps) volume += weight * reps;
    }
  }

  const next = draft.exercises.find((e) => e.sets.some((s) => !s.done));
  const nextExercise = exercises?.find((e) => e.id === next?.exerciseId);

  const stats = [
    { label: t("exercises"), value: format.number(draft.exercises.length) },
    { label: t("volume"), value: format.kg(Math.round(volume)) },
    {
      label: t("upNext"),
      value: nextExercise ? exerciseText.name(nextExercise) : "–",
      small: true,
    },
  ];

  return (
    <dl className="bg-card grid grid-cols-3 divide-x rounded-xl border py-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex min-w-0 flex-col items-center gap-1 px-2"
        >
          <dt className="text-muted-foreground text-xs">{stat.label}</dt>
          <dd
            className={
              stat.small
                ? "w-full truncate text-center text-sm leading-6 font-semibold"
                : "font-display text-2xl leading-none font-semibold tabular-nums"
            }
          >
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Shown once a workout is saved, with a one-tap share */
function FinishedWorkout() {
  const t = useTranslations("share");
  const format = useFormat();
  const { share, isPending: sharing } = useShareWorkout();
  const [id, setId] = useFinishedWorkout();
  const { data: workout, error } = api.workout.byId.useQuery(
    { id: id ?? "" },
    { enabled: Boolean(id) },
  );
  // Deleted in the meantime, nothing left to share
  useEffect(() => {
    if (error?.data?.code === "NOT_FOUND") setId(null);
  }, [error, setId]);

  if (!id || !workout) return null;

  const setCount = workout.exercises.reduce((n, e) => n + e.sets.length, 0);
  const volume = getWorkoutVolume(workout);
  const prCount = new Set(workout.records.map((r) => r.setId)).size;

  return (
    <section className="bg-card relative flex flex-col gap-3 rounded-xl border p-4">
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2"
        aria-label={t("dismiss")}
        onClick={() => setId(null)}
      >
        <XIcon />
      </Button>
      <div className="flex flex-col gap-1 pr-10">
        <h2 className="font-display text-2xl leading-none font-semibold">
          {t("doneTitle")}
        </h2>
        <p className="text-muted-foreground text-sm">
          {[
            workout.finishedAt &&
              format.duration(workout.startedAt, workout.finishedAt),
            t("sets", { count: setCount }),
            volume > 0 && format.kg(Math.round(volume)),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {prCount > 0 && (
          <p className="text-primary flex items-center gap-1.5 text-sm font-medium">
            <TrophyIcon className="size-4" />
            {t("prs", { count: prCount })}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          className="flex-1"
          onClick={() => void share(workout)}
          disabled={sharing}
        >
          <Share2Icon />
          {t("share")}
        </Button>
        <Button asChild variant="secondary" className="flex-1">
          <Link href={getHistoryWorkoutPath(workout.id)}>{t("view")}</Link>
        </Button>
      </div>
    </section>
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
    <div className="bg-card flex items-center rounded-xl border">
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
