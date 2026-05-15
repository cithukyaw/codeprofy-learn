import { dirname, join } from "path";
import { config } from "dotenv";
import { syncAllCourseContents } from "@/lib/course-sync";

config({ path: join(dirname(__dirname), ".env") });

syncAllCourseContents()
  .then(({ synced }) => {
    console.log(`Synced ${synced} course${synced === 1 ? "" : "s"}. Done!`);
  })
  .catch(console.error);
