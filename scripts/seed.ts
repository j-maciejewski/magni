import { db } from "@/server/db";
import { seed } from "@/server/db/seed";

seed(db)
  .then((count) => {
    console.log(`Seeded ${count} exercises`);
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
