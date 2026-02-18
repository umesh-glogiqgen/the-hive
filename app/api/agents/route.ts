export const runtime = 'edge';
import { NextResponse } from "next/server";
import { getAllAgents } from "@/lib/services/agent-service";

// Force dynamic rendering (skip during build)
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const agents = await getAllAgents();
    return NextResponse.json(agents);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch agents" },
      { status: 500 }
    );
  }
}
