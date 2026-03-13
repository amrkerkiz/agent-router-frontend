import { useQuery } from "@tanstack/react-query";
import type { Agent } from "@/types/api";
import { mockAgents } from "@/mocks/agents";

const fetchAgents = async (): Promise<Agent[]> => {
  await new Promise((r) => setTimeout(r, 400));
  return mockAgents;
};

export function useAgents() {
  return useQuery({ queryKey: ["agents"], queryFn: fetchAgents });
}
