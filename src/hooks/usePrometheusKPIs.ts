import { useQuery } from "@tanstack/react-query";
import type { PrometheusKPIs } from "@/types/api";
import { mockKPIs } from "@/mocks/health";

const fetchKPIs = async (): Promise<PrometheusKPIs> => {
  await new Promise((r) => setTimeout(r, 300));
  // Add slight variance to simulate live data
  return {
    ...mockKPIs,
    throughputRps: mockKPIs.throughputRps + Math.floor(Math.random() * 20 - 10),
    feedbackQueueDepth: Math.max(0, mockKPIs.feedbackQueueDepth + Math.floor(Math.random() * 4 - 2)),
  };
};

export function usePrometheusKPIs() {
  return useQuery({ queryKey: ["kpis"], queryFn: fetchKPIs, refetchInterval: 10000 });
}
