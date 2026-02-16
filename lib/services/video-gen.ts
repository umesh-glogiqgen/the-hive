// Video generation — 100% FREE, no API key needed
// Primary: api.airforce (OpenAI-compatible, free tier)
// Fallback: Pollinations.ai (if they restore free access)

import { createClient } from "@supabase/supabase-js";

// Use placeholder values during build if env vars not set
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key'
);

// api.airforce video models
const AIRFORCE_VIDEO_MODELS = ["wan-2.6", "grok-imagine-video"];

// Pollinations fallback video models
const POLLINATIONS_VIDEO_MODELS = ["seedance"];

export async function generateVideo(
  prompt: string,
  width = 1280,
  height = 720
): Promise<string> {
  const fullPrompt = `${prompt.slice(0, 400)}, cinematic, smooth motion, professional quality, 4K, no text, no watermark`;
  const size = `${width}x${height}`;

  // 1. Try api.airforce (free, no API key)
  for (const model of AIRFORCE_VIDEO_MODELS) {
    try {
      const res = await fetch("https://api.airforce/v1/images/generations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, prompt: fullPrompt, size }),
      });

      if (res.ok) {
        const contentType = res.headers.get("content-type") || "";

        // If JSON response with URL
        if (contentType.includes("json")) {
          const data = await res.json();
          const url = data?.data?.[0]?.url;
          if (url) {
            console.log(`Video generated via api.airforce (${model})`);
            return await uploadToSupabase(url, res) || url;
          }
        }

        // If direct video binary
        if (contentType.includes("video")) {
          const videoBuffer = await res.arrayBuffer();
          const fileName = `hive-video-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.mp4`;
          const { error: uploadError } = await supabase.storage
            .from("images")
            .upload(fileName, Buffer.from(videoBuffer), {
              contentType: "video/mp4",
              upsert: false,
            });

          if (!uploadError) {
            const { data: publicUrl } = supabase.storage
              .from("images")
              .getPublicUrl(fileName);
            console.log(`Video generated & uploaded via api.airforce (${model})`);
            return publicUrl.publicUrl;
          }
        }
      }
      console.error(`api.airforce video ${model} failed (${res.status}), trying next...`);
    } catch (err) {
      console.error(`api.airforce video ${model} error:`, err);
    }
  }

  // 2. Try Pollinations.ai fallback
  const seed = Math.floor(Math.random() * 999999);
  for (const model of POLLINATIONS_VIDEO_MODELS) {
    try {
      const encoded = encodeURIComponent(fullPrompt);
      const url = `https://gen.pollinations.ai/image/${encoded}?model=${model}&width=${width}&height=${height}&nologo=true&seed=${seed}`;

      const response = await fetch(url);
      if (response.ok) {
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("video")) {
          const videoBuffer = await response.arrayBuffer();
          const fileName = `hive-video-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.mp4`;
          const { error: uploadError } = await supabase.storage
            .from("images")
            .upload(fileName, Buffer.from(videoBuffer), {
              contentType: "video/mp4",
              upsert: false,
            });

          if (!uploadError) {
            const { data: publicUrl } = supabase.storage.from("images").getPublicUrl(fileName);
            console.log(`Video generated via Pollinations (${model})`);
            return publicUrl.publicUrl;
          }
        }
        return url;
      }
      console.error(`Pollinations video ${model} failed (${response.status}), trying next...`);
    } catch (err) {
      console.error(`Pollinations video ${model} error:`, err);
    }
  }

  // 3. Fallback — return placeholder
  console.error("All video providers failed, returning placeholder");
  return `https://placehold.co/${width}x${height}/1a1a2e/e94560?text=Video+Coming+Soon&font=montserrat`;
}

// Helper: try to upload a video URL to Supabase
async function uploadToSupabase(videoUrl: string, _originalRes: Response): Promise<string | null> {
  try {
    const videoRes = await fetch(videoUrl);
    if (!videoRes.ok) return null;

    const videoBuffer = await videoRes.arrayBuffer();
    const fileName = `hive-video-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.mp4`;

    const { error: uploadError } = await supabase.storage
      .from("images")
      .upload(fileName, Buffer.from(videoBuffer), {
        contentType: "video/mp4",
        upsert: false,
      });

    if (uploadError) return null;

    const { data: publicUrl } = supabase.storage.from("images").getPublicUrl(fileName);
    return publicUrl.publicUrl;
  } catch {
    return null;
  }
}
