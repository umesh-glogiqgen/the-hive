/**
 * Skill Service — injects expert prompting into agent tasks
 * Skills are markdown files in lib/skills/ adapted from Auto-Company
 * Each skill gives the agent a specialized "mindset" for its domain
 */

import { readFileSync } from "fs";
import { join } from "path";
import type { AgentId } from "@/lib/agents/types";

// Map each agent to their domain skill
const AGENT_SKILL_MAP: Partial<Record<string, string>> = {
  // Research team
  scout:   "deep-research",
  sage:    "deep-research",
  nexus:   "market-sizing",

  // Business team
  forge:   "cold-email",
  hunter:  "cold-email",
  ledger:  "financial-modeling",

  // Content & Dev
  radar:   "seo-audit",
  rank:    "seo-audit",
  flux:    "user-research",

  // Intelligence team
  rival:   "competitor-analysis",
  echo:    "competitor-analysis",
  cipher:  "security-audit",
  phantom: "deep-research",

  // Growth & Ops
  herald:  "product-strategy",
  spark:   "product-strategy",
  oracle:  "market-sizing",
  pulse:   "cold-email",

  // Founders team
  lens:       "deep-research",
  drift:      "market-sizing",
  gap:        "competitor-analysis",
  nova:       "product-strategy",
  proof:      "product-strategy",
  blueprint:  "product-strategy",
  flare:      "cold-email",
};

/**
 * Returns the skill name for a given agent, or null if none defined.
 */
export function getSkillForAgent(agentId: string): string | null {
  return AGENT_SKILL_MAP[agentId] ?? null;
}

/**
 * Loads a skill's markdown content from the lib/skills/ directory.
 * Returns empty string if file not found (graceful — never crashes engine).
 */
export function loadSkillContent(skillName: string): string {
  try {
    const skillPath = join(process.cwd(), "lib", "skills", `${skillName}.md`);
    return readFileSync(skillPath, "utf-8");
  } catch {
    return "";
  }
}

/**
 * Lists all available skill names.
 */
export function listSkills(): string[] {
  return Object.values(AGENT_SKILL_MAP).filter(
    (v, i, arr) => v !== undefined && arr.indexOf(v) === i
  ) as string[];
}

/**
 * Convenience: get the full skill content for a given agent.
 * Returns empty string if agent has no skill or skill file missing.
 */
export function getAgentSkillContext(agentId: string): string {
  const skillName = getSkillForAgent(agentId);
  if (!skillName) return "";

  const content = loadSkillContent(skillName);
  if (!content) return "";

  return `\n\n---\n## Expert Framework (apply this to the task above)\n\n${content}`;
}
