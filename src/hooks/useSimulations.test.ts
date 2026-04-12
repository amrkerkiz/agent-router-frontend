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
  });
});
