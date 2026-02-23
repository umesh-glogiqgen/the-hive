// Video generation — 100% FREE
//
// Source order (highest quality first):
//   0. VerseCrafter — 4D geometric video with camera control (GPU local, optional)
//   1. Pollinations seedance — return URL directly, no upload needed (most reliable)
//   2. HuggingFace damo-vilab — real MP4, needs Supabase upload
//   3. HuggingFace zeroscope — real MP4, needs Supabase upload
//   4. Kling AI via api.airforce — real video when it works
//   5. MiniMax via api.airforce — real video when it works
//   6. High-quality cinematic image (ALWAYS works — never returns nothing)

import { createClient } from "@supabase/supabase-js";
export { generateVideo4D, isVerseCrafterRunning } from "./versecrafter-service";
import { generateVideo4D, isVerseCrafterRunning } from "./versecrafter-service";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-key"
);

export interface VideoResult {
  url: string;
  type: "video" | "image";  // honest — video = real playable video, image = still frame
  source: string;
}

export async function generateVideo(prompt: string, width = 1280, height = 720): Promise<string> {
  return (await generateVideoWithType(prompt, width, height)).url;
}

export async function generateVideoWithType(
  prompt: string,
  width = 1280,
  height = 720
): Promise<VideoResult> {
  const cleanPrompt = prompt.slice(0, 280);
  const videoPrompt = `${cleanPrompt}, cinematic, smooth motion, professional quality`;
  const imagePrompt = `${cleanPrompt}, cinematic still frame, professional photography, dramatic lighting, 4K`;
  const seed = Math.floor(Math.random() * 999999);

  // ── SOURCE 0: VerseCrafter — 4D geometric video (GPU local) ──────────────────
  // Only used if VERSECRAFTER_ENABLED=true and server is running
  if (process.env.VERSECRAFTER_ENABLED === "true") {
    try {
      const vcRunning = await isVerseCrafterRunning();
      if (vcRunning) {
        // Generate a source image first via Pollinations, then make it 4D
        const imgPrompt = encodeURIComponent(`${cleanPrompt}, cinematic, photorealistic, 4K`);
        const imgUrl = `https://image.pollinations.ai/prompt/${imgPrompt}?width=${width}&height=${height}&model=flux&seed=${seed}&nologo=true`;

        const vcResult = await generateVideo4D({
          imageUrl: imgUrl,
          prompt: videoPrompt,
          cameraPreset: "dolly_in", // default cinematic preset
          fps: 16,
          steps: 30,
          seed,
        });

        if (vcResult.success && vcResult.videoUrl) {
          console.log("[VideoGen] VerseCrafter 4D video:", vcResult.videoUrl);
          return { url: vcResult.videoUrl, type: "video", source: "versecrafter-4d" };
        }
      }
    } catch (e) {
      console.log("[VideoGen] VerseCrafter failed:", e instanceof Error ? e.message : e);
    }
  }

  // ── SOURCE 1: Pollinations seedance ─────────────────────────────────────────
  // Pollinations generates content on-demand — HEAD is useless (it doesn't trigger generation).
  // Go straight to GET with full timeout.
  try {
    const encoded = encodeURIComponent(videoPrompt);
    const url = `https://image.pollinations.ai/prompt/${encoded}?model=seedance&width=${width}&height=${height}&seed=${seed}&nologo=true`;
    const res = await fetch(url, { signal: AbortSignal.timeout(90_000) }); // 90s — video gen is slow

    if (res.ok) {
      const ct = res.headers.get("content-type") || "";
      const isVideo = ct.includes("video") || ct.includes("mp4") || ct.includes("octet-stream");

      if (isVideo) {
        // Try uploading to get permanent URL, fall back to direct URL
        try {
          const buf = await res.arrayBuffer();
          const stored = await uploadToStorage(Buffer.from(buf), "video/mp4", "mp4");
          if (stored) {
            console.log("[VideoGen] Pollinations seedance video (uploaded):", stored);
            return { url: stored, type: "video", source: "pollinations-seedance" };
          }
        } catch { /* upload failed — return Pollinations URL directly */ }

        console.log("[VideoGen] Pollinations seedance video (direct URL):", url);
        return { url, type: "video", source: "pollinations-seedance" };
      }
    }
  } catch (e) {
    console.log("[VideoGen] Pollinations seedance failed:", e instanceof Error ? e.message : e);
  }

  // ── SOURCE 2 & 3: HuggingFace Inference API ─────────────────────────────────
  // damo-vilab generates real 2-4 second MP4 videos (256×256 native, upscaled)
  // zeroscope generates 576×320 videos
  const hfToken = process.env.HUGGINGFACE_API_KEY || process.env.HF_API_KEY;
  if (hfToken) {
    const hfModels = [
      "damo-vilab/text-to-video-ms-1.7b",
      "cerspense/zeroscope_v2_576w",
    ];

    for (const model of hfModels) {
      try {
        const hfRes = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${hfToken}`,
            "Content-Type": "application/json",
            "x-wait-for-model": "true",  // wait for cold-start, avoids 503
          },
          body: JSON.stringify({ inputs: videoPrompt.slice(0, 200) }),
          signal: AbortSignal.timeout(180_000), // 3 min — HF cold starts can be slow
        });

        if (hfRes.ok) {
          const ct = hfRes.headers.get("content-type") || "";
          const isMedia = ct.includes("video") || ct.includes("mp4") || ct.includes("octet-stream") || ct.includes("gif");

          if (isMedia) {
            const buf = await hfRes.arrayBuffer();
            const ext = ct.includes("gif") ? "gif" : "mp4";
            const mime = ct.includes("gif") ? "image/gif" : "video/mp4";
            const stored = await uploadToStorage(Buffer.from(buf), mime, ext);

            if (stored) {
              console.log(`[VideoGen] HuggingFace ${model} video:`, stored);
              return { url: stored, type: "video", source: "huggingface" };
            }
          }
        } else {
          // Log the error so we know what happened
          const errorBody = await hfRes.text().catch(() => "");
          console.log(`[VideoGen] HuggingFace ${model} returned ${hfRes.status}: ${errorBody.slice(0, 100)}`);
        }
      } catch (e) {
        console.log(`[VideoGen] HuggingFace ${model} failed:`, e instanceof Error ? e.message : e);
      }
    }
  } else {
    console.log("[VideoGen] No HUGGINGFACE_API_KEY set — skipping HF sources");
  }

  // ── SOURCE 4: Kling AI via api.airforce ──────────────────────────────────────
  try {
    const res = await fetch("https://api.airforce/v1/video/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer airforce",
        "User-Agent": "TheHive/1.0",
      },
      body: JSON.stringify({ model: "kling-v1", prompt: videoPrompt, duration: 5, aspect_ratio: "16:9" }),
      signal: AbortSignal.timeout(60_000),
    });

    if (res.ok) {
      const data = await res.json();
      const url = data?.data?.[0]?.url || data?.url || data?.video_url || data?.output;
      if (url && typeof url === "string") {
        console.log("[VideoGen] Kling AI video:", url);
        return { url, type: "video", source: "kling" };
      }
    }
  } catch (e) {
    console.log("[VideoGen] Kling failed:", e instanceof Error ? e.message : e);
  }

  // ── SOURCE 5: MiniMax via api.airforce ────────────────────────────────────────
  try {
    const res = await fetch("https://api.airforce/v1/video/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer airforce",
        "User-Agent": "TheHive/1.0",
      },
      body: JSON.stringify({ model: "minimax-video-01", prompt: videoPrompt }),
      signal: AbortSignal.timeout(60_000),
    });

    if (res.ok) {
      const data = await res.json();
      const url = data?.data?.[0]?.url || data?.url || data?.video_url;
      if (url && typeof url === "string") {
        console.log("[VideoGen] MiniMax video:", url);
        return { url, type: "video", source: "minimax" };
      }
    }
  } catch (e) {
    console.log("[VideoGen] MiniMax failed:", e instanceof Error ? e.message : e);
  }

  // ── SOURCE 6: Cinematic image fallback (ALWAYS WORKS) ────────────────────────
  // When all video sources fail, post a high-quality AI image instead.
  // Nothing is ever silently dropped — Pixel always produces output.
  console.log("[VideoGen] All video sources failed — using cinematic image fallback");

  try {
    const encoded = encodeURIComponent(imagePrompt);
    const imgUrl = `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&model=flux&seed=${seed}&nologo=true`;
    const res = await fetch(imgUrl, { signal: AbortSignal.timeout(30_000) });

    if (res.ok) {
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("image")) {
        try {
          const buf = await res.arrayBuffer();
          const stored = await uploadToStorage(Buffer.from(buf), "image/jpeg", "jpg");
          if (stored) return { url: stored, type: "image", source: "pollinations-flux" };
        } catch { /* upload failed — return direct URL */ }
        return { url: imgUrl, type: "image", source: "pollinations-flux" };
      }
      // Even if content-type is weird, return the URL (Pollinations is reliable)
      return { url: imgUrl, type: "image", source: "pollinations-flux" };
    }
  } catch (e) {
    console.log("[VideoGen] Fallback image failed:", e instanceof Error ? e.message : e);
  }

  // Last resort — styled placeholder (extremely unlikely to reach here)
  return {
    url: `https://placehold.co/${width}x${height}/0a0a0a/f59e0b?text=The+Hive+AI&font=montserrat`,
    type: "image",
    source: "placeholder",
  };
}

// ── Upload binary to Supabase Storage ────────────────────────────────────────
// Returns permanent public URL, or null if upload fails (caller falls through to next source)
async function uploadToStorage(buffer: Buffer, contentType: string, ext: string): Promise<string | null> {
  try {
    const bucket = ext === "mp4" || ext === "gif" ? "videos" : "images";
    const fileName = `hive-${ext === "mp4" ? "video" : ext === "gif" ? "gif" : "image"}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    // Try "videos" bucket for video files, "images" bucket for images
    let { error } = await supabase.storage.from(bucket).upload(fileName, buffer, { contentType, upsert: false });

    if (error) {
      // Bucket might not exist — try the "images" bucket as universal fallback
      if (bucket !== "images") {
        const fallback = await supabase.storage.from("images").upload(fileName, buffer, { contentType, upsert: false });
        if (fallback.error) return null;
        const { data } = supabase.storage.from("images").getPublicUrl(fileName);
        return data.publicUrl;
      }
      return null;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl;
  } catch {
    return null;
  }
}
