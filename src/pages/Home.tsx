import { useState, useCallback } from "react";
import { HomeHeader } from "@/components/home/HomeHeader";
import { PromptInput } from "@/components/home/PromptInput";
import { RoutingResultsList } from "@/components/home/RoutingResultsList";
import { useRouteTask } from "@/hooks/useRouteTask";
import type { RouteHistoryEntry } from "@/types/api";

export default function Home() {
  const [results, setResults] = useState<RouteHistoryEntry[]>([]);
  const mutation = useRouteTask();

  const handleSubmit = useCallback(
    (task: string) => {
      mutation.mutate(task, {
        onSuccess: (data) => setResults((prev) => [data, ...prev]),
      });
    },
    [mutation]
  );

  return (
    <div className="min-h-screen bg-background">
      <HomeHeader />

      <section className="container max-w-3xl py-16 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Agent Router Demo
          </h1>
          <p className="text-muted-foreground text-sm max-w-xl mx-auto">
            Send a task to the live backend and inspect the chosen agent, routing strategy,
            confidence, score breakdown, and alternatives returned by the router.
          </p>
        </div>
        <PromptInput onSubmit={handleSubmit} isLoading={mutation.isPending} />
        {mutation.isError && (
          <p className="text-center text-sm text-status-critical">
            {mutation.error instanceof Error ? mutation.error.message : "Unable to reach the backend router."}
          </p>
        )}
      </section>

      <section className="container max-w-3xl pb-16">
        <RoutingResultsList results={results} />
      </section>
    </div>
  );
}
