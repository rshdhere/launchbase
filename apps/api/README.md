# API layout

| Path                  | Purpose                                           |
| --------------------- | ------------------------------------------------- |
| `src/config/`         | Load validated runtime settings                   |
| `src/types/`          | Shared TypeScript domain types                    |
| `src/validations/`    | Zod schemas for runtime validation                |
| `src/modules/`        | Feature-specific routes and services              |
| `src/middleware/`     | Shared HTTP middleware, including error handling  |
| `src/lib/`            | Shared helpers and integrations                   |
| `drizzle/`            | Drizzle client, schema, and Kit configuration     |
| `drizzle/migrations/` | Generated SQL migrations and Drizzle Kit metadata |
| `src/static/`         | Static API assets                                 |

When implementing the server, keep application assembly in `src/app.ts`, process startup in `src/index.ts`, and environment parsing in `src/config/`.

## PostgreSQL with Drizzle

See the [Drizzle guide](./drizzle/README.md) for setup, migrations, and database operations.

## Express authentication

Copy `.env.example` to `.env` in this directory. Set `DATABASE_URL`, a persistent `BETTER_AUTH_SECRET` (generate with `openssl rand -base64 32`), `RESEND_API_KEY`, and a verified sender in `RESEND_FROM_EMAIL`. Set `BETTER_AUTH_URL` to the public **web origin** because the browser and emailed links reach Express through the web proxy.

From the repository root, run `pnpm --filter @repo/api db:migrate` and `pnpm --filter @repo/api dev`. Express listens on port 4000 by default. The web frontend runs on port 3000. The handler in `src/modules/auth/auth.routes.ts` serves these routes:

| Method | Endpoint                            |
| ------ | ----------------------------------- |
| POST   | `/api/auth/sign-up/email`           |
| POST   | `/api/auth/sign-in/email`           |
| POST   | `/api/auth/send-verification-email` |
| GET    | `/api/auth/verify-email`            |
| GET    | `/api/auth/get-session`             |
| POST   | `/api/auth/sign-out`                |

Express also accepts `POST /login` (email and password) and `POST /signup` (name, email, and password) on port 4000. Both use the same Better Auth handlers as the canonical endpoints above. For the browser forms, open `/login` or `/signup` on the web frontend (port 3000).

See the [request telemetry guide](../../observability/README.md) for traces, metrics, logs and dashboard setup.
