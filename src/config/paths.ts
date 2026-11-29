export enum Path {
  // App
  WORKOUT = "/",
  HISTORY = "/history",
  PROGRESS = "/progress",
  EXERCISES = "/exercises",
  NEW_ROUTINE = "/routines/new",
  PLANS = "/routines/plans",
  PLAN_BUILDER = "/routines/plans/build",
  SETTINGS = "/settings",

  // Auth
  LOGIN = "/login",

  // Public
  SHARED = "/s",

  // PWA
  OFFLINE = "/~offline",
}

export const getHistoryWorkoutPath = (id: string) => `${Path.HISTORY}/${id}`;

export const getSharedWorkoutPath = (shareId: string) =>
  `${Path.SHARED}/${shareId}`;

export const getExercisePath = (id: string) => `${Path.EXERCISES}/${id}`;

export const getExerciseProgressPath = (id: string) =>
  `${Path.PROGRESS}?exercise=${id}`;

export const getRoutinePath = (id: string) => `/routines/${id}`;

export const getPlanBuilderPath = (plan: {
  days: number;
  split: string;
  setup: string;
}) =>
  `${Path.PLAN_BUILDER}?${new URLSearchParams({
    days: String(plan.days),
    split: plan.split,
    setup: plan.setup,
  })}`;
