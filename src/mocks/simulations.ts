import type { SimulationStage1, SimulationStage2, ScalingArea } from "@/types/api";

export const mockStage1: SimulationStage1 = {
  name: "SQLite Stress Test",
  status: "ok",
  passed: true,
  runAt: "2025-01-15T14:32:00Z",
  rpsAchieved: 480,
  rpsTarget: 500,
  walSizeMb: 12.4,
  latencies: [
    { label: "p50", value: 8 },
    { label: "p95", value: 34 },
    { label: "p99", value: 87 },
    { label: "max", value: 210 },
  ],
};

export const mockStage2: SimulationStage2 = {
  name: "Cache Isolation Test",
  status: "ok",
  passed: true,
  runAt: "2025-01-15T14:45:00Z",
  singleCacheHitRate: 0.82,
  multiWorkerHitRate: 0.74,
  singleCacheMissRate: 0.18,
  multiWorkerMissRate: 0.26,
  missRateRatio: 1.44,
};

export const mockScalingAreas: ScalingArea[] = [
  { name: "Router Replicas", status: "Stable", confidence: 0.95, evidence: "2 replicas handling 142 RPS with headroom", nextAction: "Monitor; scale at 300 RPS" },
  { name: "Write Path (SQLite)", status: "Near Limit", confidence: 0.78, evidence: "WAL size 12MB at 480 RPS test, p99 at 87ms", nextAction: "Plan migration to Postgres at 600 RPS" },
  { name: "Embedding Cache", status: "Scaled", confidence: 0.9, evidence: "Multi-worker miss ratio 1.44x — within threshold", nextAction: "Switch to Redis for >4 workers" },
  { name: "Feedback Pipeline", status: "Stable", confidence: 0.88, evidence: "Queue depth steady at 4, processing <100ms", nextAction: "Add backpressure at depth >50" },
  { name: "Prometheus Metrics", status: "Stable", confidence: 0.92, evidence: "Scrape interval 15s, no lag", nextAction: "None needed" },
  { name: "Routing Engine", status: "Stable", confidence: 0.91, evidence: "Combined strategy p50 12ms", nextAction: "Profile bandit UCB at >20 agents" },
  { name: "Agent Hot-reload", status: "Planned", confidence: 0.6, evidence: "Currently requires restart for anchor re-embedding", nextAction: "Implement background re-indexing" },
];
