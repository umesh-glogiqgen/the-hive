/**
 * GET /api/test/email
 * Tests email sending — sends a test email to yourself.
 * Shows exactly which provider worked or why each failed.
 */

import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const dynamic = "force-dynamic";

export async function GET() {
  const results: Record<string, unknown> = {};
  const to = process.env.FOUNDER_EMAIL || process.env.GMAIL_USER || "klenin795@gmail.com";

  // Show what keys are set
  results.keys = {
    GMAIL_USER: process.env.GMAIL_USER ? `${process.env.GMAIL_USER}` : "NOT SET",
    GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD ? `set (${process.env.GMAIL_APP_PASSWORD.length} chars)` : "NOT SET",
    RESEND_API_KEY: process.env.RESEND_API_KEY ? "set" : "NOT SET",
    SMTP2GO_API_KEY: process.env.SMTP2GO_API_KEY ? "set" : "NOT SET",
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN ? "set" : "NOT SET",
  };
  results.sendingTo = to;

  // Test 1: Gmail SMTP
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: { user, pass },
      });

      // Verify connection first
      await transporter.verify();
      results.gmail_verify = "OK — connected to Gmail SMTP";

      const info = await transporter.sendMail({
        from: `"The Hive Test" <${user}>`,
        to,
        subject: "The Hive — Email Test (working!)",
        html: "<h2>Email works!</h2><p>Gmail SMTP is sending correctly. This was sent by <b>/api/test/email</b>.</p>",
      });
      results.gmail_send = { success: true, messageId: info.messageId };
    } catch (e) {
      results.gmail_error = String(e);
    }
  } else {
    results.gmail_error = "GMAIL_USER or GMAIL_APP_PASSWORD not set";
  }

  // Test 2: Resend
  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: `The Hive <${process.env.EMAIL_FROM || "onboarding@resend.dev"}>`,
          to: [to],
          subject: "Resend test",
          html: "<p>Resend works!</p>",
        }),
      });
      const data = await res.json();
      results.resend = res.ok ? { success: true, data } : { success: false, status: res.status, data };
    } catch (e) {
      results.resend_error = String(e);
    }
  }

  // Test 3: Telegram
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: "Test from /api/test/email — Telegram is working!",
        }),
      });
      results.telegram = res.ok ? "OK" : `Failed: ${res.status}`;
    } catch (e) {
      results.telegram_error = String(e);
    }
  }

  return NextResponse.json(results, { status: 200 });
}
