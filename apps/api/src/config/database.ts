import "dotenv/config";
import { databaseEnvironment } from "@/validations/environment.ts";

export const { DATABASE_URL: connectionString } = databaseEnvironment.parse(
  process.env,
);
