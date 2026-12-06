import type { MuscleGroup } from "@/constants";
import { cn } from "@/lib/utils";

import { BODY_BACK, BODY_FRONT, type BodyPart } from "./bodyPaths";

type View = "front" | "back";

/** Which half of the body to frame, so single muscles read at thumbnail size */
type Crop = "upper" | "lower" | "full";

const BODIES = { front: BODY_FRONT, back: BODY_BACK };

/** The front view spans x 0–724 and the back view sits to its right */
const VIEW_OFFSET: Record<View, number> = { front: 0, back: 724 };

const CROPS: Record<Crop, [x: number, y: number, size: number]> = {
  upper: [72, 36, 580],
  lower: [-38, 580, 800],
  full: [-362, 0, 1448],
};

/** Body outline parts that make up each trainable group, on either view */
export const GROUP_PARTS: Record<
  Exclude<MuscleGroup, "full_body" | "cardio">,
  BodyPart[]
> = {
  chest: ["chest"],
  back: ["upper-back", "trapezius", "lower-back"],
  shoulders: ["deltoids"],
  biceps: ["biceps"],
  triceps: ["triceps"],
  forearms: ["forearm"],
  core: ["abs", "obliques"],
  quads: ["quadriceps", "adductors"],
  hamstrings: ["hamstring"],
  glutes: ["gluteal"],
  calves: ["calves"],
};

const FIGURES: Record<
  MuscleGroup,
  { view: View; crop: Crop; parts: BodyPart[]; heart?: boolean }
> = {
  chest: { view: "front", crop: "upper", parts: GROUP_PARTS.chest },
  back: { view: "back", crop: "upper", parts: GROUP_PARTS.back },
  shoulders: { view: "front", crop: "upper", parts: GROUP_PARTS.shoulders },
  biceps: { view: "front", crop: "upper", parts: GROUP_PARTS.biceps },
  triceps: { view: "back", crop: "upper", parts: GROUP_PARTS.triceps },
  forearms: { view: "front", crop: "upper", parts: GROUP_PARTS.forearms },
  core: { view: "front", crop: "upper", parts: GROUP_PARTS.core },
  quads: { view: "front", crop: "lower", parts: ["quadriceps"] },
  hamstrings: { view: "back", crop: "lower", parts: GROUP_PARTS.hamstrings },
  glutes: { view: "back", crop: "lower", parts: GROUP_PARTS.glutes },
  calves: { view: "back", crop: "lower", parts: GROUP_PARTS.calves },
  full_body: {
    view: "front",
    crop: "full",
    parts: [
      "chest",
      "deltoids",
      "biceps",
      "forearm",
      "abs",
      "obliques",
      "quadriceps",
      "adductors",
      "tibialis",
      "calves",
      "trapezius",
    ],
  },
  cardio: { view: "front", crop: "upper", parts: [], heart: true },
};

/** Over the left pec, the viewer's right */
const HEART =
  "M418 352c10-22 50-22 50 10 0 24-28 44-50 60-22-16-50-36-50-60 0-32 40-32 50-10Z";

const baseFill = (part: BodyPart) =>
  part === "hair" ? "fill-figure-muscle" : "fill-figure";

interface MuscleFigureProps {
  muscleGroup: MuscleGroup;
  className?: string;
}

/** Anatomical body outline with the muscle group's muscles painted in */
export function MuscleFigure({ muscleGroup, className }: MuscleFigureProps) {
  const { view, crop, parts, heart } = FIGURES[muscleGroup];
  const [x, y, size] = CROPS[crop];
  const body = Object.entries(BODIES[view]) as [BodyPart, string[]][];

  return (
    <svg
      viewBox={`${x + VIEW_OFFSET[view]} ${y} ${size} ${size}`}
      aria-hidden
      className={className}
    >
      {body.map(([part, paths]) => {
        const fill = parts.includes(part) ? "fill-plate-red" : baseFill(part);

        return paths.map((d) => <path key={d} d={d} className={fill} />);
      })}
      {heart && <path d={HEART} className="fill-plate-red" />}
    </svg>
  );
}

interface BodyMapProps {
  /** Tailwind fill class per muscle group; groups left out stay unpainted */
  fills: Partial<Record<MuscleGroup, string>>;
  /** Paints a heart, for cardio */
  heart?: string;
  className?: string;
}

/** Front and back views side by side, each group painted with its own fill */
export function BodyMap({ fills, heart, className }: BodyMapProps) {
  const partFill = new Map<BodyPart, string>();
  for (const [group, parts] of Object.entries(GROUP_PARTS)) {
    const fill = fills[group as MuscleGroup];
    if (fill) for (const part of parts) partFill.set(part, fill);
  }

  return (
    <div className={cn("grid grid-cols-2 gap-1", className)}>
      {(["front", "back"] as const).map((view) => (
        <svg
          key={view}
          viewBox={`${VIEW_OFFSET[view] + 72} 0 580 1448`}
          aria-hidden
          className="h-full w-full"
        >
          {(Object.entries(BODIES[view]) as [BodyPart, string[]][]).map(
            ([part, paths]) => {
              const fill = partFill.get(part) ?? baseFill(part);
              return paths.map((d) => (
                <path key={d} d={d} className={cn("transition-[fill]", fill)} />
              ));
            },
          )}
          {view === "front" && heart && <path d={HEART} className={heart} />}
        </svg>
      ))}
    </div>
  );
}
