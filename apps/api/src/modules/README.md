# Feature modules

Keep each API feature in `src/modules/<feature>/`. Define its Express routes in `<feature>.routes.ts` and its application logic or service integrations in `<feature>.service.ts`. Mount the feature router in `src/app.ts`.

The auth module follows this layout. `auth/auth.routes.ts` mounts Better Auth at `/api/auth/*`, and `auth/auth.service.ts` configures sessions, database access, and email verification.
