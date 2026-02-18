export const runtime = 'edge';
import { NextRequest, NextResponse } from "next/server";
export const dynamic = 'force-dynamic';
import { getDeployments } from "@/lib/services/deploy-service";

// GET: Fetch all deployments
export async function GET(request: NextRequest) {
  try {
    const limit = parseInt(request.nextUrl.searchParams.get("limit") || "50");
    const deployments = await getDeployments(limit);

    return NextResponse.json({ deployments });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch deployments" },
      { status: 500 }
    );
  }
}
