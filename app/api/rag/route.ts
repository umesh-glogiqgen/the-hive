/**
 * POST /api/rag/ingest   — ingest a book, PDF, or URL
 * POST /api/rag/query    — query the knowledge base
 * GET  /api/rag/docs     — list all ingested documents
 *
 * Used by Sage agent for deep research from real books.
 */
import { NextRequest, NextResponse } from "next/server";
import {
  ingestDocument,
  queryKnowledgeBase,
  listDocuments,
  isAirLLMAvailable,
  FREE_BUSINESS_BOOKS,
  ingestBookList,
} from "@/lib/services/airllm-rag-service";

export const runtime    = "nodejs";
export const maxDuration = 120;

export async function GET() {
  const online = await isAirLLMAvailable();
  const docs   = online ? await listDocuments() : [];
  return NextResponse.json({
    online,
    documents: docs,
    total: docs.length,
    tip: online
      ? "POST /api/rag with {action:'ingest',source:'...'} or {action:'query',question:'...'}"
      : "Start AirLLM: cd _repos/airllm && python api_wrapper.py",
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  const online = await isAirLLMAvailable();
  if (!online) {
    return NextResponse.json({
      error: "AirLLM server not running",
      fix: "cd d:/ship-faster/_repos/airllm && python api_wrapper.py",
    }, { status: 503 });
  }

  // Ingest a book / PDF / URL / text
  if (action === "ingest") {
    const { source, title, sourceType } = body;
    if (!source) return NextResponse.json({ error: "source required" }, { status: 400 });
    const result = await ingestDocument(source, { title, sourceType });
    return NextResponse.json(result);
  }

  // Load all free business books at once
  if (action === "ingest_free_books") {
    const results = await ingestBookList(FREE_BUSINESS_BOOKS);
    return NextResponse.json({ ok: true, ingested: results.length, books: results });
  }

  // RAG query
  if (action === "query") {
    const { question, docId, topK } = body;
    if (!question) return NextResponse.json({ error: "question required" }, { status: 400 });
    const result = await queryKnowledgeBase(question, { docId, topK });
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "action must be: ingest | ingest_free_books | query" }, { status: 400 });
}
