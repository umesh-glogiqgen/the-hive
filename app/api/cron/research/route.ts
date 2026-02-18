export const runtime = 'edge';
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Vercel Cron: runs once a day at 12 PM UTC
// Schedule: "0 12 * * *"
// Triggers research pipeline: Scout scans markets → Sage analyzes → Nexus collects data → Sage writes strategy
export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const response = await fetch(`${baseUrl}/api/engine/autopilot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ team: "research" }),
    });

    const result = await response.json();

    console.log("[CRON:research] Research pipeline triggered:", result);

    return NextResponse.json({
      success: true,
      triggered: "research pipeline",
      timestamp: new Date().toISOString(),
      result,
    });
  } catch (error) {
    console.error("[CRON:research] Failed:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
