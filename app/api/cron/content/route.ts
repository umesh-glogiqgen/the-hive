import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
// Vercel Cron: runs 3x per day — 8am, 2pm, 8pm UTC
// Schedule in vercel.json: "0 8,14,20 * * *"
// Runs the FULL content pipeline (all steps) in one invocation
// so Buzz actually posts on every run — not once every 8 days

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
  const results: object[] = [];
  const MAX_STEPS = 12; // Safety cap

  try {
    // Run all pipeline steps until completion
    for (let step = 0; step < MAX_STEPS; step++) {
      const res = await fetch(`${baseUrl}/api/engine/autopilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team: "content" }),
      });

      if (!res.ok) {
        results.push({ step, error: `HTTP ${res.status}` });
        break;
      }

      const data = await res.json();
      results.push({ step: step + 1, agent: data.task?.agentId, title: data.task?.title, status: "ok" });

      // Stop when pipeline is done or no more steps
      if (
        data.step >= data.totalSteps ||
        data.totalSteps === 0 ||
        data.message?.includes("complete!") ||
        data.status === "pending_approval"
      ) {
        break;
      }

      // Small delay between steps to avoid rate limits
      await new Promise(r => setTimeout(r, 2000));
    }

    console.log(`[CRON:content] Ran ${results.length} steps`, results);

    return NextResponse.json({
      success: true,
      triggered: "content pipeline — full run",
      steps: results.length,
      timestamp: new Date().toISOString(),
      results,
    });
  } catch (error) {
    console.error("[CRON:content] Failed:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
