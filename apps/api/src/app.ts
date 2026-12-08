import express from "express";
import { authRoutes } from "./modules/auth/auth.routes.ts";
import { observeRequest } from "@/middleware/request-telemetry.middleware.ts";

export function createApp(): express.Express {
  const app = express();
  app.use(observeRequest);
  app.use(authRoutes);
  return app;
}
