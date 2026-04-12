import { useState } from "react";
import { ChevronDown, ChevronUp, Fingerprint, GitBranch, Layers3, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RouteHistoryEntry, RoutingStrategy } from "@/types/api";

interface RoutingResultCardProps {
  result: RouteHistoryEntry;
}

const strategyStyles: Record<RoutingStrategy, string> = {
  combined: "bg-status-info/15 text-status-info border-status-info/30",
  semantic_only: "bg-status-healthy/15 text-status-healthy border-status-healthy/30",
  bandit_only: "bg-status-warning/15 text-status-warning border-status-warning/30",
  rule_exclusive: "bg-status-critical/15 text-status-critical border-status-critical/30",
  rule_prepend: "bg-status-planned/15 text-status-planned border-status-planned/30",
  cache_hit: "bg-primary/10 text-primary border-primary/30",
};

const strategyLabels: Record<RoutingStrategy, string> = {
  combined: "Balanced routing",
  semantic_only: "Semantic match",
  bandit_only: "Learning signal",
  rule_exclusive: "Policy match",
  rule_prepend: "Policy boost",
  cache_hit: "Cached route",
};

export function RoutingResultCard({ result }: RoutingResultCardProps) {
  const [expanded, setExpanded] = useState(false);
  const {
    task,
    cache_hit,
    primary,
    alternatives,
    routing_strategy,
    request_id,
    createdAt,
    task_profile,
    complexity,
    model_assignment,
    decomposition,
  } = result;
  const scores = primary.scores ?? { rule: null, semantic: null, bandit: null, combined: null };

  return (
    <Card className="animate-in fade-in slide-in-from-bottom-3 duration-300 overflow-hidden">
      <CardContent className="p-4 space-y-3">
        <p className="text-sm text-muted-foreground">{task}</p>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${strategyStyles[routing_strategy]}`}>
              {strategyLabels[routing_strategy]}
            </Badge>
            <span className="text-sm text-muted-foreground">→</span>
            <span className="font-semibold text-foreground text-sm">{primary.agent_name}</span>
            {cache_hit && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 gap-1">
                <Zap className="h-3 w-3" /> cached
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Fingerprint className="h-3 w-3" />
              {request_id.slice(0, 8)}
            </span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">{primary.reasoning}</p>

        <div className="flex flex-wrap items-center gap-2">
          {task_profile && (
            <Badge variant="secondary" className="text-[10px] font-mono">
              {task_profile.family}
            </Badge>
          )}
          {complexity && (
            <Badge variant="outline" className="text-[10px] font-mono">
              {complexity.tier} · {(complexity.score * 100).toFixed(0)}%
            </Badge>
          )}
          {model_assignment && (
            <Badge variant="outline" className="text-[10px]">
              {model_assignment.model_id}
              {model_assignment.reasoning_level ? ` · ${model_assignment.reasoning_level}` : ""}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <GitBranch className="h-3 w-3" />
            {alternatives.length} alternative{alternatives.length === 1 ? "" : "s"}
          </span>
          {decomposition?.multi_step && (
            <span className="inline-flex items-center gap-1">
              <Layers3 className="h-3 w-3" />
              {decomposition.subtasks.length} subtasks
            </span>
          )}
          <span>{new Date(createdAt).toLocaleTimeString()}</span>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          {expanded ? "Hide" : "Show"} details
        </button>

        {expanded && (
          <div className="space-y-3 pt-1 border-t border-border">
            <div className="grid grid-cols-2 gap-2 pt-2 sm:grid-cols-4">
              {(["rule", "semantic", "bandit", "combined"] as const).map((key) => (
                <div key={key} className="text-center">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{key}</p>
                  <p className="font-mono text-sm tabular-nums text-foreground">
                    {scores[key] !== null && scores[key] !== undefined ? `${(scores[key]! * 100).toFixed(0)}%` : "—"}
                  </p>
                </div>
              ))}
            </div>

            {(task_profile?.signals.length || complexity?.signals.length) && (
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Signals</p>
                <div className="flex flex-wrap gap-1.5">
                  {[...(task_profile?.signals ?? []), ...(complexity?.signals ?? [])].map((signal, index) => (
                    <Badge key={`${signal}-${index}`} variant="outline" className="text-[10px] font-mono">
                      {signal}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {model_assignment && (
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Advisory Model</p>
                <p className="text-xs text-muted-foreground">
                  {model_assignment.provider} · {model_assignment.model_id}
                  {model_assignment.reasoning_level ? ` · reasoning ${model_assignment.reasoning_level}` : ""}
                </p>
                <p className="text-xs text-muted-foreground">{model_assignment.rationale}</p>
              </div>
            )}

            {decomposition?.multi_step && decomposition.subtasks.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Task Breakdown</p>
                {decomposition.subtasks.map((subtask) => (
                  <div key={subtask} className="text-xs text-muted-foreground">
                    {subtask}
                  </div>
                ))}
              </div>
            )}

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
