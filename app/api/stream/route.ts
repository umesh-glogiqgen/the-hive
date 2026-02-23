/**
 * Stream API — control live streaming via Restreamer
 * POST { action: "start"|"stop", title, platforms[], streamId? }
 * GET  → active stream status
 */

import { NextRequest, NextResponse } from "next/server";
import { startHiveLivestream, stopStream, getStreamStatus, isRestreamerRunning } from "@/lib/services/livestream-service";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function POST(req: NextRequest): Promise<NextResponse> {
  const body = await req.json();
  const { action, title, platforms = ["youtube"], streamId } = body;

  if (action === "start") {
    const running = await isRestreamerRunning();
    if (!running) {
      return NextResponse.json({
        error: "Restreamer not running. Start with: docker-compose -f docker-compose.integrations.yml up -d restreamer",
      }, { status: 503 });
    }

    const result = await startHiveLivestream(title || "The Hive AI Live", platforms);
    if (!result) {
      return NextResponse.json({ error: "Failed to start stream" }, { status: 500 });
    }

    // Save to Supabase
    await supabase.from("livestreams").insert({
      stream_id:  result.streamId,
      title:      title || "The Hive AI Live",
      platforms:  platforms,
      watch_urls: result.watchUrls,
      rtmp_url:   result.rtmpInputUrl,
      status:     "starting",
      agent_id:   "pixel",
    });

    return NextResponse.json({
      streamId:     result.streamId,
      rtmpInputUrl: result.rtmpInputUrl,
      watchUrls:    result.watchUrls,
      status:       "starting",
    });
  }

  if (action === "stop") {
    if (!streamId) return NextResponse.json({ error: "streamId required to stop" }, { status: 400 });

    const ok = await stopStream(streamId);
    if (ok) {
      await supabase.from("livestreams").update({ status: "stopped", ended_at: new Date().toISOString() })
        .eq("stream_id", streamId);
    }

    return NextResponse.json({ success: ok });
  }

  return NextResponse.json({ error: "action must be start or stop" }, { status: 400 });
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const streamId = new URL(req.url).searchParams.get("streamId");

  if (streamId) {
    const stats = await getStreamStatus(streamId);
    return NextResponse.json(stats || { error: "Stream not found" });
  }

  // Return recent streams
  const { data } = await supabase
    .from("livestreams")
    .select("*")
    .order("started_at", { ascending: false })
    .limit(10);

  const isLive = await isRestreamerRunning();
  return NextResponse.json({ streams: data || [], restreamerOnline: isLive });
}
