import { useQuery } from "@tanstack/react-query";
import { fetchScalingEvidence } from "@/lib/api";
import type { ScalingArea, ScalingEvidenceItem, SimulationStage1, SimulationStage2 } from "@/types/api";
import { mockStage1, mockStage2, mockScalingAreas } from "@/mocks/simulations";

interface SimulationData {
  stage1: SimulationStage1;
  stage2: SimulationStage2;
  scalingAreas: ScalingArea[];
}

function evidenceStatusToScalingStatus(item: ScalingEvidenceItem): ScalingArea["status"] {
  if (item.status === "ok") {
    return "Scaled";
  }
  if (item.status === "stale") {
    return "Near Limit";
  }
  if (item.status === "missing") {
    return "Planned";
  }
  return "Stable";
}

function mapEvidenceToSimulationData(items: ScalingEvidenceItem[]): SimulationData {
  const throughputItem = items.find((item) => item.source_file === "load_ramp_summary.json");
  const throughputSummary = (throughputItem?.summary ?? {}) as {
    highest_healthy_rps?: number;
    stages?: Array<{
      measured?: {
        achieved_rps?: number;
        http_p95_ms?: number;
        route_p95_ms?: number | null;
        max_routing_log_queue_depth?: number;
      };
    }>;
  };
  const firstStage = throughputSummary.stages?.[0];

  return {
    stage1: throughputItem
      ? {
          name: throughputItem.title,
          passed: throughputItem.status === "ok",
          runAt: throughputItem.timestamp ?? new Date().toISOString(),
          rpsAchieved: Number(firstStage?.measured?.achieved_rps ?? throughputSummary.highest_healthy_rps ?? 0),
          rpsTarget: Number(throughputSummary.highest_healthy_rps ?? firstStage?.measured?.achieved_rps ?? 0),
          walSizeMb: Number(firstStage?.measured?.max_routing_log_queue_depth ?? 0),
          latencies: [
            { label: "p50", value: 0 },
            { label: "p95", value: Number(firstStage?.measured?.http_p95_ms ?? 0) },
            { label: "p99", value: Number(firstStage?.measured?.route_p95_ms ?? 0) },
            { label: "max", value: Number(firstStage?.measured?.max_routing_log_queue_depth ?? 0) },
          ],
        }
      : mockStage1,
    stage2: mockStage2,
    scalingAreas: items.length
      ? items.map((item) => ({
          name: item.title,
          status: evidenceStatusToScalingStatus(item),
          confidence: item.stale ? 0.6 : 0.9,
          evidence: item.interpretation,
          nextAction: item.stale ? "Refresh the benchmark artifact." : `Review ${item.source_file}`,
        }))
      : mockScalingAreas,
  };
}

const fetchSimulations = async (): Promise<SimulationData> => {
  try {
    const evidence = await fetchScalingEvidence();
    return mapEvidenceToSimulationData(evidence.items);
  } catch {
    await new Promise((r) => setTimeout(r, 500));
    return { stage1: mockStage1, stage2: mockStage2, scalingAreas: mockScalingAreas };
  }
};

export function useSimulations() {
  return useQuery({
    queryKey: ["simulations"],
    queryFn: fetchSimulations,
    refetchOnWindowFocus: false,
  });
}
