/**
 * GET /api/founders/ideas — List all discovered startup ideas
 * POST /api/founders/ideas — Manually save an idea
 */

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") || "20");
  const urgency = searchParams.get("urgency");

  let query = supabaseAdmin
    .from("startup_ideas")
    .select("*")
    .order("success_probability", { ascending: false })
    .limit(limit);

  if (urgency) query = query.eq("urgency", urgency);

  const { data, error } = await query;

  if (error) {
    // Table doesn't exist yet — return empty
    return NextResponse.json({ ok: true, ideas: [], note: "Run startup-ideas-setup.sql in Supabase first" });
  }

  return NextResponse.json({ ok: true, ideas: data || [], count: data?.length || 0 });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!body.name || !body.tagline) {
    return NextResponse.json({ ok: false, error: "Required: name, tagline" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("startup_ideas")
    .upsert({
      ...body,
      discovered_at: new Date().toISOString(),
    }, { onConflict: "name" })
    .select()
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, idea: data });
}
