# API request telemetry

Set `OTEL_EXPORTER_OTLP_ENDPOINT` in the Express environment to the base URL of a reachable OTLP/HTTP Collector, for example `http://localhost:4318`, and restart the API. Leaving it empty disables export. The service name is `high-level-api`. Only the Express process reports the request, including requests forwarded by the web proxy.

See the [Express SDK settings](opentelemetry/sdk/README.md) for a local exporter profile and an end-to-end check.

Each request emits a server span, a duration histogram observation in seconds and a completion log carrying the same trace context. The histogram count gives request volume. Filter by `http.route`, `http.request.method` and `http.response.status_code`. Aborted requests carry `error.type=connection_closed`. The login and signup aliases have their own labels. Known Better Auth endpoints are distinguished within the wildcard route. Unknown auth paths share one label. Credentials, verification links, headers, bodies and query strings are excluded.

See the [API log guide](logs/README.md) for field meanings, LogQL queries, and missing-log troubleshooting.

See the [API trace guide](traces/README.md) for span fields, request timing and trace correlation.

## Collector and dashboards

Use the Collector Contrib distribution with [config.yaml](opentelemetry/collector/config.yaml) in the infrastructure deployment. Set `JAEGER_OTLP_ENDPOINT` to the Jaeger OTLP/HTTP origin and `LOKI_OTLP_ENDPOINT` to the Loki OTLP base URL (for example `http://loki:3100/otlp`). Use private network addresses for the receiver and scrape endpoint. For a single-node development stack, run the backends on a private container network with these configs:

| Backend                                      | Startup and Collector destination                                                                                                                                                                                           | Check an API request                                                                                                                              |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Loki 3 config](logs/loki/config.yaml)       | Start Loki with `-config.file=<mounted-config>`, mount a writable volume at `/var/lib/loki`, and set `LOKI_OTLP_ENDPOINT=http://loki:3100/otlp`. This profile uses single-tenant mode and accepts OTLP structured metadata. | In Grafana Explore, query `{service_name="high-level-api"} \| http_route="/login"` after a login request.                                         |
| [Jaeger 2 config](traces/jaeger/config.yaml) | Start Jaeger with `--config=<mounted-config>` and set `JAEGER_OTLP_ENDPOINT=http://jaeger:4318`. In-memory storage retains up to 5,000 traces and resets on restart.                                                        | In the Jaeger UI on port 16686, select service `high-level-api` and operation `POST /login`. Use the trace ID to find the corresponding Loki log. |

Merge the [Prometheus scrape job](metrics/prometheus/scrape.yaml) into the deployment and adjust the Collector hostname. Import the [Grafana dashboard](dashboards/grafana/http.json) and select that Prometheus data source. Use Jaeger to inspect a request span and Loki to find its completion log by trace ID.

For Datadog or New Relic, load the corresponding additional Collector config from `opentelemetry/collector/` after the base config using a second `--config` argument. Set the referenced credentials in the Collector environment. Use the endpoint for your New Relic region or your Datadog site. Each overlay adds that vendor to all three pipelines. To enable both together, merge their exporters into each pipeline list. Production deployment and credentials belong in the infrastructure repository.

After a route change, send a representative successful and failed request and check the route label, status, histogram count and trace/log correlation. Verify that dynamic path segments and sensitive inputs never become labels.
