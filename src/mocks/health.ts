import type { HealthResponse, ReadinessResponse, PrometheusKPIs } from "@/types/api";

export const mockHealth: HealthResponse = { status: "alive" };

export const mockReadiness: ReadinessResponse = {
  status: "ok",
  components: {
    embedding: { provider: "onnx_local", status: "ok" },
    database: { status: "ok" },
  },
};

export const mockKPIs: PrometheusKPIs = {
  throughputRps: 142,
  p50LatencyMs: 12,
  p95LatencyMs: 48,
  cacheHitRate: 0.73,
  feedbackQueueDepth: 4,
  dominantStrategy: "combined",
};
