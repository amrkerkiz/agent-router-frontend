

# Agent Router Dashboard — Implementation Plan

Using shadcn/ui components and Recharts (via shadcn chart components). All data from TanStack Query hooks with mock data matching the uploaded API schemas.

---

## Task Breakdown (build order)

### 1. Types & Enums (`src/types/api.ts`)
TypeScript interfaces matching the API schemas exactly:
- `HealthResponse`, `ReadinessResponse`
- `RouteRequest`, `RouteResponse`, `RoutingCandidate`
- `FeedbackRequest`, `FeedbackResponse`
- `Agent`, `RoutingRule`
- Enums: `RoutingStrategy`, `RuleType`, `RuleEffect`, `OutcomeEnum`

### 2. Mock Data (`src/mocks/`)
- `health.ts` — health/readiness responses
- `agents.ts` — 6-8 sample agents with tags/anchor phrases
- `routing.ts` — 15-20 sample route responses with varied strategies
- `rules.ts` — 8-10 rules across all rule types
- `simulations.ts` — Stage 1 (SQLite stress) and Stage 2 (cache isolation) results

### 3. Query Hooks (`src/hooks/`)
Each returns mock data with simulated delay (`new Promise` + `setTimeout`):
- `useHealthStatus()` — refetchInterval: 5s
- `useReadiness()` — refetchInterval: 5s
- `useAgents()` — standard cache
- `useRoutingActivity(filters?)` — filterable by strategy/agent
- `useRoutingRules()` — standard cache
- `useSimulations()` — manual refetch only

### 4. Dashboard Page (`src/pages/Dashboard.tsx`)
Single scrollable page composing 5 sections. Sticky header with service name + refresh indicator.

### 5. Section Components

**Section 1 — Live Router Status** (`src/components/dashboard/StatusHero.tsx`)
- shadcn `Badge` for status pill (Alive/Degraded/Down)
- shadcn `Card` grid for KPIs: throughput, p50/p95 latency, cache hit %, dominant strategy
- Green/amber/red theming based on status

**Section 2 — Scaling Simulations** (`src/components/dashboard/SimulationPanel.tsx`)
- Two shadcn `Collapsible` cards (Stage 1 & 2)
- shadcn `ChartContainer` + Recharts `BarChart` for latency percentiles
- shadcn `ChartContainer` + Recharts `BarChart` for cache hit/miss comparison
- Pass/fail `Badge`, "Re-run" `Button`

**Section 3 — Scaling Coverage** (`src/components/dashboard/ScalingRoadmap.tsx`)
- 7 shadcn `Card` items in a vertical list
- Status `Badge` per area (Stable/Near Limit/Bottleneck/Scaled/Planned)
- Color-coded left border via Tailwind `border-l-4`

**Section 4 — Routing Activity** (`src/components/dashboard/RoutingActivityPanel.tsx`)
- shadcn `ChartContainer` + Recharts `PieChart` for strategy distribution
- shadcn `ChartContainer` + Recharts `BarChart` for top agents
- shadcn `Table` for recent routing events with `Select` filters (by strategy, by agent)
- Summary stat cards

**Section 5 — Agent & Rule Snapshot** (`src/components/dashboard/AgentRuleSnapshot.tsx`)
- Two-column layout using shadcn `Card`
- Left: agent list with `Badge` tags
- Right: rules grouped by type in `Accordion`

### 6. Dashboard Header (`src/components/dashboard/DashboardHeader.tsx`)
- Sticky top bar with title, readiness indicators, last-refresh timestamp
- Manual "Refresh All" button

---

## Visual Approach
- shadcn default theme (slate base) with status color overrides via Tailwind: `text-green-500`, `text-amber-500`, `text-red-500`
- All charts use shadcn's `ChartContainer`/`ChartTooltip` wrappers
- Control-room feel via tight card grid, monospace numbers (`font-mono tabular-nums`), subtle borders

## File Structure
```text
src/
  types/api.ts
  mocks/health.ts, agents.ts, routing.ts, rules.ts, simulations.ts
  hooks/useHealthStatus.ts, useReadiness.ts, useAgents.ts,
        useRoutingActivity.ts, useRoutingRules.ts, useSimulations.ts
  components/dashboard/
    DashboardHeader.tsx
    StatusHero.tsx
    SimulationPanel.tsx
    ScalingRoadmap.tsx
    RoutingActivityPanel.tsx
    AgentRuleSnapshot.tsx
  pages/Dashboard.tsx
```

