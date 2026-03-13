import type { Agent } from "@/types/api";

export const mockAgents: Agent[] = [
  {
    agent_id: "billing-agent",
    name: "Billing Agent",
    description: "Handles invoice queries, payment issues, and subscription changes.",
    tags: ["billing", "payments", "subscriptions"],
    anchor_phrases: ["pay my invoice", "update payment method", "cancel subscription"],
  },
  {
    agent_id: "tech-support",
    name: "Technical Support",
    description: "Troubleshoots product issues, bugs, and integration problems.",
    tags: ["support", "debugging", "integrations"],
    anchor_phrases: ["something is broken", "API not working", "integration error"],
  },
  {
    agent_id: "onboarding-agent",
    name: "Onboarding Agent",
    description: "Guides new users through setup, configuration, and first steps.",
    tags: ["onboarding", "setup", "getting-started"],
    anchor_phrases: ["how do I get started", "set up my account", "first time using"],
  },
  {
    agent_id: "sales-agent",
    name: "Sales Agent",
    description: "Handles pricing inquiries, demos, and enterprise deals.",
    tags: ["sales", "pricing", "enterprise"],
    anchor_phrases: ["how much does it cost", "book a demo", "enterprise plan"],
  },
  {
    agent_id: "compliance-agent",
    name: "Compliance Agent",
    description: "Answers questions about data privacy, GDPR, and security policies.",
    tags: ["compliance", "security", "gdpr"],
    anchor_phrases: ["data privacy policy", "GDPR compliance", "security certification"],
  },
  {
    agent_id: "general-agent",
    name: "General Assistant",
    description: "Catch-all agent for queries that don't match a specialist.",
    tags: ["general", "fallback"],
    anchor_phrases: ["help me", "I have a question"],
  },
];
