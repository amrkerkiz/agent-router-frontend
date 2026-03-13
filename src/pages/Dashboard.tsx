import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ProductOverview } from "@/components/dashboard/ProductOverview";
import { ScalingStages } from "@/components/dashboard/ScalingStages";
import { StatusHero } from "@/components/dashboard/StatusHero";
import { SimulationPanel } from "@/components/dashboard/SimulationPanel";
import { ScalingRoadmap } from "@/components/dashboard/ScalingRoadmap";
import { RoutingActivityPanel } from "@/components/dashboard/RoutingActivityPanel";
import { AgentRuleSnapshot } from "@/components/dashboard/AgentRuleSnapshot";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container py-6 space-y-8">
        <ProductOverview />
        <ScalingStages />
        <StatusHero />
        <SimulationPanel />
        <ScalingRoadmap />
        <RoutingActivityPanel />
        <AgentRuleSnapshot />
      </main>
    </div>
  );
}
