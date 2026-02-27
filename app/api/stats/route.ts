import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function GET() {
  try {
    const [tasksRes, prospectsRes, postsRes, sitesRes] = await Promise.all([
      supabaseAdmin.from("tasks").select("id", { count: "exact", head: true }),
      // Real prospects table — what Hunter actually saves
      supabaseAdmin.from("prospects").select("id", { count: "exact", head: true }),
      // Posts table — content published
      supabaseAdmin.from("posts").select("id", { count: "exact", head: true }),
      // Tasks completed by dev team (site builds)
      supabaseAdmin.from("tasks").select("id", { count: "exact", head: true })
        .in("agent_id", ["spark", "minion", "xalt", "flux", "lint", "probe"])
        .eq("status", "completed"),
    ]);

    return NextResponse.json({
      tasks: tasksRes.count ?? 0,
      prospects: prospectsRes.count ?? 0,
      posts: postsRes.count ?? 0,
      sites: sitesRes.count ?? 0,
    });
  } catch {
    // Graceful fallback — some tables may not exist yet
    return NextResponse.json({ tasks: 0, prospects: 0, posts: 0, sites: 0 });
  }
}
