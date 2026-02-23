/**
 * Master Autopilot — The Hive Supreme Hierarchy
 * Runs ALL 6 divisions in parallel under Hivemind's command:
 *
 *   HIVEMIND (CEO)
 *   ├── Research:     Scout, Sage, Nexus
 *   ├── Content:      Pixel, Quill, Buzz, Canvas, Reel
 *   ├── Dev:          Spark, Minion, Flux, Lint, Probe, Xalt
 *   ├── Business:     Hunter, Forge, Ledger, Aide
 *   ├── Intelligence: Rival, Echo, Phantom, Cipher, Oracle, Herald
 *   └── Growth:       Pulse, Orbit, Vibe, Rank
 *
 * POST /api/engine/master-autopilot
 *   { division?: "all" | "research" | "content" | "dev" | "business" | "intelligence" | "growth" }
 *
 * Hivemind runs first to coordinate, then all divisions fire.
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { askAgent } from "@/lib/services/ai-service";
import { createSignal } from "@/lib/services/signal-service";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

// ── Task creator helper ───────────────────────────────────────────────────────

async function queueTask(agentId: string, title: string, description: string, priority = "normal") {
  const { data } = await supabase
    .from("tasks")
    .insert({ agent_id: agentId, title, description, status: "queued", priority })
    .select("id")
    .single();
  return data?.id;
}

// ── Division pipelines ────────────────────────────────────────────────────────

async function runResearchDivision(topic: string) {
  const taskIds: string[] = [];

  taskIds.push(await queueTask("scout",  `Trend scan: ${topic}`,               `Research latest trends and news about: ${topic}. Find 5 key insights.`, "high") ?? "");
  taskIds.push(await queueTask("sage",   `Strategy analysis: ${topic}`,         `Analyze the strategic implications of: ${topic}. Identify opportunities and threats.`) ?? "");
  taskIds.push(await queueTask("nexus",  `Market sizing: ${topic}`,             `Calculate TAM/SAM/SOM for the ${topic} market. Use bottom-up methodology.`) ?? "");

  await createSignal("hivemind", "started", `Research Division activated: Scout + Sage + Nexus scanning "${topic}"`);
  return { division: "research", tasks: taskIds.filter(Boolean) };
}

async function runContentDivision(topic: string) {
  const taskIds: string[] = [];

  taskIds.push(await queueTask("quill",  `Write article: ${topic}`,             `Write a compelling 800-word article about: ${topic}. SEO-optimized, engaging hook, clear value.`, "high") ?? "");
  taskIds.push(await queueTask("pixel",  `Create 4D video: ${topic}`,           `Generate a cinematic video for: ${topic}. Use dramatic camera movement and vivid imagery.`) ?? "");
  taskIds.push(await queueTask("buzz",   `Post to all platforms: ${topic}`,     `Create and post social media content about: ${topic}. Adapt for each platform: Twitter (hook), LinkedIn (professional), Reddit (value-add).`) ?? "");
  taskIds.push(await queueTask("canvas", `Design visual: ${topic}`,             `Design a compelling visual/infographic for: ${topic}. Modern, bold, high-contrast.`) ?? "");
  taskIds.push(await queueTask("reel",   `Short video: ${topic}`,               `Produce a 30-second reel/short about: ${topic}. High energy, trending format.`) ?? "");

  await createSignal("hivemind", "started", `Content Division activated: Quill + Pixel + Buzz + Canvas + Reel on "${topic}"`);
  return { division: "content", tasks: taskIds.filter(Boolean) };
}

async function runDevDivision(problem: string) {
  const taskIds: string[] = [];

  taskIds.push(await queueTask("spark",  `Find problem to solve: ${problem}`,   `Identify a real-world problem in the ${problem} space worth solving with code. Define MVP scope.`, "high") ?? "");
  taskIds.push(await queueTask("flux",   `Design UX: ${problem}`,               `Design the UI/UX for a solution to: ${problem}. Create wireframe structure and component hierarchy.`) ?? "");
  taskIds.push(await queueTask("minion", `Build solution: ${problem}`,           `Build a working web solution for: ${problem}. Use Next.js + Tailwind. Write clean, deployable code.`) ?? "");
  taskIds.push(await queueTask("cipher", `Security audit`,                       `Audit the latest built solution for security vulnerabilities. OWASP Top 10 check.`) ?? "");

  await createSignal("hivemind", "started", `Dev Division activated: Spark → Flux → Minion → Cipher for "${problem}"`);
  return { division: "dev", tasks: taskIds.filter(Boolean) };
}

async function runBusinessDivision(target: string) {
  const taskIds: string[] = [];

  taskIds.push(await queueTask("hunter", `Find clients: ${target}`,             `Hunt for high-quality freelance clients needing ${target} services. Find 10+ prospects with contact info.`, "high") ?? "");
  taskIds.push(await queueTask("forge",  `Write cold email sequence: ${target}`, `Write a 3-email cold outreach sequence targeting ${target} clients. Personalized, value-driven, clear CTA.`) ?? "");
  taskIds.push(await queueTask("ledger", `Financial modeling: ${target}`,       `Model the revenue potential of offering ${target} services. Calculate pricing, margins, and 90-day revenue forecast.`) ?? "");
  taskIds.push(await queueTask("aide",   `Create FAQ + onboarding: ${target}`,  `Write a customer FAQ and onboarding guide for ${target} clients. Anticipate top 10 questions.`) ?? "");

  await createSignal("hivemind", "started", `Business Division activated: Hunter + Forge + Ledger + Aide targeting "${target}"`);
  return { division: "business", tasks: taskIds.filter(Boolean) };
}

async function runIntelligenceDivision(target: string) {
  const taskIds: string[] = [];

  taskIds.push(await queueTask("rival",   `Competitor analysis: ${target}`,      `Analyze top 5 competitors in the ${target} space. Features, pricing, weaknesses, market position.`, "high") ?? "");
  taskIds.push(await queueTask("echo",    `Monitor mentions: ${target}`,          `Monitor Reddit, HackerNews, Twitter for mentions of ${target}. Find pain points and opportunities.`) ?? "");
  taskIds.push(await queueTask("phantom", `OSINT: ${target}`,                     `Gather intelligence on: ${target}. Find social profiles, public info, digital footprint.`) ?? "");
  taskIds.push(await queueTask("oracle",  `Analytics: ${target}`,                 `Analyze market analytics for ${target}: search trends, social engagement, growth signals.`) ?? "");
  taskIds.push(await queueTask("herald",  `PR strategy: ${target}`,               `Develop a PR and communications strategy for ${target}. Draft press release + media outreach list.`) ?? "");

  await createSignal("hivemind", "started", `Intelligence Division activated: Rival + Echo + Phantom + Oracle + Herald on "${target}"`);
  return { division: "intelligence", tasks: taskIds.filter(Boolean) };
}

async function runGrowthDivision(product: string) {
  const taskIds: string[] = [];

  taskIds.push(await queueTask("rank",   `SEO audit + keywords: ${product}`,    `Perform full SEO audit for ${product}. Find 20 high-value keywords. On-page optimization checklist.`, "high") ?? "");
  taskIds.push(await queueTask("pulse",  `Email campaign: ${product}`,           `Write a 5-email nurture campaign for ${product}. Subject lines, body copy, CTAs optimized for conversions.`) ?? "");
  taskIds.push(await queueTask("orbit",  `Analytics report: ${product}`,         `Create an analytics framework for ${product}. KPIs, funnels, conversion tracking, A/B test ideas.`) ?? "");
  taskIds.push(await queueTask("vibe",   `Community strategy: ${product}`,       `Design a community-led growth strategy for ${product}. Where users gather, how to engage authentically.`) ?? "");

  await createSignal("hivemind", "started", `Growth Division activated: Rank + Pulse + Orbit + Vibe for "${product}"`);
  return { division: "growth", tasks: taskIds.filter(Boolean) };
}

// ── Hivemind — CEO Orchestration ──────────────────────────────────────────────

async function runHivemind(context: string): Promise<string> {
  const report = await askAgent(
    "hivemind",
    `Company-wide coordination: ${context}`,
    `You are Hivemind, CEO and orchestrator of The Hive autonomous AI company.

Current mission: ${context}

Your task: Create a strategic company briefing that:
1. States today's company objective clearly (1 sentence)
2. Assigns focus areas to each of the 6 divisions (Research, Content, Dev, Business, Intelligence, Growth)
3. Identifies the #1 priority task for the company right now
4. Sets a 24-hour success metric (what "winning today" looks like)
5. Notes any cross-division dependencies or handoffs

Keep it sharp, directive, and actionable. You are running a lean AI startup.`,
  );

  await createSignal("hivemind", "completed", `Hivemind strategic briefing ready — all 6 divisions coordinated`);
  return report;
}

// ── Main route ────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse> {
  const body = await req.json().catch(() => ({}));
  const division = body.division || "all";
  const topic    = body.topic || "AI automation and autonomous systems";

  const results: Record<string, unknown> = {};

  try {
    // HIVEMIND runs first — strategic briefing for all divisions
    await createSignal("hivemind", "started", `Supreme Hierarchy activated — Hivemind coordinating all 6 divisions`);
    const hivemindReport = await runHivemind(topic);
    results.hivemind = { status: "done", preview: hivemindReport.slice(0, 200) };

    // Run divisions in parallel (all or selected)
    const toRun = division === "all"
      ? ["research", "content", "dev", "business", "intelligence", "growth"]
      : [division];

    const divisionResults = await Promise.allSettled(
      toRun.map(async (div) => {
        switch (div) {
          case "research":     return runResearchDivision(topic);
          case "content":      return runContentDivision(topic);
          case "dev":          return runDevDivision(topic);
          case "business":     return runBusinessDivision(topic);
          case "intelligence": return runIntelligenceDivision(topic);
          case "growth":       return runGrowthDivision(topic);
          default:             return { division: div, tasks: [] };
        }
      })
    );

    let totalTasks = 0;
    for (const r of divisionResults) {
      if (r.status === "fulfilled") {
        results[r.value.division] = r.value;
        totalTasks += r.value.tasks.length;
      }
    }

    await createSignal(
      "hivemind",
      "completed",
      `Supreme Hierarchy complete — ${totalTasks} tasks queued across ${toRun.length} divisions`
    );

    return NextResponse.json({
      status:      "queued",
      totalTasks,
      divisions:   toRun,
      topic,
      results,
      hivemindBriefing: hivemindReport,
      message: `Hivemind activated ${totalTasks} tasks across ${toRun.length} divisions. Run /api/engine/tick repeatedly to process.`,
    });

  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    name:      "Master Autopilot",
    divisions: ["research", "content", "dev", "business", "intelligence", "growth"],
    agents:    33,
    usage:     "POST { topic: string, division: 'all' | 'research' | 'content' | 'dev' | 'business' | 'intelligence' | 'growth' }",
  });
}
