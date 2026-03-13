import { useState } from "react";
import { ChevronDown, ChevronUp, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { RouteResponse } from "@/types/api";

interface RoutingResultCardProps {
  result: RouteResponse & { task: string };
}

const strategyColors: Record<string, string> = {
  combined: "bg-primary text-primary-foreground",
  semantic_only: "bg-status-info text-status-info-foreground",
  bandit_only: "bg-status-warning text-status-warning-foreground",
  rule_exclusive: "bg-destructive text-destructive-foreground",
  rule_prepend: "bg-status-planned text-status-planned-foreground",
  cache_hit: "bg-status-healthy text-status-healthy-foreground",
};

export function RoutingResultCard({ result }: RoutingResultCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { primary, alternatives, routing_strategy, cache_hit, task } = result;

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-3 duration-300 overflow-hidden">
      <CardContent className="p-4 space-y-3">
        {/* Task */}
        <p className="text-sm text-muted-foreground">{task}</p>

        {/* Primary result */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold text-foreground truncate">
              {primary.agent_name}
            </span>
            <Badge
              className={`text-[10px] px-1.5 py-0 ${strategyColors[routing_strategy] || ""}`}
            >
              {routing_strategy.replace("_", " ")}
            </Badge>
            {cache_hit && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-1">
                <Zap className="h-3 w-3" /> cached
              </Badge>
            )}
          </div>
          <span className="font-mono text-sm tabular-nums text-foreground whitespace-nowrap">
            {(primary.confidence * 100).toFixed(0)}%
          </span>
        </div>

        {/* Confidence bar */}
        <Progress value={primary.confidence * 100} className="h-1.5" />

        {/* Reasoning */}
        <p className="text-xs text-muted-foreground">{primary.reasoning}</p>

        {/* Expand toggle */}
        {(alternatives.length > 0 || Object.values(primary.scores).some((v) => v !== null)) && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            {expanded ? "Hide" : "Show"} details
          </button>
        )}

        {expanded && (
          <div className="space-y-3 pt-1 border-t border-border">
            {/* Scores */}
            <div className="grid grid-cols-4 gap-2 pt-2">
              {(["rule", "semantic", "bandit", "combined"] as const).map((key) => (
                <div key={key} className="text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{key}</p>
                  <p className="font-mono text-sm tabular-nums text-foreground">
                    {primary.scores[key] !== null ? (primary.scores[key]! * 100).toFixed(0) + "%" : "—"}
                  </p>
                </div>
              ))}
            </div>

            {/* Alternatives */}
            {alternatives.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Alternatives</p>
                {alternatives.map((alt) => (
                  <div key={alt.agent_id} className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{alt.agent_name}</span>
                    <span className="font-mono tabular-nums text-muted-foreground">
                      {(alt.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
