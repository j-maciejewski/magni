import type { Equipment } from "@/constants";

/**
 * Built-in exercise slugs that do the same job, best first. The plan picks
 * the first one the chosen equipment allows and swaps through the rest.
 */
const SLOTS = {
  squat: [
    "barbell-squat",
    "machine-hack-squat",
    "front-squat",
    "smith-machine-squat",
    "dumbbell-goblet-squat",
    "kettlebell-goblet-squat",
    "bodyweight-squat",
  ],
  legPress: [
    "machine-leg-press",
    "machine-pendulum-squat",
    "machine-hack-squat",
    "machine-belt-squat",
    "dumbbell-bulgarian-split-squat",
    "dumbbell-step-up",
  ],
  lunge: [
    "dumbbell-bulgarian-split-squat",
    "dumbbell-reverse-lunge",
    "smith-machine-split-squat",
    "barbell-forward-lunge",
    "dumbbell-step-up",
    "lunge-walking",
  ],
  hinge: [
    "barbell-romanian-deadlift",
    "dumbbell-romanian-deadlift",
    "barbell-stiff-leg-deadlifts",
    "smith-machine-romanian-deadlift",
    "good-mornings",
    "dumbbell-single-leg-stiff-leg-deadlift",
  ],
  deadlift: [
    "barbell-deadlift",
    "trap-bar-deadlift",
    "barbell-sumo-deadlift",
    "dumbbell-romanian-deadlift",
  ],
  legCurl: [
    "machine-seated-leg-curl",
    "machine-hamstring-curl",
    "machine-standing-hamstring-curl",
    "glute-ham-raise",
    "nordic-hamstring-curl",
  ],
  legExtension: [
    "machine-leg-extension",
    "machine-sissy-squat",
    "dumbbell-step-up",
  ],
  hipThrust: [
    "barbell-hip-thrust",
    "machine-hip-thrust",
    "smith-machine-hip-thrust",
    "kettlebell-swing",
    "glute-bridge",
  ],
  calves: [
    "machine-standing-calf-raises",
    "machine-seated-calf-raises",
    "smith-machine-calf-raise",
    "dumbbell-calf-raise",
    "calf-raises",
  ],
  flatPress: [
    "barbell-bench-press",
    "dumbbell-bench-press",
    "machine-chest-press",
    "smith-machine-bench-press",
    "push-up",
  ],
  inclinePress: [
    "dumbbell-incline-bench-press",
    "barbell-incline-bench-press",
    "machine-incline-chest-press",
    "smith-machine-incline-bench-press",
    "decline-push-up",
  ],
  chestFly: [
    "cable-pec-fly",
    "machine-pec-fly",
    "dumbbell-chest-fly",
    "dumbbell-incline-chest-fly",
  ],
  dips: [
    "parralel-bar-dips",
    "machine-assisted-parallel-bar-dips",
    "machine-dips",
    "bench-dips",
  ],
  overheadPress: [
    "barbell-overhead-press",
    "dumbbell-seated-overhead-press",
    "machine-overhand-overhead-press",
    "smith-machine-seated-overhead-press",
    "dumbbell-arnold-press",
  ],
  lateralRaise: [
    "dumbbell-lateral-raise",
    "cable-low-single-arm-lateral-raise",
    "machine-standing-lateral-raise",
  ],
  frontRaise: ["cable-rope-front-raise", "dumbbell-front-raise"],
  rearDelt: [
    "cable-seated-rope-face-pull",
    "machine-reverse-fly",
    "cable-high-reverse-fly",
    "dumbbell-rear-delt-fly",
  ],
  verticalPull: [
    "pull-ups",
    "machine-pulldown",
    "chin-ups",
    "machine-assisted-pull-up",
    "cable-close-grip-pulldown",
  ],
  pulldown: [
    "machine-pulldown",
    "cable-close-grip-pulldown",
    "machine-assisted-pull-up",
    "chin-ups",
    "pull-ups",
  ],
  row: [
    "barbell-bent-over-row",
    "machine-chest-supported-t-bar-row",
    "barbell-pronated-pendlay-row",
    "dumbbell-single-arm-row",
    "inverted-row",
  ],
  cableRow: [
    "machine-seated-cable-row",
    "cable-single-arm-neutral-grip-row",
    "machine-neutral-row",
    "dumbbell-laying-incline-row",
    "dumbbell-single-arm-row",
  ],
  pullover: [
    "cable-standing-pullover",
    "cable-rope-lat-prayer",
    "dumbbell-pullover",
  ],
  shrug: ["dumbbell-shrug", "barbell-shrug", "machine-seated-shrug"],
  curl: [
    "ez-bar-curl",
    "dumbbell-curl",
    "barbell-curl",
    "cable-bar-curl",
    "machine-bicep-curl",
  ],
  curlStretch: [
    "dumbbell-incline-curl",
    "cable-single-arm-bayesian-curl",
    "dumbbell-preacher-curl",
    "ez-bar-preacher-curl",
    "machine-preacher-curl",
    "dumbbell-spider-curl",
  ],
  hammerCurl: [
    "dumbbell-hammer-curl",
    "cable-rope-hammer-curl",
    "dumbbell-incline-hammer-curl",
  ],
  pushdown: [
    "cable-rope-pushdown",
    "cable-bar-pushdown",
    "machine-cable-v-bar-push-downs",
    "diamond-push-ups",
  ],
  overheadExtension: [
    "cable-rope-overhead-tricep-extension",
    "dumbbell-overhead-tricep-extension",
    "ez-bar-overhead-tricep-extension",
    "machine-overhead-tricep-extension",
  ],
  skullcrusher: [
    "barbell-skullcrusher",
    "dumbbell-skullcrusher",
    "barbell-close-grip-bench-press",
    "barbell-j-m-press",
  ],
  abs: [
    "hanging-leg-raise",
    "cable-rope-kneeling-crunch",
    "machine-crunch",
    "hanging-knee-raises",
    "laying-leg-raises",
    "crunches",
  ],
  coreStability: [
    "cable-pallof-press",
    "ab-wheel-rollout",
    "cable-wood-chopper",
    "russian-twist",
    "reverse-crunch",
  ],
} satisfies Record<string, string[]>;

