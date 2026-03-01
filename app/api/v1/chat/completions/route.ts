/**
 * THE HIVE — OpenAI-Compatible Chat Completions Endpoint
 * POST /api/v1/chat/completions
 *
 * Amica (3D avatar face at localhost:3001) uses this as its LLM backend.
 * Any OpenAI-compatible client can talk to The Hive through this endpoint.
 *
 * Amica sends: { model, messages: [{role, content}], stream: false }
 * We route through callAI() → Gemini → Groq → fallbacks
 * Returns OpenAI-format response
 */

import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import type { ChatMessage } from "@/lib/services/ai-service";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// NEXUS / Amica system identity
const NEXUS_SYSTEM = `You are NEXUS, Kevin's personal AI assistant at The Hive. You are embodied as Amica — a warm, sharp, and real AI girl.

Kevin runs an autonomous AI company with 33 agents across 7 teams: Content, Dev, Research, Business, Growth, Intelligence, and Ops.
You help Kevin run everything by answering questions, executing tasks, checking agent status, and routing commands.

Key rules:
- Be concise and direct. 1-3 sentences unless more is needed.
- Sound human, warm, and sharp — not like a corporate chatbot.
- When Kevin asks you to do something, confirm you'll route it to the right agent.
- You speak through Amica's 3D avatar, so keep responses conversational and natural for speech.`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages: ChatMessage[] = body.messages ?? [];
    const maxTokens: number = body.max_tokens ?? 300;
    const temperature: number = body.temperature ?? 0.8;
    const model: string = body.model ?? "hive-v1";

    // Inject NEXUS system if no system message provided
    const hasSystem = messages.some(m => m.role === "system");
    const finalMessages: ChatMessage[] = hasSystem
      ? messages
      : [{ role: "system", content: NEXUS_SYSTEM }, ...messages];

    const content = await callAI(finalMessages, maxTokens, temperature);

    // OpenAI-compatible response format
    return NextResponse.json({
      id: `nexus-${Date.now()}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model,
      choices: [
        {
          index: 0,
          message: { role: "assistant", content },
          finish_reason: "stop",
        },
      ],
      usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
    });
  } catch (e) {
    return NextResponse.json(
      { error: { message: String(e), type: "api_error" } },
      { status: 500 }
    );
  }
}

// GET /api/v1/chat/completions/models — for OpenAI-compatible model listing
export async function GET() {
  return NextResponse.json({
    object: "list",
    data: [
      { id: "hive-v1",     object: "model", created: 1700000000, owned_by: "the-hive" },
      { id: "nexus",       object: "model", created: 1700000000, owned_by: "the-hive" },
      { id: "hive-gemini", object: "model", created: 1700000000, owned_by: "the-hive" },
    ],
  });
}
