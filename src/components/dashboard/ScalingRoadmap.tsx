import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSimulations } from "@/hooks/useSimulations";
import { Skeleton } from "@/components/ui/skeleton";
import type { ScalingStatus } from "@/types/api";

const statusStyles: Record<ScalingStatus, string> = {
  Stable: "border-l-status-healthy bg-status-healthy/5",
  "Near Limit": "border-l-status-warning bg-status-warning/5",
  Bottleneck: "border-l-status-critical bg-status-critical/5",
  Scaled: "border-l-status-info bg-status-info/5",
  Planned: "border-l-status-planned bg-status-planned/5",
  "Needs Refresh": "border-l-status-warning bg-status-warning/5",
};

const badgeStyles: Record<ScalingStatus, string> = {
  Stable: "bg-status-healthy/15 text-status-healthy border-status-healthy/30",
  "Near Limit": "bg-status-warning/15 text-status-warning border-status-warning/30",
  Bottleneck: "bg-status-critical/15 text-status-critical border-status-critical/30",
  Scaled: "bg-status-info/15 text-status-info border-status-info/30",
  Planned: "bg-status-planned/15 text-status-planned border-status-planned/30",
  "Needs Refresh": "bg-status-warning/15 text-status-warning border-status-warning/30",
};

export function ScalingRoadmap() {
  const { data, isLoading } = useSimulations();

  if (isLoading || !data) {
    return (
      <section className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Scaling Coverage</h2>
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Scaling Coverage</h2>
      <div className="space-y-2">
        {data.scalingAreas.map((area) => (
          <Card key={area.name} className={`border-l-4 ${statusStyles[area.status]}`}>
            <CardContent className="p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{area.name}</span>
                    <Badge variant="outline" className={badgeStyles[area.status]}>
                      {area.status}
                    </Badge>
                    {area.confidence === null ? (
                      <span className="text-xs text-muted-foreground">Pending current run</span>
                    ) : (
                      <span className="text-xs text-muted-foreground font-mono">
                        {Math.round(area.confidence * 100)}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{area.evidence}</p>
                </div>
                <div className="shrink-0 sm:text-right">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Action</span>
                  <p className="text-xs text-foreground max-w-[200px]">{area.nextAction}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
