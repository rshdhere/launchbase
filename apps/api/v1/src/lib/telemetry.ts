import "dotenv/config";
import { NodeSDK } from "@opentelemetry/sdk-node";

export const telemetry = process.env.OTEL_EXPORTER_OTLP_ENDPOINT
  ? new NodeSDK({ serviceName: "launchbase-api", autoDetectResources: false })
  : undefined;
telemetry?.start();
