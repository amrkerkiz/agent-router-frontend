import { RoutingResultCard } from "./RoutingResultCard";
import type { RouteResponse } from "@/types/api";

interface RoutingResultsListProps {
  results: (RouteResponse & { task: string })[];
}

export function RoutingResultsList({ results }: RoutingResultsListProps) {
  if (results.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p className="text-sm">No routing decisions yet.</p>
        <p className="text-xs mt-1">Type a task above to see which model tier handles it — and why.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {results.map((r) => (
        <RoutingResultCard key={r.request_id} result={r} />
      ))}
    </div>
  );
}
