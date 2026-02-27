import { NextRequest, NextResponse } from "next/server";
export const dynamic = 'force-dynamic';
import { getRecentSignals } from "@/lib/services/signal-service";

export async function GET(req: NextRequest) {
  try {
    const limit = parseInt(req.nextUrl.searchParams.get("limit") ?? "30", 10);
    const signals = await getRecentSignals(Math.min(limit, 100));
    return NextResponse.json({ signals });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch signals" },
      { status: 500 }
    );
  }
}
