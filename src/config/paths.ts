export enum Path {
  // App
  WORKOUT = "/",
  HISTORY = "/history",
  PROGRESS = "/progress",
  EXERCISES = "/exercises",
  NEW_ROUTINE = "/routines/new",

  // Auth
  LOGIN = "/login",

  // PWA
  OFFLINE = "/~offline",
}

export const getHistoryWorkoutPath = (id: string) => `${Path.HISTORY}/${id}`;

export const getExercisePath = (id: string) => `${Path.EXERCISES}/${id}`;

export const getExerciseProgressPath = (id: string) =>
  `${Path.PROGRESS}?exercise=${id}`;

export const getRoutinePath = (id: string) => `/routines/${id}`;
