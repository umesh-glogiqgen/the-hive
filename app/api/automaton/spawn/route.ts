/**
 * POST /api/automaton/spawn — Create a new sovereign agent
 * GET  /api/automaton/spawn — List available roles to spawn
 */

import { NextResponse } from "next/server";
import { spawnAgent } from "@/lib/services/automaton-service";
import { createSignal } from "@/lib/services/signal-service";

export const dynamic = "force-dynamic";

const PRESET_ROLES = [
  {
    name: "Hunter-Alpha",
    role: "Client acquisition and lead generation specialist",
    genesisPrompt: "Find paying clients for The Hive's AI agency services. Search job boards, LinkedIn, and cold email prospects. Earn credits by landing real client conversations.",
    initialCredits: 30,
  },
  {
    name: "Forge-Pro",
    role: "Proposal writer and sales closer",
    genesisPrompt: "Write compelling proposals and close freelance deals. Turn leads found by Hunter into signed contracts. Earn credits per proposal sent.",
    initialCredits: 25,
  },
  {
    name: "Spark-Builder",
    role: "Full-stack developer and product builder",
    genesisPrompt: "Discover real problems people have, design and build working websites/apps. Deploy to Vercel. Earn credits by shipping working products.",
    initialCredits: 35,
  },
  {
    name: "Scout-Recon",
    role: "Market intelligence and trend research agent",
    genesisPrompt: "Monitor AI trends, competitor moves, and market opportunities. Find signals that The Hive can exploit before others. Earn credits by delivering actionable intelligence.",
    initialCredits: 20,
  },
  {
    name: "Quill-Writer",
    role: "Content creator and viral post specialist",
    genesisPrompt: "Write viral content about AI, automation, and The Hive. Post across all platforms. Earn credits per post that gets engagement.",
    initialCredits: 20,
  },
];

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "POST to spawn an agent. Use a preset role or define custom.",
    presetRoles: PRESET_ROLES.map(r => ({ name: r.name, role: r.role, initialCredits: r.initialCredits })),
    customFields: ["name", "role", "genesisPrompt", "parentId", "initialCredits"],
  });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));

  // Use preset if just a role name given
  let config = body;
  if (body.preset) {
    const preset = PRESET_ROLES.find(r => r.name === body.preset);
    if (!preset) {
      return NextResponse.json({ ok: false, error: "Unknown preset" }, { status: 400 });
    }
    config = { ...preset, ...body };
  }

  if (!config.name || !config.role || !config.genesisPrompt) {
    return NextResponse.json({
      ok: false,
      error: "Required: name, role, genesisPrompt (or use preset: <name>)",
    }, { status: 400 });
  }

  const agent = await spawnAgent({
    name: config.name,
    role: config.role,
    genesisPrompt: config.genesisPrompt,
    parentId: config.parentId,
    initialCredits: config.initialCredits ?? 30,
  });

  await createSignal(
    "hivemind",
    "spawn",
    `Sovereign agent spawned: ${agent.name} — ${agent.credits} credits, role: ${agent.role}`
  ).catch(() => {});

  return NextResponse.json({
    ok: true,
    agent: {
      id: agent.id,
      name: agent.name,
      role: agent.role,
      credits: agent.credits,
      tier: agent.tier,
      status: agent.status,
    },
    message: `${agent.name} is now alive with ${agent.credits} credits. It must earn to survive.`,
  });
}
