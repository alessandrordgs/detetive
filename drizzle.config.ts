import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // The production database (Neon) is shared with other projects that also use Drizzle, so
  // the migration journal lives inside this app's own schema instead of the global "drizzle".
  migrations: { schema: "detetive", table: "__drizzle_migrations" },
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
