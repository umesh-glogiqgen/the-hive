// Video Restyling with Decart AI
// Transform videos to anime, cartoon, 3D, and other artistic styles
// Docs: http://docs.platform.decart.ai/models/video/video-restyling

import { createDecartClient, models } from "@decartai/sdk";

// Video restyle styles available
export const VIDEO_STYLES = {
  anime: "Transform to anime style with vibrant colors and cel shading",
  cartoon: "Transform to cartoon style with bold outlines and flat colors",
  "3d-render": "Transform to 3D rendered style with realistic lighting and materials",
  watercolor: "Transform to watercolor painting style with soft brushstrokes",
  cyberpunk: "Transform to cyberpunk style with neon lights and futuristic aesthetics",
  sketch: "Transform to pencil sketch style with hand-drawn details",
  oil_painting: "Transform to oil painting style with rich textures",
  pixel_art: "Transform to pixel art style with retro 8-bit aesthetics",
};

export type VideoStyle = keyof typeof VIDEO_STYLES;

export interface RestyleOptions {
  style: VideoStyle;
  customPrompt?: string; // Override default style prompt
  onProgress?: (status: string) => void;
}

/**
 * Restyle a video using Decart AI
 *
 * @param videoUrl - URL or local path to input video
 * @param options - Restyle options (style, custom prompt, progress callback)
 * @returns URL to restyled video
 */
export async function restyleVideo(
  videoUrl: string,
  options: RestyleOptions
): Promise<string> {
  const apiKey = process.env.DECART_API_KEY;

  if (!apiKey) {
    console.warn("⚠️ DECART_API_KEY not set - video restyling unavailable");
    return videoUrl; // Return original video
  }

  try {
    const client = createDecartClient({ apiKey });

    // Fetch video
    const videoResponse = await fetch(videoUrl);
    if (!videoResponse.ok) {
      throw new Error(`Failed to fetch video: ${videoResponse.status}`);
    }

    const videoBuffer = await videoResponse.arrayBuffer();
    const videoBlob = new Blob([videoBuffer], { type: "video/mp4" });

    // Determine prompt
    const prompt = options.customPrompt || VIDEO_STYLES[options.style];

    console.log(`🎨 Restyling video to ${options.style}...`);

    // Submit to Decart AI and poll for result
    const result = await client.queue.submitAndPoll({
      model: models.video("lucy-restyle-v2v"),
      prompt,
      data: videoBlob,
      onStatusChange: (job) => {
        const status = job.status;
        console.log(`📹 Video restyle status: ${status}`);
        if (options.onProgress) {
          options.onProgress(status);
        }
      },
    });

    if (result.status === "completed") {
      // Convert result to buffer
      const buffer = Buffer.from(await result.data.arrayBuffer());

      // Upload to Supabase or return as data URL
      // For now, we'll save locally or upload to storage
      const fileName = `restyled-${options.style}-${Date.now()}.mp4`;

      // TODO: Upload to Supabase storage
      // For now, return as base64 data URL (for demo)
      const base64 = buffer.toString("base64");
      const dataUrl = `data:video/mp4;base64,${base64}`;

      console.log(`✅ Video restyled successfully (${options.style})`);
      return dataUrl;
    } else if (result.status === "failed") {
      throw new Error(`Video restyling failed: ${(result as any).error || "Unknown error"}`);
    }

    throw new Error(`Unexpected result status: ${(result as any).status}`);
  } catch (err) {
    console.error(`❌ Video restyling error:`, err);
    return videoUrl; // Return original on error
  }
}

/**
 * Quick restyle presets for common use cases
 */
export const quickRestyle = {
  makeAnime: (videoUrl: string) =>
    restyleVideo(videoUrl, { style: "anime" }),

  makeCyberpunk: (videoUrl: string) =>
    restyleVideo(videoUrl, { style: "cyberpunk" }),

  makeCartoon: (videoUrl: string) =>
    restyleVideo(videoUrl, { style: "cartoon" }),

  make3D: (videoUrl: string) =>
    restyleVideo(videoUrl, { style: "3d-render" }),
};

/**
 * Batch restyle multiple videos
 */
export async function restyleVideoBatch(
  videos: { url: string; style: VideoStyle }[],
  onProgress?: (index: number, total: number) => void
): Promise<string[]> {
  const results: string[] = [];

  for (let i = 0; i < videos.length; i++) {
    const { url, style } = videos[i];

    if (onProgress) {
      onProgress(i + 1, videos.length);
    }

    const restyled = await restyleVideo(url, { style });
    results.push(restyled);
  }

  return results;
}
