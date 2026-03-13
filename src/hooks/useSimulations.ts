import { useQuery } from "@tanstack/react-query";
import type { SimulationStage1, SimulationStage2, ScalingArea } from "@/types/api";
import { mockStage1, mockStage2, mockScalingAreas } from "@/mocks/simulations";

interface SimulationData {
  stage1: SimulationStage1;
  stage2: SimulationStage2;
  scalingAreas: ScalingArea[];
}

const fetchSimulations = async (): Promise<SimulationData> => {
  await new Promise((r) => setTimeout(r, 500));
  return { stage1: mockStage1, stage2: mockStage2, scalingAreas: mockScalingAreas };
};

export function useSimulations() {
  return useQuery({
    queryKey: ["simulations"],
    queryFn: fetchSimulations,
    refetchOnWindowFocus: false,
  });
}
