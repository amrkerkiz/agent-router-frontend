import { useMutation } from "@tanstack/react-query";
import type { RouteResponse } from "@/types/api";
import { mockRouteResponses } from "@/mocks/routing";

const keywordAgentMap: Record<string, string> = {
  billing: "billing-agent",
  invoice: "billing-agent",
  payment: "billing-agent",
  subscribe: "billing-agent",
  bug: "tech-support",
  error: "tech-support",
  broken: "tech-support",
  api: "tech-support",
  setup: "onboarding-agent",
  started: "onboarding-agent",
  onboard: "onboarding-agent",
  price: "sales-agent",
  cost: "sales-agent",
  demo: "sales-agent",
  enterprise: "sales-agent",
  gdpr: "compliance-agent",
  privacy: "compliance-agent",
  security: "compliance-agent",
  compliance: "compliance-agent",
};

function pickResponse(task: string): RouteResponse {
  const lower = task.toLowerCase();
  const matchedAgent = Object.entries(keywordAgentMap).find(([kw]) =>
    lower.includes(kw)
  );

  if (matchedAgent) {
    const agentId = matchedAgent[1];
    const match = mockRouteResponses.find(
      (r) => r.primary.agent_id === agentId
    );
    if (match) {
      return {
        ...match,
        request_id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      };
    }
  }

  const idx = Math.floor(Math.random() * mockRouteResponses.length);
  return {
    ...mockRouteResponses[idx],
    request_id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  };
}

async function routeTask(task: string): Promise<RouteResponse & { task: string }> {
  const delay = 500 + Math.random() * 500;
  await new Promise((r) => setTimeout(r, delay));
  const response = pickResponse(task);
  return { ...response, task };
}

export function useRouteTask() {
  return useMutation({
    mutationFn: routeTask,
  });
}