type Slot = keyof typeof SLOTS;

/**
 * How good a built-in exercise is as a pick, 0 being a slot's first choice.
 * Exercises in no slot are missing.
 */
export const STAPLE_RANK: ReadonlyMap<string, number> = (() => {
  const rank = new Map<string, number>();
  for (const slugs of Object.values(SLOTS)) {
    slugs.forEach((slug, index) => {
      rank.set(slug, Math.min(rank.get(slug) ?? index, index));
    });
  }
  return rank;
})();

/** Each entry is a slot and its working set count */
type DayTemplate = [Slot, number][];

export const PLAN_DAYS = {
  fullBodyA: [
    ["squat", 3],
    ["flatPress", 3],
    ["row", 3],
    ["overheadPress", 2],
    ["legCurl", 2],
    ["abs", 2],
  ],
  fullBodyB: [
    ["deadlift", 3],
    ["inclinePress", 3],
    ["verticalPull", 3],
    ["lunge", 2],
    ["lateralRaise", 2],
    ["curl", 2],
  ],
  fullBodyC: [
    ["legPress", 3],
    ["hinge", 3],
    ["dips", 3],
    ["cableRow", 3],
    ["rearDelt", 2],
    ["overheadExtension", 2],
  ],
  upperA: [
    ["flatPress", 4],
    ["row", 4],
    ["overheadPress", 3],
    ["pulldown", 3],
    ["lateralRaise", 3],
    ["curl", 2],
    ["pushdown", 2],
  ],
  upperB: [
    ["inclinePress", 4],
    ["verticalPull", 4],
    ["cableRow", 3],
    ["chestFly", 3],
    ["rearDelt", 3],
    ["hammerCurl", 2],
    ["overheadExtension", 2],
  ],
  lowerA: [
    ["squat", 4],
    ["hinge", 3],
    ["legExtension", 3],
    ["legCurl", 3],
    ["calves", 3],
    ["abs", 2],
  ],
  lowerB: [
    ["deadlift", 3],
    ["lunge", 3],
    ["hipThrust", 3],
    ["legCurl", 3],
    ["calves", 3],
    ["coreStability", 2],
  ],
  pushA: [
    ["flatPress", 4],
    ["overheadPress", 3],
    ["inclinePress", 3],
    ["lateralRaise", 3],
    ["pushdown", 3],
    ["overheadExtension", 2],
  ],
  pullA: [
    ["verticalPull", 4],
    ["row", 3],
    ["cableRow", 3],
    ["rearDelt", 3],
    ["curl", 3],
    ["hammerCurl", 2],
  ],
  legsA: [
    ["squat", 4],
    ["hinge", 3],
    ["legPress", 3],
    ["legCurl", 3],
    ["calves", 3],
    ["abs", 2],
  ],
  pushB: [
    ["overheadPress", 4],
    ["inclinePress", 3],
    ["dips", 3],
    ["chestFly", 3],
    ["lateralRaise", 3],
    ["skullcrusher", 3],
  ],
  pullB: [
    ["deadlift", 3],
    ["pulldown", 4],
    ["cableRow", 3],
    ["pullover", 2],
    ["rearDelt", 3],
    ["curlStretch", 3],
  ],
  legsB: [
    ["legPress", 4],
    ["lunge", 3],
    ["hipThrust", 3],
    ["legCurl", 3],
    ["legExtension", 3],
    ["calves", 3],
  ],
  chest: [
    ["flatPress", 4],
    ["inclinePress", 3],
    ["chestFly", 3],
    ["dips", 3],
    ["abs", 2],
  ],
  back: [
    ["deadlift", 3],
    ["verticalPull", 4],
    ["row", 3],
    ["cableRow", 3],
    ["pullover", 2],
    ["shrug", 3],
  ],
  shoulders: [
    ["overheadPress", 4],
    ["lateralRaise", 4],
    ["rearDelt", 3],
    ["frontRaise", 2],
    ["coreStability", 2],
  ],
  arms: [
    ["curl", 3],
    ["skullcrusher", 3],
    ["curlStretch", 3],
    ["pushdown", 3],
    ["hammerCurl", 2],
    ["overheadExtension", 2],
  ],
  chestBack: [
    ["flatPress", 4],
    ["row", 4],
    ["inclinePress", 3],
    ["verticalPull", 3],
    ["chestFly", 2],
    ["cableRow", 2],
  ],
  armsShoulders: [
    ["overheadPress", 3],
    ["curl", 3],
    ["skullcrusher", 3],
    ["lateralRaise", 3],
    ["curlStretch", 2],
    ["overheadExtension", 2],
    ["rearDelt", 2],
  ],
  fullBody: [
    ["deadlift", 3],
    ["inclinePress", 3],
    ["pulldown", 3],
    ["lunge", 3],
    ["lateralRaise", 2],
    ["coreStability", 2],
  ],
} satisfies Record<string, DayTemplate>;

