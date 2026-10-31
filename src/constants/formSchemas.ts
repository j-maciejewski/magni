import { z } from "zod";

import { EQUIPMENT, MUSCLE_GROUPS } from "./exercise";

export const exerciseFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  muscleGroup: z.enum(MUSCLE_GROUPS),
  equipment: z.enum(EQUIPMENT),
  isBodyweight: z.boolean(),
  /** Empty strings are stored as null */
  musclewikiUrl: z.union([z.literal(""), z.url("Must be a link")]),
  cue: z.string().trim().max(200),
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

export const workoutSaveSchema = z.object({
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
          .array(
            z.object({
              id: z.uuid(),
              weightKg: weightKgSchema,
              reps: repsSchema,
            }),
          )
          .min(1)
          .max(50),
      }),
    )
    .min(1)
    .max(50),
});

export type WorkoutSaveInput = z.infer<typeof workoutSaveSchema>;
