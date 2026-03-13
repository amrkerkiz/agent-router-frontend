import { useState, useCallback } from "react";
import { HomeHeader } from "@/components/home/HomeHeader";
import { PromptInput } from "@/components/home/PromptInput";
import { RoutingResultsList } from "@/components/home/RoutingResultsList";
import { useRouteTask } from "@/hooks/useRouteTask";
import type { RouteResponse } from "@/types/api";

type ResultWithTask = RouteResponse & { task: string };

export default function Home() {
  const [results, setResults] = useState<ResultWithTask[]>([]);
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
            Adaptive Complexity Router
          </h1>
          <p className="text-muted-foreground text-sm max-w-xl mx-auto">
            Route any task to the right model tier based on complexity. Simple tasks go to fast, cheap models.
            Complex multi-step tasks get decomposed and each sub-task is dispatched to the appropriate tier.
          </p>
        </div>
        <PromptInput onSubmit={handleSubmit} isLoading={mutation.isPending} />
      </section>

      <section className="container max-w-3xl pb-16">
        <RoutingResultsList results={results} />
      </section>
    </div>
  );
}
