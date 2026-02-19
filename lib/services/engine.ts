import { getQueuedTasks, assignTaskToAgent, updateTaskStatus } from "@/lib/services/task-service";
import { updateAgentStatus, incrementTasksCompleted } from "@/lib/services/agent-service";
import { createSignal } from "@/lib/services/signal-service";
import { askAgent, routeTask, contentToImagePrompt } from "@/lib/services/ai-service";
import { AGENT_MAP } from "@/lib/agents/definitions";
import { generateImage } from "@/lib/services/image-gen";
import { generateVideoWithType } from "@/lib/services/video-gen";
import { postToAllConfigured, sendAlert } from "@/lib/services/social-post";
import { buildMemoryContext, rememberContext, MEMORY_CATEGORIES } from "@/lib/services/memory-service";
import { recordFeedback } from "@/lib/services/feedback-service";
import { deployProject } from "@/lib/services/deploy-service";
import { generateFluxPrompt, generateComponentFromPrompt } from "@/lib/services/flux-prompt-generator";
import { huntForJobs } from "@/lib/services/job-search";
import { logProposals, parseForgeOutput } from "@/lib/services/proposal-service";
import { updateConsensus } from "@/lib/services/consensus-service";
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
const POST_AGENTS = new Set(["buzz"]);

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

  try {
    // 1. Assign + set working
    await assignTaskToAgent(task.id, agentId);
    await updateAgentStatus(agentId, "working", task.id);
    await createSignal(agentId, "started", `${agentName} started: ${task.title}`);

    // 2. Think + generate text content (with memory context)
    await updateAgentStatus(agentId, "thinking", task.id);
    let memoryContext = "";
    try { memoryContext = await buildMemoryContext(agentId); } catch { /* memories table may not exist yet */ }
    const descriptionWithMemory = task.description + memoryContext;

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
      // ── HUNTER: use huntForJobs() for structured job listings ───────
      await createSignal(agentId, "started", `${agentName} scanning freelance platforms...`);
      const { category, listings, outreachMessage } = await huntForJobs();
      output = outreachMessage;

      // Log to clients CRM if we found listings
      if (listings.length > 0) {
        await logProposals("hunter", listings.map(l => ({
          jobTitle:     l.title,
          platform:     l.platform,
          link:         l.link,
          budget:       l.budget,
          skills:       l.skills,
          proposalText: l.proposal,
        })));
        await createSignal(agentId, "found",
          `Hunter found ${listings.length} gigs in "${category}" — proposals logged to /clients`
        );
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
      videos = [videoResult.url];
      images = [thumbnail];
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

    // 6b. Private Telegram alerts for important events
    try {
      if (agentId === "forge" || agentId === "hunter") {
        await sendAlert(
          `🎯 <b>${agentName}</b> finished a proposal!\n\n` +
          `📋 <b>${task.title}</b>\n\n` +
          `${output.slice(0, 400)}\n\n` +
          `👉 Check /revenue for pipeline tracking`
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
