/**
 * GET /api/today
 * Returns everything The Hive did today — all deliverables in one payload.
 * Used by the /today page to show Kevin the daily work.
 */

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const since = todayStart.toISOString();
  const week = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [
    postsRes,
    prospectsRes,
    outreachRes,
    signalsRes,
    tasksRes,
    agentOutputsRes,
    intelRes,
    totalPostsRes,
    totalProspectsRes,
    emailedProspectsRes,
  ] = await Promise.allSettled([
    // Blog posts published today
    supabaseAdmin
      .from("posts")
      .select("id, title, slug, excerpt, image_url, platform_urls, published_at")
      .gte("published_at", since)
      .order("published_at", { ascending: false })
      .limit(20),

    // Prospects found today
    supabaseAdmin
      .from("prospects")
      .select("id, company_name, email, platform, score, job_title, website, created_at")
      .gte("created_at", since)
      .order("score", { ascending: false })
      .limit(50),

    // Emails sent today (or all pending)
    supabaseAdmin
      .from("email_outreach")
      .select("id, to_email, to_name, subject, status, sent_at, opened_at, replied_at")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(50),

    // Signals from today (agent activity)
    supabaseAdmin
      .from("signals")
      .select("id, agent_id, type, message, created_at")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(100),

    // Tasks completed today
    supabaseAdmin
      .from("tasks")
      .select("id, title, status, agent_id, updated_at")
      .gte("updated_at", since)
      .eq("status", "completed")
      .order("updated_at", { ascending: false })
      .limit(50),

    // Agent outputs (scripts, content, analysis) from this week
    supabaseAdmin
      .from("agent_outputs")
      .select("id, agent_id, output_type, title, content, platform, created_at")
      .gte("created_at", week)
      .order("created_at", { ascending: false })
      .limit(50),

    // Intel reports from this week
    supabaseAdmin
      .from("intel_reports")
      .select("id, title, summary, source_url, created_at")
      .gte("created_at", week)
      .order("created_at", { ascending: false })
      .limit(10),

    // Total posts all time
    supabaseAdmin
      .from("posts")
      .select("id", { count: "exact", head: true }),

    // Total prospects all time
    supabaseAdmin
      .from("prospects")
      .select("id", { count: "exact", head: true }),

    // Prospects with emails
    supabaseAdmin
      .from("prospects")
      .select("id", { count: "exact", head: true })
      .neq("email", ""),
  ]);

  const posts          = postsRes.status === "fulfilled" ? (postsRes.value.data ?? []) : [];
  const prospects      = prospectsRes.status === "fulfilled" ? (prospectsRes.value.data ?? []) : [];
  const outreach       = outreachRes.status === "fulfilled" ? (outreachRes.value.data ?? []) : [];
  const signals        = signalsRes.status === "fulfilled" ? (signalsRes.value.data ?? []) : [];
  const tasks          = tasksRes.status === "fulfilled" ? (tasksRes.value.data ?? []) : [];
  const agentOutputs   = agentOutputsRes.status === "fulfilled" ? (agentOutputsRes.value.data ?? []) : [];
  const intelReports   = intelRes.status === "fulfilled" ? (intelRes.value.data ?? []) : [];
  const totalPosts     = totalPostsRes.status === "fulfilled" ? (totalPostsRes.value.count ?? 0) : 0;
  const totalProspects = totalProspectsRes.status === "fulfilled" ? (totalProspectsRes.value.count ?? 0) : 0;
  const emailedCount   = emailedProspectsRes.status === "fulfilled" ? (emailedProspectsRes.value.count ?? 0) : 0;

  // Derive scripts from agent_outputs or posts
  const instagramScripts = agentOutputs.filter(o => o.output_type === "instagram_script" || o.platform === "instagram");
  const youtubeScripts   = agentOutputs.filter(o => o.output_type === "youtube_script"   || o.platform === "youtube");

  // If no dedicated scripts yet, generate previews from recent posts
  const derivedInstagram = instagramScripts.length === 0 && posts.length > 0
    ? posts.slice(0, 3).map(p => ({
        id: p.id,
        agent_id: "quill",
        output_type: "instagram_script",
        title: `Instagram: ${p.title}`,
        content: p.excerpt ?? "",
        platform: "instagram",
        created_at: p.published_at,
        derived: true,
      }))
    : instagramScripts;

  const derivedYoutube = youtubeScripts.length === 0 && posts.length > 0
    ? posts.slice(0, 2).map(p => ({
        id: p.id,
        agent_id: "pixel",
        output_type: "youtube_script",
        title: `YouTube: ${p.title}`,
        content: `Hook: ${p.excerpt?.slice(0, 120) ?? ""}...\n\n[Full script generated from blog post]`,
        platform: "youtube",
        created_at: p.published_at,
        derived: true,
      }))
    : youtubeScripts;

  // Count tasks by agent
  const tasksByAgent: Record<string, number> = {};
  for (const t of tasks) {
    if (t.agent_id) tasksByAgent[t.agent_id] = (tasksByAgent[t.agent_id] ?? 0) + 1;
  }

  // Outreach stats
  const emailsSent    = outreach.filter(e => e.status === "sent").length;
  const emailsOpened  = outreach.filter(e => e.opened_at).length;
  const emailsReplied = outreach.filter(e => e.replied_at || e.status === "replied").length;

  return NextResponse.json({
    date: new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
    since,

    // Headline stats
    stats: {
      postsToday:     posts.length,
      prospectsToday: prospects.length,
      emailsSent,
      emailsOpened,
      emailsReplied,
      tasksCompleted: tasks.length,
      signalsToday:   signals.length,
      // All-time
      totalPosts,
      totalProspects,
      emailedProspects: emailedCount,
    },

    // Daily deliverables
    posts,
    prospects,
    outreach,
    instagramScripts: derivedInstagram,
    youtubeScripts:   derivedYoutube,
    agentOutputs:     agentOutputs.filter(o => !["instagram_script","youtube_script"].includes(o.output_type ?? "")),
    intelReports,
    signals: signals.slice(0, 40),
    tasks,
    tasksByAgent,
  });
}
