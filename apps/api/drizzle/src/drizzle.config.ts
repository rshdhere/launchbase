import { defineConfig } from "drizzle-kit";
import { secrets } from "../../src/config/secrets.ts";

export default defineConfig({
  out: "./drizzle/migrations",
  schema: "./drizzle/schema/**/*.ts",
  dialect: "postgresql",
  dbCredentials: { url: secrets.DATABASE_URL ?? "" },
});
