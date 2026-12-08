# Module boundaries

Mount Express routers in `apps/api/src/app.ts`. Keep transport code in `<feature>.routes.ts` and business behavior in `<feature>.service.ts`. Keep runtime settings in `src/config/`, Zod schemas in `src/validations/`, and shared domain types in `src/types/`.
