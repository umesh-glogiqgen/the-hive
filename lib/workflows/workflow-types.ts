/**
 * Workflow Types — Rowboat template pattern
 *
 * Makes pipelines data-driven JSON instead of hardcoded functions.
 * New workflows can be added WITHOUT writing code — just add a JSON file.
 * Inspired by Rowboat's prebuilt-cards system.
 */

import type { AgentId } from "@/lib/agents/types";

export interface WorkflowStep {
  agentId: AgentId;
  titleTemplate: string;      // "Blog: {topic}" — {vars} replaced at runtime
  descriptionTemplate: string; // Full prompt template
  inputMapping?: Record<string, string>; // extra input fields to pass
}

export interface WorkflowTemplate {
  id: string;                 // unique slug: "viral-thread", "competitor-teardown"
  name: string;               // display name
  description: string;        // what this workflow produces
  category: "content" | "research" | "dev" | "business" | "ops" | "custom";
  team: string;               // which team runs it
  steps: WorkflowStep[];
  variables: string[];        // required vars: ["topic", "angle"]
  tags: string[];
  estimatedMinutes: number;
  outputTypes: ("text" | "image" | "video" | "social" | "website" | "report")[];
}

export interface WorkflowRun {
  templateId: string;
  variables: Record<string, string>;
  startedAt: string;
  steps: {
    agentId: AgentId;
    title: string;
    status: "pending" | "running" | "completed" | "failed";
  }[];
}
