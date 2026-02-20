import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendNextFollowUp } from "@/lib/services/outreach-service";
import { createSignal } from "@/lib/services/signal-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/followup
 * Continues the 7-email drip sequence for prospects who:
 *   - Have been emailed (status = 'emailed')
 *   - Have NOT replied (status != 'replied')
 *   - Last contact was N days ago (matches the sequence schedule)
 *
 * Email drip schedule (days since last email):
 *   Email 1 → Email 2 after 2 days
 *   Email 2 → Email 3 after 3 days
 *   Email 3 → Email 4 after 4 days
 *   Email 4 → Email 5 after 5 days
 *   Email 5 → Email 6 after 7 days
 *   Email 6 → Email 7 after 7 days
 *
 * Called from instrumentation.ts every 12 hours.
 */

// Days to wait before sending the next email in sequence
const FOLLOW_UP_DELAYS = [0, 2, 3, 4, 5, 7, 7]; // index = email_number - 1

export async function GET() {
  const startedAt = Date.now();

  // Get emailed prospects who haven't replied and have a last_contact_at
  const { data: prospects, error } = await supabaseAdmin
    .from("prospects")
    .select("id, company_name, email, last_contact_at")
    .in("status", ["emailed"])  // only actively dripping — not replied/won/lost
    .not("email", "is", null)
    .neq("email", "")
    .not("last_contact_at", "is", null)
    .order("last_contact_at", { ascending: true })
    .limit(30);

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  if (!prospects || prospects.length === 0) {
    return NextResponse.json({ success: true, message: "No prospects due for follow-up", sent: 0 });
  }

  const now = Date.now();
  let sent = 0;
  let skipped = 0;

  for (const prospect of prospects) {
    // Find last sent email number
    const { data: lastEmail } = await supabaseAdmin
      .from("outreach_campaigns")
      .select("email_number, sent_at")
      .eq("prospect_id", prospect.id)
      .eq("status", "sent")
      .order("email_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!lastEmail) { skipped++; continue; }

    const emailNum   = lastEmail.email_number;
    if (emailNum >= 7) { skipped++; continue; } // sequence complete

    // Check if enough time has passed since last email
    const sentAt     = new Date(lastEmail.sent_at).getTime();
    const daysNeeded = FOLLOW_UP_DELAYS[emailNum] ?? 7;
    const daysWaited = (now - sentAt) / (24 * 60 * 60 * 1000);

    if (daysWaited < daysNeeded) { skipped++; continue; }

    // Time to send next email!
    const ok = await sendNextFollowUp(prospect.id);
    if (ok) {
      sent++;
      console.log(`[Followup] Sent email ${emailNum + 1} to ${prospect.company_name}`);
    } else {
      skipped++;
    }

    // Small delay to avoid rate limits
    await new Promise(r => setTimeout(r, 1500));
  }

  if (sent > 0) {
    await createSignal(
      "forge",
      "completed",
      `Follow-up drip: sent ${sent} emails to warm prospects`,
      { sent, skipped, total: prospects.length }
    );
  }

  return NextResponse.json({
    success: true,
    message: `Follow-up drip complete — sent ${sent} emails, ${skipped} not yet due`,
    sent,
    skipped,
    duration_ms: Date.now() - startedAt,
  });
}
