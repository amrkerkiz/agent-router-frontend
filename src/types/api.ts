// Agent Router API types matching the current backend schemas.

export type RoutingStrategy =
  | "combined"
  | "semantic_only"
  | "bandit_only"
  | "rule_exclusive"
  | "rule_prepend"
  | "cache_hit";
export type RuleType = "keyword_match" | "regex_match" | "metadata_equals" | "tag_any" | "always";
export type RuleEffect = "exclusive" | "prepend";
export type OutcomeEnum = "success" | "failure" | "escalated" | "skipped";
export type ComponentStatus = "ok" | "starting" | "error";

// Legacy route fixture types used by local fallback data.
export type ComplexityTier = "low" | "medium" | "high" | "critical";

export interface ModelAssignment {
  model_id: string;
  model_name: string;
  tier: ComplexityTier;
  cost_per_1k_tokens: number;
}

export interface SubTask {
  description: string;
  complexity_tier: ComplexityTier;
  assigned_model: ModelAssignment;
  estimated_tokens: number;
}

// GET /healthz
export interface HealthResponse {
  status: "alive";
}

// GET /readyz
export interface ReadinessResponse {
  status: ComponentStatus;
  components: {
    embedding: { provider: "mock" | "onnx_local" | "unknown"; status: ComponentStatus };
    database: { backend: string; status: ComponentStatus };
    cache: { backend: string; status: ComponentStatus };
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
  scores?: RoutingScores | null;
}

export type TaskFamily = "general" | "reasoning" | "coding";
export type HybridComplexityTier = "simple" | "standard" | "complex" | "expert";
export type ReasoningLevel = "low" | "medium" | "high";
export type ModelProvider = "anthropic" | "openai";

export interface TaskProfile {
  family: TaskFamily;
  signals: string[];
}

export interface ComplexityAssessment {
  score: number;
  tier: HybridComplexityTier;
  signals: string[];
}

export interface AdvisoryModelAssignment {
  model_id: string;
  provider: ModelProvider;
  reasoning_level: ReasoningLevel | null;
  advisory: boolean;
  rationale: string;
  task_family: TaskFamily;
}

export interface TaskDecomposition {
  multi_step: boolean;
  subtasks: string[];
}

export interface RouteResponse {
  request_id: string;
  routing_strategy: RoutingStrategy;
  cache_hit: boolean;
  primary: RoutingCandidate;
  alternatives: RoutingCandidate[];
  task_profile?: TaskProfile;
  complexity?: ComplexityAssessment;
  model_assignment?: AdvisoryModelAssignment;
  decomposition?: TaskDecomposition;
  // Backward-compatible legacy fields still tolerated by the frontend.
  complexity_score?: number;
  complexity_tier?: ComplexityTier;
  assigned_model?: ModelAssignment;
  sub_tasks?: SubTask[];
  estimated_cost_usd?: number;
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

export interface RouteHistoryEntry extends RouteResponse {
  task: string;
  createdAt: string;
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

// GET /dashboard/summary
export interface DashboardSummaryResponse {
  service_status: "alive" | "starting" | "degraded";
  liveness_status: "alive";
  readiness_status: ComponentStatus;
  components: ReadinessResponse["components"];
  embed_provider: string;
  throughput: {
    routes_last_minute: number;
    routes_last_five_minutes: number;
  };
  latency_ms: {
    avg: number | null;
    p95: number | null;
  };
  cache: {
    route_cache_hit_rate: number | null;
    route_cache_hits_total: number;
    route_cache_lookups_total: number;
  };
  feedback_queue_depth: number;
  most_common_routing_strategy: RoutingStrategy | null;
  top_advisory_model: string | null;
  last_updated: string;
}

// GET /dashboard/activity
export interface DashboardActivityAlternative {
  agent_id: string;
  agent_name: string;
  confidence: number;
  rank: number;
}

export interface DashboardActivityItem {
  request_id: string;
  task_preview: string;
  chosen_agent_id: string;
  chosen_agent_name: string;
  confidence: number;
  routing_strategy: RoutingStrategy;
  task_family: TaskFamily | null;
  complexity_tier: HybridComplexityTier | null;
  complexity_score: number | null;
  assigned_model: string | null;
  assigned_provider: ModelProvider | null;
  assigned_reasoning_level: ReasoningLevel | null;
  created_at: string;
  alternatives: DashboardActivityAlternative[];
}

export interface DashboardActivityResponse {
  total: number;
  items: DashboardActivityItem[];
}

// GET /dashboard/scaling
export interface ScalingEvidenceItem {
  id: string;
  title: string;
  status: "ok" | "partial" | "stale" | "missing";
  source_file: string;
  timestamp: string | null;
  stale: boolean;
  interpretation: string;
  summary: Record<string, unknown>;
}

export interface ScalingEvidenceResponse {
  status: "ok" | "partial" | "stale" | "missing";
  last_updated: string;
  items: ScalingEvidenceItem[];
}

// Dashboard-specific view models used by the existing components.
export type ScalingStatus = "Stable" | "Near Limit" | "Bottleneck" | "Scaled" | "Planned" | "Needs Refresh";

export interface ScalingArea {
  name: string;
  status: ScalingStatus;
  confidence: number | null;
  evidence: string;
  nextAction: string;
}

export interface SimulationStage1 {
  name: string;
  status: ScalingEvidenceItem["status"];
  passed: boolean;
  hasCurrentEvidence: boolean;
  stageName: string;
  rpsAchieved: number;
  httpP95Ms: number;
  routeP95Ms: number;
  maxQueueDepth: number;
  latencies: { label: string; value: number }[];
}

export interface SimulationStage2 {
  name: string;
  status: ScalingEvidenceItem["status"];
  passed: boolean;
  hasCurrentEvidence: boolean;
  singleCacheHitRate: number;
  multiWorkerHitRate: number;
  singleCacheMissRate: number;
  multiWorkerMissRate: number;
  missRateRatio: number;
}

export interface PrometheusKPIs {
  throughputRps: number;
  throughputLabel: string;
  p50LatencyMs: number;
  p95LatencyMs: number;
  cacheHitRate: number;
  feedbackQueueDepth: number;
  dominantStrategy: RoutingStrategy;
  topAdvisoryModel: string | null;
}

// Scaling playbook types
export interface ScalingStage {
  stage: number;
  name: string;
  dau: string;
  rps: string;
  constraint: string;
  architectureResponse: string;
  measuredResult: string;
  littleLaw: {
    lambda: number;
    w_ms: number;
    l: number;
    workers: number;
    explanation: string;
  };
  status: "measured" | "projected" | "theoretical";
}
