import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { scalingStages } from "@/data/scalingStages";
import type { ScalingStage } from "@/types/api";

const statusStyles: Record<ScalingStage["status"], string> = {
  measured: "bg-status-healthy text-status-healthy-foreground",
  projected: "bg-status-warning text-status-warning-foreground",
  theoretical: "bg-status-planned text-status-planned-foreground",
};

const statusLabels: Record<ScalingStage["status"], string> = {
  measured: "Measured",
  projected: "Projected",
  theoretical: "Theoretical",
};

export function ScalingStages() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Scaling Playbook: 500 DAU → 50M DAU</CardTitle>
        <p className="text-sm text-muted-foreground">
          Staged constraints and architectural responses, anchored by Little's Law (L = λ × W).
        </p>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-0">
          <div className="absolute left-[19px] top-4 bottom-4 w-px bg-border" />

          {scalingStages.map((stage) => (
            <div key={stage.stage} className="relative pl-12 pb-8 last:pb-0">
              <div
                className={`absolute left-3 top-1 h-4 w-4 rounded-full border-2 border-background ${
                  stage.status === "measured"
                    ? "bg-status-healthy"
                    : stage.status === "projected"
                      ? "bg-status-warning"
                      : "bg-status-planned"
                }`}
              />

              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-foreground text-sm">
                    Stage {stage.stage}: {stage.name}
                  </span>
                  <Badge className={`text-[10px] px-1.5 py-0 ${statusStyles[stage.status]}`}>
                    {statusLabels[stage.status]}
                  </Badge>
                  <span className="text-xs text-muted-foreground font-mono">
                    {stage.dau} DAU · {stage.rps} RPS
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Constraint</p>
                    <p className="text-foreground">{stage.constraint}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Architecture Response</p>
                    <p className="text-foreground">{stage.architectureResponse}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Operational Posture</p>
                    <p className="text-foreground">{stage.measuredResult}</p>
                  </div>
                </div>

                <div className="rounded-md border border-border bg-muted/30 px-3 py-2">
                  <p className="text-[10px] tracking-wider text-muted-foreground mb-1">Little's Law: L = λ × W</p>
                  <p className="break-words text-xs font-mono text-foreground">
                    L = {stage.littleLaw.lambda} × {stage.littleLaw.w_ms}ms = {stage.littleLaw.l} concurrent →{" "}
                    {stage.littleLaw.workers} {stage.littleLaw.workers === 1 ? "worker" : "workers"}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1">{stage.littleLaw.explanation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
