/**
 * GET /api/setup — Auto-bootstrap The Hive database
 *
 * Runs the MASTER-MIGRATION.sql automatically via Supabase Management API.
 * Visit once to set up ALL 19 tables + seed 40 agents.
 *
 * Requires: SUPABASE_ACCESS_TOKEN (get from supabase.com/dashboard/account/tokens)
 * If not set, returns the SQL and link to run it manually.
 */

import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PROJECT_REF = "oyvcvqijzsmqbsjgoiza";
const SUPABASE_URL = `https://supabase.com/dashboard/project/${PROJECT_REF}/editor`;

// ── Check which tables already exist ────────────────────────────────────────
async function getExistingTables(): Promise<string[]> {
  const tables = [
    "agents", "tasks", "signals", "prospects", "posts", "newsletter_subscribers",
    "email_outreach", "intel_reports", "revenue", "deployments", "research_reports",
    "agent_inbox", "sovereign_agents", "sovereign_tasks", "startup_ideas",
    "social_posts", "hire_inquiries", "growth_insights", "agent_outputs", "rate_observations",
  ];

  const existing: string[] = [];
  for (const table of tables) {
    try {
      const { error } = await supabaseAdmin.from(table as "agents").select("*", { count: "exact", head: true });
      if (!error) existing.push(table);
    } catch { /* table doesn't exist */ }
  }
  return existing;
}

// ── Auto-run migration via Supabase Management API ───────────────────────────
async function runMigration(sql: string): Promise<{ success: boolean; error?: string }> {
  const accessToken = process.env.SUPABASE_ACCESS_TOKEN;
  if (!accessToken) {
    return { success: false, error: "SUPABASE_ACCESS_TOKEN not set" };
  }

  try {
    const res = await fetch(
      `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: sql }),
        signal: AbortSignal.timeout(55_000),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      return { success: false, error: `Management API error (${res.status}): ${err.slice(0, 200)}` };
    }
    return { success: true };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const autoRun = url.searchParams.get("run") === "1";

  // ── 1. Check current DB state ──────────────────────────────────────────────
  const existing = await getExistingTables();
  const missing = [
    "agents", "tasks", "signals", "prospects", "posts", "newsletter_subscribers",
    "email_outreach", "intel_reports", "revenue", "deployments", "research_reports",
    "agent_inbox", "sovereign_agents", "sovereign_tasks", "startup_ideas",
    "social_posts", "hire_inquiries", "growth_insights", "agent_outputs", "rate_observations",
  ].filter(t => !existing.includes(t));

  if (missing.length === 0) {
    // ── Check agent count ──────────────────────────────────────────────────
    const { count: agentCount } = await supabaseAdmin
      .from("agents")
      .select("*", { count: "exact", head: true });

    return NextResponse.json({
      status: "already_complete",
      message: "All 19 tables exist. Database is fully set up.",
      tables: { existing: existing.length, missing: 0 },
      agents: agentCount ?? 0,
      hint: agentCount === 0
        ? "Tables exist but no agents seeded. Run ?run=1 to re-seed agents."
        : `${agentCount} agents ready. The Hive is operational!`,
    });
  }

  // ── 2. If ?run=1, try auto-migration via Management API ───────────────────
  if (autoRun && process.env.SUPABASE_ACCESS_TOKEN) {
    const sqlPath = join(process.cwd(), "MASTER-MIGRATION.sql");
    let sql: string;
    try {
      sql = readFileSync(sqlPath, "utf-8");
    } catch {
      return NextResponse.json({ error: "MASTER-MIGRATION.sql not found" }, { status: 500 });
    }

    const result = await runMigration(sql);

    if (result.success) {
      const nowExisting = await getExistingTables();
      const { count: agentCount } = await supabaseAdmin
        .from("agents")
        .select("*", { count: "exact", head: true });

      return NextResponse.json({
        status: "migrated",
        message: `Migration complete! ${nowExisting.length} tables created, ${agentCount ?? 0} agents seeded.`,
        tables: { created: nowExisting.length, missing: 19 - nowExisting.length },
        agents: agentCount ?? 0,
        nextSteps: [
          "1. Set NEXT_PUBLIC_APP_URL=https://the-hive-iota.vercel.app in Vercel dashboard",
          "2. Set APOLLO_API_KEY=U_OwJFeMWE_u9YHSXTVm2Q in Vercel dashboard",
          "3. Trigger any cron at /status to start the pipelines",
        ],
      });
    } else {
      // Auto-migration failed — fall through to manual instructions
      return NextResponse.json({
        status: "auto_migration_failed",
        error: result.error,
        manual_url: SUPABASE_URL,
        missing_tables: missing,
        instructions: [
          `1. Go to: ${SUPABASE_URL}`,
          "2. Open MASTER-MIGRATION.sql from the-hive/ folder",
          "3. Paste the entire SQL and click 'Run'",
          "4. All 19 tables + 40 agents will be created",
          "5. Re-visit /api/setup to confirm",
        ],
      }, { status: 200 });
    }
  }

  // ── 3. Return status + instructions ───────────────────────────────────────
  const hasToken = !!process.env.SUPABASE_ACCESS_TOKEN;
  const autoRunUrl = `${url.origin}/api/setup?run=1`;

  return NextResponse.json({
    status: "needs_migration",
    message: `${missing.length} tables missing. Database not set up yet.`,
    tables: {
      existing: existing.length,
      missing: missing.length,
      missing_list: missing,
    },
    auto_run: hasToken
      ? { available: true, url: autoRunUrl, instruction: `Visit ${autoRunUrl} to run migration automatically` }
      : { available: false, instruction: "Set SUPABASE_ACCESS_TOKEN in .env.local to enable auto-migration" },
    manual: {
      url: SUPABASE_URL,
      steps: [
        `1. Open: ${SUPABASE_URL}`,
        "2. Copy contents of MASTER-MIGRATION.sql",
        "3. Paste and click Run",
        "4. Visit /api/setup again to verify",
      ],
    },
    critical_env_vars: {
      must_set_now: [
        "NEXT_PUBLIC_APP_URL=https://the-hive-iota.vercel.app (in Vercel dashboard)",
        "APOLLO_API_KEY=U_OwJFeMWE_u9YHSXTVm2Q (in Vercel dashboard)",
      ],
    },
  });
}
