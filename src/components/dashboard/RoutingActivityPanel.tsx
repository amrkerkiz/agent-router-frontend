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

const strategyLabels: Record<RoutingStrategy, string> = {
  combined: "Balanced routing",
  semantic_only: "Semantic match",
  bandit_only: "Learning signal",
  rule_exclusive: "Policy match",
  rule_prepend: "Policy boost",
  cache_hit: "Cached route",
};

function formatStrategyLabel(strategy: string): string {
  return strategyLabels[strategy as RoutingStrategy] ?? strategy.replace(/_/g, " ");
}

export function RoutingActivityPanel() {
  const [strategyFilter, setStrategyFilter] = useState<RoutingStrategy | "all">("all");
  const [agentFilter, setAgentFilter] = useState<string>("all");

  const { data: routes, isLoading } = useRoutingActivity({
    strategy: strategyFilter,
    agentId: agentFilter,
  });
  const { data: agents } = useAgents();

  const strategyDist = useMemo(() => {
    if (!routes) return [];
    const counts: Record<string, number> = {};
    routes.forEach((route) => {
      counts[route.routing_strategy] = (counts[route.routing_strategy] || 0) + 1;
    });
    return Object.entries(counts).map(([strategy, count]) => ({ strategy, count }));
  }, [routes]);

  const agentDist = useMemo(() => {
    if (!routes) return [];
    const counts: Record<string, number> = {};
    routes.forEach((route) => {
      counts[route.primary.agent_name] = (counts[route.primary.agent_name] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [routes]);

  if (isLoading || !routes) {
    return (
      <section className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Routing Activity</h2>
        <Skeleton className="h-64 w-full" />
      </section>
    );
  }

  const avgConfidence = routes.length
    ? routes.reduce((total, route) => total + route.primary.confidence, 0) / routes.length
    : 0;
  const cacheHits = routes.filter((r) => r.cache_hit).length;
  const hasRoutes = routes.length > 0;

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Routing Activity</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <span className="text-xs text-muted-foreground">Total Decisions</span>
            <p className="text-2xl font-mono font-bold tabular-nums">{routes.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <span className="text-xs text-muted-foreground">Avg Confidence</span>
            <p className="text-2xl font-mono font-bold tabular-nums">
              {(avgConfidence * 100).toFixed(0)}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <span className="text-xs text-muted-foreground">Cache Hits</span>
            <p className="text-2xl font-mono font-bold tabular-nums">{cacheHits}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Strategy Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {hasRoutes ? (
              <ChartContainer
                config={Object.fromEntries(
                  strategyDist.map((item) => [
                    item.strategy,
                    {
                      label: formatStrategyLabel(item.strategy),
                      color: STRATEGY_COLORS[item.strategy] || "hsl(var(--primary))",
                    },
                  ]),
                )}
                className="h-[200px] w-full max-w-full overflow-hidden aspect-auto"
              >
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent nameKey="strategy" />} />
                  <Pie
                    data={strategyDist}
                    dataKey="count"
                    nameKey="strategy"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    label={(entry) => formatStrategyLabel(entry.strategy)}
                  >
                    {strategyDist.map((item) => (
                      <Cell
                        key={item.strategy}
                        fill={STRATEGY_COLORS[item.strategy] || "hsl(var(--primary))"}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            ) : (
              <p className="py-16 text-center text-sm text-muted-foreground">
                No routing decisions yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Top Agents</CardTitle>
          </CardHeader>
          <CardContent>
            {hasRoutes ? (
              <ChartContainer
                config={{ count: { label: "Routes", color: "hsl(var(--status-info))" } }}
                className="h-[200px] w-full max-w-full overflow-hidden aspect-auto"
              >
                <BarChart data={agentDist} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="name" type="category" className="text-xs" width={120} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="hsl(var(--status-info))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ChartContainer>
            ) : (
              <p className="py-16 text-center text-sm text-muted-foreground">
                Agents appear after routed tasks.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-sm">Recent Routes</CardTitle>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select
                value={strategyFilter}
                onValueChange={(value) => setStrategyFilter(value as RoutingStrategy | "all")}
              >
                <SelectTrigger className="h-8 w-full text-xs sm:w-[160px]">
                  <SelectValue placeholder="Strategy" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Strategies</SelectItem>
                  {[
                    "combined",
                    "semantic_only",
                    "bandit_only",
                    "rule_exclusive",
                    "rule_prepend",
                    "cache_hit",
                  ].map((strategy) => (
                    <SelectItem key={strategy} value={strategy}>
                      {formatStrategyLabel(strategy)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={agentFilter} onValueChange={setAgentFilter}>
                <SelectTrigger className="h-8 w-full text-xs sm:w-[160px]">
                  <SelectValue placeholder="Agent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Agents</SelectItem>
                  {agents?.map((agent) => (
                    <SelectItem key={agent.agent_id} value={agent.agent_id}>
                      {agent.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table className="table-fixed sm:table-auto">
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Agent</TableHead>
                  <TableHead className="text-xs">Strategy</TableHead>
                  <TableHead className="text-xs">Confidence</TableHead>
                  <TableHead className="hidden text-xs sm:table-cell">Cache</TableHead>
                  <TableHead className="hidden text-xs sm:table-cell">Alternatives</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {hasRoutes ? (
                  routes.map((r) => (
                    <TableRow key={r.request_id}>
                      <TableCell className="font-medium text-sm">{r.primary.agent_name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs font-mono">
                          {formatStrategyLabel(r.routing_strategy)}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-sm tabular-nums">
                        {(r.primary.confidence * 100).toFixed(0)}%
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {r.cache_hit ? (
                          <Badge
                            className="bg-status-info/15 text-status-info border-status-info/30"
                            variant="outline"
                          >
                            HIT
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                        {r.alternatives.length > 0
                          ? r.alternatives.map((alternative) => alternative.agent_name).join(", ")
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                      Route a few tasks from the router page to populate local activity history.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
