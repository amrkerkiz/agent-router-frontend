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
    expect(data.stage1.rpsTarget).toBe(0);
    expect(data.scalingAreas[0].status).toBe("Needs Refresh");
    expect(data.scalingAreas[0].confidence).toBeNull();
    expect(data.scalingAreas[0].evidence).not.toContain("25.1");
    expect(data.scalingAreas[0].nextAction).toBe("Rerun the throughput ramp.");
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
    expect(data.scalingAreas[0].confidence).toBe(0.9);
    expect(data.scalingAreas[0].nextAction).toBe("Review simulations/results/stage2_cache_isolation.json.");
  });

  it("does not fabricate current run data for missing cache evidence", () => {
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
    expect(data.stage2.hasCurrentEvidence).toBe(false);
    expect(data.stage2.singleCacheHitRate).toBe(0);
    expect(data.scalingAreas[0].confidence).toBeNull();
    expect(data.scalingAreas[0].evidence).toBe("No current evidence artifact is available yet.");
    expect(data.scalingAreas[0].nextAction).toBe("Add simulations/results/stage2_cache_isolation.json.");
  });
});
