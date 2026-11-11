-- Cable Pullover changed from the lying to the standing variant. Rename the
-- built-in row in place so its id, and every set logged against it, carries
-- over; the seed then refreshes the name, cue and image by the new slug.
UPDATE "exercise" SET "slug" = 'cable-standing-pullover' WHERE "slug" = 'cable-lying-pullover' AND "user_id" IS NULL;
