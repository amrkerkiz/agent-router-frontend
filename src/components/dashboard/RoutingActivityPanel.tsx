import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { useRoutingActivity } from "@/hooks/useRoutingActivity";
import { useAgents } from "@/hooks/useAgents";
import { Skeleton } from "@/components/ui/skeleton";
import type { RoutingStrategy } from "@/types/api";

const STRATEGY_COLORS: Record<string, string> = {
  combined: "hsl(var(--status-info))",
  semantic_only: "hsl(var(--status-healthy))",
  bandit_only: "hsl(var(--status-warning))",
  rule_exclusive: "hsl(var(--status-critical))",
  rule_prepend: "hsl(var(--status-planned))",
  cache_hit: "hsl(var(--primary))",
};

export function RoutingActivityPanel() {
  const [strategyFilter, setStrategyFilter] = useState<RoutingStrategy | "all">("all");
  const [agentFilter, setAgentFilter] = useState<string>("all");

  const { data: routes, isLoading } = useRoutingActivity({ strategy: strategyFilter, agentId: agentFilter });
  const { data: agents } = useAgents();

  const strategyDist = useMemo(() => {
    if (!routes) return [];
    const counts: Record<string, number> = {};
    routes.forEach((r) => { counts[r.routing_strategy] = (counts[r.routing_strategy] || 0) + 1; });
    return Object.entries(counts).map(([strategy, count]) => ({ strategy, count }));
  }, [routes]);

  const agentDist = useMemo(() => {
    if (!routes) return [];
    const counts: Record<string, number> = {};
    routes.forEach((r) => { counts[r.primary.agent_name] = (counts[r.primary.agent_name] || 0) + 1; });
    return Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [routes]);

  if (isLoading || !routes) {
    return (
      <section className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Routing Activity</h2>
        <Skeleton className="h-64 w-full" />
      </section>
    );
  }

  const avgConfidence = routes.length > 0 ? (routes.reduce((s, r) => s + r.primary.confidence, 0) / routes.length) : 0;
  const cacheHits = routes.filter((r) => r.cache_hit).length;

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Routing Activity</h2>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3">
        <Card><CardContent className="p-4"><span className="text-xs text-muted-foreground">Total Decisions</span><p className="text-2xl font-mono font-bold tabular-nums">{routes.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><span className="text-xs text-muted-foreground">Avg Confidence</span><p className="text-2xl font-mono font-bold tabular-nums">{(avgConfidence * 100).toFixed(0)}%</p></CardContent></Card>
        <Card><CardContent className="p-4"><span className="text-xs text-muted-foreground">Cache Hits</span><p className="text-2xl font-mono font-bold tabular-nums">{cacheHits}</p></CardContent></Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Strategy Distribution</CardTitle></CardHeader>
          <CardContent>
            <ChartContainer config={Object.fromEntries(strategyDist.map((s) => [s.strategy, { label: s.strategy.replace("_", " "), color: STRATEGY_COLORS[s.strategy] || "hsl(var(--primary))" }]))} className="h-[200px]">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="strategy" />} />
                <Pie data={strategyDist} dataKey="count" nameKey="strategy" cx="50%" cy="50%" outerRadius={70} label={(e) => e.strategy.replace("_", " ")}>
                  {strategyDist.map((s) => (
                    <Cell key={s.strategy} fill={STRATEGY_COLORS[s.strategy] || "hsl(var(--primary))"} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Top Agents</CardTitle></CardHeader>
          <CardContent>
            <ChartContainer config={{ count: { label: "Routes", color: "hsl(var(--status-info))" } }} className="h-[200px]">
              <BarChart data={agentDist} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" className="text-xs" />
                <YAxis dataKey="name" type="category" className="text-xs" width={120} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="hsl(var(--status-info))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Filters + Table */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Recent Routes</CardTitle>
            <div className="flex items-center gap-2">
              <Select value={strategyFilter} onValueChange={(v) => setStrategyFilter(v as RoutingStrategy | "all")}>
                <SelectTrigger className="h-8 w-[160px] text-xs"><SelectValue placeholder="Strategy" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Strategies</SelectItem>
                  {["combined", "semantic_only", "bandit_only", "rule_exclusive", "rule_prepend", "cache_hit"].map((s) => (
                    <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={agentFilter} onValueChange={setAgentFilter}>
                <SelectTrigger className="h-8 w-[160px] text-xs"><SelectValue placeholder="Agent" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Agents</SelectItem>
                  {agents?.map((a) => <SelectItem key={a.agent_id} value={a.agent_id}>{a.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Agent</TableHead>
                <TableHead className="text-xs">Strategy</TableHead>
                <TableHead className="text-xs">Confidence</TableHead>
                <TableHead className="text-xs">Cache</TableHead>
                <TableHead className="text-xs">Alternatives</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {routes.map((r) => (
                <TableRow key={r.request_id}>
                  <TableCell className="font-medium text-sm">{r.primary.agent_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs font-mono">
                      {r.routing_strategy.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm tabular-nums">{(r.primary.confidence * 100).toFixed(0)}%</TableCell>
                  <TableCell>
                    {r.cache_hit ? (
                      <Badge className="bg-status-info/15 text-status-info border-status-info/30" variant="outline">HIT</Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{r.alternatives.length > 0 ? r.alternatives.map((a) => a.agent_name).join(", ") : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}
