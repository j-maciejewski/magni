"use client";

import {
  ArrowLeftIcon,
  ChartLineIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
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
  Skeleton,
} from "@/components/ui";
import { getExerciseProgressPath, Path } from "@/config";
import { useErrorMessage, useExerciseText } from "@/hooks";
import { api } from "@/trpc/react";

import { ExerciseFormDialog } from "./ExerciseFormDialog";
import { TutorialCard } from "./TutorialCard";

export function ExerciseDetail({ id }: { id: string }) {
  const t = useTranslations("exerciseDetail");
  const tCommon = useTranslations("common");
  const errorMessage = useErrorMessage();
  const exerciseText = useExerciseText();
  const router = useRouter();
  const utils = api.useUtils();
  const {
    data: exercise,
    isPending,
    error,
  } = api.exercise.byId.useQuery({
    id,
  });

  const remove = api.exercise.remove.useMutation({
    onSuccess: ({ archived }) => {
      void utils.exercise.invalidate();
      toast.success(archived ? t("archived") : t("deleted"));
      router.replace(Path.EXERCISES);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <div className="flex flex-col gap-4">
      <Button asChild variant="ghost" size="sm" className="-ml-3 self-start">
        <Link href={Path.EXERCISES}>
          <ArrowLeftIcon />
          {t("back")}
        </Link>
      </Button>
      {isPending ? (
        <>
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-32" />
        </>
      ) : error ? (
        <p className="text-muted-foreground">{t("notFound")}</p>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-3xl leading-none font-semibold">
              {exerciseText.name(exercise)}
            </h1>
            {exercise.userId && (
              <div className="flex gap-1">
                <ExerciseFormDialog exercise={exercise}>
                  <Button variant="ghost" size="icon" aria-label={t("edit")}>
                    <PencilIcon />
                  </Button>
                </ExerciseFormDialog>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={tCommon("delete")}
                    >
                      <Trash2Icon />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        {t("deleteTitle", { name: exercise.name })}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {t("deleteBody")}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{tCommon("cancel")}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => remove.mutate({ id: exercise.id })}
                      >
                        {tCommon("delete")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>
          <TutorialCard exercise={exercise} />
          <Button asChild variant="secondary">
            <Link href={getExerciseProgressPath(exercise.id)}>
              <ChartLineIcon />
              {t("viewProgress")}
            </Link>
          </Button>
        </>
      )}
    </div>
  );
}
