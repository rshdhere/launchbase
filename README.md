# Launchbase

From the root of a new checkout, run the interactive setup with Python 3.8+ and OpenSSL installed.

```sh
./setup
```

Enter a project name such as `yelp`. Setup personalizes tracked project files and paths, including the Go module, Compose configuration, and Grafana dashboard. It runs `start.sh` to generate local credentials. Supply a Resend API key and verified sender for email signup, or press Enter to configure email later. The key is stored in the Git-ignored root `.env`. Rerun setup with the same name to update email settings.

When you are ready to start the stack, run this from the same directory:

```sh
docker compose up -d
```

Open the web app at http://localhost:3000.

Compose uses the repository directory name to select the stack and its database volume. If two local checkouts have the same directory name, set a distinct `COMPOSE_PROJECT_NAME` in each checkout’s `.env` before the first startup. Keep the project name and database password stable when reusing a volume.

## Optional GitHub Actions environments

In a new repository, open **Actions → Set up environments → Run workflow** on the default branch. The [setup workflow](.github/workflows/setup-environments.yaml) creates the 11 environments defined in [platform-gitops](https://github.com/rshdhere/platform-gitops/tree/main/environments). GitHub uses the Helm environment name without the directory number, such as `prod` for `7-prod`. Manage secrets and protection rules under **Settings → Environments**.

To apply the Launchbase protection policy:

1. Open the [fine-grained token form](https://github.com/settings/personal-access-tokens/new?name=LAUNCHBASE_ENVIRONMENT_ADMIN_TOKEN&actions=read&administration=write). Use `LAUNCHBASE_ENVIRONMENT_ADMIN_TOKEN` as the token name.
2. Choose **Only select repositories** and select your project repository. Confirm **Actions → Read-only** and **Administration → Read and write**, then click **Generate token** and copy the value.
3. In the repository, open **Settings → Secrets and variables → Actions → New repository secret**. Name the secret `LAUNCHBASE_ENVIRONMENT_ADMIN_TOKEN` and paste the generated value.
4. Run **Set up environments** again with **apply_protections** selected. Use a reviewer login with repository access (the default is the repository owner; organization-owned repositories should supply a user).

The workflow adds the reviewer to every environment except `dev`. The wait timer is 15 minutes for `prod`, 30 minutes for `disaster-recovery` and zero for the other reviewed environments. Existing reviewers and branch restrictions stay in place.

## Compose development stack

Docker Compose 2.22 or later runs the web and docs apps, Express API, PostgreSQL migrations, Swagger UI and local telemetry stack.

To exercise signup and email verification, also set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` to a real Resend key and verified sender. With either Resend setting empty, the API starts in development mode and auth endpoints return 503.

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

For Alertmanager, Slack announcements, on-call paging, and status pages, follow the [incident.io setup guide](observability/alerts/README.md).

## Release promotion after a merge

PR checks run before merge. Enable required checks in the branch rules for `main` if they should block merging. Once promotion is enabled, any push to `main`, including a merged PR, starts the [release workflow](.github/workflows/promote-release.yaml). Each stage uses the same commit SHA.

1. Deploy to `dev`, then `sit` for systems integration testing.
2. Run `qa-testing`, `performance-testing` and `security-testing` in parallel. All three must pass before staging.
3. Promote through `staging` → `uat` → `pre-production` → `canary` → `prod`.

Each stage waits for its dependencies and environment approvals. Follow the [release runbook](tooling/release/README.md#disaster-recovery) to update the `disaster-recovery` standby separately.

The default strategy is `rolling-updates`. Each environment can also select `blue-green`, `canary`, or `recreate`. Enable shadow traffic to evaluate a candidate before rollout, or configure a feature flag to release functionality to a cohort after verification. See the [release runbook](tooling/release/README.md) for rollout sequences, provider setup, and rollback behavior.
