import { NextResponse } from "next/server";
import { runCouncil } from "@/lib/services/council-service";

export const dynamic    = "force-dynamic";
export const maxDuration = 60;

/**
 * POST /api/council
 * Test the 3-stage LLM council live.
 *
 * Body: { "prompt": "write a cold email for a SaaS founder..." }
 *
 * Returns: final synthesized answer + metadata showing which
 * providers participated and which won the ranking.
 */
export async function POST(req: Request) {
  try {
    const { prompt, system } = await req.json().catch(() => ({}));
    if (!prompt) {
      return NextResponse.json(
        { error: "Body must include { prompt: string }" },
        { status: 400 }
      );
    }

    const start = Date.now();

    const result = await runCouncil(
      [
        ...(system ? [{ role: "system" as const, content: String(system) }] : []),
        { role: "user" as const, content: String(prompt) },
      ],
      800
    );

    return NextResponse.json({
      success: true,
      final_answer: result.final,
      meta: {
        providers_used:       result.providers_used,
        stage1_drafts:        result.stage1_count,
        best_draft_from:      result.best_draft_provider,
        chairman:             result.chairman,
        duration_ms:          Date.now() - start,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}

/**
 * GET /api/council
 * Quick smoke test — runs a fixed prompt so you can verify it works.
 */
export async function GET() {
  const start = Date.now();
  const result = await runCouncil(
    [{
      role: "user",
      content: "In 2 sentences: why should a startup hire The Hive (an AI-powered web agency with 33 agents) over a traditional freelancer?",
    }],
    300
  );

  return NextResponse.json({
    success: true,
    answer: result.final,
    providers: result.providers_used,
    chairman: result.chairman,
    duration_ms: Date.now() - start,
  });
}
