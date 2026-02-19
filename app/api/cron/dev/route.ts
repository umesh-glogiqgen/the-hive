import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
// Vercel Cron: runs 2x per day — 9am + 6pm UTC
// Runs FULL dev pipeline: Spark → Flux → Minion builds → Canvas → Lint → Probe → Showcase

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
  const results: object[] = [];

  try {
    for (let step = 0; step < 12; step++) {
      const res = await fetch(`${baseUrl}/api/engine/autopilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team: "dev" }),
      });
      if (!res.ok) { results.push({ step, error: `HTTP ${res.status}` }); break; }
      const data = await res.json();
      results.push({ step: step + 1, agent: data.task?.agentId, title: data.task?.title });
      // Stop on completion, approval gate, or no more steps
      if (
        data.step >= data.totalSteps || data.totalSteps === 0 ||
        data.message?.includes("complete!") || data.status === "pending_approval"
      ) break;
      await new Promise(r => setTimeout(r, 3000)); // 3s between dev steps (heavier)
    }
    return NextResponse.json({ success: true, triggered: "dev pipeline — full run", steps: results.length, timestamp: new Date().toISOString(), results });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
