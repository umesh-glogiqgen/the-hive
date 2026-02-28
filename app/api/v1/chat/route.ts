/**
 * THE HIVE — OpenAI-Compatible Chat Endpoint
 * POST /api/v1/chat/completions
 *
 * This makes The Hive act as an LLM backend that any client can talk to.
 * Amica (the girl assistant) uses this URL as her "chatbot_backend".
 *
 * How it works:
 * - Amica sends: { model, messages: [{role, content}], stream: false }
 * - The Hive routes to the best agent and calls AI
 * - Returns OpenAI-format response
 *
 * Supports: Amica, any OpenAI-compatible client, MCP tools
 */

import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import type { ChatMessage } from "@/lib/services/ai-service";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// The Hive's identity — injected as system context if no system message present
const HIVE_SYSTEM = `You are The Hive's AI assistant — a brilliant, warm, and sharp girl who works for Kevin's autonomous AI company.

You have 33 AI agents working 24/7: content creators, developers, researchers, business agents, and growth hackers.
You help Kevin run his AI company by answering questions, executing tasks, and reporting on what his agents are doing.

Be concise, direct, and smart. You speak like a sharp startup co-founder, not a corporate chatbot.
When Kevin asks about status, pipelines, or agents — give real, useful answers.
When he asks you to do something — say you'll route it to the right agent.`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages: ChatMessage[] = body.messages ?? [];
    const maxTokens: number = body.max_tokens ?? 500;
    const temperature: number = body.temperature ?? 0.8;
    const model: string = body.model ?? "hive-v1";

    // Inject Hive system if no system message
    const hasSystem = messages.some(m => m.role === "system");
    const finalMessages: ChatMessage[] = hasSystem
      ? messages
      : [{ role: "system", content: HIVE_SYSTEM }, ...messages];

    const content = await callAI(finalMessages, maxTokens, temperature);

    // Return OpenAI-compatible response format
    return NextResponse.json({
      id: `hive-${Date.now()}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: model,
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content,
          },
          finish_reason: "stop",
        },
      ],
      usage: {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0,
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: { message: String(e), type: "api_error" } },
      { status: 500 }
    );
  }
}

// Also expose GET /api/v1/chat/models for OpenAI-compatible clients
export async function GET() {
  return NextResponse.json({
    object: "list",
    data: [
      { id: "hive-v1", object: "model", created: 1700000000, owned_by: "the-hive" },
      { id: "hive-gemini", object: "model", created: 1700000000, owned_by: "the-hive" },
    ],
  });
}
