/**
 * POST /api/zeroclaw/reset — Emergency: clear all rate limits
 * Only use when keys are stuck. ZeroClaw normally recovers automatically.
 */

import { NextResponse } from "next/server";
import { zc } from "@/lib/services/zeroclaw-service";

export const dynamic = "force-dynamic";

export async function POST() {
  zc.resetAll();
  const status = zc.getStatus();
  return NextResponse.json({
    ok: true,
    message: "All rate limits cleared. ZeroClaw key rotation reset.",
    status,
  });
}
