import { Link } from "react-router-dom";
import { RefreshCw, Play } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useReadiness } from "@/hooks/useReadiness";
import { useHealthStatus } from "@/hooks/useHealthStatus";

function formatBackendLabel(value: string): string {
  if (value === "mock") {
    return "local embedder";
  }
  return value.replace(/_/g, " ");
}

export function DashboardHeader() {
  const queryClient = useQueryClient();
  const { data: health } = useHealthStatus();
  const { data: readiness } = useReadiness();

  const handleRefreshAll = () => {
    queryClient.invalidateQueries();
  };

  const isAlive = health?.status === "alive";

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex min-h-14 flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center lg:gap-4">
          <Link to="/scaling" className="text-lg font-semibold tracking-tight text-foreground">
            Scaling Playbook
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={
                isAlive
                  ? "border-status-healthy bg-status-healthy/10 text-status-healthy"
                  : "border-status-critical bg-status-critical/10 text-status-critical"
              }
            >
              <span
                className={`mr-1.5 inline-block h-2 w-2 rounded-full ${isAlive ? "bg-status-healthy animate-pulse" : "bg-status-critical"}`}
              />
              {isAlive ? "Alive" : "Down"}
            </Badge>
            {readiness && (
              <>
                <Badge
                  variant="outline"
                  className={
                    readiness.components.embedding.status === "ok"
                      ? "border-status-healthy/50 text-status-healthy"
                      : "border-status-critical/50 text-status-critical"
                  }
                >
                  Embedding: {formatBackendLabel(readiness.components.embedding.provider)}
                </Badge>
                <Badge
                  variant="outline"
                  className={
                    readiness.components.database.status === "ok"
                      ? "border-status-healthy/50 text-status-healthy"
                      : "border-status-critical/50 text-status-critical"
                  }
                >
                  DB: {readiness.components.database.backend}
                </Badge>
                <Badge
                  variant="outline"
                  className={
                    readiness.components.cache.status === "ok"
                      ? "border-status-healthy/50 text-status-healthy"
                      : "border-status-critical/50 text-status-critical"
                  }
                >
                  Cache: {readiness.components.cache.backend}
                </Badge>
              </>
            )}
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:justify-end">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <Play className="h-4 w-4" />
            Try Router
          </Link>
          <span className="text-xs text-muted-foreground">Live backend data</span>
          <Button variant="outline" size="sm" onClick={handleRefreshAll}>
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Refresh
          </Button>
        </div>
      </div>
    </header>
  );
}
