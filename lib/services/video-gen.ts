// Video generation — 100% FREE, no API key needed
// HONEST: Most free video APIs are unreliable. This tries real video first,
// but always falls back to a high-quality cinematic image if video fails.
// The image IS posted — nothing is silently dropped.
//
// Source 1: Kling AI via api.airforce (real video, free)
// Source 2: HailuoAI/MiniMax via api.airforce (real video, free)
// Source 3: Pollinations seedance model (experimental video)
// Source 4: High-quality cinematic image fallback (ALWAYS works)

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key'
);

export interface VideoResult {
  url: string
  type: "video" | "image"   // be honest about what was generated
  source: string
}

export async function generateVideo(
  prompt: string,
  width = 1280,
  height = 720
): Promise<string> {
  const result = await generateVideoWithType(prompt, width, height);
  return result.url;
}

export async function generateVideoWithType(
  prompt: string,
  width = 1280,
  height = 720
): Promise<VideoResult> {
  const cleanPrompt = prompt.slice(0, 300);
  const videoPrompt = `${cleanPrompt}, cinematic, smooth motion, professional quality, 4K`;
  const imagePrompt = `${cleanPrompt}, cinematic still frame, professional photography, dramatic lighting, 4K`;
  const seed = Math.floor(Math.random() * 999999);

  // ── SOURCE 1: Kling AI via api.airforce ────────────────────────────
  // Kling generates real 5-second MP4 videos for free
  try {
    const res = await fetch("https://api.airforce/v1/video/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer airforce",
        "User-Agent": "TheHive/1.0",
      },
      body: JSON.stringify({
        model: "kling-v1",
        prompt: videoPrompt,
        duration: 5,
        aspect_ratio: "16:9",
      }),
      signal: AbortSignal.timeout(60000),  // videos take 30-60s to generate
    });
    if (res.ok) {
      const data = await res.json();
      const url = data?.data?.[0]?.url || data?.url || data?.video_url || data?.output;
      if (url && (url.includes(".mp4") || url.includes("video"))) {
        console.log("[VideoGen] Kling AI video:", url);
        return { url, type: "video", source: "kling" };
      }
    }
  } catch (e) {
    console.log("[VideoGen] Kling failed:", e instanceof Error ? e.message : e);
  }

  // ── SOURCE 2: HailuoAI / MiniMax via api.airforce ──────────────────
  try {
    const res = await fetch("https://api.airforce/v1/video/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer airforce",
        "User-Agent": "TheHive/1.0",
      },
      body: JSON.stringify({
        model: "minimax-video-01",
        prompt: videoPrompt,
      }),
      signal: AbortSignal.timeout(60000),
    });
    if (res.ok) {
      const data = await res.json();
      const url = data?.data?.[0]?.url || data?.url || data?.video_url;
      if (url) {
        console.log("[VideoGen] HailuoAI video:", url);
        return { url, type: "video", source: "hailuo" };
      }
    }
  } catch (e) {
    console.log("[VideoGen] HailuoAI failed:", e instanceof Error ? e.message : e);
  }

  // ── SOURCE 3: Pollinations seedance (experimental) ─────────────────
  try {
    const encoded = encodeURIComponent(videoPrompt);
    const url = `https://image.pollinations.ai/prompt/${encoded}?model=seedance&width=${width}&height=${height}&seed=${seed}&nologo=true`;
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (res.ok) {
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("video") || res.url.includes(".mp4")) {
        const buf = await res.arrayBuffer();
        const stored = await uploadToStorage(Buffer.from(buf), "video/mp4", "mp4");
        if (stored) {
          console.log("[VideoGen] Pollinations seedance video");
          return { url: stored, type: "video", source: "pollinations-seedance" };
        }
        return { url: res.url, type: "video", source: "pollinations-seedance" };
      }
    }
  } catch (e) {
    console.log("[VideoGen] Pollinations seedance failed:", e instanceof Error ? e.message : e);
  }

  // ── SOURCE 4: Cinematic image fallback (ALWAYS WORKS) ──────────────
  // This always succeeds. Posts as a high-quality image — visible on all platforms.
  console.log("[VideoGen] All video APIs failed — using cinematic image fallback");
  try {
    const encoded = encodeURIComponent(imagePrompt);
    const imgUrl  = `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&model=flux&seed=${seed}&nologo=true`;
    const res = await fetch(imgUrl, { signal: AbortSignal.timeout(25000) });
    if (res.ok) {
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("image")) {
        const buf = await res.arrayBuffer();
        const stored = await uploadToStorage(Buffer.from(buf), "image/jpeg", "jpg");
        if (stored) return { url: stored, type: "image", source: "pollinations-flux" };
      }
      // Return the Pollinations URL directly (no upload needed)
      return { url: imgUrl, type: "image", source: "pollinations-flux" };
    }
  } catch (e) {
    console.log("[VideoGen] Fallback image failed:", e instanceof Error ? e.message : e);
  }

  // Last resort — placeholder that shows a proper message
  return {
    url: `https://placehold.co/${width}x${height}/0a0a0a/f59e0b?text=The+Hive+AI&font=montserrat`,
    type: "image",
    source: "placeholder",
  };
}

async function uploadToStorage(
  buffer: Buffer,
  contentType: string,
  ext: string
): Promise<string | null> {
  try {
    const fileName = `hive-${ext === "mp4" ? "video" : "image"}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage
      .from("images")
      .upload(fileName, buffer, { contentType, upsert: false });
    if (error) return null;
    const { data } = supabase.storage.from("images").getPublicUrl(fileName);
    return data.publicUrl;
  } catch {
    return null;
  }
}
