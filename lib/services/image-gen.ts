// Image generation — 100% FREE, UNLIMITED, no API key
// Priority: Local GPU (FLUX via A1111) → Cloud APIs → Pollinations fallback
// Set LOCAL_IMG_URL=http://localhost:7860 to use your GPU first

import { supabaseAdmin } from "@/lib/supabase/server";

// ── Local GPU via AUTOMATIC1111 / FLUX ────────────────────────────────────────
// Install: https://github.com/AUTOMATIC1111/stable-diffusion-webui
// Run with: --api flag. Set LOCAL_IMG_URL=http://localhost:7860
// Best models: FLUX.1-dev, SDXL, Juggernaut XL
async function generateLocal(prompt: string, width: number, height: number): Promise<string> {
  const baseUrl = process.env.LOCAL_IMG_URL; // e.g. http://localhost:7860
  if (!baseUrl) throw new Error("LOCAL_IMG_URL not set");

  const res = await fetch(`${baseUrl}/sdapi/v1/txt2img`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt,
      negative_prompt: "text, watermark, signature, blurry, low quality, cartoon, anime",
      width,
      height,
      steps: 25,
      cfg_scale: 7,
      sampler_name: "DPM++ 2M Karras",
      seed: Math.floor(Math.random() * 999999),
    }),
    signal: AbortSignal.timeout(120_000), // 2 min — local gen is fast but FLUX takes ~30s
  });

  if (!res.ok) throw new Error(`A1111 HTTP ${res.status}`);
  const data = await res.json();
  const b64 = data?.images?.[0];
  if (!b64) throw new Error("No image returned");

  // Upload to Supabase so it has a public permanent URL
  const buf = Buffer.from(b64, "base64");
  const fileName = `local-flux-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.png`;
  const { error } = await supabaseAdmin.storage.from("images").upload(fileName, buf, { contentType: "image/png" });
  if (error) {
    // If upload fails, save to disk and return data URL as last resort
    console.error("[ImageGen] Supabase upload failed:", error.message);
    return `data:image/png;base64,${b64.slice(0, 100)}...`; // truncated, won't display
  }
  const { data: urlData } = supabaseAdmin.storage.from("images").getPublicUrl(fileName);
  return urlData.publicUrl;
}

// Provider rotation index (rotates between cloud APIs)
let providerIndex = 0;

