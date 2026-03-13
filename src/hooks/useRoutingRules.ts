import { useQuery } from "@tanstack/react-query";
import type { RoutingRule } from "@/types/api";
import { mockRules } from "@/mocks/rules";

const fetchRules = async (): Promise<RoutingRule[]> => {
  await new Promise((r) => setTimeout(r, 300));
  return mockRules;
};

export function useRoutingRules() {
  return useQuery({ queryKey: ["routingRules"], queryFn: fetchRules });
}
