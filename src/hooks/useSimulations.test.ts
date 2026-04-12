import { describe, expect, it } from "vitest";
import { mapEvidenceToSimulationData } from "@/hooks/useSimulations";
import type { ScalingEvidenceItem } from "@/types/api";

describe("mapEvidenceToSimulationData", () => {
  it("keeps stale throughput evidence distinct from failed throughput evidence", () => {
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
            stage_name: "10u_10s",
            measured: {
              achieved_rps: 0.3,
              http_p95_ms: 1,
              route_p95_ms: null,
              max_routing_log_queue_depth: 0,
            },
          },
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

    expect(data.stage1.status).toBe("stale");
    expect(data.stage1.passed).toBe(true);
    expect(data.stage1.rpsAchieved).toBe(25.1);
    expect(data.stage1.rpsTarget).toBe(25.1);
    expect(data.scalingAreas[0].nextAction).toBe("Rerun the mock throughput ramp.");
  });

  it("maps cache isolation evidence instead of falling back to mock dates", () => {
    const cacheItem: ScalingEvidenceItem = {
      id: "cache-isolation",
      title: "Cache Isolation Proof",
      status: "stale",
      source_file: "simulations/results/stage2_cache_isolation.json",
      timestamp: "2026-03-13T23:27:39.867055+00:00",
      stale: true,
      interpretation: "Multi-worker cache miss rate was 2.3106x the single-cache miss rate.",
      summary: {
        passed: true,
        timestamp: "2026-03-13T23:27:39.867055+00:00",
        metrics: {
          single_cache_hit_rate: 0.9398,
          multi_cache_hit_rate: 0.8609,
          miss_rate_ratio: 2.3106,
        },
      },
    };

    const data = mapEvidenceToSimulationData([cacheItem]);

    expect(data.stage2.name).toBe("Cache Isolation Proof");
    expect(data.stage2.status).toBe("stale");
    expect(data.stage2.passed).toBe(true);
    expect(data.stage2.runAt).toBe("2026-03-13T23:27:39.867055+00:00");
    expect(data.stage2.singleCacheHitRate).toBe(0.9398);
    expect(data.stage2.multiWorkerHitRate).toBe(0.8609);
    expect(data.stage2.missRateRatio).toBe(2.3106);
    expect(data.scalingAreas[0].nextAction).toBe("Rerun the cache-isolation proof.");
  });

  it("does not fabricate current run times for missing cache evidence", () => {
    const cacheItem: ScalingEvidenceItem = {
      id: "cache-isolation",
      title: "Cache Isolation Proof",
      status: "missing",
      source_file: "simulations/results/stage2_cache_isolation.json",
      timestamp: null,
      stale: true,
      interpretation: "Artifact missing from scaling evidence set.",
      summary: {},
    };

    const data = mapEvidenceToSimulationData([cacheItem]);

    expect(data.stage2.status).toBe("missing");
    expect(data.stage2.runAt).toBeNull();
    expect(data.scalingAreas[0].nextAction).toBe("Add simulations/results/stage2_cache_isolation.json.");
  });
});
