/**
 * Consensus Memory Service — Inspired by MaxMiksa/Auto-Company
 *
 * The "relay baton" that all agents read from and write to between cycles.
 * Instead of consensus.md (file-based), we store in Supabase so it's
 * realtime, visible in the dashboard, and queryable.
 *
 * Format matches Auto-Company's consensus.md structure:
 *   - Current Phase
 *   - What We Did This Cycle
 *   - Key Decisions Made
 *   - Active Projects
 *   - Next Action (most important task for next cycle)
 *   - Company State (revenue, users, deployments)
 *   - Open Questions
 */

import { supabaseAdmin } from "@/lib/supabase/server";
import { createSignal } from "./signal-service";
import type { AgentId } from "@/lib/agents/types";

export type CompanyPhase =
  | "exploring"     // Discovery: agents finding problems + opportunities
  | "building"      // Dev: Spark/Minion/Flux building products
  | "launching"     // Xalt deploying, Buzz posting, Hunter finding clients
  | "growing"       // Revenue coming in, scaling
  | "reviewing";    // Weekly review cycle

export interface ConsensusData {
  id?: string;
  phase: CompanyPhase;
  lastUpdatedBy: AgentId;
  whatWeDid: string[];          // Accomplishments this cycle
  keyDecisions: string[];       // Decisions made with reasoning
  activeProjects: { name: string; status: string; nextStep: string }[];
  nextAction: string;           // Most important single task for next cycle
  companyState: {
    product: string;
    techStack: string;
    revenue: string;
    users: string;
    deployments: number;
  };
  openQuestions: string[];
  cycleNumber: number;
  createdAt?: string;
}

// The default starting consensus (Day 0)
export const DEFAULT_CONSENSUS: ConsensusData = {
  phase: "exploring",
  lastUpdatedBy: "hivemind",
  whatWeDid: ["System initialized. All 26 agents standing by."],
  keyDecisions: ["Starting with content creation + freelance outreach to generate first revenue."],
  activeProjects: [
    { name: "Content Pipeline", status: "active", nextStep: "Scout finds trending topic → Quill writes → Buzz posts" },
    { name: "Freelance Outreach", status: "active", nextStep: "Hunter scans platforms → Forge writes proposals" },
    { name: "Product Discovery", status: "pending", nextStep: "Spark identifies real-world problem to solve" },
  ],
  nextAction: "Run full autopilot pipeline: content + business + research simultaneously",
  companyState: {
    product: "TBD — agents exploring options",
    techStack: "Next.js + Supabase + Groq + Pollinations.ai",
    revenue: "$0",
    users: "0",
    deployments: 0,
  },
  openQuestions: [
    "Which niche should we target first?",
    "Build SaaS or service business?",
    "Which freelancing platforms have best ROI?",
  ],
  cycleNumber: 0,
};

/**
 * Get the latest consensus from Supabase signals table.
 * Consensus is stored as a signal with type 'consensus'.
 */
export async function getConsensus(): Promise<ConsensusData> {
  try {
    const supabase = supabaseAdmin;
    const { data } = await supabase
      .from("signals")
      .select("*")
      .eq("type", "consensus")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (!data?.metadata) return DEFAULT_CONSENSUS;

    const m = data.metadata as Record<string, unknown>;
    return {
      id: data.id,
      phase: (m.phase as CompanyPhase) ?? "exploring",
      lastUpdatedBy: (m.lastUpdatedBy as AgentId) ?? "hivemind",
      whatWeDid: (m.whatWeDid as string[]) ?? [],
      keyDecisions: (m.keyDecisions as string[]) ?? [],
      activeProjects: (m.activeProjects as ConsensusData["activeProjects"]) ?? [],
      nextAction: (m.nextAction as string) ?? "",
      companyState: (m.companyState as ConsensusData["companyState"]) ?? DEFAULT_CONSENSUS.companyState,
      openQuestions: (m.openQuestions as string[]) ?? [],
      cycleNumber: (m.cycleNumber as number) ?? 0,
      createdAt: data.created_at,
    };
  } catch {
    return DEFAULT_CONSENSUS;
  }
}

