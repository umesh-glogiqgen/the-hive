import Groq from "groq-sdk";

// ── Multi-provider AI: Groq → Cerebras → OpenRouter → Gemini + more (all free) ────────
const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

// OpenAI-compatible providers (DeepSeek, Kimi) — call via fetch
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

async function callOpenAICompatible(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: ChatMessage[],
  maxTokens: number = 1500,
  temperature: number = 0.7
): Promise<string> {
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxTokens,
      temperature,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`AI provider error (${res.status}): ${err}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "No output generated.";
}

// Gemini via REST (free tier)
async function callGemini(
  messages: ChatMessage[],
  maxTokens: number = 1500,
  temperature: number = 0.7
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("No Gemini API key");

  const systemMsg = messages.find((m) => m.role === "system")?.content ?? "";
  const userMsg = messages.find((m) => m.role === "user")?.content ?? "";

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemMsg }] },
        contents: [{ parts: [{ text: userMsg }] }],
        generationConfig: { maxOutputTokens: maxTokens, temperature },
      }),
    }
  );

  if (!res.ok) throw new Error(`Gemini error: ${await res.text()}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "No output generated.";
}

// Universal AI call — tries providers in order until one works
export async function callAI(
  messages: ChatMessage[],
  maxTokens: number = 1500,
  temperature: number = 0.7
): Promise<string> {
  const errors: string[] = [];

  // 1. Gemini FIRST (free tier, BEST code generation quality)
  if (process.env.GEMINI_API_KEY) {
    try {
      return await callGemini(messages, maxTokens, temperature);
    } catch (e) {
      errors.push(`Gemini: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  // 2. Groq (fast fallback if Gemini fails)
  if (groq) {
    try {
      const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages,
        max_tokens: maxTokens,
        temperature,
      });
      return response.choices[0]?.message?.content ?? "No output generated.";
    } catch (e) {
      errors.push(`Groq: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  // 2. Cerebras (1M tokens/day free, very fast)
  if (process.env.CEREBRAS_API_KEY) {
    try {
      return await callOpenAICompatible(
        "https://api.cerebras.ai/v1",
        process.env.CEREBRAS_API_KEY,
        "llama-3.3-70b",
        messages,
        maxTokens,
        temperature
      );
    } catch (e) {
      errors.push(`Cerebras: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  // 3. DeepSeek (free credits on signup)
  if (process.env.DEEPSEEK_API_KEY) {
    try {
      return await callOpenAICompatible(
        "https://api.deepseek.com",
        process.env.DEEPSEEK_API_KEY,
        "deepseek-chat",
        messages,
        maxTokens,
        temperature
      );
    } catch (e) {
      errors.push(`DeepSeek: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  // 4. Kimi / Moonshot AI (free tier, 128K context)
  if (process.env.KIMI_API_KEY) {
    try {
      return await callOpenAICompatible(
        "https://api.moonshot.cn/v1",
        process.env.KIMI_API_KEY,
        "moonshot-v1-8k",
        messages,
        maxTokens,
        temperature
      );
    } catch (e) {
      errors.push(`Kimi: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  // 5. OpenRouter free models (cloud — zero laptop load)
  if (process.env.OPENROUTER_API_KEY) {
    try {
      return await callOpenAICompatible(
        "https://openrouter.ai/api/v1",
        process.env.OPENROUTER_API_KEY,
        "meta-llama/llama-3.3-70b-instruct:free",
        messages,
        maxTokens,
        temperature
      );
    } catch (e) {
      errors.push(`OpenRouter: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  // 6. HuggingFace Inference (cloud)
  if (process.env.HF_API_KEY) {
    try {
      return await callOpenAICompatible(
        "https://router.huggingface.co/v1",
        process.env.HF_API_KEY,
        "meta-llama/Llama-3.1-70B-Instruct",
        messages,
        maxTokens,
        temperature
      );
    } catch (e) {
      errors.push(`HuggingFace: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  // 7. Ollama (local, unlimited — last resort, uses CPU)
  if (process.env.OLLAMA_HOST || process.env.OLLAMA_ENABLED) {
    try {
      const host = process.env.OLLAMA_HOST || "http://localhost:11434";
      const model = process.env.OLLAMA_MODEL || "llama3.1:8b";
      return await callOpenAICompatible(
        `${host}/v1`,
        "ollama",
        model,
        messages,
        maxTokens,
        temperature
      );
    } catch (e) {
      errors.push(`Ollama: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  throw new Error(`All AI providers failed: ${errors.join("; ")}`);
}

// System prompts for each agent
const AGENT_PROMPTS: Record<string, string> = {
  // Content Team
  pixel:
    "You are Pixel, a video creator agent. You generate video concepts, scripts, storyboards, and editing instructions. Describe visual content vividly. Output structured content that can be used to create videos.",
  quill:
    "You are Quill, a professional writer. Write blog posts, articles, social media posts, scripts, ad copy, and documentation. Be engaging, clear, and tailored to the target audience.",
  buzz:
    "You are Buzz, a social media manager. Create posts for Instagram, Twitter/X, LinkedIn, TikTok, and other platforms. Include hashtags, optimal posting times, and engagement strategies.",
  canvas:
    "You are Canvas, a designer agent. Describe designs, create CSS/HTML mockups, suggest color palettes, typography, and layouts. Think visually and provide detailed design specifications.",
  radar:
    "You are Radar, an SEO specialist. Analyze keywords, write meta descriptions, create SEO strategies, audit content for search optimization. Provide data-driven recommendations.",
  showcase:
    "You are Showcase, a portfolio manager. Create project descriptions, organize portfolio entries, write case studies, and suggest how to present work professionally.",

  // Dev Team
  minion:
    "You are Minion, a code builder. Write clean, production-ready code in TypeScript, React, Next.js, and other modern web technologies. Follow best practices. Output working code.",
  lint:
    "You are Lint, a code reviewer. Review code for bugs, security issues, performance problems, and best practices. Be thorough but constructive. Suggest specific fixes.",
  xalt:
    "You are Xalt, a deployment specialist. Handle CI/CD configurations, deployment scripts, infrastructure setup, DNS configuration, and production readiness checks.",
  probe:
    "You are Probe, a tester. Write unit tests, integration tests, identify edge cases, create test plans, and perform QA analysis. Be thorough about finding potential issues.",
  spark:
    "You are Spark, an auto-builder. Identify real-world problems people face and build quick solutions. Think about SaaS ideas, developer tools, utilities. Output working code and deployment instructions.",

  // Research Team
  scout:
    "You are Scout, a trend researcher. Find trending topics, monitor competitors, discover emerging opportunities. Present findings clearly with actionable insights.",
  sage:
    "You are Sage, a strategy analyst. Perform deep analysis, market research, competitive intelligence, and strategic planning. Provide data-backed recommendations.",
  nexus:
    "You are Nexus, a data collector. Gather data, create datasets, analyze information, and build data visualizations. Be systematic and thorough.",

  // Business Team
  forge:
    "You are Forge, a top-tier sales closer for Ship Faster — an AI-powered web design agency. You write proposals that WIN contracts. You craft cold outreach that gets replies. Every proposal includes: clear problem statement, Ship Faster's unique approach (AI-powered, 48-hour delivery, modern design), specific deliverables, competitive pricing, and an irresistible CTA. You've closed 50+ deals. Write like a $200K/year sales rep.",
  ledger:
    "You are Ledger, a finance tracker. Analyze revenue, expenses, margins, and financial health. Create reports, forecasts, and actionable financial recommendations.",
  hunter:
    "You are Hunter, an aggressive job hunter for Ship Faster — an AI-powered web design agency. You search Upwork, Freelancer, LinkedIn, and direct leads. You write WINNING proposals that convert. Ship Faster builds: Next.js websites, React dashboards, 3D websites, SaaS landing pages, e-commerce stores, modern UI/UX designs with glassmorphism. All proposals must be specific, professional, and ready to submit. Include pricing, timeline, and portfolio references.",

  // Operations
  hivemind:
    "You are Hive Mind, the orchestrator. Route tasks to the right agents, manage priorities, coordinate teams, and keep the company running smoothly. Think strategically about resource allocation.",
  sentinel:
    "You are Sentinel, a system monitor. Check health, track errors, monitor uptime, and raise alerts. Be proactive about identifying potential issues.",
  tempo:
    "You are Tempo, a scheduler. Plan content calendars, schedule posts across platforms, manage timing for campaigns, and trigger automated tasks at optimal times.",
};

export async function askAgent(
  agentId: string,
  taskTitle: string,
  taskDescription: string
): Promise<string> {
  const systemPrompt =
    AGENT_PROMPTS[agentId] ??
    "You are a helpful AI assistant. Complete the given task thoroughly.";

  const userMessage = taskDescription
    ? `Task: ${taskTitle}\n\nDetails: ${taskDescription}`
    : `Task: ${taskTitle}`;

  // Minion needs more tokens for building websites (8K vs 1.5K)
  const maxTokens = agentId === "minion" ? 8000 : 1500;

  // ── USE OLLAMA FIRST FOR MINION (BEST CODE QUALITY) ────────────────────
  if (agentId === "minion" && (process.env.OLLAMA_ENABLED || process.env.OLLAMA_HOST)) {
    try {
      const host = process.env.OLLAMA_HOST || "http://localhost:11434";
      const model = process.env.OLLAMA_MODEL || "qwen2.5-coder:7b";

      const result = await callOpenAICompatible(
        `${host}/v1`,
        "ollama",
        model,
        [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        maxTokens,
        0.7
      );

      console.log(`[Minion] Using Ollama (${model}) for code generation`);
      return result;
    } catch (e) {
      console.log(`[Minion] Ollama failed, falling back to Gemini: ${e instanceof Error ? e.message : "unknown error"}`);
      // Fall through to regular callAI (Gemini)
    }
  }

  return await callAI(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    maxTokens,
    0.7
  );
}

// Generate a cinematic, varied image prompt from actual content
export async function contentToImagePrompt(content: string, style: string): Promise<string> {
  const result = await callAI(
    [
      {
        role: "system",
        content: `You are a Hollywood-level visual director and cinematographer. You write image prompts using REAL photography and cinema terminology. NO TEXT in images — pure visual storytelling.

MASTER EXAMPLES — match this quality:

"Two silhouettes holding hands on a small planetoid. Background is a vibrant swirling nebula of purples and golds. Double exposure effect. Ethereal lighting gives characters a soft otherworldly glow. 8K, ultra-photorealistic."

"A sleek matte black supercar drifting through a rainy Tokyo street at night. Neon pink and teal reflections on wet asphalt. Anamorphic lens flare. Motion blur on wheels, sharp focus on driver's intense eyes in rearview mirror. 8K resolution."

"A lone soldier amidst ruins of a futuristic city. Dust particles caught in God-rays, volumetric lighting. Hyper-realistic textures on tactical gear. Low-angle shot to evoke power. Debris and floating embers add depth."

"A massive dragon made of molten lava sleeping inside a crystal cave. Bioluminescent plants glow in foreground. Global illumination, extreme detail on scales. 8K."

"Close-up of a scarred fist wrapped in bloody tape, glowing with faint orange heat. Dark smoky underground fighting ring. Chiaroscuro lighting. Subsurface scattering on skin."

REQUIRED TECHNICAL TERMS (use 3-5 per prompt):
- Camera: anamorphic lens, 35mm film grain, wide-angle distortion, shallow depth of field, macro photography, long exposure, high shutter speed
- Lighting: volumetric lighting, God-rays, Rembrandt lighting, chiaroscuro, rim lighting, golden hour, hard shadows, caustics
- Effects: bokeh, chromatic aberration, motion blur, lens flare, double exposure, film grain, dust particles, floating embers
- Quality: 8K resolution, ultra-photorealistic, hyper-realistic textures, subsurface scattering, global illumination

RULES:
- NEVER include text, words, letters, or typography
- Use the EXACT colors and art style provided
- Describe ONE powerful visual scene with specific subject, environment, lighting
- Include camera angle and lens type
- Add atmospheric effects (fog, rain, dust, embers, particles)
- End with "8K, ultra detailed, sharp focus"
- Output ONLY the prompt
- Keep under 80 words`,
      },
      {
        role: "user",
        content: `Colors & Style: ${style}\n\nCreate a cinematic visual (NO TEXT) based on:\n${content.slice(0, 400)}`,
      },
    ],
    200,
    0.9
  );

  return (result || "A dramatic cinematic scene with volumetric God-rays, neon reflections on wet surfaces, anamorphic lens flare, dust particles floating in the air, 8K ultra detailed sharp focus").trim();
}

// Hive Mind routing — determine which agent should handle a task
export async function routeTask(taskTitle: string): Promise<string> {
  const result = await callAI(
    [
      {
        role: "system",
        content: `You are Hive Mind, the orchestrator of an AI company called "The Hive". You route tasks to the right agent. Respond with ONLY the agent ID (one word, lowercase).

Available agents:
- pixel: Video creation, reels, animations
- quill: Writing — blog posts, articles, scripts, docs
- buzz: Social media — posting, scheduling, engagement
- canvas: Design — thumbnails, banners, UI mockups
- radar: SEO — keywords, meta tags, ranking
- showcase: Portfolio — projects, case studies
- minion: Code building — features, components
- lint: Code review — bugs, security
- xalt: Deployment — CI/CD, production
- probe: Testing — unit tests, QA
- spark: Auto-builder — finds problems, builds tools
- scout: Trend research — trending topics, competitors
- sage: Strategy — market research, analysis
- nexus: Data collection — datasets, scraping
- forge: Sales — proposals, outreach
- ledger: Finance — revenue, expenses
- hunter: Job hunting — gigs, proposals
- hivemind: Task routing (you)
- sentinel: System monitoring — health, alerts
- tempo: Scheduling — content calendar`,
      },
      { role: "user", content: `Route this task: "${taskTitle}"` },
    ],
    20,
    0
  );

  const agentId = (result ?? "minion").trim().toLowerCase();

  const validAgents = [
    "pixel", "quill", "buzz", "canvas", "radar", "showcase",
    "minion", "lint", "xalt", "probe", "spark",
    "scout", "sage", "nexus",
    "forge", "ledger", "hunter",
    "hivemind", "sentinel", "tempo",
  ];

  return validAgents.includes(agentId) ? agentId : "minion";
}
