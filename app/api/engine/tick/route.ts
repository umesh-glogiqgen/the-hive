export const runtime = 'edge';
import { NextResponse } from "next/server";
import { processQueuedTasks } from "@/lib/services/engine";

// Force dynamic rendering (skip during build)
export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const result = await processQueuedTasks(3);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Engine tick failed" },
      { status: 500 }
    );
  }
}
