// GET /api/agents/sync
// Upserts all 33 agents from definitions.ts into Supabase
// Run once after DB setup or whenever agents are added
// Usage: curl https://the-hive-iota.vercel.app/api/agents/sync

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { AGENTS } from "@/lib/agents/definitions";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = AGENTS.map((a) => ({
    id:               a.id,
    name:             a.name,
    role:             a.role,
    team:             a.team,
    description:      a.description,
    status:           "idle",
    color:            a.color,
    icon:             a.icon,
    tasks_completed:  0,
    current_task_id:  null,
  }));

  const { data, error } = await supabaseAdmin
    .from("agents")
    .upsert(rows, { onConflict: "id", ignoreDuplicates: false })
    .select("id, name, team");

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    synced: data?.length ?? 0,
    total: AGENTS.length,
    agents: data?.map((a) => `${a.team}/${a.name}`) ?? [],
  });
}
