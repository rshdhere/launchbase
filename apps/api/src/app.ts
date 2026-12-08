import express from "express";
import { authRoutes } from "./modules/auth/auth.routes.ts";

export const app: express.Express = express();
app.use(authRoutes);
