

# Restructure for Hackathon: Complexity-Based Model Routing

## What Needs to Change

The current app frames routing as "which specialist agent handles this task" (billing, compliance, etc.). The actual product is about **complexity-based model routing** — routing tasks to cheaper/smaller models vs expensive/larger models based on task complexity, and decomposing multi-agent workflows where sub-tasks get different model tiers.

The stats/dashboard page needs a **Scaling Playbook** narrative (500 DAU to 50M DAU) with staged constraints, Little's Law math, and architecture responses — aimed at judges with varying technical backgrounds.

## Changes

### 1. Reframe Home Page — Complexity Router Demo

**`src/pages/Home.tsx`** — Restructure the hero copy and layout:
- Title: "Intelligent Task Router" or "Adaptive Complexity Router"
- Subtitle explaining the two use cases: (1) single-task complexity assessment routes to appropriate model tier, (2) multi-step tasks get decomposed and each sub-task is routed to the right model tier
- Keep the prompt input but update suggestion chips to reflect complexity scenarios ("Summarize this paragraph", "Build a full-stack app with auth and payments", "Translate this sentence to French", "Analyze quarterly financials and generate strategic recommendations")

**`src/components/home/RoutingResultCard.tsx`** — Redesign to show:
- **Complexity tier** (e.g., "Low → GPT-4o-mini", "High → Claude 3.5 Sonnet") as the primary visual
- Complexity score (0-1) with a color-coded bar (green=low/cheap, amber=medium, red=high/expensive)
- Cost estimate per request
- For multi-step tasks: show sub-task decomposition with each sub-task's model assignment
- Keep the expandable details for scores breakdown

**`src/types/api.ts`** — Add new types:
- `ComplexityTier`: "low" | "medium" | "high" | "critical"
- `ModelAssignment`: { model_id, model_name, tier, cost_per_1k_tokens }
- `SubTask`: { description, complexity_tier, assigned_model, estimated_tokens }
- Extend `RouteResponse` or create `ComplexityRouteResponse` with complexity_score, assigned_model, sub_tasks (optional), estimated_cost_usd

**`src/hooks/useRouteTask.ts`** — Update mock logic to analyze input length/keywords and return complexity-based routing (short simple queries → small model, long multi-part queries → large model, multi-step requests → decomposed sub-tasks)

**`src/mocks/routing.ts`** — Replace agent-based mocks with complexity-based mocks showing model tier assignments

### 2. Restructure Dashboard as Scaling Playbook (`/scaling`)

**`src/pages/Dashboard.tsx`** — Rename route to `/scaling`, reorganize into a narrative structure for judges:

**New section order:**
1. **Product Overview** — What this router does (for non-technical judges). 2-3 sentence value prop + architecture diagram (static SVG/component)
2. **Scaling Stages** — NEW: The 500 DAU → 50M DAU storyline as staged cards
3. **Live Metrics** — Current StatusHero (keep as-is)
4. **Simulation Results** — Current SimulationPanel (keep as-is)  
5. **Scaling Coverage** — Current ScalingRoadmap (keep as-is)
6. **Architecture Deep-Dive** — Current RoutingActivityPanel + AgentRuleSnapshot (keep, rename)

**New component: `src/components/dashboard/ScalingStages.tsx`**
A vertical timeline showing 4-5 scaling stages, each as a card:

| Stage | DAU | RPS | Key Constraint | Architecture Response | Measured Result |
|-------|-----|-----|----------------|----------------------|-----------------|
| 1 - Prototype | 500 | ~5 | Single SQLite, 1 worker | Monolith, in-process embedding | p99 < 50ms, WAL < 5MB |
| 2 - Early Growth | 5K | ~50 | SQLite write contention | WAL mode, read replicas, embedding cache | p99 < 80ms, cache hit 82% |
| 3 - Product-Market Fit | 50K | ~500 | Single-node ceiling | Postgres migration, Redis cache, 4 workers | p99 < 100ms, horizontal ready |
| 4 - Scale | 500K | ~5000 | Worker coordination, cache coherence | Distributed cache, queue backpressure, bandit cold-start | Projected via Little's Law |
| 5 - Hypergrowth | 50M | ~50K | Global latency, model cost | Edge routing, tiered model pools, cost-aware scheduling | Theoretical architecture |

Each stage card shows:
- Little's Law calculation: L = λ × W (e.g., "At 500 RPS with 20ms avg latency → 10 concurrent requests → 2 workers sufficient")
- What changed architecturally
- Evidence from simulations (link to simulation data where applicable)

**New component: `src/components/dashboard/ProductOverview.tsx`**
- Non-technical summary: "Routes AI tasks to the right model based on complexity — saving cost on simple tasks, ensuring quality on complex ones"
- Simple visual: task → complexity analysis → model selection → result
- Key stats: "X% cost reduction vs always using largest model"

### 3. Update Navigation

**Both headers** — Update nav links:
- Home: "Demo" or "Try It"
- Dashboard: "Scaling Playbook" at `/scaling`

### 4. Update Mock Data

**`src/mocks/simulations.ts`** — Add scaling stage data with Little's Law calculations
**`src/mocks/routing.ts`** — Replace with complexity-tier-based responses showing model assignments and cost estimates

## File Summary

| Action | File |
|--------|------|
| New | `src/components/dashboard/ScalingStages.tsx` |
| New | `src/components/dashboard/ProductOverview.tsx` |
| New | `src/mocks/scaling.ts` |
| Edit | `src/types/api.ts` — add complexity/model types |
| Edit | `src/pages/Home.tsx` — new copy, layout |
| Edit | `src/pages/Dashboard.tsx` — add new sections, reorder |
| Edit | `src/components/home/RoutingResultCard.tsx` — complexity-first display |
| Edit | `src/components/home/PromptInput.tsx` — new suggestion chips |
| Edit | `src/hooks/useRouteTask.ts` — complexity-based mock logic |
| Edit | `src/mocks/routing.ts` — complexity-based mock data |
| Edit | `src/mocks/simulations.ts` — add scaling stage data |
| Edit | `src/components/home/HomeHeader.tsx` — update nav |
| Edit | `src/components/dashboard/DashboardHeader.tsx` — update nav |
| Edit | `src/App.tsx` — rename `/stats` to `/scaling` |

