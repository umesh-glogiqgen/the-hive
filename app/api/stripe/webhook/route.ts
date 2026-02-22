// POST /api/stripe/webhook — handles Stripe events after payment
// Set up in Stripe Dashboard: Webhooks → Add endpoint → /api/stripe/webhook
// Events to listen for: checkout.session.completed
//
// On payment:
//   1. Saves client to `clients` table with access_token
//   2. Emails client their portal link (via Resend)
//   3. Sends Kevin a Telegram alert: "💳 $X paid by Company!"
//   4. Queues a task for agents to start the project

import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { sendAlert } from "@/lib/services/social-post";

export const dynamic = "force-dynamic";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://the-hive-iota.vercel.app";

async function sendClientEmail(
  email: string,
  name: string,
  packageName: string,
  accessToken: string
): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return false;

  const portalUrl = `${APP_URL}/portal?token=${accessToken}`;

  const html = `
<!DOCTYPE html>
<html>
<body style="background:#050508;color:#fff;font-family:sans-serif;padding:40px 20px;max-width:600px;margin:0 auto">
  <div style="text-align:center;margin-bottom:32px">
    <div style="display:inline-block;background:#facc15;color:#000;font-weight:900;padding:8px 12px;border-radius:8px;font-size:18px">⬡ THE HIVE</div>
  </div>
  <h1 style="font-size:28px;font-weight:900;margin-bottom:8px">Welcome, ${name}! 🎉</h1>
  <p style="color:#94a3b8;margin-bottom:24px">Your <strong style="color:#fff">${packageName}</strong> is confirmed. Our 33 AI agents are already starting on your project.</p>

  <div style="background:#0f172a;border:1px solid #1e293b;border-radius:12px;padding:24px;margin-bottom:24px">
    <h2 style="font-size:16px;font-weight:700;margin-bottom:16px;color:#facc15">Your next steps:</h2>
    <div style="margin-bottom:12px">
      <strong>1. Access your client portal</strong>
      <p style="color:#94a3b8;font-size:14px;margin:4px 0 0">See real-time progress, deliverables, and submit requests.</p>
    </div>
    <div style="margin-bottom:12px">
      <strong>2. Watch agents work</strong>
      <p style="color:#94a3b8;font-size:14px;margin:4px 0 0">Live dashboard at <a href="${APP_URL}/live" style="color:#facc15">${APP_URL}/live</a></p>
    </div>
    <div>
      <strong>3. Expect delivery in your timeline</strong>
      <p style="color:#94a3b8;font-size:14px;margin:4px 0 0">Kevin will reach out within 24h to confirm scope.</p>
    </div>
  </div>

  <div style="text-align:center;margin-bottom:32px">
    <a href="${portalUrl}"
       style="display:inline-block;background:#facc15;color:#000;font-weight:900;padding:14px 32px;border-radius:10px;text-decoration:none;font-size:16px">
      🔐 Access Your Client Portal
    </a>
    <p style="color:#475569;font-size:12px;margin-top:8px">Your access token: <code style="background:#1e293b;padding:2px 6px;border-radius:4px">${accessToken}</code></p>
  </div>

  <p style="color:#475569;font-size:13px;text-align:center">Questions? Reply to this email — Kevin reads every one.<br>You can also reach out via your portal.</p>
</body>
</html>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "onboarding@resend.dev",
        to: [email],
        reply_to: process.env.FOUNDER_EMAIL || "klenin795@gmail.com",
        subject: `✅ Your ${packageName} is confirmed — here's your portal link`,
        html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeKey || !webhookSecret) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 400 });
  }

  const body = await req.text();
  const sig  = req.headers.get("stripe-signature") || "";

  try {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(stripeKey, { apiVersion: "2026-01-28.clover" });

    const event = stripe.webhooks.constructEvent(body, sig, webhookSecret);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as {
        id: string;
        amount_total: number | null;
        customer_details: { email: string | null; name: string | null } | null;
        metadata: { packageId?: string; packageName?: string; price?: string } | null;
      };

      const email       = session.customer_details?.email || "";
      const name        = session.customer_details?.name  || "New Client";
      const packageId   = session.metadata?.packageId    || "starter";
      const packageName = session.metadata?.packageName  || "Starter Sprint";
      const amount      = (session.amount_total || 0) / 100;

      // Generate unique access token
      const accessToken = crypto.randomUUID();

      // 1. Save client to DB
      const { data: client } = await supabaseAdmin
        .from("clients")
        .insert({
          name,
          email,
          company: name,
          contact: email,
          platform: "stripe",
          status: "hired",
          budget: `$${amount}`,
          proposal: `${packageName} — paid via Stripe. Amount: $${amount}`,
          notes: `Package: ${packageId}. Session: ${session.id}`,
          metadata: { access_token: accessToken, stripe_session_id: session.id, package_id: packageId },
        })
        .select("id")
        .single();

      // 2. Log to revenue table
      try {
        await supabaseAdmin.from("revenue").insert({
          type: "income",
          category: "client_payment",
          amount,
          currency: "USD",
          description: `${packageName} — ${name} (${email})`,
          source: "stripe",
          metadata: { package_id: packageId, stripe_session_id: session.id, client_id: client?.id },
        });
      } catch {} // revenue table may not exist yet

      // 3. Queue a task for agents to start working
      try {
        await supabaseAdmin.from("tasks").insert({
          agent_id: "forge",
          title: `[NEW CLIENT] ${name}: ${packageName}`,
          description: `New paid client onboarded. Package: ${packageName}. Budget: $${amount}. Email: ${email}. Start project immediately.`,
          status: "queued",
          priority: 10,
          input: { clientId: client?.id, clientEmail: email, clientName: name, packageId, amount, portalToken: accessToken },
        });
      } catch {}

      // 4. Email client their portal access
      const emailSent = await sendClientEmail(email, name, packageName, accessToken);

      // 5. Alert Kevin on Telegram
      await sendAlert(
        `💳 *New Client Paid!*\n\n` +
        `*Package:* ${packageName}\n` +
        `*Amount:* $${amount}\n` +
        `*Client:* ${name}\n` +
        `*Email:* ${email}\n` +
        `*Portal token:* \`${accessToken}\`\n\n` +
        `${emailSent ? "✅ Welcome email sent" : "⚠️ Email send failed — contact manually"}\n` +
        `Agents are starting on their project now.`
      );

      console.log(`[Stripe] ✓ Payment processed: ${name} (${email}) — ${packageName} $${amount}`);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Stripe webhook] error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 400 });
  }
}
