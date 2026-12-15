import { z } from "zod";

import { EQUIPMENT, MUSCLE_GROUPS } from "./exercise";

/** Messages are keys under `validation`, translated by `FormMessage` */

export const exerciseFormSchema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(80, "nameTooLong"),
  muscleGroup: z.enum(MUSCLE_GROUPS),
  /** Other muscles it trains, the main group is dropped on save */
  secondaryMuscles: z.array(z.enum(MUSCLE_GROUPS)).max(MUSCLE_GROUPS.length),
  equipment: z.enum(EQUIPMENT),
  isBodyweight: z.boolean(),
  /** Carries: weight only, reps saved as 1 */
  oneRepPerSet: z.boolean(),
  /** Empty strings are stored as null */
  musclewikiUrl: z.union([z.literal(""), z.url("invalidUrl")]),
  cue: z.string().trim().max(200, "cueTooLong"),
});

export type ExerciseFormValues = z.infer<typeof exerciseFormSchema>;

export const MAX_WEIGHT_KG = 1000;
export const MAX_REPS = 100;

/** Up to 2 decimals so 1.25 kg microplates fit */
export const weightKgSchema = z
  .number()
  .min(0)
  .max(MAX_WEIGHT_KG)
  .refine((kg) => Math.abs(kg * 100 - Math.round(kg * 100)) < 1e-6, {
    message: "At most 2 decimals",
  });

export const repsSchema = z.number().int().min(1).max(MAX_REPS);

export const MAX_DURATION_SECONDS = 24 * 60 * 60;
export const MAX_DISTANCE_KM = 1000;

export const durationSecondsSchema = z
  .number()
  .int()
  .min(1)
  .max(MAX_DURATION_SECONDS);

/** Up to 2 decimals, so 10 m steps */
export const distanceKmSchema = z
  .number()
  .min(0)
  .max(MAX_DISTANCE_KM)
  .refine((km) => Math.abs(km * 100 - Math.round(km * 100)) < 1e-6, {
    message: "At most 2 decimals",
  });

export const strengthSetSchema = z.object({
  id: z.uuid(),
  weightKg: weightKgSchema,
  reps: repsSchema,
});

export const cardioSetSchema = z.object({
  id: z.uuid(),
  durationSeconds: durationSecondsSchema,
  distanceKm: distanceKmSchema.nullable(),
});

export const workoutSaveSchema = z
  .object({
    id: z.uuid(),
    startedAt: z.date(),
    finishedAt: z.date(),
    note: z.string().trim().max(500),
    exercises: z
      .array(
        z.object({
          id: z.uuid(),
          exerciseId: z.uuid(),
          note: z.string().trim().max(500),
          sets: z
            .array(z.union([strengthSetSchema, cardioSetSchema]))
            .min(1)
            .max(50),
        }),
      )
      .min(1)
      .max(50),
  })
  // Zero length is fine (finished straight away), negative isn't
  .refine((w) => w.finishedAt.getTime() >= w.startedAt.getTime(), {
    message: "Finishes before it starts",
    path: ["finishedAt"],
  });

export type WorkoutSaveInput = z.infer<typeof workoutSaveSchema>;

export const routineNameSchema = z
  .string()
  .trim()
  .min(1, "nameRequired")
  .max(50, "nameTooLong");

export const routineSaveSchema = z.object({
  id: z.uuid(),
  name: routineNameSchema,
  exercises: z
    .array(
      z.object({
        id: z.uuid(),
        exerciseId: z.uuid(),
        setCount: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(50),
});

export type RoutineSaveInput = z.infer<typeof routineSaveSchema>;
