export const runtime = 'edge';
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Vercel Cron: runs every 2 hours
// Schedule: "0 */2 * * *"
// Calls the auto-pilot engine which runs Scout → Quill → Canvas → Hunter
export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const response = await fetch(`${baseUrl}/api/engine/autopilot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ team: "content" }),
    });

    const result = await response.json();

    console.log("[CRON:content] Auto-pilot triggered:", result);

    return NextResponse.json({
      success: true,
      triggered: "content pipeline",
      timestamp: new Date().toISOString(),
      result,
    });
  } catch (error) {
    console.error("[CRON:content] Failed:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
