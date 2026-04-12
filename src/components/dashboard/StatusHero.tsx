import { Activity, Clock, Gauge, Database, Zap, BarChart3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { usePrometheusKPIs } from "@/hooks/usePrometheusKPIs";
import { Skeleton } from "@/components/ui/skeleton";

function formatMetric(value: number): string {
  return Number.isInteger(value) ? `${value}` : value.toFixed(1);
}

function formatLabel(value: string): string {
  return value.replace(/_/g, " ");
}

const strategyLabels: Record<string, string> = {
  combined: "Balanced routing",
  semantic_only: "Semantic match",
  bandit_only: "Learning signal",
  rule_exclusive: "Policy match",
  rule_prepend: "Policy boost",
  cache_hit: "Cached route",
};

function formatStrategyName(value: string): string {
  return strategyLabels[value] ?? formatLabel(value);
}

function formatModelName(value: string): string {
  if (/claude.*haiku/i.test(value)) {
    return "Claude Haiku";
  }
  return value.replace(/[-_]\d{8}$/g, "").replace(/[-_]/g, " ");
}

export function StatusHero() {
  const { data: kpis, isLoading, isError } = usePrometheusKPIs();

  if (isLoading) {
    return (
      <section className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Live Metrics</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  if (isError || !kpis) {
    return (
      <section className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Live Metrics</h2>
        <Card>
          <CardContent className="p-4 text-sm text-muted-foreground">
            Metrics are unavailable right now. Refresh again once the service is available.
          </CardContent>
        </Card>
      </section>
    );
  }

  const metrics = [
    {
      label: "Route Rate",
      value: formatMetric(kpis.throughputRps),
      unit: "RPS",
      icon: Activity,
      color: "text-status-info",
    },
    {
      label: "p50 Latency",
      value: formatMetric(kpis.p50LatencyMs),
      unit: "ms",
      icon: Clock,
      color: "text-status-healthy",
    },
    {
      label: "p95 Latency",
      value: formatMetric(kpis.p95LatencyMs),
      unit: "ms",
      icon: Gauge,
      color: kpis.p95LatencyMs > 100 ? "text-status-warning" : "text-status-healthy",
    },
    {
      label: "Cache Hit",
      value: `${Math.round(kpis.cacheHitRate * 100)}`,
      unit: "%",
      icon: Zap,
      color: "text-status-info",
    },
    {
      label: "Queue Depth",
      value: formatMetric(kpis.feedbackQueueDepth),
      unit: "",
      icon: Database,
      color: kpis.feedbackQueueDepth > 20 ? "text-status-warning" : "text-muted-foreground",
    },
    {
      label: kpis.topAdvisoryModel ? "Most Used Model" : "Routing Mode",
      value: kpis.topAdvisoryModel
        ? formatModelName(kpis.topAdvisoryModel)
        : formatStrategyName(kpis.dominantStrategy),
      unit: "",
      icon: BarChart3,
      color: "text-primary",
    },
  ];

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Live Metrics</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <m.icon className={`h-4 w-4 ${m.color}`} />
                <span className="text-xs text-muted-foreground">{m.label}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span
                  className={`font-mono font-bold tabular-nums ${m.value.length > 12 ? "text-sm" : "text-2xl"}`}
                >
                  {m.value}
                </span>
                {m.unit && <span className="text-xs text-muted-foreground">{m.unit}</span>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
