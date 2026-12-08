# Architecture

## Compose development stack

Docker Compose 2.22 or later runs the web and docs apps, Express API, PostgreSQL migrations, Swagger UI and local telemetry stack. Create a root `.env` with the following variables. Generate separate values with `openssl rand -hex 32` for the database password and auth secret. Provide a real Resend key and verified sender to exercise signup and email verification. With either Resend setting empty, the API starts in development mode and auth endpoints return 503.

```dotenv
POSTGRES_PASSWORD=
BETTER_AUTH_SECRET=
RESEND_API_KEY=
RESEND_FROM_EMAIL=
```

```sh
docker compose up --build --watch
```

| Service               | Development URL                            |
| --------------------- | ------------------------------------------ |
| Web                   | http://localhost:3000                      |
| Swagger UI            | http://localhost:3000/swagger/             |
| OpenAPI YAML          | http://localhost:3000/swagger/openapi.yaml |
| Express API           | http://localhost:4000                      |
| Docs app              | http://localhost:3002                      |
| Grafana API dashboard | http://localhost:3001/d/high-level-http    |
| Prometheus targets    | http://localhost:9090/targets              |
| Jaeger                | http://localhost:16686                     |

In Swagger, execute **GET /api/auth/get-session** to exercise the proxy, cookies and API telemetry. With auth configured, a signed-out browser receives HTTP 200 and JSON `null`. Inspect the request in Jaeger, then check Prometheus and the Grafana dashboard after the metric export and scrape. In Grafana Explore, select Loki to inspect the completion log.

Stop with `docker compose down`. PostgreSQL, Prometheus and Grafana use named volumes. Development logs and traces are ephemeral. Rebuild after editing workspace manifests or changing development dependencies.
