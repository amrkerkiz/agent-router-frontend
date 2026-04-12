import { useQuery } from "@tanstack/react-query";
import { fetchDashboardActivity } from "@/lib/api";
import { getRouteHistory } from "@/lib/routing-history";
import type { DashboardActivityItem, RouteHistoryEntry, RoutingStrategy } from "@/types/api";

interface Filters {
  strategy?: RoutingStrategy | "all";
  agentId?: string | "all";
}

function mapDashboardItem(item: DashboardActivityItem): RouteHistoryEntry {
  return {
    request_id: item.request_id,
    task: item.task_preview,
    createdAt: item.created_at,
    routing_strategy: item.routing_strategy,
    cache_hit: item.routing_strategy === "cache_hit",
    primary: {
      agent_id: item.chosen_agent_id,
      agent_name: item.chosen_agent_name,
      confidence: item.confidence,
      reasoning: item.assigned_model
        ? `Advisory model: ${item.assigned_model}${item.assigned_reasoning_level ? ` (${item.assigned_reasoning_level})` : ""}.`
        : "Recent routed task.",
      scores: null,
    },
    alternatives: item.alternatives.map((alternative) => ({
      agent_id: alternative.agent_id,
      agent_name: alternative.agent_name,
      confidence: alternative.confidence,
      reasoning: `Alternative rank ${alternative.rank}.`,
      scores: null,
    })),
    task_profile: item.task_family
      ? {
          family: item.task_family,
          signals: [],
        }
      : undefined,
    complexity:
      item.complexity_tier && item.complexity_score !== null
        ? {
            tier: item.complexity_tier,
            score: item.complexity_score,
            signals: [],
          }
        : undefined,
    model_assignment:
      item.assigned_model && item.assigned_provider
        ? {
            model_id: item.assigned_model,
            provider: item.assigned_provider,
            reasoning_level: item.assigned_reasoning_level,
            advisory: true,
            rationale: "Dashboard activity snapshot.",
            task_family: item.task_family ?? "general",
          }
        : undefined,
    decomposition: {
      multi_step: false,
      subtasks: [],
    },
  };
}

const fetchRoutingActivity = async (filters?: Filters): Promise<RouteHistoryEntry[]> => {
  let results: RouteHistoryEntry[];

  try {
    const activity = await fetchDashboardActivity(25);
    results = activity.items.map(mapDashboardItem);
  } catch {
    results = getRouteHistory();
  }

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
    staleTime: 1000,
  });
}
