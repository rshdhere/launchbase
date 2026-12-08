# API layout

| Path              | Purpose                                           |
| ----------------- | ------------------------------------------------- |
| `src/modules/`    | Feature-specific routes and services              |
| `src/middleware/` | Shared HTTP middleware, including error handling  |
| `src/lib/`        | Shared helpers and integrations                   |
| `src/db/`         | Drizzle client and PostgreSQL schema definitions  |
| `drizzle/`        | Generated SQL migrations and Drizzle Kit metadata |
| `static/`         | Static API assets                                 |

When implementing the server, keep application assembly in `src/app.ts`, process startup in `src/index.ts`, and environment parsing in `src/config.ts`. Place `drizzle.config.ts` at the API root, point its schema setting to `./src/db/schema.ts`, and set its output directory to `./drizzle`.
