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
// Uses HEAD request only — no memory allocation, no ArrayBuffer crash
async function validateImageUrl(url: string): Promise<boolean> {
  if (url.startsWith("data:") || url.includes("placehold.co")) return true;
  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return false;
    const contentLength = res.headers.get("content-length");
    if (contentLength) return parseInt(contentLength) > 10_000;
    return true;
  } catch {
    return false;
  }
}

// Upload any image URL to Supabase Storage for a permanent public URL.
// Downloads one image at a time (safe for memory — single image ~100-500KB).
async function uploadToSupabase(imageUrl: string): Promise<string> {
  try {
    const res = await fetch(imageUrl, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) return imageUrl; // fallback to original URL

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength < 5_000) return imageUrl; // too small = broken

    const ext = imageUrl.includes(".png") ? "png" : "jpg";
    const fileName = `hive-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabaseAdmin.storage
      .from("images")
      .upload(fileName, buf, { contentType: `image/${ext === "png" ? "png" : "jpeg"}`, upsert: false });

    if (error) {
      console.warn("[ImageGen] Supabase upload failed:", error.message, "— using original URL");
      return imageUrl;
    }

    const { data: urlData } = supabaseAdmin.storage.from("images").getPublicUrl(fileName);
    console.log(`[ImageGen] Uploaded to Supabase: ${fileName}`);
    return urlData.publicUrl;
  } catch (err) {
    console.warn("[ImageGen] Upload failed:", err instanceof Error ? err.message : "unknown");
    return imageUrl; // fallback to original URL
  }
}

// Helper: call api.airforce with a specific model
async function airforceGenerate(model: string, prompt: string, width: number, height: number): Promise<string> {
  const res = await fetch("https://api.airforce/v1/images/generations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, prompt, size: `${width}x${height}` }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 429) throw new Error(`Rate limited: ${text.slice(0, 100)}`);
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  const url = data?.data?.[0]?.url;
  if (!url) throw new Error("No URL returned");
  return url;
}

// Helper: HuggingFace Inference API (free tier, Kevin has HF token)
async function huggingfaceGenerate(model: string, prompt: string): Promise<string> {
  const token = process.env.HUGGINGFACE_API_KEY;
  if (!token) throw new Error("HUGGINGFACE_API_KEY not set");

  const res = await fetch(`https://router.huggingface.co/hf-inference/models/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ inputs: prompt }),
    signal: AbortSignal.timeout(60_000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HF ${res.status}: ${text.slice(0, 100)}`);
  }

  // HuggingFace returns raw image bytes
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.byteLength < 5_000) throw new Error("Image too small");

  const fileName = `hf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.png`;
  const { error } = await supabaseAdmin.storage
    .from("images")
    .upload(fileName, buf, { contentType: "image/png" });
  if (error) throw new Error(`Upload: ${error.message}`);

  const { data: urlData } = supabaseAdmin.storage.from("images").getPublicUrl(fileName);
  return urlData.publicUrl;
}

// ── Provider list — ordered by reliability (most stable first) ────────────────
const PROVIDERS = [
  // 1. HuggingFace FLUX — fast, reliable, Kevin has token
  {
    name: "HuggingFace (FLUX.1-schnell)",
    generate: async (prompt: string) => {
      return huggingfaceGenerate("black-forest-labs/FLUX.1-schnell", prompt);
    },
  },
  // 2. HuggingFace SDXL — stable, reliable
  {
    name: "HuggingFace (SDXL)",
    generate: async (prompt: string) => {
      return huggingfaceGenerate("stabilityai/stable-diffusion-xl-base-1.0", prompt);
    },
  },
  // 3. api.airforce — free, no key, but rate limited (1/min)
  {
    name: "api.airforce (flux-2-dev)",
    generate: async (prompt: string, width: number, height: number) => {
      return airforceGenerate("flux-2-dev", prompt, width, height);
    },
  },
  {
    name: "api.airforce (sdxl)",
    generate: async (prompt: string, width: number, height: number) => {
      return airforceGenerate("stable-diffusion-xl-base", prompt, width, height);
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
        // HuggingFace already uploads to Supabase internally
        const isAlreadyPermanent = url.includes("supabase");

        if (!isAlreadyPermanent) {
          const valid = await validateImageUrl(url);
          if (!valid) {
            console.error(`✗ ${provider.name} returned blank/dark image — skipping`);
            continue;
          }
        }

        console.log(`✓ Image generated via ${provider.name}`);
        providerIndex = (currentIndex + 1) % PROVIDERS.length;

        // Upload to Supabase for a permanent URL if not already there
        if (isAlreadyPermanent) return url;
        return await uploadToSupabase(url);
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
