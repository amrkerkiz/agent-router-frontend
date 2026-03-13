import { RefreshCw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useReadiness } from "@/hooks/useReadiness";
import { useHealthStatus } from "@/hooks/useHealthStatus";
import { useState } from "react";

export function DashboardHeader() {
  const queryClient = useQueryClient();
  const { data: health } = useHealthStatus();
  const { data: readiness } = useReadiness();
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const handleRefreshAll = () => {
    queryClient.invalidateQueries();
    setLastRefresh(new Date());
  };

  const isAlive = health?.status === "alive";
  const isReady = readiness?.status === "ok";

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold tracking-tight">Agent Router</h1>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={
                isAlive
                  ? "border-status-healthy bg-status-healthy/10 text-status-healthy"
                  : "border-status-critical bg-status-critical/10 text-status-critical"
              }
            >
              <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${isAlive ? "bg-status-healthy animate-pulse" : "bg-status-critical"}`} />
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
                  Embedding: {readiness.components.embedding.provider}
                </Badge>
                <Badge
                  variant="outline"
                  className={
                    readiness.components.database.status === "ok"
                      ? "border-status-healthy/50 text-status-healthy"
                      : "border-status-critical/50 text-status-critical"
                  }
                >
                  DB: {readiness.components.database.status}
                </Badge>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground font-mono">
            {lastRefresh.toLocaleTimeString()}
          </span>
          <Button variant="outline" size="sm" onClick={handleRefreshAll}>
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Refresh
          </Button>
        </div>
      </div>
    </header>
  );
}
