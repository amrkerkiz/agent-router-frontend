import { useQuery } from "@tanstack/react-query";
import { fetchDashboardSummary, fetchMetricsText } from "@/lib/api";
import { buildPrometheusKPIs } from "@/lib/prometheus";
import type { DashboardSummaryResponse, PrometheusKPIs } from "@/types/api";

function mapSummaryToKPIs(summary: DashboardSummaryResponse): PrometheusKPIs {
  return {
    throughputRps: summary.throughput.routes_last_five_minutes / 300,
    throughputLabel: `${summary.throughput.routes_last_minute} / min`,
    p50LatencyMs: summary.latency_ms.avg ?? 0,
    p95LatencyMs: summary.latency_ms.p95 ?? 0,
    cacheHitRate: summary.cache.route_cache_hit_rate ?? 0,
    feedbackQueueDepth: summary.feedback_queue_depth,
    dominantStrategy: summary.most_common_routing_strategy ?? "combined",
    topAdvisoryModel: summary.top_advisory_model,
  };
}

async function fetchKPIs() {
  try {
    const summary = await fetchDashboardSummary();
    return mapSummaryToKPIs(summary);
  } catch {
    const metricsText = await fetchMetricsText();
    return buildPrometheusKPIs(metricsText);
  }
}

export function usePrometheusKPIs() {
  return useQuery({
    queryKey: ["kpis"],
    queryFn: fetchKPIs,
    refetchInterval: 10_000,
  });
}
