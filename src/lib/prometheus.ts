import type { PrometheusKPIs, RoutingStrategy } from "@/types/api";

interface MetricSample {
  labels: Record<string, string>;
  value: number;
}

type MetricMap = Record<string, MetricSample[]>;

interface ThroughputSnapshot {
  atMs: number;
  requestCount: number;
}

let previousSnapshot: ThroughputSnapshot | null = null;

function parseLabels(rawLabels: string | undefined): Record<string, string> {
  if (!rawLabels) {
    return {};
  }

  const labels: Record<string, string> = {};
  const pattern = /(\w+)="((?:\\.|[^"])*)"/g;
  let match: RegExpExecArray | null = pattern.exec(rawLabels);

  while (match) {
    labels[match[1]] = match[2].replace(/\\"/g, '"');
    match = pattern.exec(rawLabels);
  }

  return labels;
}

export function parsePrometheusText(text: string): MetricMap {
  const metrics: MetricMap = {};

  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const match = /^([^{\s]+)(?:\{([^}]*)\})?\s+([^\s]+)$/.exec(trimmed);
    if (!match) {
      continue;
    }

    const [, name, rawLabels, rawValue] = match;
    const value = Number(rawValue);

    if (!Number.isFinite(value)) {
      continue;
    }

    metrics[name] ??= [];
    metrics[name].push({
      labels: parseLabels(rawLabels),
      value,
    });
  }

  return metrics;
}

function getSamples(metrics: MetricMap, ...names: string[]): MetricSample[] {
  for (const name of names) {
    if (metrics[name]) {
      return metrics[name];
    }
  }

  return [];
}

function sumSamples(samples: MetricSample[]): number {
  return samples.reduce((total, sample) => total + sample.value, 0);
}

function quantileFromHistogram(samples: MetricSample[], quantile: number): number {
  const buckets = samples
    .map((sample) => ({
      upperBound: sample.labels.le === "+Inf" ? Number.POSITIVE_INFINITY : Number(sample.labels.le),
      count: sample.value,
    }))
    .filter((bucket) => Number.isFinite(bucket.upperBound) || bucket.upperBound === Number.POSITIVE_INFINITY)
    .sort((left, right) => left.upperBound - right.upperBound);

  if (buckets.length === 0) {
    return 0;
  }

  const totalCount = buckets[buckets.length - 1].count;
  if (totalCount <= 0) {
    return 0;
  }

  const target = totalCount * quantile;
  let previousCount = 0;
  let previousBound = 0;

  for (const bucket of buckets) {
    if (bucket.count >= target) {
      if (!Number.isFinite(bucket.upperBound)) {
        return previousBound;
      }

      const bucketCount = bucket.count - previousCount;
      if (bucketCount <= 0) {
        return bucket.upperBound;
      }

      const progress = (target - previousCount) / bucketCount;
      return previousBound + (bucket.upperBound - previousBound) * progress;
    }

    previousCount = bucket.count;
    previousBound = Number.isFinite(bucket.upperBound) ? bucket.upperBound : previousBound;
  }

  return previousBound;
}

function roundMetric(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value * 10) / 10) : 0;
}

function computeThroughput(metrics: MetricMap): number {
  const requestCount = sumSamples(
    getSamples(metrics, "agent_router_requests_total", "agent_router_requests").filter(
      (sample) => sample.labels.route !== "/metrics",
    ),
  );
  const now = Date.now();

  if (!previousSnapshot) {
    previousSnapshot = { atMs: now, requestCount };
    return 0;
  }

  const elapsedSeconds = (now - previousSnapshot.atMs) / 1000;
  const delta = requestCount - previousSnapshot.requestCount;
  previousSnapshot = { atMs: now, requestCount };

  if (elapsedSeconds <= 0 || delta < 0) {
    return 0;
  }

  return delta / elapsedSeconds;
}

function dominantStrategy(metrics: MetricMap): RoutingStrategy {
  const byStrategy = new Map<RoutingStrategy, number>();

  for (const sample of getSamples(metrics, "agent_router_routings_total", "agent_router_routings")) {
    const strategy = sample.labels.strategy as RoutingStrategy | undefined;
    if (!strategy) {
      continue;
    }

    byStrategy.set(strategy, (byStrategy.get(strategy) ?? 0) + sample.value);
  }

  const winner = [...byStrategy.entries()].sort((left, right) => right[1] - left[1])[0];
  return winner?.[0] ?? "combined";
}

export function buildPrometheusKPIs(text: string): PrometheusKPIs {
  const metrics = parsePrometheusText(text);
  const histogramBuckets = getSamples(metrics, "agent_router_request_latency_ms_bucket");
  const routeLookupSamples = getSamples(
    metrics,
    "agent_router_route_cache_lookups_total",
    "agent_router_route_cache_lookups",
  );
  const lookupHits = routeLookupSamples.find((sample) => sample.labels.result === "hit")?.value ?? 0;
  const lookupMisses = routeLookupSamples.find((sample) => sample.labels.result === "miss")?.value ?? 0;
  const totalLookups = lookupHits + lookupMisses;

  return {
    throughputRps: roundMetric(computeThroughput(metrics)),
    throughputLabel: "live",
    p50LatencyMs: roundMetric(quantileFromHistogram(histogramBuckets, 0.5)),
    p95LatencyMs: roundMetric(quantileFromHistogram(histogramBuckets, 0.95)),
    cacheHitRate: totalLookups > 0 ? lookupHits / totalLookups : 0,
    feedbackQueueDepth: roundMetric(
      getSamples(metrics, "agent_router_feedback_queue_depth")[0]?.value ?? 0,
    ),
    dominantStrategy: dominantStrategy(metrics),
    topAdvisoryModel: null,
  };
}
