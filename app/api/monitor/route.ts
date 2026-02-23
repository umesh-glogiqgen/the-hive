/**
 * Social Monitor API
 * GET  → recent mentions across Reddit, HN, Dev.to, GitHub
 * POST { keywords, platforms[] } → update monitoring config
 */

import { NextRequest, NextResponse } from "next/server";
import { getRecentMentions, getSentimentTrend } from "@/lib/services/social-monitor-service";

export async function GET(req: NextRequest): Promise<NextResponse> {
  const url      = new URL(req.url);
  const keyword  = url.searchParams.get("keyword");
  const limit    = parseInt(url.searchParams.get("limit") || "20", 10);
  const sentiment = url.searchParams.get("sentiment"); // "true" to get sentiment analysis

  if (keyword && sentiment === "true") {
    const trend = await getSentimentTrend(keyword);
    return NextResponse.json(trend);
  }

  const keywords = keyword ? [keyword] : undefined;
  const mentions = await getRecentMentions(keywords, limit);

  return NextResponse.json({
    mentions,
    count:    mentions.length,
    keywords: keywords || process.env.MONITOR_KEYWORDS?.split(",") || [],
  });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const { keywords } = await req.json();

  if (!keywords || !Array.isArray(keywords)) {
    return NextResponse.json({ error: "keywords array required" }, { status: 400 });
  }

  const mentions = await getRecentMentions(keywords, 10);
  return NextResponse.json({ mentions, count: mentions.length });
}
