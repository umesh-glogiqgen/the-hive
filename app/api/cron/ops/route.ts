import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
// Vercel Cron: runs 2x per day — 7am + 7pm UTC
// Runs FULL ops pipeline: Sentinel health check → Tempo schedule → Hivemind coordinate

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";
  const results: object[] = [];

  try {
    for (let step = 0; step < 5; step++) {
      const res = await fetch(`${baseUrl}/api/engine/autopilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team: "ops" }),
      });
      if (!res.ok) { results.push({ step, error: `HTTP ${res.status}` }); break; }
      const data = await res.json();
      results.push({ step: step + 1, agent: data.task?.agentId, title: data.task?.title });
      if (data.step >= data.totalSteps || data.totalSteps === 0 || data.message?.includes("complete!")) break;
      await new Promise(r => setTimeout(r, 1500));
    }
    return NextResponse.json({ success: true, triggered: "ops pipeline — full run", steps: results.length, timestamp: new Date().toISOString(), results });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
