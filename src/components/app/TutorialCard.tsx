import { ExternalLinkIcon } from "lucide-react";

import { Badge, Button } from "@/components/ui";
import { EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS } from "@/constants";
import type { RouterOutputs } from "@/trpc/react";

import { ExerciseImage } from "./ExerciseImage";

type Exercise = RouterOutputs["exercise"]["list"][number];

/** MuscleWiki blocks iframes, so the tutorial is a link-out card */
export function TutorialCard({ exercise }: { exercise: Exercise }) {
  const tutorialHost = exercise.musclewikiUrl
    ? new URL(exercise.musclewikiUrl).hostname.replace(/^www\./, "")
    : null;

  return (
    <div className="bg-card flex flex-col gap-3 rounded-2xl border p-4">
      {exercise.imageUrl && (
        <ExerciseImage
          exercise={exercise}
          alt={exercise.name}
          className="aspect-[4/3] w-full"
        />
      )}
      <div className="flex flex-wrap gap-1.5">
        <Badge>{MUSCLE_GROUP_LABELS[exercise.muscleGroup]}</Badge>
        <Badge variant="secondary">
          {EQUIPMENT_LABELS[exercise.equipment]}
        </Badge>
        {exercise.isBodyweight && (
          <Badge variant="outline">Logs added weight</Badge>
        )}
      </div>
      {exercise.cue && <p className="text-sm">{exercise.cue}</p>}
      {exercise.musclewikiUrl && (
        <Button asChild variant="outline" className="self-start">
          <a href={exercise.musclewikiUrl} target="_blank" rel="noreferrer">
            {tutorialHost === "musclewiki.com"
              ? "Watch on MuscleWiki"
              : `Open tutorial on ${tutorialHost}`}
            <ExternalLinkIcon />
          </a>
        </Button>
      )}
    </div>
  );
}
