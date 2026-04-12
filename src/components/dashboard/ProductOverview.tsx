import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

const steps = [
  { label: "Task Input", desc: "User submits a natural-language task" },
  { label: "Rule Matching", desc: "Configured rules can force or prepend agent choices" },
  { label: "Semantic + Bandit", desc: "Embedding similarity blends with learned LinUCB scores" },
  { label: "Result", desc: "The API returns the chosen agent and alternatives" },
];

export function ProductOverview() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">What This Router Does</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Routes incoming tasks to the best agent using rules, semantic similarity, and a
          feedback-trained bandit. This dashboard reads from the running backend, so health,
          routing activity, and scaling evidence stay tied to the service you are testing.
        </p>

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

        <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">6</p>
            <p className="text-xs text-muted-foreground">Live backend endpoints powering this UI</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">3</p>
            <p className="text-xs text-muted-foreground">Routing signals: rules, semantics, bandit</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">Live</p>
            <p className="text-xs text-muted-foreground">Dashboard metrics from the backend</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
