import { useMutation } from "@tanstack/react-query";
import type { RouteResponse, ComplexityTier } from "@/types/api";
import { mockRouteResponses, models } from "@/mocks/routing";

function assessComplexity(task: string): { score: number; tier: ComplexityTier } {
  const lower = task.toLowerCase();
  const wordCount = task.split(/\s+/).length;
  
  // Multi-step indicators
  const multiStepKeywords = ["and then", "also", "additionally", "build a full", "create a complete", "design and implement", "analyze and", "end-to-end", "full-stack"];
  const highKeywords = ["analyze", "strategic", "architecture", "optimize", "evaluate", "compare", "research", "synthesize"];
  const mediumKeywords = ["summarize", "explain", "write", "generate", "code", "debug", "refactor"];
  const lowKeywords = ["translate", "what is", "how do", "define", "list", "classify", "categorize", "format"];
  
  let score = 0.3; // base
  
  // Length factor
  score += Math.min(wordCount / 50, 0.3);
  
  // Keyword boosts
  if (multiStepKeywords.some(k => lower.includes(k))) score += 0.35;
  else if (highKeywords.some(k => lower.includes(k))) score += 0.25;
  else if (mediumKeywords.some(k => lower.includes(k))) score += 0.1;
  else if (lowKeywords.some(k => lower.includes(k))) score -= 0.15;
  
  score = Math.max(0.05, Math.min(0.98, score));
  
  const tier: ComplexityTier = score < 0.25 ? "low" : score < 0.5 ? "medium" : score < 0.75 ? "high" : "critical";
  return { score, tier };
}

function pickResponse(task: string): RouteResponse {
  const { score, tier } = assessComplexity(task);
  const model = models[tier];
  
  // Find a mock that matches the tier, or pick closest
  const tierMatch = mockRouteResponses.find(r => r.complexity_tier === tier);
  const base = tierMatch || mockRouteResponses[0];
  
  const estimatedTokens = Math.round(task.split(/\s+/).length * 15 + score * 2000);
  const cost = (estimatedTokens / 1000) * model.cost_per_1k_tokens;
  
  // Generate sub-tasks for complex requests
  const hasMultiStep = task.toLowerCase().match(/and |also |additionally |full-stack|end-to-end|complete/);
  const subTasks = hasMultiStep && tier !== "low" ? generateSubTasks(task) : base.sub_tasks;
  
  return {
    ...base,
    request_id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    complexity_score: score,
    complexity_tier: tier,
    assigned_model: model,
    estimated_cost_usd: cost,
    sub_tasks: subTasks,
  };
}

function generateSubTasks(task: string) {
  const parts = task.split(/(?:and |also |, )/i).filter(p => p.trim().length > 5);
  if (parts.length < 2) return undefined;
  
  return parts.slice(0, 4).map(part => {
    const { tier } = assessComplexity(part);
    const tokens = Math.round(part.split(/\s+/).length * 20 + 300);
    return {
      description: part.trim().charAt(0).toUpperCase() + part.trim().slice(1),
      complexity_tier: tier,
      assigned_model: models[tier],
      estimated_tokens: tokens,
    };
  });
}

async function routeTask(task: string): Promise<RouteResponse & { task: string }> {
  const delay = 500 + Math.random() * 500;
  await new Promise((r) => setTimeout(r, delay));
  const response = pickResponse(task);
  return { ...response, task };
}

export function useRouteTask() {
  return useMutation({ mutationFn: routeTask });
}
