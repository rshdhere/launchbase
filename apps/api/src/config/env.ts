import "dotenv/config";
import { serverEnvironment } from "@/validations/environment.ts";

export const env = serverEnvironment.parse(process.env);
