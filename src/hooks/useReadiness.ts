import { useQuery } from "@tanstack/react-query";
import type { ReadinessResponse } from "@/types/api";
import { mockReadiness } from "@/mocks/health";

const fetchReadiness = async (): Promise<ReadinessResponse> => {
  await new Promise((r) => setTimeout(r, 200));
  return mockReadiness;
};

export function useReadiness() {
  return useQuery({ queryKey: ["readiness"], queryFn: fetchReadiness, refetchInterval: 5000 });
}
