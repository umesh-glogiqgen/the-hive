export const runtime = 'edge';
import { NextResponse } from "next/server";
export const dynamic = 'force-dynamic';
import { getRecentSignals } from "@/lib/services/signal-service";

export async function GET() {
  try {
    const signals = await getRecentSignals(30);
    return NextResponse.json(signals);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch signals" },
      { status: 500 }
    );
  }
}
