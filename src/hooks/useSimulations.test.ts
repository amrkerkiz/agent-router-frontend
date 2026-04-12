import { describe, expect, it } from "vitest";
import { mapEvidenceToSimulationData } from "@/hooks/useSimulations";
import type { ScalingEvidenceItem } from "@/types/api";

describe("mapEvidenceToSimulationData", () => {
  it("does not surface stale throughput metrics as current simulation evidence", () => {
    const throughputItem: ScalingEvidenceItem = {
      id: "throughput-mock",
      title: "Throughput Ramp (Mock)",
      status: "stale",
      source_file: "load_ramp_summary.json",
      timestamp: "2026-03-13T23:07:19.579962+00:00",
      stale: true,
      interpretation: "Highest healthy stage 20u_10s at 25.1 RPS.",
      summary: {
        highest_healthy_rps: 25.1,
        highest_healthy_stage: "20u_10s",
        stages: [
          {
            stage_name: "20u_10s",
            measured: {
              achieved_rps: 25.1,
              http_p95_ms: 50,
              route_p95_ms: 25,
              max_routing_log_queue_depth: 0,
            },
          },
        ],
      },
    };

    const data = mapEvidenceToSimulationData([throughputItem]);

    expect(data.stage1.name).toBe("Throughput Ramp");
    expect(data.stage1.status).toBe("missing");
    expect(data.stage1.hasCurrentEvidence).toBe(false);
    expect(data.stage1.rpsAchieved).toBe(0);
    expect(data.stage1.routeP95Ms).toBe(0);
    expect(data.scalingAreas).toEqual([]);
  });

  it("maps current cache isolation evidence", () => {
    const cacheItem: ScalingEvidenceItem = {
      id: "cache-isolation",
      title: "Cache Isolation Proof",
      status: "ok",
      source_file: "simulations/results/stage2_cache_isolation.json",
      timestamp: "2026-04-12T20:00:00.000000+00:00",
      stale: false,
      interpretation: "Multi-worker cache miss rate was 2.3106x the single-cache miss rate.",
      summary: {
        passed: true,
        timestamp: "2026-04-12T20:00:00.000000+00:00",
        metrics: {
          single_cache_hit_rate: 0.9398,
          multi_cache_hit_rate: 0.8609,
          miss_rate_ratio: 2.3106,
        },
      },
    };

    const data = mapEvidenceToSimulationData([cacheItem]);

    expect(data.stage2.name).toBe("Cache Isolation Proof");
    expect(data.stage2.status).toBe("ok");
    expect(data.stage2.hasCurrentEvidence).toBe(true);
    expect(data.stage2.passed).toBe(true);
    expect(data.stage2.singleCacheHitRate).toBe(0.9398);
    expect(data.stage2.multiWorkerHitRate).toBe(0.8609);
    expect(data.stage2.missRateRatio).toBe(2.3106);
    expect(data.scalingAreas[0].evidence).toContain("2.3106x");
    expect(data.scalingAreas[0].confidence).toBeNull();
    expect(data.scalingAreas[0].nextAction).toBe("Shared cache recommended before multi-worker rollout.");
  });

  it("maps current throughput evidence without fabricating p99 or WAL metrics", () => {
    const throughputItem: ScalingEvidenceItem = {
      id: "throughput-mock",
      title: "Throughput Ramp (Mock)",
      status: "ok",
      source_file: "load_ramp_summary.json",
      timestamp: "2026-04-12T20:00:00.000000+00:00",
      stale: false,
      interpretation: "Highest healthy stage 30u_30s at 462.9 RPS.",
      summary: {
        highest_healthy_rps: 462.8558,
        highest_healthy_stage: "30u_30s",
        stages: [
          {
            stage_name: "30u_30s",
            measured: {
              achieved_rps: 462.8558,
              http_p95_ms: 10,
              route_p95_ms: 8,
              max_routing_log_queue_depth: 2,
            },
          },
        ],
      },
    };

    const data = mapEvidenceToSimulationData([throughputItem]);

    expect(data.stage1.hasCurrentEvidence).toBe(true);
    expect(data.stage1.stageName).toBe("30u_30s");
    expect(data.stage1.rpsAchieved).toBe(462.8558);
    expect(data.stage1.httpP95Ms).toBe(10);
    expect(data.stage1.routeP95Ms).toBe(8);
    expect(data.stage1.maxQueueDepth).toBe(2);
    expect(data.stage1.latencies.map((item) => item.label)).toEqual(["HTTP p95", "Route p95"]);
  });

  it("does not fabricate cache metrics for missing cache evidence", () => {
    const cacheItem: ScalingEvidenceItem = {
      id: "cache-isolation",
      title: "Cache Isolation Proof",
      status: "missing",
      source_file: "simulations/results/stage2_cache_isolation.json",
      timestamp: null,
      stale: true,
      interpretation: "Benchmark metrics are not included in this environment.",
      summary: {},
    };

    const data = mapEvidenceToSimulationData([cacheItem]);

    expect(data.stage2.status).toBe("missing");
    expect(data.stage2.hasCurrentEvidence).toBe(false);
    expect(data.stage2.singleCacheHitRate).toBe(0);
    expect(data.scalingAreas).toEqual([]);
  });
});
