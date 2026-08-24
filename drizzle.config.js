import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { env } from "./dist/app/common/config/env.js";

export default defineConfig({
  out: "./src/app/common/db/drizzle",
  schema: "./src/app/common/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: env.DATABASE_URL,
  },
});
