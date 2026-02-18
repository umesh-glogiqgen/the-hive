export const runtime = 'edge';
import { NextRequest, NextResponse } from "next/server";
export const dynamic = 'force-dynamic';
import { getRevenueStats, getRecentRevenue, recordRevenue } from "@/lib/services/revenue-service";
import { getCompanyPerformance } from "@/lib/services/feedback-service";
import { getDeploymentStats } from "@/lib/services/deploy-service";
import type { AgentId } from "@/lib/agents/types";

// GET: Fetch revenue dashboard data
export async function GET(request: NextRequest) {
  try {
    const days = parseInt(request.nextUrl.searchParams.get("days") || "30");

    const [revenueStats, recentEntries, contentPerformance, deployStats] = await Promise.allSettled([
      getRevenueStats(days),
      getRecentRevenue(20),
      getCompanyPerformance(days),
      getDeploymentStats(),
    ]);

    return NextResponse.json({
      revenue: revenueStats.status === "fulfilled" ? revenueStats.value : null,
      entries: recentEntries.status === "fulfilled" ? recentEntries.value : [],
      content: contentPerformance.status === "fulfilled" ? contentPerformance.value : null,
      deployments: deployStats.status === "fulfilled" ? deployStats.value : null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch revenue data" },
      { status: 500 }
    );
  }
}

// POST: Record new revenue/expense entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, category, amount, description, agentId, source } = body;

    if (!type || !category || amount === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: type, category, amount" },
        { status: 400 }
      );
    }

    const entry = await recordRevenue(
      type,
      category,
      parseFloat(amount),
      description || "",
      agentId as AgentId || null,
      source || "manual"
    );

    return NextResponse.json({ entry });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to record revenue" },
      { status: 500 }
    );
  }
}
