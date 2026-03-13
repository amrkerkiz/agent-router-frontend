import type { RouteResponse, RoutingStrategy } from "@/types/api";

const strategies: RoutingStrategy[] = ["combined", "semantic_only", "bandit_only", "rule_exclusive", "rule_prepend", "cache_hit"];

export const mockRouteResponses: RouteResponse[] = [
  {
    request_id: "a1b2c3d4-0001-4000-8000-000000000001",
    routing_strategy: "combined",
    cache_hit: false,
    primary: { agent_id: "billing-agent", agent_name: "Billing Agent", confidence: 0.92, reasoning: "Strong semantic match + bandit reward history", scores: { rule: null, semantic: 0.88, bandit: 0.95, combined: 0.92 } },
    alternatives: [
      { agent_id: "general-agent", agent_name: "General Assistant", confidence: 0.31, reasoning: "Fallback candidate", scores: { rule: null, semantic: 0.28, bandit: 0.35, combined: 0.31 } },
    ],
  },
  {
    request_id: "a1b2c3d4-0002-4000-8000-000000000002",
    routing_strategy: "rule_exclusive",
    cache_hit: false,
    primary: { agent_id: "compliance-agent", agent_name: "Compliance Agent", confidence: 1.0, reasoning: "Keyword rule: 'GDPR' matched", scores: { rule: 1.0, semantic: null, bandit: null, combined: null } },
    alternatives: [],
  },
  {
    request_id: "a1b2c3d4-0003-4000-8000-000000000003",
    routing_strategy: "cache_hit",
    cache_hit: true,
    primary: { agent_id: "tech-support", agent_name: "Technical Support", confidence: 0.87, reasoning: "Cached result for similar query", scores: { rule: null, semantic: 0.87, bandit: null, combined: null } },
    alternatives: [],
  },
  {
    request_id: "a1b2c3d4-0004-4000-8000-000000000004",
    routing_strategy: "semantic_only",
    cache_hit: false,
    primary: { agent_id: "onboarding-agent", agent_name: "Onboarding Agent", confidence: 0.79, reasoning: "High cosine similarity to anchor phrases", scores: { rule: null, semantic: 0.79, bandit: null, combined: null } },
    alternatives: [
      { agent_id: "general-agent", agent_name: "General Assistant", confidence: 0.45, reasoning: "Moderate semantic overlap", scores: { rule: null, semantic: 0.45, bandit: null, combined: null } },
      { agent_id: "tech-support", agent_name: "Technical Support", confidence: 0.38, reasoning: "Weak match on 'setup' terms", scores: { rule: null, semantic: 0.38, bandit: null, combined: null } },
    ],
  },
  {
    request_id: "a1b2c3d4-0005-4000-8000-000000000005",
    routing_strategy: "bandit_only",
    cache_hit: false,
    primary: { agent_id: "sales-agent", agent_name: "Sales Agent", confidence: 0.84, reasoning: "Highest UCB score from reward history", scores: { rule: null, semantic: null, bandit: 0.84, combined: null } },
    alternatives: [
      { agent_id: "billing-agent", agent_name: "Billing Agent", confidence: 0.61, reasoning: "Second-highest bandit score", scores: { rule: null, semantic: null, bandit: 0.61, combined: null } },
    ],
  },
  {
    request_id: "a1b2c3d4-0006-4000-8000-000000000006",
    routing_strategy: "combined",
    cache_hit: false,
    primary: { agent_id: "tech-support", agent_name: "Technical Support", confidence: 0.91, reasoning: "API error keywords + strong bandit signal", scores: { rule: null, semantic: 0.85, bandit: 0.96, combined: 0.91 } },
    alternatives: [
      { agent_id: "onboarding-agent", agent_name: "Onboarding Agent", confidence: 0.42, reasoning: "Moderate overlap with setup tasks", scores: { rule: null, semantic: 0.42, bandit: 0.41, combined: 0.42 } },
    ],
  },
  {
    request_id: "a1b2c3d4-0007-4000-8000-000000000007",
    routing_strategy: "rule_prepend",
    cache_hit: false,
    primary: { agent_id: "billing-agent", agent_name: "Billing Agent", confidence: 0.88, reasoning: "Tag rule boosted + semantic confirmation", scores: { rule: 0.7, semantic: 0.82, bandit: null, combined: 0.88 } },
    alternatives: [
      { agent_id: "sales-agent", agent_name: "Sales Agent", confidence: 0.55, reasoning: "Pricing overlap", scores: { rule: null, semantic: 0.55, bandit: null, combined: 0.55 } },
    ],
  },
  {
    request_id: "a1b2c3d4-0008-4000-8000-000000000008",
    routing_strategy: "combined",
    cache_hit: false,
    primary: { agent_id: "general-agent", agent_name: "General Assistant", confidence: 0.52, reasoning: "No strong specialist match, fallback preferred", scores: { rule: null, semantic: 0.48, bandit: 0.56, combined: 0.52 } },
    alternatives: [
      { agent_id: "tech-support", agent_name: "Technical Support", confidence: 0.47, reasoning: "Marginal match", scores: { rule: null, semantic: 0.47, bandit: 0.47, combined: 0.47 } },
    ],
  },
  {
    request_id: "a1b2c3d4-0009-4000-8000-000000000009",
    routing_strategy: "cache_hit",
    cache_hit: true,
    primary: { agent_id: "billing-agent", agent_name: "Billing Agent", confidence: 0.94, reasoning: "Exact cache match", scores: { rule: null, semantic: 0.94, bandit: null, combined: null } },
    alternatives: [],
  },
  {
    request_id: "a1b2c3d4-0010-4000-8000-000000000010",
    routing_strategy: "semantic_only",
    cache_hit: false,
    primary: { agent_id: "compliance-agent", agent_name: "Compliance Agent", confidence: 0.86, reasoning: "Strong embedding similarity to privacy anchors", scores: { rule: null, semantic: 0.86, bandit: null, combined: null } },
    alternatives: [
      { agent_id: "general-agent", agent_name: "General Assistant", confidence: 0.33, reasoning: "Weak fallback", scores: { rule: null, semantic: 0.33, bandit: null, combined: null } },
    ],
  },
  {
    request_id: "a1b2c3d4-0011-4000-8000-000000000011",
    routing_strategy: "combined",
    cache_hit: false,
    primary: { agent_id: "sales-agent", agent_name: "Sales Agent", confidence: 0.89, reasoning: "Pricing inquiry + strong bandit signal", scores: { rule: null, semantic: 0.83, bandit: 0.94, combined: 0.89 } },
    alternatives: [
      { agent_id: "billing-agent", agent_name: "Billing Agent", confidence: 0.62, reasoning: "Payment context overlap", scores: { rule: null, semantic: 0.6, bandit: 0.64, combined: 0.62 } },
    ],
  },
  {
    request_id: "a1b2c3d4-0012-4000-8000-000000000012",
    routing_strategy: "rule_exclusive",
    cache_hit: false,
    primary: { agent_id: "tech-support", agent_name: "Technical Support", confidence: 1.0, reasoning: "Regex rule: /error\\s+\\d{3}/ matched", scores: { rule: 1.0, semantic: null, bandit: null, combined: null } },
    alternatives: [],
  },
  {
    request_id: "a1b2c3d4-0013-4000-8000-000000000013",
    routing_strategy: "combined",
    cache_hit: false,
    primary: { agent_id: "onboarding-agent", agent_name: "Onboarding Agent", confidence: 0.76, reasoning: "Setup-related terminology detected", scores: { rule: null, semantic: 0.71, bandit: 0.81, combined: 0.76 } },
    alternatives: [
      { agent_id: "tech-support", agent_name: "Technical Support", confidence: 0.51, reasoning: "Configuration overlap", scores: { rule: null, semantic: 0.51, bandit: 0.51, combined: 0.51 } },
    ],
  },
  {
    request_id: "a1b2c3d4-0014-4000-8000-000000000014",
    routing_strategy: "bandit_only",
    cache_hit: false,
    primary: { agent_id: "tech-support", agent_name: "Technical Support", confidence: 0.78, reasoning: "Highest exploration bonus", scores: { rule: null, semantic: null, bandit: 0.78, combined: null } },
    alternatives: [
      { agent_id: "general-agent", agent_name: "General Assistant", confidence: 0.55, reasoning: "Exploration candidate", scores: { rule: null, semantic: null, bandit: 0.55, combined: null } },
    ],
  },
  {
    request_id: "a1b2c3d4-0015-4000-8000-000000000015",
    routing_strategy: "cache_hit",
    cache_hit: true,
    primary: { agent_id: "sales-agent", agent_name: "Sales Agent", confidence: 0.91, reasoning: "Cached pricing query", scores: { rule: null, semantic: 0.91, bandit: null, combined: null } },
    alternatives: [],
  },
];

export const strategyDistribution = strategies.map((s) => ({
  strategy: s,
  count: mockRouteResponses.filter((r) => r.routing_strategy === s).length,
}));

export const topAgents = (() => {
  const counts: Record<string, number> = {};
  mockRouteResponses.forEach((r) => {
    counts[r.primary.agent_name] = (counts[r.primary.agent_name] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
})();
