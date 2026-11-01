"use client";

import {
  ArrowLeftIcon,
  ChartLineIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { api } from "@/trpc/react";

import { ExerciseFormDialog } from "./ExerciseFormDialog";
import { TutorialCard } from "./TutorialCard";

export function ExerciseDetail({ id }: { id: string }) {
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
      toast.success(
        archived
          ? "Exercise archived, your logged sets are kept"
          : "Exercise deleted",
      );
      router.replace(Path.EXERCISES);
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <Button asChild variant="ghost" size="sm" className="-ml-3 self-start">
        <Link href={Path.EXERCISES}>
          <ArrowLeftIcon />
          Exercises
        </Link>
      </Button>
      {isPending ? (
        <>
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-32" />
        </>
      ) : error ? (
        <p className="text-muted-foreground">Exercise not found.</p>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-4xl leading-none font-bold">
              {exercise.name}
            </h1>
            {exercise.userId && (
              <div className="flex gap-1">
                <ExerciseFormDialog exercise={exercise}>
                  <Button variant="ghost" size="icon" aria-label="Edit">
                    <PencilIcon />
                  </Button>
                </ExerciseFormDialog>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Delete">
                      <Trash2Icon />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Delete {exercise.name}?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        If you've already logged it, it's archived instead:
                        hidden from the picker but kept in your history and
                        progress.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => remove.mutate({ id: exercise.id })}
                      >
                        Delete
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
              View progress
            </Link>
          </Button>
        </>
      )}
    </div>
  );
}
