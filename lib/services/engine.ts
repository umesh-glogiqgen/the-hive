import { getQueuedTasks, assignTaskToAgent, updateTaskStatus } from "@/lib/services/task-service";
import { updateAgentStatus, incrementTasksCompleted } from "@/lib/services/agent-service";
import { createSignal } from "@/lib/services/signal-service";
import { askAgent, routeTask, contentToImagePrompt } from "@/lib/services/ai-service";
import { AGENT_MAP } from "@/lib/agents/definitions";
import { generateImage } from "@/lib/services/image-gen";
import { generateVideoWithType } from "@/lib/services/video-gen";
import { postToAllConfigured, sendAlert } from "@/lib/services/social-post";
import { buildFullAgentContext, rememberContext, MEMORY_CATEGORIES } from "@/lib/services/memory-service";
import { recordFeedback } from "@/lib/services/feedback-service";
import { deployProject } from "@/lib/services/deploy-service";
import { generateFluxPrompt, generateComponentFromPrompt } from "@/lib/services/flux-prompt-generator";
import { planAndBuild, sparkDiscover } from "@/lib/services/dyad-builder-service";
import { huntForJobs } from "@/lib/services/job-search";
import { logProposals, parseForgeOutput } from "@/lib/services/proposal-service";
import { findProspectsWorldwide } from "@/lib/services/prospect-service";
import { startProspectOutreach } from "@/lib/services/outreach-service";
import { updateConsensus } from "@/lib/services/consensus-service";
import { sendProposalEmail, sendFounderAlert } from "@/lib/services/email-service";
import { broadcastToTeam } from "@/lib/services/a2a-service";
import { getAgentSkillContext } from "@/lib/services/skill-service";
import { applyToLinkedInJob } from "@/lib/services/linkedin-apply-service";
import { lookupUsername, formatOsintReport } from "@/lib/services/osint-service";
import { createClawDeckTask, completeClawDeckTask, updateClawDeckTask } from "@/lib/services/clawdeck-service";
import { sendToOpenClaw, isOpenClawRunning } from "@/lib/services/openclaw-service";
import type { AgentId } from "@/lib/agents/types";

// Rotating color palettes — each task gets a unique look
const COLOR_PALETTES = [
  "warm sunset orange and golden yellow tones",
  "cool ocean blue and teal gradient",
  "vibrant magenta and electric purple",
  "fresh mint green and emerald",
  "coral pink and soft peach",
  "deep crimson red and dark maroon",
  "royal indigo and lavender",
  "tropical turquoise and lime green",
  "burnt sienna and warm bronze",
  "arctic white and icy blue",
  "neon cyan and hot pink synthwave",
  "forest green and earthy brown",
];

// Rotating art styles with real cinema/photography techniques
const ART_STYLES = [
  "photorealistic, shot on ARRI Alexa, 85mm anamorphic lens, shallow depth of field",
  "8K cinematic, volumetric God-rays, Rembrandt lighting, film grain texture",
  "ultra-photorealistic, macro photography, subsurface scattering, global illumination",
  "Ghibli-inspired watercolor, soft ethereal lighting, caustics, painterly textures",
  "cyberpunk neon noir, wet reflections, chromatic aberration, anamorphic lens flare",
  "cinematic wide shot, teal and orange color grade, dust particles, long exposure",
  "hyper-realistic 3D render, Octane render, volumetric fog, floating embers",
  "double exposure photography, bokeh orbs, 35mm film grain, dreamy soft focus",
  "dramatic chiaroscuro, hard shadows, rim lighting, high contrast monochrome accents",
  "epic fantasy, bioluminescent glow, crystal refractions, golden hour, 8K extreme detail",
];

let imageCounter = 0;

function getColorPalette(): string {
  return COLOR_PALETTES[imageCounter++ % COLOR_PALETTES.length];
}

function getArtStyle(): string {
  return ART_STYLES[imageCounter % ART_STYLES.length];
}

