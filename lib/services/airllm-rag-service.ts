/**
 * AirLLM RAG Service — lets Sage, Scout, Nexus agents read books/PDFs/URLs
 *
 * Requires local AirLLM server running:
 *   cd d:/ship-faster/_repos/airllm
 *   pip install airllm fastapi uvicorn pymupdf requests rank_bm25
 *   python api_wrapper.py
 *
 * Add to .env.local:  AIRLLM_URL=http://localhost:8000/v1
 */

const BASE = process.env.AIRLLM_URL?.replace(/\/v1\/?$/, "") || "http://localhost:8000";

export interface RagDocument {
  id: string;
  title: string;
  source: string;
  kind: string;
  chunk_count: number;
  chars: number;
  ingested_at: number;
}

export interface IngestResult {
  ok: boolean;
  doc_id: string;
  title: string;
  chunks: number;
  chars: number;
}

export interface QueryResult {
  answer: string;
  chunks_used: number;
  sources: string[];
}

// Check if local AirLLM server is running
export async function isAirLLMAvailable(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

// Ingest a book, PDF, URL, or raw text into the local knowledge base
export async function ingestDocument(
  source: string,
  options?: {
    sourceType?: "pdf" | "url" | "file" | "text" | "auto";
    title?: string;
    chunkSize?: number;
  }
): Promise<IngestResult> {
  const res = await fetch(`${BASE}/v1/ingest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      source,
      source_type: options?.sourceType || "auto",
      title: options?.title,
      chunk_size: options?.chunkSize || 800,
    }),
    signal: AbortSignal.timeout(60_000), // PDFs can take time
  });

  if (!res.ok) throw new Error(`Ingest failed: ${await res.text()}`);
  return res.json();
}

// RAG query — searches all ingested docs and answers with local LLM
export async function queryKnowledgeBase(
  question: string,
  options?: {
    docId?: string;  // limit to one document
    topK?: number;
    maxTokens?: number;
  }
): Promise<QueryResult> {
  const res = await fetch(`${BASE}/v1/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      doc_id: options?.docId,
      top_k: options?.topK || 5,
      max_tokens: options?.maxTokens || 1000,
    }),
    signal: AbortSignal.timeout(120_000), // LLM inference can be slow
  });

  if (!res.ok) throw new Error(`Query failed: ${await res.text()}`);
  return res.json();
}

// List all ingested books/documents
export async function listDocuments(): Promise<RagDocument[]> {
  const res = await fetch(`${BASE}/v1/documents`, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) return [];
  const data = await res.json();
  return data.documents || [];
}

// Remove a document from the knowledge base
export async function removeDocument(docId: string): Promise<boolean> {
  const res = await fetch(`${BASE}/v1/documents/${docId}`, {
    method: "DELETE",
    signal: AbortSignal.timeout(5000),
  });
  return res.ok;
}

// Sage agent: deep research a topic using all ingested books
export async function sageResearch(topic: string): Promise<string> {
  const available = await isAirLLMAvailable();
  if (!available) {
    return `[AirLLM offline] Start with: cd _repos/airllm && python api_wrapper.py`;
  }

  const docs = await listDocuments();
  if (docs.length === 0) {
    return `[No books ingested] Use ingestDocument() to add books/PDFs first.`;
  }

  const result = await queryKnowledgeBase(topic, { topK: 8, maxTokens: 1500 });
  return result.answer;
}

// Quick ingest a list of book URLs (PDFs, web pages, Gutenberg books)
export async function ingestBookList(books: { url: string; title?: string }[]): Promise<IngestResult[]> {
  const results: IngestResult[] = [];
  for (const book of books) {
    try {
      const r = await ingestDocument(book.url, { title: book.title, sourceType: "auto" });
      results.push(r);
      console.log(`[airllm-rag] Ingested: ${r.title} (${r.chunks} chunks)`);
    } catch (err) {
      console.error(`[airllm-rag] Failed to ingest ${book.url}:`, err);
    }
  }
  return results;
}

// Pre-load business/startup books from Project Gutenberg (free, public domain)
export const FREE_BUSINESS_BOOKS = [
  { url: "https://www.gutenberg.org/cache/epub/16317/pg16317.txt", title: "The Art of War — Sun Tzu" },
  { url: "https://www.gutenberg.org/cache/epub/59318/pg59318.txt", title: "Think and Grow Rich — Napoleon Hill" },
  { url: "https://www.gutenberg.org/cache/epub/1232/pg1232.txt",   title: "The Prince — Machiavelli" },
  { url: "https://www.gutenberg.org/cache/epub/2701/pg2701.txt",   title: "Moby Dick (strategy metaphors)" },
];
