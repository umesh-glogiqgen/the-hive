import { NextResponse } from "next/server";
import { getConsensus, getConsensusHistory } from "@/lib/services/consensus-service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const history = searchParams.get("history") === "true";

  if (history) {
    const data = await getConsensusHistory(20);
    return NextResponse.json({ history: data });
  }

  const consensus = await getConsensus();
  return NextResponse.json({ consensus });
}