// Image sizes per agent type
const IMAGE_STYLES: Record<string, { sizes: [number, number][] }> = {
  quill:    { sizes: [[1280, 720]] },
  buzz:     { sizes: [[1080, 1080]] },
  canvas:   { sizes: [[1200, 630], [1920, 480]] },
  showcase: { sizes: [[1200, 630]] },
  spark:    { sizes: [[1280, 720]] },
  minion:   { sizes: [[1280, 720], [1080, 1080]] },
};

// Agents that generate VIDEO instead of images
const VIDEO_AGENTS = new Set(["pixel"]);

// Agents that should auto-post to social media
const POST_AGENTS = new Set(["buzz", "pixel"]);

// Flux agent - generates UI/UX components
const FLUX_AGENT = "flux";

// Process exactly ONE queued task
export async function processOneTask(): Promise<{ taskId?: string; agentId?: string; status: string }> {
  const tasks = await getQueuedTasks();

  if (tasks.length === 0) {
    return { status: "no_tasks" };
  }

  const task = tasks[0];
  let agentId = task.agentId as AgentId;

  if (!agentId) {
    const routedId = await routeTask(task.title);
    agentId = routedId as AgentId;
  }

  const agentDef = AGENT_MAP[agentId];
  const agentName = agentDef?.name ?? agentId;

  // Track task in ClawDeck kanban (fire-and-forget — never blocks execution)
  let clawDeckTaskId: number | null = null;
  createClawDeckTask(agentId, task.title, task.description, "medium")
    .then(t => { if (t) clawDeckTaskId = t.id; })
    .catch(() => {});

  try {
    // 1. Assign + set working
    await assignTaskToAgent(task.id, agentId);
    await updateAgentStatus(agentId, "working", task.id);
    await createSignal(agentId, "started", `${agentName} started: ${task.title}`);

    // 2. Think + generate text content (with FULL context: soul wisdom + recent memories)
    // OpenClaw pattern: load soul memory + daily logs before EVERY task for continuity
    await updateAgentStatus(agentId, "thinking", task.id);
    let memoryContext = "";
    try { memoryContext = await buildFullAgentContext(agentId); } catch { /* memories table may not exist yet */ }
    const skillContext = getAgentSkillContext(agentId);
    const descriptionWithMemory = task.description + memoryContext + skillContext;

    let output = "";

    // ── FLUX AGENT (UI/UX Designer) ────────────────────
    if (agentId === FLUX_AGENT) {
      await createSignal(agentId, "started", `${agentName} generating UI prompt...`);

      // Generate enhanced prompt from task input
      const fluxInput = (task.input && typeof task.input === 'object') ? {
        projectType: (task.input as any).projectType || "custom",
        theme: (task.input as any).theme,
        industry: (task.input as any).industry,
        features: (task.input as any).features,
        colors: (task.input as any).colors,
        fonts: (task.input as any).fonts,
        sections: (task.input as any).sections,
        customPrompt: task.description,
      } : {
        projectType: "custom" as const,
        customPrompt: task.description,
      };

      const enhancedPrompt = await generateFluxPrompt(task.title, fluxInput);

      await createSignal(agentId, "thinking", `${agentName} generating component code...`);

      // Generate component code using the enhanced prompt
      const componentCode = await generateComponentFromPrompt(enhancedPrompt);

      // Output includes both the prompt and the generated code
      output = `# Generated Component\n\n${componentCode}\n\n---\n\n# Prompt Used\n\n${enhancedPrompt}`;
    } else if (agentId === "hunter") {
      // ── HUNTER: find FREELANCE CLIENTS worldwide + start cold outreach ──
      await createSignal(agentId, "started", `${agentName} hunting for freelance clients worldwide...`);

      // 1. Find prospects on Reddit, Twitter, Google, ProductHunt, Upwork (as provider), etc.
      const prospectResult = await findProspectsWorldwide();
      await createSignal(agentId, "found",
        `Hunter found ${prospectResult.found} prospects on: ${prospectResult.platforms.join(", ")} — ${prospectResult.saved} new — view at /acquire`
      );

      // 2. Auto-start outreach sequence for new prospects that have emails
      if (prospectResult.saved > 0) {
        const { getProspects } = await import("@/lib/services/prospect-service");
        const newProspects = (await getProspects(20)).filter(p => p.status === "found" && p.email);
        let outreachStarted = 0;
        for (const prospect of newProspects.slice(0, 5)) {
          try {
            await startProspectOutreach(prospect);
            outreachStarted++;
          } catch { /* best-effort */ }
        }
        if (outreachStarted > 0) {
          await createSignal(agentId, "completed",
            `Hunter started ${outreachStarted} cold email sequences via Resend`
          );
        }
      }

      // 3. Also run job board hunt (secondary income stream — keeps /jobs page live)
      const { category, listings, outreachMessage } = await huntForJobs();
      output = `## Client Acquisition Report\n\nFound ${prospectResult.found} prospects across ${prospectResult.platforms.join(", ")}.\n${prospectResult.saved} new prospects saved to pipeline.\n\n## Job Board Summary\n\n${outreachMessage}`;

      if (listings.length > 0) {
        const matchScores = Object.fromEntries(
          listings.map(l => [l.title, { score: (l as any).matchScore ?? 0, label: (l as any).matchLabel ?? "" }])
        );
        await logProposals("hunter", listings.map(l => ({
          jobTitle:     l.title,
          platform:     l.platform,
          link:         l.link,
          budget:       l.budget,
          skills:       l.skills,
          proposalText: l.proposal,
        })), matchScores);
        await createSignal(agentId, "found",
          `Hunter found ${listings.length} job listings in "${category}" — view at /jobs`
        );

        // LinkedIn auto-apply — if enabled, apply to LinkedIn jobs found
        if (process.env.LINKEDIN_APPLIER_ENABLED === "true") {
          const linkedInJobs = listings.filter(l => l.platform === "linkedin" || l.link?.includes("linkedin.com"));
          let applied = 0;
          for (const job of linkedInJobs.slice(0, 5)) {
            try {
              const result = await applyToLinkedInJob({
                jobUrl:      job.link,
                jobTitle:    job.title,
                company:     (job as any).company,
                coverLetter: job.proposal,
              });
              if (result.success) applied++;
            } catch { /* best-effort — never crash hunter */ }
          }
          if (applied > 0) {
            await createSignal(agentId, "completed", `Hunter auto-applied to ${applied} LinkedIn jobs`);
            output += `\n\n## LinkedIn Auto-Apply\nApplied to ${applied} jobs automatically.`;
          }
        }
      }
    } else if (agentId === "forge") {
      // ── FORGE: standard AI, then parse output for CRM ───────────────
      output = await askAgent(agentId, task.title, descriptionWithMemory);
      const forgeProposals = parseForgeOutput(output);
      if (forgeProposals.length > 0) {
        await logProposals("forge", forgeProposals);
        await createSignal(agentId, "found",
          `Forge logged ${forgeProposals.length} prospect(s) to /clients CRM`
        );
      }
    } else if (agentId === "reel") {
      // ── REEL: Short-form video scripts ───────────────────
      const { generateReelScript, generateReelIdeas } = await import("@/lib/services/reel-service");
      await createSignal(agentId, "started", `Reel scripting: ${task.title}...`);
      const script = await generateReelScript(task.title);
      const ideas = await generateReelIdeas(task.title);
      output = `# Reel Script: ${task.title}\n\n**Hook:** ${script.hook}\n\n**Script:**\n${script.script}\n\n**Visual Notes:**\n${script.visualNotes}\n\n**Caption:** ${script.caption}\n\n**Hashtags:** ${script.hashtags.map(h => `#${h}`).join(" ")}\n\n**CTA:** ${script.cta} (${script.duration}s)\n\n---\n\n# 5 More Reel Ideas:\n${ideas.map((idea, i) => `${i + 1}. ${idea}`).join("\n")}`;

    } else if (agentId === "rank") {
      // ── RANK: SEO research & optimization ────────────────
      const { researchKeywords, generateMetaTags } = await import("@/lib/services/rank-service");
      await createSignal(agentId, "started", `Rank researching keywords for: ${task.title}...`);
      const keywords = await researchKeywords(task.title);
      const meta = await generateMetaTags(task.title, task.description, keywords.primary);
      output = `# SEO Report: ${task.title}\n\n## Target Keywords\n- **Primary:** ${keywords.primary}\n- **Secondary:** ${keywords.secondary.join(", ")}\n- **Long-tail:** ${keywords.longtail.join(" | ")}\n- **Intent:** ${keywords.searchIntent} | **Difficulty:** ${keywords.difficulty} | **Volume:** ${keywords.monthlySearches}\n\n## Meta Tags\n\`\`\`\nTitle: ${meta.title}\nDescription: ${meta.description}\nKeywords: ${meta.keywords.join(", ")}\n\`\`\`\n\n## Open Graph\n- OG Title: ${meta.ogTitle}\n- OG Description: ${meta.ogDescription}`;

    } else if (agentId === "rival") {
      // ── RIVAL: Competitor intelligence ───────────────────
      const { getDailyCompetitorDigest, analyzeCompetitor } = await import("@/lib/services/rival-service");
      await createSignal(agentId, "started", `Rival scanning competitive landscape...`);
      const alerts = await getDailyCompetitorDigest();
      output = `# Competitor Intelligence Report\n\n${alerts.map(a =>
        `## [${a.urgency.toUpperCase()}] ${a.competitor} — ${a.type}\n${a.summary}\n\n**Our Action:** ${a.actionable}`
      ).join("\n\n")}`;
      if (alerts.filter(a => a.urgency === "high").length > 0) {
        await createSignal(agentId, "found",
          `Rival detected HIGH urgency: ${alerts.find(a => a.urgency === "high")?.competitor}`
        );
      }

    } else if (agentId === "oracle") {
      // ── ORACLE: Analytics & prediction ───────────────────
      const { analyzeSystemPerformance, getWeeklySummary } = await import("@/lib/services/oracle-service");
      await createSignal(agentId, "started", `Oracle analyzing system performance...`);
      const report = await analyzeSystemPerformance(7);
      output = `# Oracle Analytics Report\n\n**Signals (7d):** ${report.totalSignals}\n\n## Top Performers\n${report.topPerformingAgents.map(a => `- **${a.agentName}**: ${a.tasksCompleted} tasks`).join("\n")}\n\n## Content Winners\n${report.contentWinners.map((c, i) => `${i + 1}. ${c}`).join("\n")}\n\n## Growth Opportunities\n${report.growthOpportunities.map(o => `- ${o}`).join("\n")}\n\n## Next Best Actions\n${report.nextBestActions.map((a, i) => `${i + 1}. ${a}`).join("\n")}\n\n## Revenue Outlook\n${report.predictedRevenue}`;

    } else if (agentId === "herald") {
      // ── HERALD: PR & Communications ──────────────────────
      output = await askAgent(agentId, task.title, `You are Herald, The Hive's PR & Communications agent.
Task: ${task.title}
${task.description}

Write a compelling press release or announcement. Include:
- Attention-grabbing headline
- Dateline and opening paragraph (who/what/when/where/why)
- Key details and quotes
- Boilerplate about The Hive: "The Hive is an autonomous AI company with 21 specialized agents working 24/7 to research, build, and ship products."
- Contact info placeholder

Keep it professional, newsworthy, and under 500 words.`);

    } else if (agentId === "phantom") {
      // ── PHANTOM: OSINT intelligence gathering ─────────────
      await createSignal(agentId, "started", `Phantom scanning ${task.title} across 300+ networks...`);
      const osintTarget = (task.input as Record<string, unknown>)?.target as string
        || task.title.replace(/^osint[:\s]+/i, "").trim();

      const report = await lookupUsername(osintTarget);
      if (report) {
        output = formatOsintReport(report);
        await createSignal(agentId, "completed",
          `Phantom found ${report.totalFound} profiles for "${osintTarget}" across ${report.totalChecked} networks`
        );
      } else {
        // Fallback: AI-based OSINT analysis if API not running
        output = await askAgent(agentId, task.title, `You are Phantom, The Hive's intelligence agent.
Perform OSINT analysis on: ${osintTarget}
Task: ${task.title}
${task.description}

Provide: known platforms, public profiles, digital footprint analysis, and any notable findings.
Format as a structured intelligence report.`);
      }

    } else if (agentId === "cipher") {
      // ── CIPHER: Security audit ────────────────────────────
      output = await askAgent(agentId, task.title, `You are Cipher, The Hive's security auditor agent.
Task: ${task.title}
${task.description}

Perform a thorough security review. Check for:
1. Exposed API keys or secrets in code
2. SQL injection vulnerabilities
3. XSS attack vectors
4. Auth bypass risks
5. Rate limiting gaps
6. CORS misconfigurations
7. Dependency CVEs

Provide a structured report with: CRITICAL / HIGH / MEDIUM / LOW findings and specific remediation steps.`);

    } else if (agentId === "aide") {
      // ── AIDE: Customer support ────────────────────────────
      output = await askAgent(agentId, task.title, `You are Aide, The Hive's customer support agent.
Task: ${task.title}
${task.description}

Handle this customer support request professionally. Be:
- Empathetic and helpful
- Clear and concise
- Solution-oriented
- Proactive (anticipate follow-up questions)

If it's an FAQ, provide a complete answer. If it's an escalation, draft the response AND flag what team should handle it.`);

    } else if (agentId === "spark") {
      // ── SPARK: Dyad-style problem discovery + full app scaffold ──────────
      await createSignal(agentId, "started", `Spark is scanning for real-world problems to solve...`);

      // Check if task already has a specific topic/description
      const hasTopic = task.description && task.description.trim().length > 20;
      await updateAgentStatus(agentId, "thinking", task.id);
      await createSignal(agentId, "thinking", `Spark is planning the implementation...`);

      let buildResult;
      if (hasTopic) {
        // Use provided task as the product spec
        buildResult = await planAndBuild("spark", task.title, task.description);
      } else {
        // Auto-discover a problem and build a solution
        const topic = (task.input as any)?.topic;
        buildResult = await sparkDiscover(topic);
      }

      output = buildResult.full;
      await createSignal(agentId, "completed",
        `Spark built: ${task.title} — plan + code ready${buildResult.reviewNotes ? " (review notes attached)" : ""}`
      );

    } else if (agentId === "minion") {
      // ── MINION: Dyad-style feature implementation ─────────────────────────
      await createSignal(agentId, "started", `Minion is analyzing the codebase and planning implementation...`);
      await updateAgentStatus(agentId, "thinking", task.id);

      const buildResult = await planAndBuild("minion", task.title, descriptionWithMemory);
      output = buildResult.full;

      await createSignal(agentId, "completed",
        `Minion implemented: ${task.title}${buildResult.reviewNotes ? " — review notes attached" : ""}`
      );

    } else {
      // Standard AI agent processing
      output = await askAgent(agentId, task.title, descriptionWithMemory);
    }

    // 3. Generate visuals
    let images: string[] = [];
    let videos: string[] = [];

    // Skip visual generation for Flux (generates code, not images)
    if (agentId === FLUX_AGENT) {
      await createSignal(agentId, "completed", `${agentName} generated component code`);
    } else {
      const colors = getColorPalette();
      const artStyle = getArtStyle();
      const dynamicStyle = `${artStyle}, ${colors}, no text, no letters, no words, pure visual design`;

      if (VIDEO_AGENTS.has(agentId)) {
      // ── VIDEO GENERATION (Pixel agent) ──────────────────
      await createSignal(agentId, "started", `${agentName} generating cinematic video...`);
      const videoPrompt = await contentToImagePrompt(output, dynamicStyle);

      // Generate 1 video + 1 thumbnail image
      const [videoResult, thumbnail] = await Promise.all([
        generateVideoWithType(videoPrompt, 1280, 720),
        generateImage(videoPrompt, 1280, 720),
      ]);
      // Only treat as video if the API actually returned a real video (not image fallback)
      if (videoResult.type === "video") {
        videos = [videoResult.url];
      } else {
        // Fallback was an image — store it as an image, not video
        images = [videoResult.url, thumbnail].filter(Boolean);
      }
      images = images.length > 0 ? images : [thumbnail];
      console.log(`[Engine] Video result: type=${videoResult.type}, source=${videoResult.source}`);
    } else {
      // ── IMAGE GENERATION (all other agents) ─────────────
      const imageConfig = IMAGE_STYLES[agentId];
      if (imageConfig) {
        const imagePrompt = await contentToImagePrompt(output, dynamicStyle);
        await createSignal(agentId, "started", `${agentName} generating ${imageConfig.sizes.length} image(s)...`);

        // Generate images sequentially to respect rate limits
        for (let i = 0; i < imageConfig.sizes.length; i++) {
          const [w, h] = imageConfig.sizes[i];
          const extraColors = i > 0 ? `, ${getColorPalette()}` : "";
          const extraStyle = i > 0 ? `, ${getArtStyle()}` : "";
          const img = await generateImage(`${imagePrompt}${extraColors}${extraStyle}`, w, h);
          images.push(img);
        }
      }
      }
    }

    // 4. Auto-post to social media (for Buzz)
    let posts: { platform: string; success: boolean; postUrl?: string; error?: string; draft?: boolean }[] = [];
    if (POST_AGENTS.has(agentId)) {
      // Pass video URL when we have a real video (Instagram posts it as a Reel)
      const postVideoUrl = videos.length > 0 ? videos[0] : undefined;
      posts = await postToAllConfigured(output.slice(0, 300), images[0], undefined, postVideoUrl);
    }

    // 5. Auto-deploy websites (for Minion/Spark) with problem documentation
    let deployUrl: string | undefined;
    const DEV_AGENTS = new Set(["minion", "spark"]);
    if (DEV_AGENTS.has(agentId) && output.includes("<html")) {
      try {
        // Extract problem documentation from task input if available
        const problemDocs = task.input && typeof task.input === 'object' ? {
          problem: (task.input as any).problem,
          solution: (task.input as any).solution,
          reasoning: (task.input as any).reasoning,
          targetAudience: (task.input as any).targetAudience,
          impact: (task.input as any).impact,
          designStyle: (task.input as any).designStyle,
          features: (task.input as any).features,
        } : undefined;

        const deployment = await deployProject(task.title, output, task.id, agentId, problemDocs);
        deployUrl = deployment.url;
        await createSignal(agentId, "completed", `${agentName} deployed: ${deployUrl}`);
      } catch { /* deploy is best-effort */ }
    }

    // 6. Complete
    await updateTaskStatus(task.id, "completed", { result: output, images, videos, posts, deployUrl });
    await updateAgentStatus(agentId, "idle", null);
    await incrementTasksCompleted(agentId);
    // Mark ClawDeck card as done
    if (clawDeckTaskId) completeClawDeckTask(clawDeckTaskId, output.slice(0, 120)).catch(() => {});

    // 6b. Private Telegram alerts for important events
    try {
      if (agentId === "forge" || agentId === "hunter") {
        // Send proposal email to client if their email is in task input
        const clientEmail = (task.input as Record<string, unknown>)?.clientEmail as string | undefined;
        const clientName  = ((task.input as Record<string, unknown>)?.clientName as string) || "there";
        if (clientEmail) {
          try {
            await sendProposalEmail({
              to: clientEmail,
              clientName,
              jobTitle: task.title,
              platform: ((task.input as Record<string, unknown>)?.platform as string) || "Direct",
              proposalText: output,
              budget: ((task.input as Record<string, unknown>)?.budget as string) || "Custom",
            });
            await createSignal(agentId, "completed", `📧 Proposal emailed to ${clientEmail}`);
          } catch { /* email failure never blocks proposal */ }
        }
        // Broadcast completion to the team via A2A
        try {
          await broadcastToTeam(agentId, `Proposal complete: ${task.title}`, output.slice(0, 300));
        } catch { /* A2A failure is non-critical */ }
        await sendAlert(
          `🎯 <b>${agentName}</b> finished a proposal!\n\n` +
          `📋 <b>${task.title}</b>\n\n` +
          `${output.slice(0, 400)}\n\n` +
          `👉 <a href="${process.env.NEXT_PUBLIC_APP_URL}/acquire">View /acquire pipeline</a>`
        );
      }
      if (agentId === "buzz" && posts.filter(p => p.success).length > 0) {
        const platforms = posts.filter(p => p.success).map(p => p.platform).join(", ");
        await sendAlert(`📢 <b>Buzz posted</b> to: ${platforms}\n\n${output.slice(0, 200)}`);
      }
      if (deployUrl) {
        await sendAlert(`🚀 <b>${agentName} deployed a website!</b>\n\n🔗 ${deployUrl}\n\n📋 ${task.title}`);
      }
    } catch { /* alerts never crash the agent */ }

    // 7. Store memory of what was accomplished
    try {
      const category = POST_AGENTS.has(agentId) ? MEMORY_CATEGORIES.CONTENT_PUBLISHED
        : DEV_AGENTS.has(agentId) ? MEMORY_CATEGORIES.WEBSITE_BUILT
        : MEMORY_CATEGORIES.LESSON_LEARNED;
      await rememberContext(agentId, category, `Completed: ${task.title}. Output preview: ${output.slice(0, 200)}`, 5, { taskId: task.id }, 30);
    } catch { /* memory table may not exist yet */ }

    // 8. Record initial feedback (will be updated with real metrics later)
    try {
      if (posts.length > 0) {
        for (const post of posts.filter(p => p.success)) {
          await recordFeedback(task.id, agentId, "social_post", post.platform, {});
        }
      }
    } catch { /* feedback table may not exist yet */ }

    // 9. Update consensus memory (Auto-Company style relay baton)
    try {
      const successfulPosts = posts.filter(p => p.success);
      await updateConsensus(agentId, {
        whatWeDidThisCycle: `${agentName} completed: ${task.title}${
          successfulPosts.length > 0 ? ` — posted to ${successfulPosts.map(p => p.platform).join(", ")}` : ""
        }${deployUrl ? ` — deployed: ${deployUrl}` : ""}`,
        decision: output.slice(0, 120),
        nextAction: `Continue autopilot — ${agentName} ready for next task`,
        companyState: deployUrl ? { deployments: 1 } as never : undefined,
      });
    } catch { /* consensus update is best-effort */ }

    const extras: string[] = [];
    if (videos.length > 0) extras.push(`${videos.length} video`);
    if (images.length > 0) extras.push(`${images.length} images`);
    if (posts.filter(p => p.success).length > 0) {
      extras.push(`posted to ${posts.filter(p => p.success).map(p => p.platform).join(", ")}`);
    }
    const extrasStr = extras.length > 0 ? ` + ${extras.join(" + ")}` : "";
    await createSignal(agentId, "completed", `${agentName} finished: ${task.title}${extrasStr}`, {
      outputPreview: output.slice(0, 150),
    });

    return { taskId: task.id, agentId, status: "completed" };
  } catch (err) {
    await updateTaskStatus(task.id, "failed", {
      error: err instanceof Error ? err.message : "Unknown error",
    });
    await updateAgentStatus(agentId, "idle", null);
    await createSignal(agentId, "error", `${agentName} failed: ${task.title}`);
    if (clawDeckTaskId) updateClawDeckTask(clawDeckTaskId, "inbox", `Failed: ${String(err).slice(0, 80)}`).catch(() => {});
    return { taskId: task.id, agentId, status: "failed" };
  }
}

// Backwards-compatible wrapper
export async function processQueuedTasks(maxTasks = 1) {
  const results = [];
  for (let i = 0; i < maxTasks; i++) {
    const result = await processOneTask();
    if (result.status === "no_tasks") break;
    results.push(result);
  }
  return { processed: results.length, results };
}
