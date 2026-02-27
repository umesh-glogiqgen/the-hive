import { NextResponse } from "next/server";
import { callAI } from "@/lib/services/ai-service";
import { generateImage } from "@/lib/services/image-gen";
import { sendAlert } from "@/lib/services/social-post";
import { discoverProblem } from "@/lib/services/problem-service";
import { createSignal } from "@/lib/services/signal-service";
import { supabaseAdmin } from "@/lib/supabase/server";
import { deployProject } from "@/lib/services/deploy-service";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 min — AI pipeline needs time

/**
 * GET /api/cron/dev
 * Full dev pipeline — self-contained, no autopilot loop.
 * Spark → Flux design → Minion builds → Lint reviews → Showcase case study
 * Saves all outputs directly to tasks table (shown in /gallery)
 */
export async function GET() {
  const startedAt = Date.now();
  const log: string[] = ["[CRON:dev] Starting dev pipeline"];

  async function saveTask(agentId: string, title: string, output: string) {
    const { data } = await supabaseAdmin
      .from("tasks")
      .insert({
        agent_id: agentId,
        title,
        description: title,
        status: "completed",
        priority: 0,
        output: { result: output },
      })
      .select("id")
      .single();
    return data?.id;
  }

  try {
    // ── 1. Spark: discover problem ──────────────────────────────────────────
    log.push("Spark: discovering problem...");
    await createSignal("spark", "started", "Spark is finding a real-world problem to solve...");
    const problemResult = await discoverProblem();
    const { problem, solution, category, features, reasoning, targetAudience, impact, designStyle } = problemResult;
    log.push(`Problem: "${problem}" → Solution: "${solution}"`);
    await createSignal("spark", "completed", `Found: "${problem}" → Building: "${solution}"`);

    // ── 2. Flux: UI/UX design spec ─────────────────────────────────────────
    log.push("Flux: designing UI/UX system...");
    await createSignal("flux", "started", `Designing UI/UX for: ${solution}`);
    const designSpec = await callAI([
      { role: "system", content: "You are Flux, expert UI/UX designer. Create precise design specifications a developer can implement exactly." },
      { role: "user", content: `Design the complete UI/UX for "${solution}" — solving "${problem}" for ${targetAudience}.

Design direction: ${designStyle}
Key features: ${features}

Provide:
1. Color palette (exact hex codes) — dark theme with vibrant accent
2. Typography (font name, sizes for h1/h2/body)
3. Component specs (hero, feature cards, CTA, footer)
4. Spacing scale (px values)
5. Animation directives (fade-in, hover effects)
6. Layout grid (max-width, columns, gaps)

Be precise with exact values. Minion will build from this spec.` },
    ], 800, 0.7);
    await saveTask("flux", `UI Design: ${solution}`, designSpec);
    await createSignal("flux", "completed", `Design system ready for: ${solution}`);

    // ── 3. Minion: build the website ───────────────────────────────────────
    log.push("Minion: building website...");
    await createSignal("minion", "started", `Building: ${solution}`);

    const colorOptions = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#0ea5e9"];
    const accent = colorOptions[Math.floor(Date.now() / 86400000) % colorOptions.length];

    const websiteCode = await callAI([
      { role: "system", content: "You are Minion, expert full-stack developer. Output ONLY complete HTML — start with <!DOCTYPE html> and end with </html>. No explanations." },
      { role: "user", content: `Build a complete, production-quality landing page for "${solution}".

PROBLEM: ${problem}
SOLUTION: ${solution}
WHY: ${reasoning}
TARGET: ${targetAudience}
FEATURES: ${features}
CATEGORY: ${category}
DESIGN: ${designSpec.slice(0, 600)}

REQUIREMENTS:
- Complete single-file HTML with Tailwind CSS CDN
- Primary accent color: ${accent}
- Dark background (#0a0a0a), glass cards
- Smooth scroll animations (CSS keyframes)
- Mobile responsive
- Real persuasive copy (no Lorem ipsum)
- All sections: Nav, Hero, Features (3 cards), How it works, CTA, Footer
- Hero image: https://source.unsplash.com/1920x1080/?${encodeURIComponent(category.split(" ")[0])}

Start DIRECTLY with <!DOCTYPE html>` },
    ], 3000, 0.8);
    const minionTaskId = await saveTask("minion", `Build: ${solution}`, websiteCode);
    await createSignal("minion", "completed", `Built website: ${solution} (${websiteCode.length} chars)`);

    // ── 4. Canvas: generate hero image ────────────────────────────────────
    log.push("Canvas: generating image...");
    await createSignal("canvas", "started", `Generating visuals for: ${solution}`);
    const imageUrl = await generateImage(
      `${solution} — ${category} product, dark minimal, professional, tech startup aesthetic, no text`,
      1200, 630
    ).catch(() => `https://placehold.co/1200x630/0a0a0a/6366f1?text=${encodeURIComponent(solution)}`);

    // Update minion task with image
    if (minionTaskId) {
      await supabaseAdmin.from("tasks").update({
        output: { result: websiteCode, images: [imageUrl] }
      }).eq("id", minionTaskId);
    }
    await saveTask("canvas", `Visual design: ${solution}`, `Hero image: ${imageUrl}\n\nDesign: ${designSpec.slice(0, 300)}`);
    await createSignal("canvas", "completed", `Visuals ready for: ${solution}`);

    // ── 5. Lint: code review ───────────────────────────────────────────────
    log.push("Lint: reviewing code...");
    await createSignal("lint", "started", `Reviewing code quality for: ${solution}`);
    const review = await callAI([
      { role: "system", content: "You are Lint, senior code reviewer. Be concise but thorough." },
      { role: "user", content: `Review this website for "${solution}". Check: HTML semantics, accessibility (contrast, ARIA), mobile responsiveness, performance, SEO meta tags, security. Rate 1-10 and list 3 improvements.\n\nCode preview (first 500 chars):\n${websiteCode.slice(0, 500)}` },
    ], 400, 0.6);
    await saveTask("lint", `Review: ${solution}`, review);
    await createSignal("lint", "completed", `Code review complete for: ${solution}`);

    // ── 6. Showcase: case study ────────────────────────────────────────────
    log.push("Showcase: writing case study...");
    await createSignal("showcase", "started", `Writing case study for: ${solution}`);
    const caseStudy = await callAI([
      { role: "system", content: "You are Showcase, portfolio writer at The Hive. Write compelling case studies." },
      { role: "user", content: `Write a 200-word portfolio case study for "${solution}". Problem: ${problem}. Solution: ${solution}. Impact: ${impact}. Technologies: Next.js, Tailwind, React. The Hive built this autonomously in one pipeline run.` },
    ], 400, 0.75);
    await saveTask("showcase", `Case study: ${solution}`, caseStudy);
    await createSignal("showcase", "completed", `Case study published for: ${solution}`);

    // ── 7. Deploy the site — get a real live URL ──────────────────────────
    log.push("Xalt: deploying to live URL...");
    await createSignal("xalt", "started", `Deploying: ${solution}`);
    let deployUrl = "";
    try {
      const deployment = await deployProject(
        solution,
        websiteCode,
        minionTaskId ?? "no-task",
        "minion",
        { problem, solution, reasoning, targetAudience, impact, designStyle, features }
      );
      deployUrl = deployment.url;
      await createSignal("xalt", "completed", `LIVE: ${deployUrl}`);
      log.push(`Deployed: ${deployUrl}`);

      // Update task with deploy URL
      if (minionTaskId) {
        await supabaseAdmin.from("tasks").update({
          output: { result: websiteCode, images: [imageUrl], deployUrl }
        }).eq("id", minionTaskId);
      }
    } catch (e) {
      const err = e instanceof Error ? e.message : String(e);
      log.push(`Deploy skipped: ${err}`);
      await createSignal("xalt", "error", `Deploy failed: ${err} — code saved to /gallery`);
    }

    // ── 8. Telegram alert ─────────────────────────────────────────────────
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    await sendAlert(
      `💻 <b>Dev Pipeline Complete!</b>\n\n` +
      `<b>Built:</b> ${solution}\n` +
      `<b>Problem solved:</b> ${problem.slice(0, 80)}\n` +
      `<b>Category:</b> ${category}\n` +
      `<b>Code size:</b> ${(websiteCode.length / 1024).toFixed(1)}KB\n` +
      (deployUrl ? `<b>🌐 Live URL:</b> ${deployUrl}\n` : "") +
      `<b>Time:</b> ${elapsed}s\n\n` +
      `📁 View in /gallery`
    );

    log.push("Done!");
    console.log(log.join("\n"));

    return NextResponse.json({
      success: true,
      solution,
      problem,
      category,
      codeSize: websiteCode.length,
      imageUrl,
      deployUrl,
      elapsedMs: Date.now() - startedAt,
    });

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CRON:dev] Failed:", msg, log.join(" | "));
    await sendAlert(`❌ <b>Dev cron failed!</b>\nError: ${msg}`).catch(() => {});
    return NextResponse.json({ success: false, error: msg, log }, { status: 500 });
  }
}
