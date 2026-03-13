import { Activity, Clock, Gauge, Database, Zap, BarChart3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { usePrometheusKPIs } from "@/hooks/usePrometheusKPIs";
import { Skeleton } from "@/components/ui/skeleton";

export function StatusHero() {
  const { data: kpis, isLoading } = usePrometheusKPIs();

  if (isLoading || !kpis) {
    return (
      <section className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Live Metrics</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 w-full" /></CardContent></Card>
          ))}
        </div>
      </section>
    );
  }

  const metrics = [
    { label: "Throughput", value: `${kpis.throughputRps}`, unit: "RPS", icon: Activity, color: "text-status-info" },
    { label: "p50 Latency", value: `${kpis.p50LatencyMs}`, unit: "ms", icon: Clock, color: "text-status-healthy" },
    { label: "p95 Latency", value: `${kpis.p95LatencyMs}`, unit: "ms", icon: Gauge, color: kpis.p95LatencyMs > 100 ? "text-status-warning" : "text-status-healthy" },
    { label: "Cache Hit", value: `${Math.round(kpis.cacheHitRate * 100)}`, unit: "%", icon: Zap, color: "text-status-info" },
    { label: "Queue Depth", value: `${kpis.feedbackQueueDepth}`, unit: "", icon: Database, color: kpis.feedbackQueueDepth > 20 ? "text-status-warning" : "text-muted-foreground" },
    { label: "Strategy", value: kpis.dominantStrategy.replace("_", " "), unit: "", icon: BarChart3, color: "text-primary" },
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
                <span className="text-2xl font-mono font-bold tabular-nums">{m.value}</span>
                {m.unit && <span className="text-xs text-muted-foreground">{m.unit}</span>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
