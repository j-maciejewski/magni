import type { MuscleGroup } from "@/constants";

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

const FIGURES: Record<
  MuscleGroup,
  { view: View; crop: Crop; parts: BodyPart[]; heart?: boolean }
> = {
  chest: { view: "front", crop: "upper", parts: ["chest"] },
  back: {
    view: "back",
    crop: "upper",
    parts: ["upper-back", "trapezius", "lower-back"],
  },
  shoulders: { view: "front", crop: "upper", parts: ["deltoids"] },
  biceps: { view: "front", crop: "upper", parts: ["biceps"] },
  triceps: { view: "back", crop: "upper", parts: ["triceps"] },
  forearms: { view: "front", crop: "upper", parts: ["forearm"] },
  core: { view: "front", crop: "upper", parts: ["abs", "obliques"] },
  quads: { view: "front", crop: "lower", parts: ["quadriceps"] },
  hamstrings: { view: "back", crop: "lower", parts: ["hamstring"] },
  glutes: { view: "back", crop: "lower", parts: ["gluteal"] },
  calves: { view: "back", crop: "lower", parts: ["calves"] },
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
        const fill = parts.includes(part)
          ? "fill-plate-red"
          : part === "hair"
            ? "fill-figure-muscle"
            : "fill-figure";

        return paths.map((d) => <path key={d} d={d} className={fill} />);
      })}
      {heart && <path d={HEART} className="fill-plate-red" />}
    </svg>
  );
}
