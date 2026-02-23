/**
 * WhatsApp Inbound Webhook
 * go-whatsapp-web-multidevice sends POST here on every incoming message.
 * Configure in Docker UI: Settings → Webhook URL → http://your-hive/api/whatsapp/webhook
 *
 * Flow: Incoming WhatsApp → parse → create task → route to Aide/Hunter agent
 */

import { NextRequest, NextResponse } from "next/server";
import { parseWhatsAppWebhook } from "@/lib/services/whatsapp-service";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    // Optional webhook secret validation
    const secret = process.env.WHATSAPP_WEBHOOK_SECRET;
    if (secret) {
      const provided = req.headers.get("x-webhook-secret") || req.headers.get("authorization");
      if (!provided || !provided.includes(secret)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const payload = await req.json();
    const message = parseWhatsAppWebhook(payload);

    if (!message) {
      return NextResponse.json({ status: "ignored" });
    }

    // Determine which agent to route to
    const body = message.body.toLowerCase();
    let agentId = "aide";     // default: operations assistant
    let priority = "normal";

    if (body.includes("job") || body.includes("hire") || body.includes("freelance") || body.includes("apply")) {
      agentId = "hunter";
      priority = "high";
    } else if (body.includes("research") || body.includes("find") || body.includes("search")) {
      agentId = "scout";
    } else if (body.includes("write") || body.includes("blog") || body.includes("content")) {
      agentId = "quill";
    } else if (body.includes("price") || body.includes("invoice") || body.includes("revenue")) {
      agentId = "ledger";
    }

    // Create a task from the WhatsApp message
    const { data: task, error } = await supabase
      .from("tasks")
      .insert({
        title:       `WhatsApp: ${message.body.slice(0, 80)}`,
        description: `WhatsApp message from ${message.fromName || message.from}:\n\n${message.body}`,
        agent_id:    agentId,
        status:      "queued",
        priority,
        input: {
          source:    "whatsapp",
          from:      message.from,
          fromName:  message.fromName,
          isGroup:   message.isGroup,
          timestamp: message.timestamp,
        },
      })
      .select("id")
      .single();

    if (error) {
      console.error("[WhatsApp webhook] DB insert error:", error);
      return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
    }

    return NextResponse.json({ status: "queued", taskId: task.id, agentId });
  } catch (err) {
    console.error("[WhatsApp webhook] Error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// Health check
export async function GET(): Promise<NextResponse> {
  return NextResponse.json({ status: "whatsapp webhook ready" });
}
