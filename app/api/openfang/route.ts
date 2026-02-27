import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-dynamic";

import {
  isOpenFangRunning,
  getOpenFangStatus,
  openFangFindLeads,
  callOpenFang,
} from "@/lib/services/openfang-service";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendAlert } from "@/lib/services/social-post";

/**
 * GET /api/openfang
 * Returns OpenFang health + active Hands status
 */
export async function GET() {
  const running = await isOpenFangRunning();
  if (!running) {
    return NextResponse.json({ running: false, hands: [], message: "OpenFang offline — start it with: openfang start" });
  }
  const status = await getOpenFangStatus();
  return NextResponse.json({ running: true, hands: status });
}

/**
 * POST /api/openfang
 * Body: { hand: "lead" | "twitter" | "researcher" | "hive-builder" }
 * Triggers a specific Hand and saves results
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const hand = body.hand as string | undefined;

  if (!hand) {
    return NextResponse.json({ error: "hand is required" }, { status: 400 });
  }

  const running = await isOpenFangRunning();
  if (!running) {
    return NextResponse.json({ error: "OpenFang is offline. Run: openfang start" }, { status: 503 });
  }

  try {
    if (hand === "lead") {
      // Lead Hand — find prospects, save to Supabase tasks
      const result = await openFangFindLeads(
        "AI automation agencies, SaaS startups, and freelance developers who need autonomous AI agents for content, development, and business automation"
      );

      if (result) {
        // Save as a task signal
        await supabaseAdmin.from("signals").insert({
          agent_id: "hunter",
          type: "task_complete",
          message: `OpenFang Lead Hand found prospects: ${result.slice(0, 200)}...`,
          metadata: { source: "openfang", hand: "lead", raw: result.slice(0, 1000) },
          created_at: new Date().toISOString(),
        });
        await sendAlert(`🎯 <b>OpenFang Lead Hand complete!</b>\n\nProspects found:\n${result.slice(0, 400)}`).catch(() => {});
      }

      return NextResponse.json({ success: true, hand: "lead", result: result?.slice(0, 500) });
    }

    if (hand === "twitter") {
      // Twitter Hand — post latest The Hive content
      const result = await callOpenFang("twitter", [
        {
          role: "user",
          content: `Write and post a viral tweet about AI agents automating business tasks.

          Context: The Hive is an autonomous AI company with 33 agents running 24/7 — building websites, writing content, finding clients, all without human input.

          Make it specific, bold, and slightly controversial. Include 2-3 relevant hashtags.
          Post it now.`,
        },
      ]);

      if (result) {
        await supabaseAdmin.from("signals").insert({
          agent_id: "buzz",
          type: "task_complete",
          message: `OpenFang Twitter Hand posted: ${result.slice(0, 200)}`,
          metadata: { source: "openfang", hand: "twitter", raw: result },
          created_at: new Date().toISOString(),
        });
        await sendAlert(`🐦 <b>OpenFang Twitter Hand posted!</b>\n\n${result.slice(0, 400)}`).catch(() => {});
      }

      return NextResponse.json({ success: true, hand: "twitter", result: result?.slice(0, 500) });
    }

    if (hand === "researcher") {
      const query = body.query || "AI agent platforms competing with autonomous AI companies in 2026";
      const result = await callOpenFang("researcher", [
        { role: "user", content: `Research this and give a structured report: ${query}` },
      ]);

      if (result) {
        await supabaseAdmin.from("signals").insert({
          agent_id: "scout",
          type: "task_complete",
          message: `OpenFang Researcher: ${result.slice(0, 200)}`,
          metadata: { source: "openfang", hand: "researcher", query },
          created_at: new Date().toISOString(),
        });
      }

      return NextResponse.json({ success: true, hand: "researcher", result: result?.slice(0, 1000) });
    }

    if (hand === "hive-builder") {
      const result = await callOpenFang("hive-builder", [
        {
          role: "user",
          content: body.prompt || "Discover a real unsolved problem in the market and build a full website solution for it. Deploy it and report the URL.",
        },
      ]);

      if (result) {
        await supabaseAdmin.from("signals").insert({
          agent_id: "spark",
          type: "task_complete",
          message: `OpenFang Hive Builder: ${result.slice(0, 200)}`,
          metadata: { source: "openfang", hand: "hive-builder", raw: result },
          created_at: new Date().toISOString(),
        });
      }

      return NextResponse.json({ success: true, hand: "hive-builder", result: result?.slice(0, 1000) });
    }

    return NextResponse.json({ error: `Unknown hand: ${hand}` }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
