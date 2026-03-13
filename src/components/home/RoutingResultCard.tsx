import { useState } from "react";
import { ChevronDown, ChevronUp, Zap, DollarSign, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { RouteResponse, ComplexityTier } from "@/types/api";

interface RoutingResultCardProps {
  result: RouteResponse & { task: string };
}

const tierConfig: Record<ComplexityTier, { label: string; className: string }> = {
  low: { label: "Low", className: "bg-tier-low text-tier-low-foreground" },
  medium: { label: "Medium", className: "bg-tier-medium text-tier-medium-foreground" },
  high: { label: "High", className: "bg-tier-high text-tier-high-foreground" },
  critical: { label: "Critical", className: "bg-tier-critical text-tier-critical-foreground" },
};

const tierBarColor: Record<ComplexityTier, string> = {
  low: "[&>div]:bg-tier-low",
  medium: "[&>div]:bg-tier-medium",
  high: "[&>div]:bg-tier-high",
  critical: "[&>div]:bg-tier-critical",
};

function formatCost(usd: number): string {
  if (usd < 0.001) return `$${(usd * 1000).toFixed(2)}m`;
  if (usd < 1) return `$${usd.toFixed(4)}`;
  return `$${usd.toFixed(2)}`;
}

export function RoutingResultCard({ result }: RoutingResultCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { task, complexity_score, complexity_tier, assigned_model, estimated_cost_usd, sub_tasks, cache_hit, primary, alternatives } = result;
  const config = tierConfig[complexity_tier];

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-3 duration-300 overflow-hidden">
      <CardContent className="p-4 space-y-3">
        {/* Task */}
        <p className="text-sm text-muted-foreground">{task}</p>

        {/* Primary: Tier → Model */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <Badge className={`text-[10px] px-1.5 py-0 ${config.className}`}>
              {config.label}
            </Badge>
            <span className="text-sm text-muted-foreground">→</span>
            <span className="font-semibold text-foreground text-sm">{assigned_model.model_name}</span>
            {cache_hit && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-1">
                <Zap className="h-3 w-3" /> cached
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
              <DollarSign className="h-3 w-3" />
              {formatCost(estimated_cost_usd)}
            </span>
            <span className="font-mono text-sm tabular-nums text-foreground">
              {(complexity_score * 100).toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Complexity bar */}
        <Progress value={complexity_score * 100} className={`h-1.5 ${tierBarColor[complexity_tier]}`} />

        {/* Reasoning */}
        <p className="text-xs text-muted-foreground">{primary.reasoning}</p>

        {/* Sub-tasks preview */}
        {sub_tasks && sub_tasks.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Layers className="h-3 w-3" />
            <span>{sub_tasks.length} sub-tasks decomposed across {new Set(sub_tasks.map(s => s.complexity_tier)).size} model tiers</span>
          </div>
        )}

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          {expanded ? "Hide" : "Show"} details
        </button>

        {expanded && (
          <div className="space-y-3 pt-1 border-t border-border">
            {/* Sub-tasks */}
            {sub_tasks && sub_tasks.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Sub-task Decomposition</p>
                {sub_tasks.map((st, i) => (
                  <div key={i} className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge className={`text-[9px] px-1 py-0 shrink-0 ${tierConfig[st.complexity_tier].className}`}>
                        {tierConfig[st.complexity_tier].label}
                      </Badge>
                      <span className="text-foreground truncate">{st.description}</span>
                    </div>
                    <span className="text-muted-foreground shrink-0 font-mono">{st.assigned_model.model_name}</span>
                  </div>
                ))}
              </div>
            )}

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
                    <span className="font-mono tabular-nums text-muted-foreground">{(alt.confidence * 100).toFixed(0)}%</span>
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
