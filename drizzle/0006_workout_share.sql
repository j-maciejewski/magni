ALTER TABLE "workout" ADD COLUMN "share_id" uuid;--> statement-breakpoint
ALTER TABLE "workout" ADD CONSTRAINT "workout_share_id_unique" UNIQUE("share_id");