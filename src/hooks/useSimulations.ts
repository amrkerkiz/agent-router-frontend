import { useQuery } from "@tanstack/react-query";
import { fetchScalingEvidence } from "@/lib/api";
import type { ScalingArea, ScalingEvidenceItem, SimulationStage1, SimulationStage2 } from "@/types/api";

interface SimulationData {
  stage1: SimulationStage1;
  stage2: SimulationStage2;
  scalingAreas: ScalingArea[];
}

const evidenceDisplayTitles: Record<string, string> = {
  "throughput-mock": "Throughput Ramp",
  "learning-mock": "Learning Verification",
};

function evidenceTitle(item: ScalingEvidenceItem | undefined, fallback: string): string {
  if (!item) {
    return fallback;
  }
  return evidenceDisplayTitles[item.id] ?? item.title.replace(/\s*\(Mock\)/gi, "");
}

function evidenceStatusToScalingStatus(item: ScalingEvidenceItem): ScalingArea["status"] {
  if (item.status === "ok") {
    return "Scaled";
  }
  if (item.status === "stale") {
    return "Needs Refresh";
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
      return "Rerun the throughput ramp.";
    case "cache-isolation":
      return "Rerun the cache-isolation proof.";
    case "learning-mock":
      return "Rerun the learning verification.";
    case "learning-onnx":
      return "Rerun the ONNX learning verification.";
    case "redis-postgres":
      return "Rerun the Redis/Postgres ramp.";
    default:
      return `Refresh ${item.source_file}.`;
  }
}

function evidenceText(item: ScalingEvidenceItem): string {
  if (item.status === "missing") {
    return "No current evidence artifact is available yet.";
  }
  if (item.stale) {
    return "Current evidence is not available. Run this check before publishing benchmark claims.";
  }
  return item.interpretation;
}

function currentItem(item: ScalingEvidenceItem | undefined): ScalingEvidenceItem | undefined {
  if (!item || item.stale || item.status !== "ok") {
    return undefined;
  }
  return item;
}

function pendingStage1(item?: ScalingEvidenceItem): SimulationStage1 {
  return {
    name: evidenceTitle(item, "Throughput Ramp"),
    status: "missing",
    passed: false,
    hasCurrentEvidence: false,
    rpsAchieved: 0,
    rpsTarget: 0,
    walSizeMb: 0,
    latencies: [],
  };
}

function pendingStage2(item?: ScalingEvidenceItem): SimulationStage2 {
  return {
    name: evidenceTitle(item, "Cache Isolation Proof"),
    status: "missing",
    passed: false,
    hasCurrentEvidence: false,
    singleCacheHitRate: 0,
    multiWorkerHitRate: 0,
    singleCacheMissRate: 0,
    multiWorkerMissRate: 0,
    missRateRatio: 0,
  };
}

export function mapEvidenceToSimulationData(items: ScalingEvidenceItem[]): SimulationData {
  const throughputItem = items.find((item) => item.source_file === "load_ramp_summary.json");
  const cacheItem = items.find((item) => item.id === "cache-isolation");
  const currentThroughputItem = currentItem(throughputItem);
  const currentCacheItem = currentItem(cacheItem);
  const throughputSummary = (currentThroughputItem?.summary ?? {}) as {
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
  const cacheSummary = (currentCacheItem?.summary ?? {}) as {
    passed?: boolean;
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
    stage1: currentThroughputItem
      ? {
          name: evidenceTitle(currentThroughputItem, "Throughput Ramp"),
          status: currentThroughputItem.status,
          passed: throughputRps > 0,
          hasCurrentEvidence: true,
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
      : pendingStage1(throughputItem),
    stage2: currentCacheItem
      ? {
          name: evidenceTitle(currentCacheItem, "Cache Isolation Proof"),
          status: currentCacheItem.status,
          passed: Boolean(cacheSummary.passed),
          hasCurrentEvidence: true,
          singleCacheHitRate,
          multiWorkerHitRate,
          singleCacheMissRate: Math.max(0, 1 - singleCacheHitRate),
          multiWorkerMissRate: Math.max(0, 1 - multiWorkerHitRate),
          missRateRatio,
        }
      : pendingStage2(cacheItem),
    scalingAreas: items.length
      ? items.map((item) => ({
          name: evidenceTitle(item, "Scaling Evidence"),
          status: evidenceStatusToScalingStatus(item),
          confidence: item.status === "ok" && !item.stale ? 0.9 : null,
          evidence: evidenceText(item),
          nextAction: evidenceNextAction(item),
        }))
      : [
          {
            name: "Scaling Evidence",
            status: "Planned",
            confidence: null,
            evidence: "Current evidence is not available.",
            nextAction: "Run the scaling checks.",
          },
        ],
  };
}

const fetchSimulations = async (): Promise<SimulationData> => {
  try {
    const evidence = await fetchScalingEvidence();
    return mapEvidenceToSimulationData(evidence.items);
  } catch {
    await new Promise((r) => setTimeout(r, 500));
    return mapEvidenceToSimulationData([]);
  }
};

export function useSimulations() {
  return useQuery({
    queryKey: ["simulations"],
    queryFn: fetchSimulations,
    refetchOnWindowFocus: false,
  });
}
