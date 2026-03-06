/**
 * POST /api/airllm/ingest — Ingest a book/PDF/URL into local knowledge base
 *
 * AirLLM lets Scout/Sage read full books, research papers, and websites.
 * All stored locally at ~/.airllm/rag/ — no cloud, no cost.
 *
 * Start AirLLM server first:
 *   cd d:/ship-faster/_repos/airllm
 *   pip install airllm fastapi uvicorn pymupdf requests rank_bm25
 *   python api_wrapper.py
 *   → AIRLLM_URL=http://localhost:8000/v1
 */

import { NextResponse } from "next/server";
import { isAirLLMAvailable, ingestDocument, ingestBookList, FREE_BUSINESS_BOOKS } from "@/lib/services/airllm-rag-service";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { source, sourceType, title, preset } = body;

  const running = await isAirLLMAvailable();
  if (!running) {
    return NextResponse.json({
      ok: false,
      error: "AirLLM server not running",
      startCommand: "cd d:/ship-faster/_repos/airllm && python api_wrapper.py",
      envNeeded: "AIRLLM_URL=http://localhost:8000/v1",
    }, { status: 503 });
  }

  // Preset: ingest all free business books from Project Gutenberg
  if (preset === "business-books") {
    const results = await ingestBookList(FREE_BUSINESS_BOOKS);
    return NextResponse.json({
      ok: true,
      preset: "business-books",
      ingested: results.length,
      books: results.map(r => ({ title: r.title, chunks: r.chunks })),
    });
  }

  // Preset: ingest key AI research papers (arXiv PDFs)
  if (preset === "ai-research") {
    const AI_PAPERS = [
      { url: "https://arxiv.org/pdf/2307.09288", title: "LLaMA 2 Paper" },
      { url: "https://arxiv.org/pdf/2312.11805", title: "Gemini Technical Report" },
      { url: "https://arxiv.org/pdf/2303.08774", title: "GPT-4 Technical Report" },
      { url: "https://arxiv.org/pdf/2309.00267", title: "Large Language Models: Survey" },
    ];
    const results = await ingestBookList(AI_PAPERS);
    return NextResponse.json({
      ok: true,
      preset: "ai-research",
      ingested: results.length,
      papers: results.map(r => ({ title: r.title, chunks: r.chunks })),
    });
  }

  if (!source) {
    return NextResponse.json({
      ok: false,
      error: "Required: source (URL, file path, or text). Or preset: 'business-books' | 'ai-research'",
    }, { status: 400 });
  }

  try {
    const result = await ingestDocument(source, { sourceType, title });
    return NextResponse.json({ ...result, ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
