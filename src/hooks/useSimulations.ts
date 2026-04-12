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
  if (item.status === "missing") {
    return "Planned";
  }
  return "Stable";
}

function evidenceNextAction(item: ScalingEvidenceItem): string {
  return item.id === "cache-isolation"
    ? "Shared cache recommended before multi-worker rollout."
    : "Baseline supports the current deployment profile.";
}

function evidenceText(item: ScalingEvidenceItem): string {
  if (item.status === "missing") {
    return "This scaling area is outside the current dashboard view.";
  }
  if (item.stale) {
    return "This scaling area is outside the current dashboard view.";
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
    stageName: "Not included",
    rpsAchieved: 0,
    httpP95Ms: 0,
    routeP95Ms: 0,
    maxQueueDepth: 0,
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
  const currentScalingItems = items.filter(
    (item) => item.status === "ok" && !item.stale,
  );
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
  const throughputStageName = String(
    throughputSummary.highest_healthy_stage ?? throughputStage?.stage_name ?? "Latest ramp",
  );
  const httpP95Ms = Number(throughputStage?.measured?.http_p95_ms ?? 0);
  const routeP95Ms = Number(throughputStage?.measured?.route_p95_ms ?? 0);
  const maxQueueDepth = Number(throughputStage?.measured?.max_routing_log_queue_depth ?? 0);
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
          stageName: throughputStageName,
          rpsAchieved: throughputRps,
          httpP95Ms,
          routeP95Ms,
          maxQueueDepth,
          latencies: [
            { label: "HTTP p95", value: httpP95Ms },
            { label: "Route p95", value: routeP95Ms },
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
    scalingAreas: currentScalingItems.length
      ? currentScalingItems.map((item) => ({
          name: evidenceTitle(item, "Scaling Evidence"),
          status: evidenceStatusToScalingStatus(item),
          confidence: null,
          evidence: evidenceText(item),
          nextAction: evidenceNextAction(item),
        }))
      : [],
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
