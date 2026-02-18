import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Vercel Cron: runs every hour at :30
// Schedule: "30 * * * *"
// Calls autopilot engine for ops team: Sentinel → Tempo → Hivemind
export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

    const response = await fetch(`${baseUrl}/api/engine/autopilot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ team: "ops" }),
    });

    const result = await response.json();
    console.log("[CRON:ops] Auto-pilot triggered:", result);

    return NextResponse.json({
      success: true,
      triggered: "ops pipeline",
      timestamp: new Date().toISOString(),
      result,
    });
  } catch (error) {
    console.error("[CRON:ops] Failed:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
