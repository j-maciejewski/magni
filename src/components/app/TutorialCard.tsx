"use client";

import { ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge, Button } from "@/components/ui";
import { useExerciseText } from "@/hooks";
import type { RouterOutputs } from "@/trpc/react";

import { ExerciseImage } from "./ExerciseImage";

type Exercise = RouterOutputs["exercise"]["list"][number];

/** MuscleWiki blocks iframes, so the tutorial is a link-out card */
export function TutorialCard({ exercise }: { exercise: Exercise }) {
  const t = useTranslations();
  const exerciseText = useExerciseText();
  const cue = exerciseText.cue(exercise);
  const tutorialHost = exercise.musclewikiUrl
    ? new URL(exercise.musclewikiUrl).hostname.replace(/^www\./, "")
    : null;

  return (
    <div className="bg-card flex flex-col gap-3 rounded-2xl border p-4">
      {exercise.imageUrl && (
        <ExerciseImage
          exercise={exercise}
          alt={exerciseText.name(exercise)}
          className="aspect-[4/3] w-full"
        />
      )}
      <div className="flex flex-wrap gap-1.5">
        <Badge>{t(`muscleGroups.${exercise.muscleGroup}`)}</Badge>
        <Badge variant="secondary">
          {t(`equipment.${exercise.equipment}`)}
        </Badge>
        {exercise.isBodyweight && (
          <Badge variant="outline">{t("tutorial.addedWeight")}</Badge>
        )}
      </div>
      {cue && <p className="text-sm">{cue}</p>}
      {exercise.musclewikiUrl && (
        <Button asChild variant="outline" className="self-start">
          <a href={exercise.musclewikiUrl} target="_blank" rel="noreferrer">
            {tutorialHost === "musclewiki.com"
              ? t("tutorial.watchOnMuscleWiki")
              : t("tutorial.openOn", { host: tutorialHost ?? "" })}
            <ExternalLinkIcon />
          </a>
        </Button>
      )}
    </div>
  );
}
