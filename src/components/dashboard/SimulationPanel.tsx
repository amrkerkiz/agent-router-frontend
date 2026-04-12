import { useState } from "react";
import { RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { useSimulations } from "@/hooks/useSimulations";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import type { ScalingEvidenceItem } from "@/types/api";

function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

function formatNumber(value: number, maximumFractionDigits = 1): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
  }).format(value);
}

function formatRatio(value: number): string {
  return value.toFixed(2).replace(/\.?0+$/, "");
}

function simulationBadge(status: ScalingEvidenceItem["status"], passed: boolean) {
  if (status === "stale" || status === "missing") {
    return {
      label: "NEEDS EVIDENCE",
      className: "bg-status-planned text-status-planned-foreground",
    };
  }
  if (status === "partial") {
    return {
      label: "REVIEW",
      className: "bg-status-info text-status-info-foreground",
    };
  }
  return passed
    ? {
        label: "PASS",
        className: "bg-status-healthy text-status-healthy-foreground",
      }
    : {
        label: "FAIL",
        className: "bg-status-critical text-status-critical-foreground",
      };
}

export function SimulationPanel() {
  const { data, isLoading } = useSimulations();
  const queryClient = useQueryClient();
  const [s1Open, setS1Open] = useState(true);
  const [s2Open, setS2Open] = useState(true);

  if (isLoading || !data) {
    return (
      <section className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Scaling Simulations</h2>
        <Skeleton className="h-48 w-full" />
      </section>
    );
  }

  const { stage1, stage2 } = data;
  const stage1Achievement = percent(stage1.rpsAchieved, stage1.rpsTarget);
  const p99Latency = stage1.latencies.find((latency) => latency.label === "p99")?.value ?? 0;
  const stage1Rps = formatNumber(stage1.rpsAchieved);
  const stage1Target = formatNumber(stage1.rpsTarget);
  const stage1WalSize = formatNumber(stage1.walSizeMb);
  const p99LatencyText = formatNumber(p99Latency);
  const missRateRatio = formatRatio(stage2.missRateRatio);
  const stage1Badge = simulationBadge(stage1.status, stage1.passed);
  const stage2Badge = simulationBadge(stage2.status, stage2.passed);

  const handleRefreshEvidence = () => queryClient.invalidateQueries({ queryKey: ["simulations"] });

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Scaling Simulations</h2>

      <Collapsible open={s1Open} onOpenChange={setS1Open}>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <CardTitle className="text-base">{stage1.name}</CardTitle>
                <Badge className={stage1Badge.className}>{stage1Badge.label}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRefreshEvidence}
                  aria-label="Refresh scaling evidence"
                  title="Refresh scaling evidence from the backend"
                  className="gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Refresh evidence</span>
                </Button>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label={s1Open ? "Collapse stage one" : "Expand stage one"}
                  >
                    {s1Open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </Button>
                </CollapsibleTrigger>
              </div>
            </div>
          </CardHeader>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              {stage1.hasCurrentEvidence ? (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <span className="text-xs text-muted-foreground">RPS Achieved</span>
                      <p className="text-lg font-mono font-bold tabular-nums">
                        {stage1Rps}{" "}
                        <span className="text-xs font-normal text-muted-foreground">
                          / {stage1Target}
                        </span>
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground">WAL Size</span>
                      <p className="text-lg font-mono font-bold tabular-nums">
                        {stage1WalSize}{" "}
                        <span className="text-xs font-normal text-muted-foreground">MB</span>
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground">Achievement</span>
                      <p className="text-lg font-mono font-bold tabular-nums">{stage1Achievement}%</p>
                    </div>
                  </div>
                  <ChartContainer
                    config={{ latency: { label: "Latency (ms)", color: "hsl(var(--status-info))" } }}
                    className="h-[180px]"
                  >
                    <BarChart data={stage1.latencies}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="label" className="text-xs" />
                      <YAxis className="text-xs" />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="value" fill="hsl(var(--status-info))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                  <p className="text-xs text-muted-foreground">
                    SQLite handled {stage1Rps} RPS ({stage1Achievement}% of target). p99 latency
                    at {p99LatencyText}ms, acceptable for current load.
                  </p>
                </>
              ) : (
                <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                  Current throughput evidence is not available. Run the throughput check from the
                  project scripts, then refresh evidence before publishing capacity claims.
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      <Collapsible open={s2Open} onOpenChange={setS2Open}>
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <CardTitle className="text-base">{stage2.name}</CardTitle>
                <Badge className={stage2Badge.className}>{stage2Badge.label}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRefreshEvidence}
                  aria-label="Refresh scaling evidence"
                  title="Refresh scaling evidence from the backend"
                  className="gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Refresh evidence</span>
                </Button>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label={s2Open ? "Collapse stage two" : "Expand stage two"}
                  >
                    {s2Open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </Button>
                </CollapsibleTrigger>
              </div>
            </div>
          </CardHeader>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-4">
              {stage2.hasCurrentEvidence ? (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <span className="text-xs text-muted-foreground">Miss Rate Ratio</span>
                      <p className="text-lg font-mono font-bold tabular-nums">{missRateRatio}x</p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground">Single Cache Hit</span>
                      <p className="text-lg font-mono font-bold tabular-nums">
                        {Math.round(stage2.singleCacheHitRate * 100)}%
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground">Multi-Worker Hit</span>
                      <p className="text-lg font-mono font-bold tabular-nums">
                        {Math.round(stage2.multiWorkerHitRate * 100)}%
                      </p>
                    </div>
                  </div>
                  <ChartContainer
                    config={{
                      single: { label: "Single Cache", color: "hsl(var(--status-info))" },
                      multi: { label: "Multi-Worker", color: "hsl(var(--status-warning))" },
                    }}
                    className="h-[180px]"
                  >
                    <BarChart
                      data={[
                        {
                          metric: "Hit Rate",
                          single: Math.round(stage2.singleCacheHitRate * 100),
                          multi: Math.round(stage2.multiWorkerHitRate * 100),
                        },
                        {
                          metric: "Miss Rate",
                          single: Math.round(stage2.singleCacheMissRate * 100),
                          multi: Math.round(stage2.multiWorkerMissRate * 100),
                        },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="metric" className="text-xs" />
                      <YAxis className="text-xs" />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="single" fill="hsl(var(--status-info))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="multi" fill="hsl(var(--status-warning))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                  <p className="text-xs text-muted-foreground">
                    Multi-worker miss rate is {missRateRatio}x single-cache. Use this as
                    evidence for when to move to a shared cache.
                  </p>
                </>
              ) : (
                <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                  Current cache-isolation evidence is not available. Run the cache proof from the
                  project scripts, then refresh evidence before publishing cache hit or miss-rate
                  claims.
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </section>
  );
}
