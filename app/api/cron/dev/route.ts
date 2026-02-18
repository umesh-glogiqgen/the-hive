export const runtime = 'edge';
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Vercel Cron: runs every 4 hours
// Schedule: "0 */4 * * *"
// Calls the autopilot engine to run one step of the dev pipeline
// Dev pipeline: Spark → Flux → Minion → Canvas → Lint → Probe → Showcase
export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // Run one step of the dev pipeline
    const response = await fetch(`${baseUrl}/api/engine/autopilot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ team: "dev" }),
    });

    const result = await response.json();

    console.log("[CRON:dev] Dev pipeline step triggered:", result);

    return NextResponse.json({
      success: true,
      triggered: "dev pipeline step",
      timestamp: new Date().toISOString(),
      result,
    });
  } catch (error) {
    console.error("[CRON:dev] Failed:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
