import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

const steps = [
  { label: "Task Input", desc: "User submits a natural-language task" },
  { label: "Complexity Analysis", desc: "Embedding + heuristic scoring (0–1)" },
  { label: "Model Selection", desc: "Route to optimal model tier by cost/capability" },
  { label: "Result", desc: "Response from the cheapest sufficient model" },
];

export function ProductOverview() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">What This Router Does</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Routes AI tasks to the right model based on complexity — saving cost on simple tasks,
          ensuring quality on complex ones. Multi-step tasks are decomposed so each sub-task
          gets the cheapest model that can handle it.
        </p>

        {/* Flow diagram */}
        <div className="flex items-center justify-between gap-1 py-4 overflow-x-auto">
          {steps.map((step, i) => (
            <div key={step.label} className="flex items-center gap-1 min-w-0">
              <div className="rounded-lg border border-border bg-muted/50 px-3 py-2 text-center min-w-[120px]">
                <p className="text-xs font-semibold text-foreground">{step.label}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{step.desc}</p>
              </div>
              {i < steps.length - 1 && (
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 pt-2">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">~60%</p>
            <p className="text-xs text-muted-foreground">Cost reduction vs. always using largest model</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">4</p>
            <p className="text-xs text-muted-foreground">Model tiers (low → critical)</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">&lt;30ms</p>
            <p className="text-xs text-muted-foreground">Routing decision latency</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
