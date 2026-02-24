import { NextResponse } from "next/server";
import { runClientAcquisition } from "@/lib/services/client-acquisition";

export const dynamic = "force-dynamic";
export const maxDuration = 180;

/**
 * GET /api/cron/find-clients
 *
 * Finds REAL clients who need web development:
 * 1. Scans Reddit (r/Entrepreneur, r/startups, r/SaaS)
 * 2. Scans HackerNews (Ask HN posts)
 * 3. Scans IndieHackers (recent launches)
 * 4. Generates personalized outreach message
 * 5. Sends Telegram alert with message to copy-paste
 *
 * YOU manually reply on Reddit/HN with the message
 * (Full automation with API keys coming in v2)
 */
export async function GET() {
  const startedAt = Date.now();

  try {
    const result = await runClientAcquisition();

    return NextResponse.json({
      success: true,
      ...result,
      duration_ms: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
