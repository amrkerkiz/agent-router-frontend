import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useAgents } from "@/hooks/useAgents";
import { useRoutingRules } from "@/hooks/useRoutingRules";
import { Skeleton } from "@/components/ui/skeleton";
import type { RuleType } from "@/types/api";

const ruleTypeLabels: Record<RuleType, string> = {
  keyword_match: "Keyword Match",
  regex_match: "Regex Match",
  metadata_equals: "Metadata Equals",
  tag_any: "Tag Any",
  always: "Fallback",
};

const ruleEffectLabels = {
  exclusive: "Direct match",
  prepend: "Priority boost",
};

export function AgentRuleSnapshot() {
  const { data: agents, isLoading: agentsLoading } = useAgents();
  const { data: rules, isLoading: rulesLoading } = useRoutingRules();
  const visibleRules = (rules ?? []).filter(
    (rule) => !(rule.rule_type === "always" && rule.effect === "prepend"),
  );
  const hasAgents = Boolean(agents?.length);
  const hasRules = visibleRules.length > 0;

  if (agentsLoading || rulesLoading) {
    return (
      <section className="space-y-4">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Agent & Rule Snapshot</h2>
        <Skeleton className="h-48 w-full" />
      </section>
    );
  }

  const rulesByType = visibleRules.reduce<Record<string, typeof visibleRules>>((acc, rule) => {
    const key = rule.rule_type;
    if (!acc[key]) acc[key] = [];
    acc[key]!.push(rule);
    return acc;
  }, {});

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Agent & Rule Snapshot</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Agents */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Active Agents</CardTitle>
              <Badge variant="secondary" className="font-mono">{agents?.length ?? 0}</Badge>
            </div>
          </CardHeader>
          <CardContent className="max-h-[360px] overflow-y-auto space-y-3">
            {hasAgents ? (
              agents?.map((agent) => (
                <div key={agent.agent_id} className="border rounded-md p-3 space-y-1.5">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-medium text-sm">{agent.name}</span>
                    <span className="break-all text-[10px] font-mono text-muted-foreground">
                      {agent.agent_id}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{agent.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {agent.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0">{tag}</Badge>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                No agents registered yet.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Rules */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Routing Rules</CardTitle>
              <Badge variant="secondary" className="font-mono">{visibleRules.length}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {hasRules ? (
              <Accordion type="multiple" defaultValue={Object.keys(rulesByType)}>
                {Object.entries(rulesByType).map(([type, typeRules]) => (
                  <AccordionItem key={type} value={type}>
                    <AccordionTrigger className="text-sm py-2">
                      <div className="flex items-center gap-2">
                        {ruleTypeLabels[type as RuleType] ?? type}
                        <Badge variant="secondary" className="font-mono text-[10px]">{typeRules!.length}</Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2">
                        {typeRules!.map((rule) => (
                          <div
                            key={rule.id}
                            className="flex flex-col gap-2 text-xs border rounded px-2.5 py-1.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="outline" className={rule.effect === "exclusive" ? "border-status-critical/40 text-status-critical" : "border-status-info/40 text-status-info"}>
                                {ruleEffectLabels[rule.effect]}
                              </Badge>
                              <span className="break-all font-mono">{rule.pattern ?? "—"}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="break-all text-muted-foreground">→ {rule.agent_id}</span>
                              <span className="text-muted-foreground font-mono">P{rule.priority}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                No routing rules configured. The router will use semantic and bandit scoring until a
                keyword, regex, metadata, or tag policy is added.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
