import type { RouteHistoryEntry } from "@/types/api";

const STORAGE_KEY = "agent-router.route-history.v1";
const MAX_ENTRIES = 50;

function canUseStorage(): boolean {
  try {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
  } catch {
    return false;
  }
}

export function getRouteHistory(): RouteHistoryEntry[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as RouteHistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRouteHistoryEntry(entry: RouteHistoryEntry): RouteHistoryEntry[] {
  const nextEntries = [
    entry,
    ...getRouteHistory().filter((existingEntry) => existingEntry.request_id !== entry.request_id),
  ].slice(0, MAX_ENTRIES);

  if (canUseStorage()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextEntries));
    } catch {
      return nextEntries;
    }
  }

  return nextEntries;
}
