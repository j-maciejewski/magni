import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { EQUIPMENT, MUSCLE_GROUPS } from "@/constants/exercise";

// Better Auth

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .$onUpdate(() => new Date()),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

// Barbell log

export interface ExerciseVideo {
  src: string;
  poster: string;
  angle: "front" | "side";
}

export const muscleGroupEnum = pgEnum("muscle_group", MUSCLE_GROUPS);

export const equipmentEnum = pgEnum("equipment", EQUIPMENT);

/** Built-in exercises have no `userId` and a stable `slug` for reseeding */
export const exercise = pgTable(
  "exercise",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    slug: text("slug"),
    name: text("name").notNull(),
    muscleGroup: muscleGroupEnum("muscle_group").notNull(),
    /** Helpers besides the main group, counted as half a set */
    secondaryMuscles: muscleGroupEnum("secondary_muscles")
      .array()
      .notNull()
      .default(sql`'{}'`),
    equipment: equipmentEnum("equipment").notNull(),
    isBodyweight: boolean("is_bodyweight").notNull().default(false),
    /** Carries like the farmer's walk: logged as weight only, reps saved as 1 */
    oneRepPerSet: boolean("one_rep_per_set").notNull().default(false),
    musclewikiUrl: text("musclewiki_url"),
    /** Only built-in exercises have one, set by the seed */
    imageUrl: text("image_url"),
    /** Looping demo clips with a poster frame, built-in exercises only */
    videos: jsonb("videos")
      .$type<ExerciseVideo[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    cue: text("cue"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("exercise_user_id_idx").on(t.userId),
    uniqueIndex("exercise_slug_idx").on(t.slug).where(sql`${t.userId} is null`),
  ],
);

/** Ids are generated on the device so syncing a finished draft is idempotent */
export const workout = pgTable(
  "workout",
  {
    id: uuid("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    note: text("note"),
    /** Set while the workout has a public link, cleared to revoke it */
    shareId: uuid("share_id").unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("workout_user_started_idx").on(t.userId, t.startedAt)],
);

export const workoutExercise = pgTable(
  "workout_exercise",
  {
    id: uuid("id").primaryKey(),
    workoutId: uuid("workout_id")
      .notNull()
      .references(() => workout.id, { onDelete: "cascade" }),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercise.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
    note: text("note"),
  },
  (t) => [
    index("workout_exercise_workout_idx").on(t.workoutId),
    index("workout_exercise_exercise_idx").on(t.exerciseId),
  ],
);

export const set = pgTable(
  "set",
  {
    id: uuid("id").primaryKey(),
    workoutExerciseId: uuid("workout_exercise_id")
      .notNull()
      .references(() => workoutExercise.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    /** Added weight for bodyweight exercises, 0 for cardio */
    weightKg: numeric("weight_kg", {
      precision: 6,
      scale: 2,
      mode: "number",
    }).notNull(),
    /** 0 for cardio */
    reps: integer("reps").notNull(),
    /** Only cardio sets have one */
    durationSeconds: integer("duration_seconds"),
    /** Optional on cardio sets, null otherwise */
    distanceKm: numeric("distance_km", {
      precision: 6,
      scale: 2,
      mode: "number",
    }),
  },
  (t) => [index("set_workout_exercise_idx").on(t.workoutExerciseId)],
);

/** A named list of exercises to start a workout from */
export const routine = pgTable(
  "routine",
  {
    id: uuid("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("routine_user_id_idx").on(t.userId)],
);

export const routineExercise = pgTable(
  "routine_exercise",
  {
    id: uuid("id").primaryKey(),
    routineId: uuid("routine_id")
      .notNull()
      .references(() => routine.id, { onDelete: "cascade" }),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercise.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
    setCount: integer("set_count").notNull(),
  },
  (t) => [
    index("routine_exercise_routine_idx").on(t.routineId),
    index("routine_exercise_exercise_idx").on(t.exerciseId),
  ],
);

export const userRelations = relations(user, ({ many }) => ({
  workouts: many(workout),
  exercises: many(exercise),
  routines: many(routine),
}));

export const exerciseRelations = relations(exercise, ({ one, many }) => ({
  user: one(user, { fields: [exercise.userId], references: [user.id] }),
  workoutExercises: many(workoutExercise),
  routineExercises: many(routineExercise),
}));

export const workoutRelations = relations(workout, ({ one, many }) => ({
  user: one(user, { fields: [workout.userId], references: [user.id] }),
  exercises: many(workoutExercise),
}));

export const workoutExerciseRelations = relations(
  workoutExercise,
  ({ one, many }) => ({
    workout: one(workout, {
      fields: [workoutExercise.workoutId],
      references: [workout.id],
    }),
    exercise: one(exercise, {
      fields: [workoutExercise.exerciseId],
      references: [exercise.id],
    }),
    sets: many(set),
  }),
);

export const setRelations = relations(set, ({ one }) => ({
  workoutExercise: one(workoutExercise, {
    fields: [set.workoutExerciseId],
    references: [workoutExercise.id],
  }),
}));

export const routineRelations = relations(routine, ({ one, many }) => ({
  user: one(user, { fields: [routine.userId], references: [user.id] }),
  exercises: many(routineExercise),
}));

export const routineExerciseRelations = relations(
  routineExercise,
  ({ one }) => ({
    routine: one(routine, {
      fields: [routineExercise.routineId],
      references: [routine.id],
    }),
    exercise: one(exercise, {
      fields: [routineExercise.exerciseId],
      references: [exercise.id],
    }),
  }),
);
