/**
 * OSINT API Route — trigger Phantom agent for intelligence gathering
 * POST { target, type: "username"|"email"|"domain"|"full" }
 * Creates a task for Phantom agent and returns the result
 */

import { NextRequest, NextResponse } from "next/server";
import { lookupUsername, lookupGoogleAccount, fullProfileScan, formatOsintReport, isOsintRunning } from "@/lib/services/osint-service";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json();
    const { target, type = "username" } = body;

    if (!target) {
      return NextResponse.json({ error: "target is required" }, { status: 400 });
    }

    // Check OSINT API availability
    const running = await isOsintRunning();
    if (!running) {
      return NextResponse.json({
        error: "OSINT API not running. Start the Python wrapper: cd _repos/osint-api && python server.py",
        setup: "See: https://github.com/sherlock-project/sherlock",
      }, { status: 503 });
    }

    // Run appropriate OSINT tool
    let report = null;
    if (type === "email") {
      report = await lookupGoogleAccount(target);
    } else if (type === "full" || type === "domain") {
      report = await fullProfileScan(target);
    } else {
      report = await lookupUsername(target);
    }

    if (!report) {
      return NextResponse.json({ error: "OSINT scan failed or returned no results" }, { status: 500 });
    }

    // Save to Supabase
    const { data: saved } = await supabase
      .from("osint_reports")
      .insert({
        target:          report.target,
        target_type:     report.targetType,
        tool:            report.tool,
        platforms_found: report.platforms.filter(p => p.found),
        total_found:     report.totalFound,
        full_report:     report.fullReport,
        agent_id:        "phantom",
      })
      .select("id")
      .single();

    const formatted = formatOsintReport(report);

    return NextResponse.json({
      id:          saved?.id,
      target,
      type,
      totalFound:  report.totalFound,
      totalChecked: report.totalChecked,
      platforms:   report.platforms.filter(p => p.found),
      report:      formatted,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function GET(): Promise<NextResponse> {
  // Return recent OSINT reports
  const { data } = await supabase
    .from("osint_reports")
    .select("id, target, target_type, tool, total_found, total_checked, created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  return NextResponse.json({ reports: data || [] });
}
