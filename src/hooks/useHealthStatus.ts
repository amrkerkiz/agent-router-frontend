import { useQuery } from "@tanstack/react-query";
import { fetchHealth } from "@/lib/api";

export function useHealthStatus() {
  return useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
    refetchInterval: 5000,
  });
}
