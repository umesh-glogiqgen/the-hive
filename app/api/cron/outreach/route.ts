import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendIntroductionEmail } from "@/lib/services/outreach-service";
import { createSignal } from "@/lib/services/signal-service";
import { checkForClientReplies } from "@/lib/services/reply-tracker";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/outreach
 * Finds all prospects with status="found" AND a known email that have NOT been emailed yet.
 * Sends the intro cold email to each one.
 * Called automatically by instrumentation.ts every 6 hours.
 * Also called manually from the /acquire page.
 */
export async function GET() {
  const startedAt = Date.now();

  // Get all prospects that have an email but haven't been emailed yet
  const { data: prospects, error } = await supabaseAdmin
    .from("prospects")
    .select("id, company_name, email, need, industry, platform")
    .eq("status", "found")
    .neq("email", "")
    .not("email", "is", null)
    .order("score", { ascending: false }) // highest scored prospects first
    .limit(20); // max 20 emails per run to avoid Resend rate limits

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  if (!prospects || prospects.length === 0) {
    return NextResponse.json({
      success: true,
      message: "No un-contacted prospects with known emails found",
      sent: 0,
    });
  }

  await createSignal(
    "forge",
    "started",
    `Starting outreach to ${prospects.length} prospects with known emails...`
  );

  const results: { company: string; email: string; success: boolean }[] = [];

  for (const prospect of prospects) {
    const sent = await sendIntroductionEmail(prospect.id);
    results.push({ company: prospect.company_name, email: prospect.email, success: sent });
    // Small delay between emails to avoid spam triggers
    await new Promise(r => setTimeout(r, 2000));
  }

  const succeeded = results.filter(r => r.success).length;
  const failed    = results.filter(r => !r.success).length;

  await createSignal(
    "forge",
    "completed",
    `Outreach complete — sent ${succeeded} intro emails, ${failed} skipped (no email or already contacted)`,
    { sent: succeeded, failed, total: prospects.length }
  );

  // ── Also check Gmail for any client replies ─────────────────────────────
  const replies = await checkForClientReplies();

  return NextResponse.json({
    success: true,
    message: `Sent ${succeeded} cold emails. Replies go to klenin795@gmail.com`,
    sent: succeeded,
    failed,
    new_replies: replies.newReplies,
    replied_from: replies.prospects,
    duration_ms: Date.now() - startedAt,
    results,
  });
}
