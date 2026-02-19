import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/freelance-jobs
 * Returns aggregated freelance jobs from the FreelanceInbox n8n workflow.
 * Supports ?platform=&minScore=&limit=&saved=
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const platform  = searchParams.get("platform") || "";
  const minScore  = parseInt(searchParams.get("minScore") || "1", 10);
  const limit     = Math.min(parseInt(searchParams.get("limit") || "50", 10), 200);
  const savedOnly = searchParams.get("saved") === "true";

  let query = supabaseAdmin
    .from("freelance_jobs")
    .select("*")
    .gte("score", minScore)
    .order("score", { ascending: false })
    .order("posted_at", { ascending: false })
    .limit(limit);

  if (platform) query = query.eq("platform", platform);
  if (savedOnly) query = query.eq("saved", true);

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Stats
  const all = data || [];
  const stats = {
    total: all.length,
    byPlatform: all.reduce((acc: Record<string, number>, j) => {
      acc[j.platform] = (acc[j.platform] || 0) + 1;
      return acc;
    }, {}),
    avgScore: all.length
      ? Math.round(all.reduce((s, j) => s + j.score, 0) / all.length)
      : 0,
    saved: all.filter(j => j.saved).length,
    applied: all.filter(j => j.applied).length,
  };

  return NextResponse.json({ jobs: all, stats });
}

/**
 * POST /api/freelance-jobs
 * Called by n8n workflow to upsert a single job.
 * Body: { id, platform, title, description, url, budget, score, score_reason, posted_at }
 *
 * Also handles actions:
 *   { action: "save",  id }   — bookmark a job
 *   { action: "apply", id }   — mark as applied
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  // ── Action: save / apply ─────────────────────────────────────────────────
  if (body.action === "save") {
    const { id, value } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const { error } = await supabaseAdmin
      .from("freelance_jobs")
      .update({ saved: value !== false })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  if (body.action === "apply") {
    const { id } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const { error } = await supabaseAdmin
      .from("freelance_jobs")
      .update({ applied: true })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  // ── Upsert from n8n ──────────────────────────────────────────────────────
  const { id, platform, title, description, url, budget, score, score_reason, posted_at } = body;

  if (!id || !platform || !title || !url) {
    return NextResponse.json(
      { error: "Required: id, platform, title, url" },
      { status: 400 }
    );
  }

  const { error } = await supabaseAdmin
    .from("freelance_jobs")
    .upsert({
      id,
      platform,
      title,
      description: description || "",
      url,
      budget: budget || "",
      score: typeof score === "number" ? score : 5,
      score_reason: score_reason || "",
      posted_at: posted_at || new Date().toISOString(),
    }, { onConflict: "id" });  // dedup — n8n runs every 15 min

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, id });
}
