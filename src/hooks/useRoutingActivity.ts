import { useQuery } from "@tanstack/react-query";
import type { RouteResponse, RoutingStrategy } from "@/types/api";
import { mockRouteResponses } from "@/mocks/routing";

interface Filters {
  strategy?: RoutingStrategy | "all";
  agentId?: string | "all";
}

const fetchRoutingActivity = async (filters?: Filters): Promise<RouteResponse[]> => {
  await new Promise((r) => setTimeout(r, 350));
  let results = [...mockRouteResponses];
  if (filters?.strategy && filters.strategy !== "all") {
    results = results.filter((r) => r.routing_strategy === filters.strategy);
  }
  if (filters?.agentId && filters.agentId !== "all") {
    results = results.filter((r) => r.primary.agent_id === filters.agentId);
  }
  return results;
};

export function useRoutingActivity(filters?: Filters) {
  return useQuery({
    queryKey: ["routingActivity", filters],
    queryFn: () => fetchRoutingActivity(filters),
  });
}
