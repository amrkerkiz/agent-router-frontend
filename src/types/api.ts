// Agent Router API types matching backend schemas

export type RoutingStrategy = "combined" | "semantic_only" | "bandit_only" | "rule_exclusive" | "rule_prepend" | "cache_hit";
export type RuleType = "keyword_match" | "regex_match" | "metadata_equals" | "tag_any" | "always";
export type RuleEffect = "exclusive" | "prepend";
export type OutcomeEnum = "success" | "failure" | "escalated" | "skipped";

// GET /healthz
export interface HealthResponse {
  status: "alive";
}

// GET /readyz
export interface ReadinessResponse {
  status: "ok" | "starting";
  components: {
    embedding: { provider: "mock" | "onnx_local"; status: "ok" | "error" };
    database: { status: "ok" | "error" };
  };
}

// POST /route
export interface RouteContext {
  user_id?: string | null;
  session_id?: string | null;
  metadata?: Record<string, unknown> | null;
  tags?: string[];
}

export interface RouteOptions {
  top_k?: number;
  dry_run?: boolean;
}

export interface RouteRequest {
  task: string;
  context?: RouteContext;
  options?: RouteOptions;
}

export interface RoutingScores {
  rule: number | null;
  semantic: number | null;
  bandit: number | null;
  combined: number | null;
}

export interface RoutingCandidate {
  agent_id: string;
  agent_name: string;
  confidence: number;
  reasoning: string;
  scores: RoutingScores;
}

export interface RouteResponse {
  request_id: string;
  routing_strategy: RoutingStrategy;
  cache_hit: boolean;
  primary: RoutingCandidate;
  alternatives: RoutingCandidate[];
}

// POST /feedback
export interface FeedbackRequest {
  request_id: string;
  agent_id: string;
  outcome: OutcomeEnum;
  latency_ms?: number | null;
  quality_score?: number | null;
}

export interface FeedbackResponse {
  accepted: boolean;
  queued_for_processing: boolean;
  request_id: string;
}

// GET /agents
export interface Agent {
  agent_id: string;
  name: string;
  description: string;
  tags: string[];
  anchor_phrases: string[];
}

// GET /agents/rules
export interface RoutingRule {
  id: string;
  rule_type: RuleType;
  effect: RuleEffect;
  agent_id: string;
  pattern: string | null;
  priority: number;
}

// Dashboard-specific types (not from API, but for UI state)
export type ScalingStatus = "Stable" | "Near Limit" | "Bottleneck" | "Scaled" | "Planned";

export interface ScalingArea {
  name: string;
  status: ScalingStatus;
  confidence: number;
  evidence: string;
  nextAction: string;
}

export interface SimulationStage1 {
  name: "SQLite Stress Test";
  passed: boolean;
  runAt: string;
  rpsAchieved: number;
  rpsTarget: number;
  walSizeMb: number;
  latencies: { label: string; value: number }[];
}

export interface SimulationStage2 {
  name: "Cache Isolation Test";
  passed: boolean;
  runAt: string;
  singleCacheHitRate: number;
  multiWorkerHitRate: number;
  singleCacheMissRate: number;
  multiWorkerMissRate: number;
  missRateRatio: number;
}

export interface PrometheusKPIs {
  throughputRps: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  cacheHitRate: number;
  feedbackQueueDepth: number;
  dominantStrategy: RoutingStrategy;
}
