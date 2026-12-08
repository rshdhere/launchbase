# API layout

| Path                  | Purpose                                           |
| --------------------- | ------------------------------------------------- |
| `src/modules/`        | Feature-specific routes and services              |
| `src/middleware/`     | Shared HTTP middleware, including error handling  |
| `src/lib/`            | Shared helpers and integrations                   |
| `drizzle/`            | Drizzle client, schema, and Kit configuration     |
| `drizzle/migrations/` | Generated SQL migrations and Drizzle Kit metadata |
| `static/`             | Static API assets                                 |

When implementing the server, keep application assembly in `src/app.ts`, process startup in `src/index.ts`, and environment parsing in `src/config.ts`.

## PostgreSQL with Drizzle

See the [Drizzle guide](./drizzle/README.md) for setup, migrations, and database operations.
