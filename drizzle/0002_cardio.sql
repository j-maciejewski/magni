ALTER TYPE "public"."muscle_group" ADD VALUE 'cardio';--> statement-breakpoint
ALTER TABLE "set" ADD COLUMN "duration_seconds" integer;--> statement-breakpoint
ALTER TABLE "set" ADD COLUMN "distance_km" numeric(6, 2);