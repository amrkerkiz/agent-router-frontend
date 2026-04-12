import type {
  Agent,
  DashboardActivityResponse,
  DashboardSummaryResponse,
  HealthResponse,
  ReadinessResponse,
  RouteRequest,
  RouteResponse,
  RoutingRule,
  ScalingEvidenceResponse,
} from "@/types/api";

const API_BASE_URL = (import.meta.env.VITE_AGENT_ROUTER_API_URL ?? "/api").replace(/\/$/, "");

function buildUrl(path: string): string {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function readError(response: Response): Promise<string> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const payload = (await response.json()) as { detail?: unknown };
    if (typeof payload.detail === "string") {
      return payload.detail;
    }
    if (Array.isArray(payload.detail)) {
      return payload.detail
        .map((item) => {
          if (item && typeof item === "object" && "msg" in item) {
            return String(item.msg);
          }
          return JSON.stringify(item);
        })
        .join("; ");
    }
    if (payload.detail !== undefined) {
      return JSON.stringify(payload.detail);
    }
  }

  const text = await response.text();
  return text || `Request failed with status ${response.status}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);

  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const response = await fetch(buildUrl(path), {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return (await response.json()) as T;
}

async function requestText(path: string): Promise<string> {
  const response = await fetch(buildUrl(path), {
    headers: { Accept: "text/plain" },
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return response.text();
}

export function fetchHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/healthz");
}

export function fetchReadiness(): Promise<ReadinessResponse> {
  return request<ReadinessResponse>("/readyz");
}

export function fetchAgents(): Promise<Agent[]> {
  return request<Agent[]>("/agents");
}

export function fetchRoutingRules(): Promise<RoutingRule[]> {
  return request<RoutingRule[]>("/agents/rules");
}

export function routeTask(payload: RouteRequest): Promise<RouteResponse> {
  return request<RouteResponse>("/route", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchMetricsText(): Promise<string> {
  return requestText("/metrics");
}

export function fetchDashboardSummary(): Promise<DashboardSummaryResponse> {
  return request<DashboardSummaryResponse>("/dashboard/summary");
}

export function fetchDashboardActivity(limit = 25): Promise<DashboardActivityResponse> {
  return request<DashboardActivityResponse>(`/dashboard/activity?limit=${limit}`);
}

export function fetchScalingEvidence(): Promise<ScalingEvidenceResponse> {
  return request<ScalingEvidenceResponse>("/dashboard/scaling");
}