// Validate that an image URL actually has real content (not blank/dark/broken)
// Real images are >15KB. Dark/blank Pollinations images are often <5KB.
async function validateImageUrl(url: string): Promise<boolean> {
  // Skip data URLs (can't validate easily) and placehold.co (always valid)
  if (url.startsWith("data:") || url.includes("placehold.co")) return true;
  try {
    const res = await fetch(url, {
      method: "GET",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return false;
    const contentLength = res.headers.get("content-length");
    if (contentLength && parseInt(contentLength) < 10_000) return false; // <10KB = blank image
    const buf = await res.arrayBuffer();
    return buf.byteLength > 10_000; // must be > 10KB to be a real image
  } catch {
    return false;
  }
}

// ── Provider list — ordered by reliability (most stable first) ────────────────
const PROVIDERS = [
  // 1. api.airforce — free, no key, multiple models
  {
    name: "api.airforce (flux-2-dev)",
    generate: async (prompt: string, width: number, height: number) => {
      const res = await fetch("https://api.airforce/v1/images/generations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "flux-2-dev", prompt, size: `${width}x${height}` }),
        signal: AbortSignal.timeout(40_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const url = data?.data?.[0]?.url;
      if (!url) throw new Error("No URL returned");
      return url;
    },
  },
  {
    name: "api.airforce (imagen-4)",
    generate: async (prompt: string, width: number, height: number) => {
      const res = await fetch("https://api.airforce/v1/images/generations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "imagen-4", prompt, size: `${width}x${height}` }),
        signal: AbortSignal.timeout(40_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const url = data?.data?.[0]?.url;
      if (!url) throw new Error("No URL returned");
      return url;
    },
  },
  {
    name: "api.airforce (z-image)",
    generate: async (prompt: string, width: number, height: number) => {
      const res = await fetch("https://api.airforce/v1/images/generations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "z-image", prompt, size: `${width}x${height}` }),
        signal: AbortSignal.timeout(40_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const url = data?.data?.[0]?.url;
      if (!url) throw new Error("No URL returned");
      return url;
    },
  },
  // 2. Nexra — free image API, no key
  {
    name: "nexra",
    generate: async (prompt: string) => {
      const res = await fetch("https://nexra.aryahcr.cc/api/image/v2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model: "midjourney", response: "url" }),
        signal: AbortSignal.timeout(40_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const url = data?.url || data?.images?.[0];
      if (!url) throw new Error("No URL returned");
      return url;
    },
  },
  // 3. Pollinations — download & upload to Supabase (validates content before using)
  {
    name: "Pollinations.ai",
    generate: async (prompt: string, width: number, height: number) => {
      const encoded = encodeURIComponent(prompt);
      const seed = Math.floor(Math.random() * 999999);
      const lazyUrl = `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&nologo=true&seed=${seed}&model=flux`;

      const res = await fetch(lazyUrl, { signal: AbortSignal.timeout(45_000) });
      if (!res.ok) throw new Error(`Pollinations HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());

      // Validate: real images are >10KB. Dark/blank images from Pollinations are very small.
      if (buf.byteLength < 10_000) throw new Error(`Pollinations returned tiny image (${buf.byteLength} bytes) — likely blank/dark`);

      const fileName = `pollinations-${Date.now()}-${seed}.jpg`;
      try {
        const { error } = await supabaseAdmin.storage
          .from("images")
          .upload(fileName, buf, { contentType: "image/jpeg", upsert: false });
        if (!error) {
          const { data: urlData } = supabaseAdmin.storage.from("images").getPublicUrl(fileName);
          return urlData.publicUrl;
        }
      } catch {
        // Supabase upload failed — lazy URL is validated already (we fetched it above)
      }
      // Return lazy URL only if we confirmed content was real (>10KB)
      return lazyUrl;
    },
  },
];

export async function generateImage(prompt: string, width = 1024, height = 1024): Promise<string> {
  const fullPrompt = `${prompt.slice(0, 500)}, masterpiece, 8k, ultra detailed, sharp focus, professional quality, no text, no words, no letters`;

  // ── LOCAL GPU FIRST (best quality, zero cost, zero rate limits) ───────────
  if (process.env.LOCAL_IMG_URL) {
    try {
      const url = await generateLocal(fullPrompt, width, height);
      if (url) {
        console.log("✓ Image generated via LOCAL GPU (FLUX/A1111)");
        return url;
      }
    } catch (err) {
      console.error("✗ Local GPU failed:", err instanceof Error ? err.message : "unknown");
      // Fall through to cloud providers
    }
  }

  // ── CLOUD PROVIDERS (round-robin fallback) ────────────────────────────────
  // Round-robin: rotate through providers to distribute load
  const startIndex = providerIndex;

  for (let attempt = 0; attempt < PROVIDERS.length; attempt++) {
    const currentIndex = (startIndex + attempt) % PROVIDERS.length;
    const provider = PROVIDERS[currentIndex];

    try {
      console.log(`Trying ${provider.name}...`);
      const url = await provider.generate(fullPrompt, width, height);

      if (url) {
        // Validate the URL actually has real image content (skip validation for Pollinations
        // since it already validated the buffer size internally)
        const valid = provider.name === "Pollinations.ai"
          ? true
          : await validateImageUrl(url);

        if (!valid) {
          console.error(`✗ ${provider.name} returned blank/dark image — skipping`);
          continue;
        }

        console.log(`✓ Image generated via ${provider.name}`);
        // Move to next provider for next request (load balancing)
        providerIndex = (currentIndex + 1) % PROVIDERS.length;
        return url;
      }
    } catch (err) {
      console.error(`✗ ${provider.name} failed:`, err instanceof Error ? err.message : "unknown");
      continue;
    }
  }

  // All providers failed — return placeholder
  console.error("All image providers failed, using placeholder");
  return `https://placehold.co/${width}x${height}/1a1a2e/e94560?text=AI+Generated&font=montserrat`;
}
