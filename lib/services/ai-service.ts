// ═══════════════════════════════════════════════════════════════════════════════
// EMERGENCY AI SERVICE — 100% FREE, UNLIMITED, NO RATE LIMITS
// Uses: API.Airforce (unlimited) + Ollama (local) + Free proxies
// ═══════════════════════════════════════════════════════════════════════════════

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

// ── PROVIDER 1: API.Airforce (UNLIMITED, NO API KEY, BEST QUALITY) ─────────
async function callAirforce(
  messages: ChatMessage[],
  maxTokens: number = 1500,
  temperature: number = 0.7
): Promise<string> {
  const systemMsg = messages.find((m) => m.role === "system")?.content ?? "";
  const userMsg = messages.find((m) => m.role === "user")?.content ?? "";
  const fullPrompt = systemMsg ? `${systemMsg}\n\n${userMsg}` : userMsg;

  const res = await fetch("https://api.airforce/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4o-mini", // Free, fast, good quality
      messages: [{ role: "user", content: fullPrompt }],
      max_tokens: maxTokens,
      temperature,
    }),
    signal: AbortSignal.timeout(60000), // 60s timeout
  });

  if (!res.ok) throw new Error(`Airforce HTTP ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? "No output";
}

// ── PROVIDER 2: Pollinations.ai (UNLIMITED, NO API KEY) ────────────────────
async function callPollinations(
  messages: ChatMessage[],
  maxTokens: number = 1500
): Promise<string> {
  const systemMsg = messages.find((m) => m.role === "system")?.content ?? "";
  const userMsg = messages.find((m) => m.role === "user")?.content ?? "";
  const fullPrompt = systemMsg ? `${systemMsg}\n\n${userMsg}` : userMsg;

  const res = await fetch("https://text.pollinations.ai/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [{ role: "user", content: fullPrompt }],
      model: "openai", // Uses GPT-4 proxy
    }),
    signal: AbortSignal.timeout(60000),
  });

  if (!res.ok) throw new Error(`Pollinations HTTP ${res.status}`);
  return await res.text();
}

// ── PROVIDER 3: Ollama (LOCAL, UNLIMITED) ──────────────────────────────────
async function callOllama(
  messages: ChatMessage[],
  maxTokens: number = 1500,
  temperature: number = 0.7
): Promise<string> {
  const host = process.env.OLLAMA_HOST || "http://localhost:11434";
  const model = process.env.OLLAMA_MODEL || "llama3.2:3b";

  const res = await fetch(`${host}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      stream: false,
      options: {
        num_predict: maxTokens,
        temperature,
      },
    }),
    signal: AbortSignal.timeout(120000), // 2min for local
  });

  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  return data?.message?.content ?? "No output";
}

// ── PROVIDER 4: DuckDuckGo AI Chat (FREE, NO API KEY) ──────────────────────
async function callDuckDuckGo(
  messages: ChatMessage[],
  maxTokens: number = 1500
): Promise<string> {
  const userMsg = messages.find((m) => m.role === "user")?.content ?? "";

  const res = await fetch("https://duckduckgo.com/duckchat/v1/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-vqd-accept": "1",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: userMsg }],
    }),
    signal: AbortSignal.timeout(60000),
  });

  if (!res.ok) throw new Error(`DuckDuckGo HTTP ${res.status}`);
  const text = await res.text();
  // Parse streaming response (last chunk has the full message)
  const lines = text.trim().split("\n");
  const lastLine = lines[lines.length - 1];
  if (lastLine.startsWith("data: ")) {
    const json = JSON.parse(lastLine.slice(6));
    return json?.message || text;
  }
  return text;
}

// ── MAIN FUNCTION WITH AUTO-FALLBACK ───────────────────────────────────────
export async function callAI(
  messages: ChatMessage[],
  maxTokens: number = 1500,
  temperature: number = 0.7
): Promise<string> {
  const providers = [
    { name: "API.Airforce", fn: () => callAirforce(messages, maxTokens, temperature) },
    { name: "Pollinations.ai", fn: () => callPollinations(messages, maxTokens) },
    { name: "DuckDuckGo AI", fn: () => callDuckDuckGo(messages, maxTokens) },
    { name: "Ollama (local)", fn: () => callOllama(messages, maxTokens, temperature) },
  ];

  const errors: string[] = [];

  for (const provider of providers) {
    try {
      console.log(`[AI] Trying ${provider.name}...`);
      const result = await provider.fn();
      if (result && result.length > 10) {
        console.log(`[AI] ✓ Success via ${provider.name}`);
        return result;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[AI] ✗ ${provider.name} failed:`, msg);
      errors.push(`${provider.name}: ${msg}`);
    }
  }

  // All providers failed
  throw new Error(`All AI providers failed: ${errors.join("; ")}`);
}

// ── STREAMING VERSION (For chat UI) ────────────────────────────────────────
export async function* streamAI(
  messages: ChatMessage[],
  maxTokens: number = 1500,
  temperature: number = 0.7
): AsyncGenerator<string> {
  // Use Airforce streaming
  const systemMsg = messages.find((m) => m.role === "system")?.content ?? "";
  const userMsg = messages.find((m) => m.role === "user")?.content ?? "";
  const fullPrompt = systemMsg ? `${systemMsg}\n\n${userMsg}` : userMsg;

  const res = await fetch("https://api.airforce/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: fullPrompt }],
      max_tokens: maxTokens,
      temperature,
      stream: true,
    }),
  });

  if (!res.ok || !res.body) {
    throw new Error(`Streaming failed: HTTP ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split("\n").filter((line) => line.trim().startsWith("data: "));

    for (const line of lines) {
      const data = line.replace("data: ", "");
      if (data === "[DONE]") return;

      try {
        const json = JSON.parse(data);
        const content = json?.choices?.[0]?.delta?.content;
        if (content) yield content;
      } catch {
        continue;
      }
    }
  }
}
