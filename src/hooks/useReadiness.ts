import { useQuery } from "@tanstack/react-query";
import { fetchReadiness } from "@/lib/api";

export function useReadiness() {
  return useQuery({
    queryKey: ["readiness"],
    queryFn: fetchReadiness,
    refetchInterval: 5000,
  });
}
