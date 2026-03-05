/**
 * POST /api/automaton/fund — Add credits to an agent
 * DELETE /api/automaton/fund — Kill (set to dead) an agent
 *
 * Kevin uses this to keep promising agents alive or terminate failing ones.
 */

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { getSurvivalTier } from "@/lib/services/automaton-service";
import { sendTelegram } from "@/lib/services/social-post";
import { createSignal } from "@/lib/services/signal-service";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { agentId, credits, reason } = body;

  if (!agentId || typeof credits !== "number") {
    return NextResponse.json({ ok: false, error: "Required: agentId, credits (number)" }, { status: 400 });
  }

  const { data: agent } = await supabaseAdmin
    .from("sovereign_agents")
    .select("id, name, credits, tier")
    .eq("id", agentId)
    .single();

  if (!agent) {
    return NextResponse.json({ ok: false, error: "Agent not found" }, { status: 404 });
  }

  const newCredits = Math.max(0, (agent.credits || 0) + credits);
  const newTier = getSurvivalTier(newCredits);
  const wasDeadNowAlive = agent.tier === "dead" && newTier !== "dead";

  await supabaseAdmin
    .from("sovereign_agents")
    .update({
      credits: newCredits,
      tier: newTier,
      status: wasDeadNowAlive ? "idle" : undefined,
    })
    .eq("id", agentId);

  const emoji = credits > 0 ? "💰" : "💸";
  const message = `${emoji} Agent "${agent.name}": ${credits > 0 ? "+" : ""}${credits} credits → ${newCredits.toFixed(1)} total (${newTier})${wasDeadNowAlive ? " — REVIVED ✅" : ""}${reason ? `\nReason: ${reason}` : ""}`;

  await createSignal("hivemind", "fund", message).catch(() => {});
  if (wasDeadNowAlive || Math.abs(credits) >= 20) {
    await sendTelegram(message).catch(() => {});
  }

  return NextResponse.json({
    ok: true,
    agentId,
    agentName: agent.name,
    creditsBefore: agent.credits,
    creditsAfter: newCredits,
    tier: newTier,
    revived: wasDeadNowAlive,
  });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const agentId = searchParams.get("id");

  if (!agentId) {
    return NextResponse.json({ ok: false, error: "Required: ?id=agentId" }, { status: 400 });
  }

  const { data: agent } = await supabaseAdmin
    .from("sovereign_agents")
    .select("name")
    .eq("id", agentId)
    .single();

  await supabaseAdmin
    .from("sovereign_agents")
    .update({ credits: 0, tier: "dead", status: "dead" })
    .eq("id", agentId);

  await createSignal("hivemind", "terminate", `Agent "${agent?.name || agentId}" terminated by Kevin`).catch(() => {});

  return NextResponse.json({ ok: true, message: `Agent ${agent?.name || agentId} terminated.` });
}
