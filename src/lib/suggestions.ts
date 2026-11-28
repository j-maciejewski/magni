import type { MuscleGroup } from "@/constants";
import { STAPLE_RANK } from "@/lib/planTemplates";

/** Back-to-back exercises for one muscle group before suggesting a break */
export const STREAK_LENGTH = 3;

/** Suggestions shown at once */
const SUGGESTION_COUNT = 3;

/** Groups too broad to call a streak on or to suggest as a break */
const NEUTRAL: readonly MuscleGroup[] = ["full_body", "cardio"];

export interface SuggestionSource {
  id: string;
  slug: string | null;
  name: string;
  muscleGroup: MuscleGroup;
}

export interface Suggestions {
  /** Set when the last exercises all hit this group and a break is due */
  streak: { group: MuscleGroup; length: number } | null;
  exerciseIds: string[];
}

/** The group the last exercises share, and how many in a row */
export function findStreak(groups: MuscleGroup[]) {
  const group = groups.at(-1);
  if (!group || NEUTRAL.includes(group)) return null;

  let length = 0;
  for (let i = groups.length - 1; i >= 0 && groups[i] === group; i--) length++;

  return length >= STREAK_LENGTH ? { group, length } : null;
}

/**
 * What to do next. With a focus, its least-trained groups so far come first;
 * after a streak, the streak's group is left out. Exercises the user logs
 * most rank first, then built-in staples, then by name.
 */
export function suggestNext({
  groups,
  usedIds,
  focus,
  library,
  usage,
  focusOn,
  breakOn,
}: {
  /** Muscle group of each exercise in the workout, in order */
  groups: MuscleGroup[];
  usedIds: string[];
  focus: MuscleGroup[];
  library: SuggestionSource[];
  /** Workouts each exercise was logged in */
  usage: Record<string, number>;
  focusOn: boolean;
  breakOn: boolean;
}): Suggestions {
  const activeFocus = focusOn ? focus : [];
  const found = breakOn ? findStreak(groups) : null;
  // A focus on that one group alone means the streak is the plan
  const streak =
    found &&
    (activeFocus.length === 0 || activeFocus.some((g) => g !== found.group))
      ? found
      : null;

  let targets: MuscleGroup[] = activeFocus.length
    ? [...activeFocus]
    : streak
      ? [...new Set(library.map((e) => e.muscleGroup))].filter(
          (g) => !NEUTRAL.includes(g),
        )
      : [];
  if (streak) targets = targets.filter((g) => g !== streak.group);

  const done = (group: MuscleGroup) => groups.filter((g) => g === group).length;
  targets.sort((a, b) => done(a) - done(b));

  const used = new Set(usedIds);
  const score = (e: SuggestionSource) => [
    -(usage[e.id] ?? 0),
    e.slug ? (STAPLE_RANK.get(e.slug) ?? 99) : 99,
  ];
  const byGroup = targets.map((group) =>
    library
      .filter((e) => e.muscleGroup === group && !used.has(e.id))
      .sort((a, b) => {
        const [ua, ra] = score(a);
        const [ub, rb] = score(b);
        return ua! - ub! || ra! - rb! || a.name.localeCompare(b.name);
      }),
  );

  // One from each group in turn, least trained first
  const exerciseIds: string[] = [];
  for (let round = 0; exerciseIds.length < SUGGESTION_COUNT; round++) {
    const picks = byGroup.map((list) => list[round]).filter((e) => e);
    if (picks.length === 0) break;
    for (const e of picks) {
      if (exerciseIds.length < SUGGESTION_COUNT) exerciseIds.push(e!.id);
    }
  }

  return { streak, exerciseIds };
}
