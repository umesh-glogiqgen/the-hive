import { NextResponse } from "next/server";
import { runFullFreelanceAutomation } from "@/lib/services/auto-freelance";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * GET /api/cron/auto-freelance
 *
 * FULL AUTOMATION for freelance clients:
 * 1. Find REAL jobs with email contacts (RemoteOK, Arbeitnow)
 * 2. Generate personalized proposals via AI
 * 3. SEND emails automatically (via Resend API)
 * 4. Alert you via Telegram when sent
 *
 * NO MANUAL WORK — just check Telegram for results
 */
export async function GET() {
  const startedAt = Date.now();

  try {
    const result = await runFullFreelanceAutomation();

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
