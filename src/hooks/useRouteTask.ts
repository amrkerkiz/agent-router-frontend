import { useMutation, useQueryClient } from "@tanstack/react-query";
import { routeTask as postRouteTask } from "@/lib/api";
import { saveRouteHistoryEntry } from "@/lib/routing-history";
import type { RouteHistoryEntry } from "@/types/api";

async function routeTask(task: string): Promise<RouteHistoryEntry> {
  const response = await postRouteTask({
    task,
    options: { top_k: 3 },
  });

  return {
    ...response,
    task,
    createdAt: new Date().toISOString(),
  };
}

export function useRouteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: routeTask,
    onSuccess: (result) => {
      saveRouteHistoryEntry(result);
      void queryClient.invalidateQueries({ queryKey: ["routingActivity"] });
      void queryClient.invalidateQueries({ queryKey: ["kpis"] });
    },
  });
}
