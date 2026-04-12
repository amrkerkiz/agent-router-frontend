import { useQuery } from "@tanstack/react-query";
import { fetchRoutingRules } from "@/lib/api";

export function useRoutingRules() {
  return useQuery({
    queryKey: ["routingRules"],
    queryFn: fetchRoutingRules,
    staleTime: 30_000,
  });
}
