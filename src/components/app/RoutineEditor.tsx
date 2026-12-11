"use client";

import {
  ArrowLeftIcon,
  MinusIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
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
  Input,
  Skeleton,
} from "@/components/ui";
import { Path } from "@/config";
import { routineSaveSchema } from "@/constants";
import { useErrorMessage, useExerciseText } from "@/hooks";
import { api, type RouterOutputs } from "@/trpc/react";

import { ExercisePicker } from "./ExercisePicker";
import { SortableList } from "./SortableList";

type Routine = RouterOutputs["routine"]["list"][number];

interface PlannedExercise {
  id: string;
  exerciseId: string;
  setCount: number;
}

const MAX_SETS = 50;
const DEFAULT_SETS = 3;

/** Creates a routine, or edits the one with this id, without a workout */
export function RoutineEditor({ id }: { id?: string }) {
  const t = useTranslations("routines");
  const { data: routines, isPending } = api.routine.list.useQuery(undefined, {
    enabled: !!id,
  });

  if (!id) return <RoutineForm />;

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-12" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  const routine = routines?.find((r) => r.id === id);

  if (!routine) {
    return (
      <div className="flex flex-col gap-4">
        <BackLink />
        <p className="text-muted-foreground">{t("notFound")}</p>
      </div>
    );
  }

  return <RoutineForm routine={routine} />;
}

function BackLink() {
  const t = useTranslations("routines");

  return (
    <Button asChild variant="ghost" size="sm" className="-ml-3 self-start">
      <Link href={Path.WORKOUT}>
        <ArrowLeftIcon />
        {t("back")}
      </Link>
    </Button>
  );
}

function RoutineForm({ routine }: { routine?: Routine }) {
  const t = useTranslations("routines");
  const tAll = useTranslations();
  const errorMessage = useErrorMessage();
  const exerciseText = useExerciseText();
  const router = useRouter();
  const utils = api.useUtils();
  const { data: library } = api.exercise.list.useQuery();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [name, setName] = useState(routine?.name ?? "");
  const [exercises, setExercises] = useState<PlannedExercise[]>(
    () =>
      routine?.exercises.map((e) => ({
        id: e.id,
        exerciseId: e.exerciseId,
        setCount: e.setCount,
      })) ?? [],
  );

  const save = api.routine.save.useMutation({
    onSuccess: () => {
      void utils.routine.invalidate();
      toast.success(t("saved"));
      router.push(Path.WORKOUT);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const remove = api.routine.remove.useMutation({
    onSuccess: () => {
      void utils.routine.invalidate();
      toast.success(t("deleted"));
      router.replace(Path.WORKOUT);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  // Archived exercises are missing from the library but kept in the routine
  const findExercise = (exerciseId: string) =>
    library?.find((e) => e.id === exerciseId) ??
    routine?.exercises.find((e) => e.exerciseId === exerciseId)?.exercise;

  const update = (id: string, change: Partial<PlannedExercise>) =>
    setExercises((current) =>
      current.map((e) => (e.id === id ? { ...e, ...change } : e)),
    );

  const onSave = () => {
    const parsed = routineSaveSchema.safeParse({
      id: routine?.id ?? crypto.randomUUID(),
      name,
      exercises,
    });

    if (!parsed.success) {
      const nameIssue = parsed.error.issues.find((i) => i.path[0] === "name");
      toast.error(
        nameIssue
          ? tAll(`validation.${nameIssue.message as "nameRequired"}`)
          : t("noExercises"),
      );
      return;
    }

    save.mutate(parsed.data);
  };

  return (
    <div className="flex flex-col gap-4">
      <BackLink />
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl leading-none font-semibold">
          {routine ? t("editTitle") : t("newTitle")}
        </h1>
        <div className="flex gap-1">
          {routine && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={tAll("common.delete")}
                >
                  <Trash2Icon />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {t("deleteTitle", { name: routine.name })}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("deleteBody")}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{tAll("common.cancel")}</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => remove.mutate({ id: routine.id })}
                  >
                    {tAll("common.delete")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <Button onClick={onSave} disabled={save.isPending}>
            {tAll("common.save")}
          </Button>
        </div>
      </div>

      <Input
        aria-label={t("nameLabel")}
        placeholder={t("namePlaceholder")}
        maxLength={50}
        value={name}
        onChange={(event) => setName(event.target.value)}
        autoFocus={!routine}
        className="h-12 text-lg"
      />

      <SortableList
        items={exercises}
        onReorder={setExercises}
        className="flex flex-col gap-2"
        renderItem={(item, _, handle) => {
          const exercise = findExercise(item.exerciseId);
          const exerciseName = exercise
            ? exerciseText.name(exercise)
            : tAll("exerciseCard.unknown");

          return (
            <div className="bg-card flex items-center gap-2 rounded-xl border py-2 pr-2 pl-1">
              {handle}
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{exerciseName}</span>
                {exercise && (
                  <span className="text-muted-foreground text-xs">
                    {tAll(`muscleGroups.${exercise.muscleGroup}`)}
                  </span>
                )}
              </div>
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("fewerSets", { name: exerciseName })}
                  disabled={item.setCount <= 1}
                  onClick={() =>
                    update(item.id, { setCount: item.setCount - 1 })
                  }
                >
                  <MinusIcon />
                </Button>
                <span className="w-16 text-center text-sm tabular-nums">
                  {t("sets", { count: item.setCount })}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("moreSets", { name: exerciseName })}
                  disabled={item.setCount >= MAX_SETS}
                  onClick={() =>
                    update(item.id, { setCount: item.setCount + 1 })
                  }
                >
                  <PlusIcon />
                </Button>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("removeExercise", { name: exerciseName })}
                onClick={() =>
                  setExercises((current) =>
                    current.filter((e) => e.id !== item.id),
                  )
                }
              >
                <XIcon />
              </Button>
            </div>
          );
        }}
      />

      <ExercisePicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onPick={(exerciseId) => {
          setExercises((current) => [
            ...current,
            { id: crypto.randomUUID(), exerciseId, setCount: DEFAULT_SETS },
          ]);
          setPickerOpen(false);
        }}
        selectedIds={exercises.map((e) => e.exerciseId)}
      >
        <Button
          variant="outline"
          size="lg"
          className="text-primary hover:text-primary h-14 w-full rounded-xl border-2 border-dashed"
        >
          <PlusIcon />
          {tAll("editor.addExercise")}
        </Button>
      </ExercisePicker>
    </div>
  );
}
