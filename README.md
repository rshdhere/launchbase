# Launchbase

## Optional GitHub Actions environments

In your new repository, open **Actions → Set up environments → Run workflow** and run it on the default branch. GitHub creates any missing environments from the [workflow’s six environment names](.github/workflows/setup-environments.yaml). You can view them and configure secrets or protection rules under **Settings → Environments**.

## Compose development stack

Docker Compose 2.22 or later runs the web and docs apps, Express API, PostgreSQL migrations, Swagger UI and local telemetry stack. Create a root `.env` with the following variables. Generate separate values with `openssl rand -hex 32` for the database password and auth secret. Provide a real Resend key and verified sender to exercise signup and email verification. With either Resend setting empty, the API starts in development mode and auth endpoints return 503.

```dotenv
POSTGRES_PASSWORD=
BETTER_AUTH_SECRET=
RESEND_API_KEY=
RESEND_FROM_EMAIL=
```

```sh
docker compose up -d --build
```

Next.js Fast Refresh picks up edits to the web and docs pages, styles, and shared UI components while Compose runs in detached mode. Both apps serve public assets directly from the checkout.

| Service               | Development URL                                        |
| --------------------- | ------------------------------------------------------ |
| Web                   | http://localhost:3000                                  |
| Swagger UI            | http://localhost:3000/swagger/                         |
| OpenAPI YAML          | http://localhost:3000/swagger/openapi.yaml             |
| Express API           | http://localhost:4000                                  |
| Docs app              | http://localhost:3002                                  |
| Grafana API dashboard | http://localhost:3003/d/launchbase-http/launchbase-api |
| Prometheus targets    | http://localhost:9090/targets                          |
| Jaeger                | http://localhost:16686                                 |

If port 3003 is occupied, set `GRAFANA_PORT` in the root `.env` and use that port in the Grafana URL.

In Swagger, execute **GET /api/auth/get-session** to exercise the proxy, cookies and API telemetry. With auth configured, a signed-out browser receives HTTP 200 and JSON `null`. Inspect the request in Jaeger, then check Prometheus and the Grafana dashboard after the metric export and scrape. In Grafana Explore, select Loki to inspect the completion log.

Stop with `docker compose down`. PostgreSQL, Prometheus and Grafana use named volumes. Development logs and traces are ephemeral. Rebuild after editing workspace manifests or changing development dependencies.

See the [API authentication guide](apps/api/README.md#google-and-github-sign-in) to enable Google and GitHub sign-in.

See the [test suites](tests/README.md) for integration, browser, and benchmark commands.

The TypeScript API lives in `apps/api/v1` and retains its existing auth URLs. The Go service in `apps/api/v2` exposes [dependency health](http://localhost:3000/api/v2/status) and [API docs](http://localhost:3000/api/v2/docs). Compose supplies PostgreSQL, a dedicated Redis instance, and the shared OpenTelemetry Collector. See the [observability guide](observability/README.md#go-api-v2).

## Release promotion after a merge

PR checks run before merge. Enable required checks in the branch rules for `main` if they should block merging. Once promotion is enabled, any push to `main`, including a merged PR, starts the [release workflow](.github/workflows/promote-release.yaml). It passes the same commit SHA through these GitHub environments in order:

`dev` → `testing-I (systems-integration-testing)` → `testing-II (performance-testing)` → `staging/pre-production` → `production` → `disaster-recovery`.

Each stage waits for the preceding rollout and its verification to succeed. Environment protection rules apply before the stage runs, so a required reviewer on production can approve the exact release that passed staging. Failed verification stops downstream jobs. A failure at the DR stage occurs after production has deployed. The DR rollout should update and verify standby capacity while production continues serving traffic.

### Connect the deployment provider

The template supplies the orchestration. To enable live delivery:

1. Add an executable `tooling/deploy-release` for your hosting platform. The [stage workflow](.github/workflows/promote-stage.yaml) calls it with the full commit SHA and exact environment name. Make retries safe. Resolve the SHA to the same immutable release artifact at each stage, deploy it, and wait until the target reports that revision healthy before exiting successfully. Run the relevant integration or performance checks before returning success from the corresponding testing stage.
2. Configure the target for each GitHub environment using the environment variable `DEPLOY_TARGET` and, if needed, the environment secret `DEPLOY_TOKEN`. The script receives both and `LAUNCHBASE_ENVIRONMENT`; pass the environment name into the deployed API processes for observability.
3. Set the GitHub **repository Actions variable** `RELEASE_PROMOTION_ENABLED` to `true`. The next push to `main` starts delivery. Open **Actions → Promote release** to see the revision, active stage, approvals, and failures.

A running promotion is allowed to finish. With multiple pushes during that run, GitHub concurrency can replace an older pending run with a newer one.
