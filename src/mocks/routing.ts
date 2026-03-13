import type { RouteResponse, ComplexityTier, ModelAssignment } from "@/types/api";

const models: Record<ComplexityTier, ModelAssignment> = {
  low: { model_id: "gpt-4o-mini", model_name: "GPT-4o Mini", tier: "low", cost_per_1k_tokens: 0.00015 },
  medium: { model_id: "gpt-4o", model_name: "GPT-4o", tier: "medium", cost_per_1k_tokens: 0.005 },
  high: { model_id: "claude-3-5-sonnet", model_name: "Claude 3.5 Sonnet", tier: "high", cost_per_1k_tokens: 0.015 },
  critical: { model_id: "claude-3-opus", model_name: "Claude 3 Opus", tier: "critical", cost_per_1k_tokens: 0.075 },
};

export { models };

export const mockRouteResponses: RouteResponse[] = [
  {
    request_id: "a1b2c3d4-0001",
    routing_strategy: "combined",
    cache_hit: false,
    complexity_score: 0.15,
    complexity_tier: "low",
    assigned_model: models.low,
    estimated_cost_usd: 0.00003,
    primary: { agent_id: "translator", agent_name: "Translation Agent", confidence: 0.95, reasoning: "Simple single-language translation — low complexity", scores: { rule: null, semantic: 0.93, bandit: 0.96, combined: 0.95 } },
    alternatives: [],
  },
  {
    request_id: "a1b2c3d4-0002",
    routing_strategy: "combined",
    cache_hit: false,
    complexity_score: 0.42,
    complexity_tier: "medium",
    assigned_model: models.medium,
    estimated_cost_usd: 0.0025,
    primary: { agent_id: "summarizer", agent_name: "Summarization Agent", confidence: 0.88, reasoning: "Document summarization requires context understanding", scores: { rule: null, semantic: 0.85, bandit: 0.91, combined: 0.88 } },
    alternatives: [
      { agent_id: "writer", agent_name: "Writing Agent", confidence: 0.45, reasoning: "Overlapping text generation capability", scores: { rule: null, semantic: 0.45, bandit: 0.45, combined: 0.45 } },
    ],
  },
  {
    request_id: "a1b2c3d4-0003",
    routing_strategy: "combined",
    cache_hit: false,
    complexity_score: 0.78,
    complexity_tier: "high",
    assigned_model: models.high,
    estimated_cost_usd: 0.045,
    primary: { agent_id: "analyst", agent_name: "Analysis Agent", confidence: 0.91, reasoning: "Multi-step financial analysis requires advanced reasoning", scores: { rule: null, semantic: 0.87, bandit: 0.94, combined: 0.91 } },
    alternatives: [
      { agent_id: "summarizer", agent_name: "Summarization Agent", confidence: 0.38, reasoning: "Can handle surface-level analysis", scores: { rule: null, semantic: 0.38, bandit: 0.38, combined: 0.38 } },
    ],
  },
  {
    request_id: "a1b2c3d4-0004",
    routing_strategy: "combined",
    cache_hit: false,
    complexity_score: 0.92,
    complexity_tier: "critical",
    assigned_model: models.critical,
    estimated_cost_usd: 0.15,
    primary: { agent_id: "architect", agent_name: "Architecture Agent", confidence: 0.94, reasoning: "Full-stack system design requires deep multi-domain expertise", scores: { rule: null, semantic: 0.9, bandit: 0.97, combined: 0.94 } },
    alternatives: [
      { agent_id: "coder", agent_name: "Code Agent", confidence: 0.52, reasoning: "Can handle implementation but not architecture", scores: { rule: null, semantic: 0.52, bandit: 0.52, combined: 0.52 } },
    ],
    sub_tasks: [
      { description: "Design database schema", complexity_tier: "high", assigned_model: models.high, estimated_tokens: 2000 },
      { description: "Set up authentication flow", complexity_tier: "medium", assigned_model: models.medium, estimated_tokens: 1500 },
      { description: "Generate boilerplate API routes", complexity_tier: "low", assigned_model: models.low, estimated_tokens: 800 },
      { description: "Architect system integration plan", complexity_tier: "critical", assigned_model: models.critical, estimated_tokens: 3000 },
    ],
  },
  {
    request_id: "a1b2c3d4-0005",
    routing_strategy: "cache_hit",
    cache_hit: true,
    complexity_score: 0.12,
    complexity_tier: "low",
    assigned_model: models.low,
    estimated_cost_usd: 0.00002,
    primary: { agent_id: "qa", agent_name: "Q&A Agent", confidence: 0.97, reasoning: "Simple factual lookup — cached result", scores: { rule: null, semantic: 0.97, bandit: null, combined: null } },
    alternatives: [],
  },
  {
    request_id: "a1b2c3d4-0006",
    routing_strategy: "combined",
    cache_hit: false,
    complexity_score: 0.55,
    complexity_tier: "medium",
    assigned_model: models.medium,
    estimated_cost_usd: 0.008,
    primary: { agent_id: "coder", agent_name: "Code Agent", confidence: 0.86, reasoning: "Code generation with moderate logic requirements", scores: { rule: null, semantic: 0.82, bandit: 0.9, combined: 0.86 } },
    alternatives: [],
  },
  {
    request_id: "a1b2c3d4-0007",
    routing_strategy: "combined",
    cache_hit: false,
    complexity_score: 0.85,
    complexity_tier: "high",
    assigned_model: models.high,
    estimated_cost_usd: 0.06,
    primary: { agent_id: "researcher", agent_name: "Research Agent", confidence: 0.89, reasoning: "Multi-source research synthesis requires advanced reasoning", scores: { rule: null, semantic: 0.86, bandit: 0.92, combined: 0.89 } },
    alternatives: [
      { agent_id: "analyst", agent_name: "Analysis Agent", confidence: 0.61, reasoning: "Overlapping analytical capability", scores: { rule: null, semantic: 0.61, bandit: 0.61, combined: 0.61 } },
    ],
    sub_tasks: [
      { description: "Gather and synthesize sources", complexity_tier: "high", assigned_model: models.high, estimated_tokens: 2500 },
      { description: "Format citations and references", complexity_tier: "low", assigned_model: models.low, estimated_tokens: 500 },
    ],
  },
  {
    request_id: "a1b2c3d4-0008",
    routing_strategy: "combined",
    cache_hit: false,
    complexity_score: 0.08,
    complexity_tier: "low",
    assigned_model: models.low,
    estimated_cost_usd: 0.00001,
    primary: { agent_id: "classifier", agent_name: "Classification Agent", confidence: 0.98, reasoning: "Simple sentiment classification", scores: { rule: null, semantic: 0.98, bandit: 0.98, combined: 0.98 } },
    alternatives: [],
  },
];

export const strategyDistribution = [
  { strategy: "combined" as const, count: 6 },
  { strategy: "cache_hit" as const, count: 1 },
  { strategy: "semantic_only" as const, count: 0 },
  { strategy: "bandit_only" as const, count: 0 },
  { strategy: "rule_exclusive" as const, count: 0 },
  { strategy: "rule_prepend" as const, count: 1 },
];

export const topAgents = (() => {
  const counts: Record<string, number> = {};
  mockRouteResponses.forEach((r) => {
    counts[r.primary.agent_name] = (counts[r.primary.agent_name] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
})();
