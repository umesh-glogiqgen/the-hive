/**
 * GET    /api/airllm/documents — List all ingested knowledge
 * DELETE /api/airllm/documents?id=docId — Remove a document
 * GET    /api/airllm/documents?status=1 — Just check if AirLLM is online
 */

import { NextResponse } from "next/server";
import { isAirLLMAvailable, listDocuments, removeDocument } from "@/lib/services/airllm-rag-service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const running = await isAirLLMAvailable();

  if (searchParams.get("status")) {
    return NextResponse.json({ ok: true, running, url: process.env.AIRLLM_URL || "http://localhost:8000/v1" });
  }

  if (!running) {
    return NextResponse.json({
      ok: true,
      running: false,
      documents: [],
      message: "AirLLM offline — start: cd _repos/airllm && python api_wrapper.py",
    });
  }

  const documents = await listDocuments();
  return NextResponse.json({
    ok: true,
    running: true,
    count: documents.length,
    totalChunks: documents.reduce((sum, d) => sum + d.chunk_count, 0),
    documents,
  });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Required: ?id=docId" }, { status: 400 });

  const ok = await removeDocument(id);
  return NextResponse.json({ ok, id });
}