export type PlanDay = keyof typeof PLAN_DAYS;

/** Training days in weekly order, keyed by how many days a week */
export const PLAN_SPLITS = {
  fullBody: {
    2: ["fullBodyA", "fullBodyB"],
    3: ["fullBodyA", "fullBodyB", "fullBodyC"],
    4: ["fullBodyA", "fullBodyB", "fullBodyC", "fullBodyA"],
  },
  upperLower: {
    2: ["upperA", "lowerA"],
    4: ["upperA", "lowerA", "upperB", "lowerB"],
  },
  pushPullLegs: {
    3: ["pushA", "pullA", "legsA"],
    6: ["pushA", "pullA", "legsA", "pushB", "pullB", "legsB"],
  },
  pplUpperLower: {
    5: ["pushA", "pullA", "legsA", "upperB", "lowerB"],
  },
  bodyPart: {
    5: ["chest", "back", "legsA", "shoulders", "arms"],
  },
  /** Legs sit between the upper days so arms aren't trained the day after back */
  chestBackArmsLegs: {
    3: ["chestBack", "legsA", "armsShoulders"],
    4: ["chestBack", "legsA", "armsShoulders", "fullBody"],
  },
} satisfies Record<string, Partial<Record<number, PlanDay[]>>>;

export type PlanSplit = keyof typeof PLAN_SPLITS;

export const DAYS_PER_WEEK = [2, 3, 4, 5, 6] as const;
export type DaysPerWeek = (typeof DAYS_PER_WEEK)[number];

/** Splits that fit this many days, most recommended first */
export const splitsFor = (days: DaysPerWeek) =>
  (Object.keys(PLAN_SPLITS) as PlanSplit[]).filter(
    (split) => getSchedule(split, days) !== undefined,
  );

export const getSchedule = (split: PlanSplit, days: DaysPerWeek) =>
  (PLAN_SPLITS[split] as Partial<Record<number, PlanDay[]>>)[days];

export const isDaysPerWeek = (value: unknown): value is DaysPerWeek =>
  DAYS_PER_WEEK.includes(value as DaysPerWeek);

export const isPlanSplit = (value: unknown): value is PlanSplit =>
  typeof value === "string" && Object.hasOwn(PLAN_SPLITS, value);

/** Every ready-made plan, by days per week and then recommendation */
export const PLANS = DAYS_PER_WEEK.flatMap((days) =>
  splitsFor(days).map((split, index) => ({
    days,
    split,
    recommended: index === 0 && splitsFor(days).length > 1,
    schedule: getSchedule(split, days)!,
  })),
);

