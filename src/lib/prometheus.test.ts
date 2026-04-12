import { describe, expect, it } from "vitest";
import { buildPrometheusKPIs, parsePrometheusText } from "@/lib/prometheus";

const METRICS_FIXTURE = `
# HELP agent_router_requests_total Total HTTP requests
agent_router_requests_total{method="GET",route="/healthz",status="200"} 10
agent_router_requests_total{method="POST",route="/route",status="200"} 30
agent_router_route_cache_lookups_total{result="hit"} 18
agent_router_route_cache_lookups_total{result="miss"} 6
agent_router_feedback_queue_depth 4
agent_router_routings_total{strategy="combined",agent_id="agent-a"} 10
agent_router_routings_total{strategy="combined",agent_id="agent-b"} 5
agent_router_routings_total{strategy="rule_exclusive",agent_id="agent-c"} 2
agent_router_request_latency_ms_bucket{le="1.0"} 1
agent_router_request_latency_ms_bucket{le="5.0"} 3
agent_router_request_latency_ms_bucket{le="10.0"} 7
agent_router_request_latency_ms_bucket{le="25.0"} 15
agent_router_request_latency_ms_bucket{le="50.0"} 20
agent_router_request_latency_ms_bucket{le="100.0"} 24
agent_router_request_latency_ms_bucket{le="+Inf"} 24
`;

describe("prometheus helpers", () => {
  it("parses metric families from Prometheus text", () => {
    const metrics = parsePrometheusText(METRICS_FIXTURE);

    expect(metrics.agent_router_requests_total).toHaveLength(2);
    expect(metrics.agent_router_feedback_queue_depth[0].value).toBe(4);
  });

  it("builds dashboard KPIs from Prometheus text", () => {
    const kpis = buildPrometheusKPIs(METRICS_FIXTURE);

    expect(kpis.cacheHitRate).toBeCloseTo(0.75);
    expect(kpis.feedbackQueueDepth).toBe(4);
    expect(kpis.dominantStrategy).toBe("combined");
    expect(kpis.p50LatencyMs).toBeGreaterThan(0);
    expect(kpis.p95LatencyMs).toBeGreaterThan(kpis.p50LatencyMs);
  });
});
