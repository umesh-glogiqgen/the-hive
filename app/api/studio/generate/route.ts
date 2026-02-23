/**
 * Studio Generate API — VerseCrafter 4D video generation endpoint
 * POST { prompt, imageUrl?, cameraPreset, fps?, steps?, seed? }
 * → { jobId, status, videoUrl? }
 */

import { NextRequest, NextResponse } from "next/server";
import { generateVideo4D, isVerseCrafterRunning, type CameraPreset } from "@/lib/services/versecrafter-service";
import { generateVideoWithType } from "@/lib/services/video-gen";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const body = await req.json();
  const {
    prompt,
    imageUrl,
    cameraPreset = "dolly_in",
    fps          = 16,
    steps        = 30,
    seed         = Math.floor(Math.random() * 999999),
    objectPrompt,
  } = body;

  if (!prompt) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }

  // If VerseCrafter is running, use it for 4D video
  const vcRunning = await isVerseCrafterRunning();

  if (vcRunning) {
    // If no source image provided, generate one first via Pollinations
    let sourceImage = imageUrl;
    if (!sourceImage) {
      const encoded = encodeURIComponent(`${prompt}, cinematic, photorealistic, 4K`);
      sourceImage = `https://image.pollinations.ai/prompt/${encoded}?width=1280&height=720&model=flux&seed=${seed}&nologo=true`;
    }

    const result = await generateVideo4D({
      imageUrl:     sourceImage,
      prompt,
      cameraPreset: cameraPreset as CameraPreset,
      objectPrompt,
      fps,
      steps,
      seed,
    });

    if (result.success) {
      return NextResponse.json({
        success:   true,
        videoUrl:  result.videoUrl,
        source:    "versecrafter",
        duration:  result.duration,
        cameraPreset,
      });
    }
    // Fall through to Pollinations if VerseCrafter fails
  }

  // Fallback: standard video generation
  const video = await generateVideoWithType(prompt, 1280, 720);
  return NextResponse.json({
    success:  video.type === "video",
    videoUrl: video.url,
    source:   video.source,
    fallback: true,
  });
}

export async function GET(): Promise<NextResponse> {
  const running = await isVerseCrafterRunning();
  return NextResponse.json({
    verseCrafter: running,
    message: running
      ? "VerseCrafter 4D ready"
      : "VerseCrafter offline — run: cd _repos/VerseCrafter && python api_server.py",
  });
}
