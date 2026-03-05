/**
 * POST /api/airllm/query — RAG query against ingested knowledge base
 * GET  /api/airllm/query?q=topic — Quick query via GET
 *
 * Scout/Sage use this to ask deep questions against ingested books/papers.
 */

import { NextResponse } from "next/server";
import { isAirLLMAvailable, queryKnowledgeBase, sageResearch } from "@/lib/services/airllm-rag-service";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const question = searchParams.get("q");
  if (!question) {
    return NextResponse.json({ ok: false, error: "Required: ?q=your+question" }, { status: 400 });
  }

  const running = await isAirLLMAvailable();
  if (!running) {
    return NextResponse.json({
      ok: false,
      error: "AirLLM server not running. Start: cd _repos/airllm && python api_wrapper.py",
      running: false,
    }, { status: 503 });
  }

  const result = await sageResearch(question);
  return NextResponse.json({ ok: true, question, answer: result });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { question, docId, topK, maxTokens } = body;

  if (!question) {
    return NextResponse.json({ ok: false, error: "Required: question" }, { status: 400 });
  }

  const running = await isAirLLMAvailable();
  if (!running) {
    return NextResponse.json({
      ok: false,
      error: "AirLLM server not running",
      startCommand: "cd d:/ship-faster/_repos/airllm && python api_wrapper.py",
    }, { status: 503 });
  }

  try {
    const result = await queryKnowledgeBase(question, { docId, topK, maxTokens });
    return NextResponse.json({ ok: true, question, ...result });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