export type Plan = (typeof PLANS)[number];

export const EQUIPMENT_SETUPS = {
  gym: null,
  freeWeights: [
    "barbell",
    "dumbbell",
    "kettlebell",
    "bodyweight",
    "band",
    "other",
  ],
  dumbbells: ["dumbbell", "kettlebell", "bodyweight", "band"],
} satisfies Record<string, Equipment[] | null>;

export type EquipmentSetup = keyof typeof EQUIPMENT_SETUPS;

export const isEquipmentSetup = (value: unknown): value is EquipmentSetup =>
  typeof value === "string" && Object.hasOwn(EQUIPMENT_SETUPS, value);

/** What the plan needs to know about a library exercise */
export interface PlanExerciseSource {
  id: string;
  slug: string | null;
  equipment: Equipment;
}

export interface PlannedExercise {
  /** Stable across swaps, so React keeps the row */
  key: string;
  exerciseId: string;
  setCount: number;
  /** Exercise ids that could take its place, in order, including itself */
  options: string[];
}

/**
 * Fills each day with the best exercise per slot that the equipment allows,
 * never the same one twice in a day. Slots with nothing available are left
 * out.
 */
export function buildDay(
  day: PlanDay,
  library: PlanExerciseSource[],
  setup: EquipmentSetup,
): PlannedExercise[] {
  const allowed: readonly Equipment[] | null = EQUIPMENT_SETUPS[setup];
  const bySlug = new Map(
    library
      .filter((e) => e.slug && (!allowed || allowed.includes(e.equipment)))
      .map((e) => [e.slug!, e.id]),
  );
  const used = new Set<string>();

  return PLAN_DAYS[day].flatMap(([slot, setCount], index) => {
    const options = SLOTS[slot]
      .map((slug) => bySlug.get(slug))
      .filter((id) => id !== undefined);
    const exerciseId = options.find((id) => !used.has(id));

    if (!exerciseId) return [];
    used.add(exerciseId);

    return [{ key: `${day}-${index}`, exerciseId, setCount, options }];
  });
}

/**
 * What could replace this exercise in its day: the slot's own alternatives
 * first, then everything else for the same muscle group that the equipment
 * allows. Exercises already elsewhere in the day are flagged, not dropped.
 */
export function replacementsFor<
  T extends PlanExerciseSource & { muscleGroup: string },
>(day: PlannedExercise[], key: string, library: T[], setup: EquipmentSetup) {
  const exercise = day.find((e) => e.key === key);
  const current = library.find((e) => e.id === exercise?.exerciseId);
  if (!exercise || !current) return { suggested: [], sameGroup: [] };

  const allowed: readonly Equipment[] | null = EQUIPMENT_SETUPS[setup];
  const byId = new Map(library.map((e) => [e.id, e]));
  const suggested = exercise.options.flatMap((id) => byId.get(id) ?? []);
  const suggestedIds = new Set(exercise.options);
  const sameGroup = library.filter(
    (e) =>
      e.muscleGroup === current.muscleGroup &&
      !suggestedIds.has(e.id) &&
      (!allowed || allowed.includes(e.equipment)),
  );
  // A pick from outside the slot is still the current one
  if (!suggestedIds.has(current.id) && !sameGroup.includes(current)) {
    sameGroup.unshift(current);
  }

  const elsewhere = new Set(
    day.filter((e) => e.key !== key).map((e) => e.exerciseId),
  );

  return {
    suggested: suggested.map((e) => ({
      exercise: e,
      inDay: elsewhere.has(e.id),
    })),
    sameGroup: sameGroup.map((e) => ({
      exercise: e,
      inDay: elsewhere.has(e.id),
    })),
  };
}

/** Set counts of each exercise, per session of the week in order */
export type WeekSets = number[][];

/** The week as written in the templates, before equipment drops any slot */
export const templateWeek = (schedule: PlanDay[]): WeekSets =>
  schedule.map((day) => PLAN_DAYS[day].map(([, sets]) => sets));

/** At-a-glance numbers for a week of sessions */
export function summarizeWeek(week: WeekSets) {
  const exercises = week.map((session) => session.length);
  const setsPerWeek = week.flat().reduce((sum, sets) => sum + sets, 0);

  return {
    minExercises: Math.min(...exercises),
    maxExercises: Math.max(...exercises),
    setsPerSession: Math.round(setsPerWeek / Math.max(week.length, 1)),
    setsPerWeek,
  };
}
