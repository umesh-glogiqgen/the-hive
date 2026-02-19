import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendEmail } from "@/lib/services/email-service";

export const dynamic = "force-dynamic";

/**
 * POST /api/form-submit
 * Universal contact/lead form handler for all websites built by The Hive.
 *
 * Body:
 *   siteId     - which website submitted the form (e.g. "propflow", "fittrack")
 *   name       - lead's name
 *   email      - lead's email
 *   message    - form message / enquiry
 *   phone?     - optional phone
 *   budget?    - optional budget range
 *   source?    - where they found us (e.g. "google", "twitter")
 *
 * Actions:
 *   1. Store lead in Supabase `leads` table
 *   2. Forward notification email to founder
 *   3. Send auto-reply to the lead
 *   4. Create a Hive signal so agents can see new inbound leads
 *   5. Auto-create a Forge task to write a follow-up proposal (if budget provided)
 */
export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { siteId, name, email, message, phone, budget, source } = body;

  if (!email || !name || !message) {
    return NextResponse.json(
      { error: "name, email, and message are required" },
      { status: 400 }
    );
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const leadId = crypto.randomUUID();
  const founderEmail = process.env.FOUNDER_EMAIL || process.env.RESEND_FROM_EMAIL || "";

  // 1. Store lead in Supabase
  const { error: dbError } = await supabase.from("leads").insert({
    id: leadId,
    site_id: siteId || "unknown",
    name,
    email,
    message,
    phone: phone || null,
    budget: budget || null,
    source: source || "direct",
    status: "new",
    created_at: new Date().toISOString(),
  });

  if (dbError && dbError.code !== "42P01") {
    // 42P01 = table doesn't exist yet — non-fatal, we continue
    console.error("[form-submit] Supabase insert error:", dbError.message);
  }

  // 2. Notify founder
  if (founderEmail) {
    try {
      await sendEmail(
        founderEmail,
        `🎯 New Lead from ${siteId || "website"}: ${name}`,
        `<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
          <h2 style="color:#f59e0b">New Inbound Lead</h2>
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px;font-weight:bold">Site</td><td>${siteId || "unknown"}</td></tr>
            <tr><td style="padding:8px;font-weight:bold">Name</td><td>${name}</td></tr>
            <tr><td style="padding:8px;font-weight:bold">Email</td><td><a href="mailto:${email}">${email}</a></td></tr>
            ${phone ? `<tr><td style="padding:8px;font-weight:bold">Phone</td><td>${phone}</td></tr>` : ""}
            ${budget ? `<tr><td style="padding:8px;font-weight:bold">Budget</td><td>${budget}</td></tr>` : ""}
            ${source ? `<tr><td style="padding:8px;font-weight:bold">Source</td><td>${source}</td></tr>` : ""}
          </table>
          <h3>Message:</h3>
          <p style="background:#f3f4f6;padding:16px;border-radius:8px">${message}</p>
          <p style="color:#6b7280;font-size:12px">Lead ID: ${leadId} | Received: ${new Date().toUTCString()}</p>
        </div>`
      );
    } catch { /* email failure is non-fatal */ }
  }

  // 3. Auto-reply to the lead
  try {
    await sendEmail(
      email,
      `Thanks for reaching out, ${name.split(" ")[0]}!`,
      `<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#f59e0b">Got your message!</h2>
        <p>Hi ${name.split(" ")[0]},</p>
        <p>Thanks for getting in touch. We've received your message and will get back to you within 24 hours.</p>
        ${budget ? `<p>We'll prepare a proposal based on your budget of <strong>${budget}</strong>.</p>` : ""}
        <p>In the meantime, feel free to reply to this email with any additional details.</p>
        <br>
        <p>Best,<br><strong>The Hive Team</strong></p>
        <p style="color:#6b7280;font-size:12px">Reference: ${leadId}</p>
      </div>`
    );
  } catch { /* auto-reply failure is non-fatal */ }

  // 4. Create a signal so the dashboard shows new leads
  try {
    await supabase.from("signals").insert({
      agent_id: "forge",
      type: "lead",
      message: `📥 New lead from ${siteId || "website"}: ${name} (${email})${budget ? ` — Budget: ${budget}` : ""}`,
      metadata: { leadId, siteId, name, email, budget, source },
    });
  } catch { /* signal failure is non-fatal */ }

  // 5. Auto-create Forge proposal task if budget is provided
  if (budget) {
    try {
      await supabase.from("tasks").insert({
        id: crypto.randomUUID(),
        agent_id: "forge",
        title: `Write proposal for ${name} from ${siteId || "website"}`,
        description: `Lead enquiry: ${message}`,
        status: "queued",
        priority: 8,
        input: {
          clientEmail: email,
          clientName: name,
          platform: siteId || "Website",
          budget,
          jobDescription: message,
          phone: phone || null,
          leadId,
        },
      });
    } catch { /* task creation failure is non-fatal */ }
  }

  return NextResponse.json({
    success: true,
    message: "Form received! We'll be in touch within 24 hours.",
    leadId,
  });
}

/**
 * GET /api/form-submit
 * Returns the form embed snippet for any website built by The Hive.
 *
 * Usage: GET /api/form-submit?siteId=propflow
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const siteId = searchParams.get("siteId") || "website";
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

  const snippet = `<!-- The Hive Contact Form — paste into any website -->
<form id="hive-form" style="display:flex;flex-direction:column;gap:12px;max-width:480px">
  <input name="name"    placeholder="Your name"    required style="padding:10px;border-radius:6px;border:1px solid #ccc" />
  <input name="email"   placeholder="Your email"   required type="email" style="padding:10px;border-radius:6px;border:1px solid #ccc" />
  <input name="budget"  placeholder="Budget (optional)" style="padding:10px;border-radius:6px;border:1px solid #ccc" />
  <textarea name="message" placeholder="How can we help?" required rows="4" style="padding:10px;border-radius:6px;border:1px solid #ccc"></textarea>
  <button type="submit" style="padding:12px;background:#f59e0b;color:#000;border:none;border-radius:6px;font-weight:bold;cursor:pointer">Send Message</button>
  <div id="hive-form-msg" style="display:none;padding:10px;border-radius:6px;background:#d1fae5;color:#065f46"></div>
</form>
<script>
document.getElementById('hive-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('button');
  btn.textContent = 'Sending...';
  btn.disabled = true;
  try {
    const res = await fetch('${baseUrl}/api/form-submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        siteId: '${siteId}',
        name: f.name.value,
        email: f.email.value,
        budget: f.budget?.value || '',
        message: f.message.value,
        source: document.referrer || 'direct',
      }),
    });
    const data = await res.json();
    const msg = document.getElementById('hive-form-msg');
    msg.textContent = data.message || 'Sent!';
    msg.style.display = 'block';
    f.reset();
  } catch {
    alert('Something went wrong. Please try again.');
  } finally {
    btn.textContent = 'Send Message';
    btn.disabled = false;
  }
});
</script>`;

  return NextResponse.json({
    siteId,
    snippet,
    endpoint: `POST ${baseUrl}/api/form-submit`,
    requiredFields: ["name", "email", "message"],
    optionalFields: ["phone", "budget", "source"],
    note: "Paste the snippet into any HTML website. Leads auto-route to Forge for proposal generation.",
  });
}