/**
 * Update the consensus after a cycle completes.
 * Called by the engine after each task is processed.
 *
 * Auto-Company convergence rules:
 * - Cycle 1: Brainstorm (propose ideas)
 * - Cycle 2: Validate (GO/NO-GO)
 * - Cycle 3+: Build/Execute (tangible output required)
 */
export async function updateConsensus(
  agentId: AgentId,
  update: Partial<ConsensusData> & { whatWeDidThisCycle?: string; decision?: string }
): Promise<void> {
  const current = await getConsensus();

  const newCycleNumber = (current.cycleNumber ?? 0) + 1;

  // Determine phase based on cycle count + active state
  let phase = current.phase;
  if (newCycleNumber <= 2) phase = "exploring";
  else if (update.companyState?.deployments && update.companyState.deployments > 0) phase = "launching";
  else if (current.activeProjects.some(p => p.status === "building")) phase = "building";

  const newConsensus: ConsensusData = {
    phase: update.phase ?? phase,
    lastUpdatedBy: agentId,
    whatWeDid: [
      update.whatWeDidThisCycle ?? `${agentId} completed a task`,
      ...current.whatWeDid.slice(0, 4), // Keep last 5 entries
    ],
    keyDecisions: [
      ...(update.decision ? [update.decision] : []),
      ...current.keyDecisions.slice(0, 3),
    ],
    activeProjects: update.activeProjects ?? current.activeProjects,
    nextAction: update.nextAction ?? current.nextAction,
    companyState: { ...current.companyState, ...update.companyState },
    openQuestions: update.openQuestions ?? current.openQuestions,
    cycleNumber: newCycleNumber,
  };

  // Store as a consensus signal
  await createSignal("hivemind", "consensus" as "started", // type cast for signal type
    `Cycle ${newCycleNumber}: ${newConsensus.nextAction.slice(0, 80)}`,
    newConsensus as unknown as Record<string, unknown>
  );
}

/**
 * Get consensus history (last N cycles)
 */
export async function getConsensusHistory(limit = 10): Promise<ConsensusData[]> {
  try {
    const supabase = supabaseAdmin;
    const { data } = await supabase
      .from("signals")
      .select("*")
      .eq("type", "consensus")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (!data) return [];

    return data.map((row: Record<string, unknown>) => {
      const m = row.metadata as Record<string, unknown>;
      return {
        id: row.id as string | undefined,
        phase: (m.phase as CompanyPhase) ?? "exploring",
        lastUpdatedBy: (m.lastUpdatedBy as AgentId) ?? "hivemind",
        whatWeDid: (m.whatWeDid as string[]) ?? [],
        keyDecisions: (m.keyDecisions as string[]) ?? [],
        activeProjects: (m.activeProjects as ConsensusData["activeProjects"]) ?? [],
        nextAction: (m.nextAction as string) ?? "",
        companyState: (m.companyState as ConsensusData["companyState"]) ?? DEFAULT_CONSENSUS.companyState,
        openQuestions: (m.openQuestions as string[]) ?? [],
        cycleNumber: (m.cycleNumber as number) ?? 0,
        createdAt: row.created_at as string | undefined,
      };
    });
  } catch {
    return [];
  }
}

/**
 * Get a human-readable summary of current consensus (for pixel page HQ board)
 */
export function formatConsensusTicker(consensus: ConsensusData): string[] {
  const lines: string[] = [];
  lines.push(`[CYCLE ${consensus.cycleNumber}] PHASE: ${consensus.phase.toUpperCase()}`);
  lines.push(`NEXT: ${consensus.nextAction}`);
  if (consensus.whatWeDid[0]) lines.push(`DONE: ${consensus.whatWeDid[0].slice(0, 60)}`);
  if (consensus.companyState.revenue !== "$0") lines.push(`REVENUE: ${consensus.companyState.revenue}`);
  if (consensus.activeProjects.length > 0)
    lines.push(`PROJECTS: ${consensus.activeProjects.filter(p => p.status === "active").map(p => p.name).join(", ")}`);
  return lines;
}
