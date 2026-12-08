import "dotenv/config";
import { NodeSDK } from "@opentelemetry/sdk-node";

export const telemetry = process.env.OTEL_EXPORTER_OTLP_ENDPOINT
  ? new NodeSDK({ serviceName: "high-level-api", autoDetectResources: false })
  : undefined;
telemetry?.start();
