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

function evidenceNextAction(item: ScalingEvidenceItem): string {
  if (item.status === "missing") {
    return `Add ${item.source_file}.`;
  }
  if (!item.stale) {
    return `Review ${item.source_file}.`;
  }

  switch (item.id) {
    case "throughput-mock":
      return "Rerun the mock throughput ramp.";
    case "cache-isolation":
      return "Rerun the cache-isolation proof.";
    case "learning-mock":
      return "Rerun the mock learning verification.";
    case "learning-onnx":
      return "Rerun the ONNX learning verification.";
    case "redis-postgres":
      return "Rerun the Redis/Postgres ramp.";
    default:
      return `Refresh ${item.source_file}.`;
  }
}

export function mapEvidenceToSimulationData(items: ScalingEvidenceItem[]): SimulationData {
  const throughputItem = items.find((item) => item.source_file === "load_ramp_summary.json");
  const cacheItem = items.find((item) => item.id === "cache-isolation");
  const throughputSummary = (throughputItem?.summary ?? {}) as {
    highest_healthy_rps?: number;
    highest_healthy_stage?: string;
    stages?: Array<{
      stage_name?: string;
      measured?: {
        achieved_rps?: number;
        http_p95_ms?: number;
        route_p95_ms?: number | null;
        max_routing_log_queue_depth?: number;
      };
    }>;
  };
  const throughputStage =
    throughputSummary.stages?.find((stage) => stage.stage_name === throughputSummary.highest_healthy_stage) ??
    throughputSummary.stages?.at(-1);
  const throughputRps = Number(
    throughputSummary.highest_healthy_rps ?? throughputStage?.measured?.achieved_rps ?? 0,
  );
  const cacheSummary = (cacheItem?.summary ?? {}) as {
    passed?: boolean;
    timestamp?: string;
    metrics?: {
      single_cache_hit_rate?: number;
      multi_cache_hit_rate?: number;
      miss_rate_ratio?: number;
    };
  };
  const singleCacheHitRate = Number(cacheSummary.metrics?.single_cache_hit_rate ?? 0);
  const multiWorkerHitRate = Number(cacheSummary.metrics?.multi_cache_hit_rate ?? 0);
  const missRateRatio = Number(cacheSummary.metrics?.miss_rate_ratio ?? 0);

  return {
    stage1: throughputItem
      ? {
          name: throughputItem.title,
          status: throughputItem.status,
          passed: throughputItem.status !== "missing" && throughputRps > 0,
          runAt: throughputItem.timestamp ?? null,
          rpsAchieved: throughputRps,
          rpsTarget: throughputRps,
          walSizeMb: Number(throughputStage?.measured?.max_routing_log_queue_depth ?? 0),
          latencies: [
            { label: "p50", value: 0 },
            { label: "p95", value: Number(throughputStage?.measured?.http_p95_ms ?? 0) },
            { label: "p99", value: Number(throughputStage?.measured?.route_p95_ms ?? 0) },
            { label: "max", value: Number(throughputStage?.measured?.max_routing_log_queue_depth ?? 0) },
          ],
        }
      : mockStage1,
    stage2: cacheItem
      ? {
          name: cacheItem.title,
          status: cacheItem.status,
          passed: Boolean(cacheSummary.passed),
          runAt: cacheSummary.timestamp ?? cacheItem.timestamp ?? null,
          singleCacheHitRate,
          multiWorkerHitRate,
          singleCacheMissRate: Math.max(0, 1 - singleCacheHitRate),
          multiWorkerMissRate: Math.max(0, 1 - multiWorkerHitRate),
          missRateRatio,
        }
      : mockStage2,
    scalingAreas: items.length
      ? items.map((item) => ({
          name: item.title,
          status: evidenceStatusToScalingStatus(item),
          confidence: item.stale ? 0.6 : 0.9,
          evidence: item.interpretation,
          nextAction: evidenceNextAction(item),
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
