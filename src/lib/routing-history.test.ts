import { beforeEach, describe, expect, it } from "vitest";
import { getRouteHistory, saveRouteHistoryEntry } from "@/lib/routing-history";
import type { RouteHistoryEntry } from "@/types/api";

const baseEntry: RouteHistoryEntry = {
  request_id: "req-1",
  task: "Route this to the backend specialist",
  createdAt: "2026-03-13T12:00:00.000Z",
  routing_strategy: "combined",
  cache_hit: false,
  primary: {
    agent_id: "backend-specialist",
    agent_name: "Backend Specialist",
    confidence: 0.91,
    reasoning: "Strong semantic match.",
    scores: {
      rule: null,
      semantic: 0.88,
      bandit: 0.94,
      combined: 0.91,
    },
  },
  alternatives: [],
};

describe("routing history", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("stores and reads route history entries", () => {
    saveRouteHistoryEntry(baseEntry);

    expect(getRouteHistory()).toEqual([baseEntry]);
  });

  it("deduplicates existing request ids", () => {
    saveRouteHistoryEntry(baseEntry);
    saveRouteHistoryEntry({
      ...baseEntry,
      primary: {
        ...baseEntry.primary,
        confidence: 0.99,
      },
    });

    expect(getRouteHistory()).toHaveLength(1);
    expect(getRouteHistory()[0].primary.confidence).toBe(0.99);
  });
});
