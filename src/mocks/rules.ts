import type { RoutingRule } from "@/types/api";

export const mockRules: RoutingRule[] = [
  { id: "r-001", rule_type: "keyword_match", effect: "exclusive", agent_id: "compliance-agent", pattern: "GDPR", priority: 100 },
  { id: "r-002", rule_type: "keyword_match", effect: "exclusive", agent_id: "compliance-agent", pattern: "data privacy", priority: 95 },
  { id: "r-003", rule_type: "regex_match", effect: "exclusive", agent_id: "tech-support", pattern: "error\\s+\\d{3}", priority: 90 },
  { id: "r-004", rule_type: "regex_match", effect: "prepend", agent_id: "tech-support", pattern: "bug|crash|broken", priority: 80 },
  { id: "r-005", rule_type: "tag_any", effect: "prepend", agent_id: "billing-agent", pattern: "billing,payments", priority: 70 },
  { id: "r-006", rule_type: "tag_any", effect: "prepend", agent_id: "sales-agent", pattern: "sales,pricing", priority: 65 },
  { id: "r-007", rule_type: "metadata_equals", effect: "exclusive", agent_id: "onboarding-agent", pattern: "user_type=new", priority: 85 },
  { id: "r-008", rule_type: "always", effect: "prepend", agent_id: "general-agent", pattern: null, priority: 1 },
];
