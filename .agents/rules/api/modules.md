# Feature modules

Scope: `apps/api/src/modules/`

Group each feature in its own folder. Put HTTP routing in `<feature>.routes.ts` and application behavior in `<feature>.service.ts`. Mount the router in `src/app.ts`. When an endpoint changes, verify its status, response and telemetry and update affected consumers.
