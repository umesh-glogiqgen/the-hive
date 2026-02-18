export const runtime = 'edge';
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Vercel Cron: runs once a day at 9 AM UTC
// Schedule: "0 9 * * *"
// Triggers business pipeline: Hunter finds gigs → Forge writes proposals → Ledger tracks revenue
export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const response = await fetch(`${baseUrl}/api/engine/autopilot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ team: "business" }),
    });

    const result = await response.json();

    console.log("[CRON:business] Business pipeline triggered:", result);

    return NextResponse.json({
      success: true,
      triggered: "business pipeline",
      timestamp: new Date().toISOString(),
      result,
    });
  } catch (error) {
    console.error("[CRON:business] Failed:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
