import { useQuery } from "@tanstack/react-query";
import type { HealthResponse } from "@/types/api";
import { mockHealth } from "@/mocks/health";

const fetchHealth = async (): Promise<HealthResponse> => {
  await new Promise((r) => setTimeout(r, 200));
  return mockHealth;
};

export function useHealthStatus() {
  return useQuery({ queryKey: ["health"], queryFn: fetchHealth, refetchInterval: 5000 });
}
