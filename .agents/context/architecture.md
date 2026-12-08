# Codebase map

Express starts in `apps/api/src/index.ts`. Follow `src/app.ts` to the auth router and service under `apps/api/src/modules/auth/`. Next.js in `apps/web` serves the forms and proxies `/api/auth/*` to Express. The separate documentation app lives in `apps/docs`.
