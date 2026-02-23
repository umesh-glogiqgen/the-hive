/**
 * VerseCrafter Service — 4D Geometric Video Generation
 * Tencent ARC · Jan 2026 · Wan2.1-14B backbone
 * Source: _repos/VerseCrafter/api_server.py
 *
 * Setup (user runs once on GPU machine):
 *   cd _repos/VerseCrafter && conda activate versecrafter
 *   python api_server.py --num_gpus 1  (or 8 for faster generation)
 *
 * Env vars:
 *   VERSECRAFTER_URL=http://localhost:7860
 *   VERSECRAFTER_ENABLED=true
 *
 * Pipeline:
 *   1. Preprocess (depth + segmentation + 3D Gaussian fitting)
 *   2. Render    (4D control maps from trajectory)
 *   3. Generate  (video diffusion with GeoAdapter)
 */

import { supabaseAdmin } from "@/lib/supabase/server";
import { emitSignal } from "./signal-service";

export type CameraPreset =
  | "orbit_left"     // Camera orbits left around subject
  | "orbit_right"    // Camera orbits right around subject
  | "dolly_in"       // Push-in toward subject
  | "dolly_out"      // Pull-out away from subject
  | "pan_left"       // Pan camera left
  | "pan_right"      // Pan camera right
  | "tilt_up"        // Tilt camera upward
  | "tilt_down"      // Tilt camera downward
  | "aerial_down"    // Aerial shot looking down
  | "ken_burns"      // Slow zoom + pan (Ken Burns effect)
  | "static"         // No camera movement (only object motion)
  | "custom";        // Custom trajectory (advanced)

export interface VerseCrafterRequest {
  imageUrl: string;             // Source image URL (publicly accessible)
  prompt: string;             // Describe what should happen in the video
  cameraPreset: CameraPreset;
  objectPrompt?: string;             // Objects to detect e.g. "person . car ."
  fps?: number;             // 8-24 (default 16)
  steps?: number;             // 30-50 diffusion steps (default 30)
  guidanceScale?: number;             // 3.0-7.0 (default 5.0)
  seed?: number;
  outputDir?: string;
}

export interface VerseCrafterResult {
  success: boolean;
  videoUrl?: string;
  taskId?: string;
  error?: string;
  duration?: number; // seconds taken
}

export interface VerseCrafterTaskStatus {
  id: string;
  type: "preprocess" | "render" | "generate" | "workflow";
  status: "pending" | "running" | "completed" | "failed";
  progress: number; // 0.0 - 1.0
  message?: string;
  result?: Record<string, unknown>;
}

const DEFAULT_FPS = 16;
const DEFAULT_STEPS = 30;
const DEFAULT_GUIDE = 5.0;

// Map camera presets to Blender trajectory descriptions
// (VerseCrafter's API accepts preset names directly in our wrapper)
const CAMERA_PRESET_DESCRIPTIONS: Record<CameraPreset, string> = {
  orbit_left: "Camera orbits 90° left around the subject, revealing depth and parallax",
  orbit_right: "Camera orbits 90° right around the subject, dynamic cinematic reveal",
  dolly_in: "Smooth push-in toward the subject, building tension and focus",
  dolly_out: "Pull back to reveal the full scene, establishing shot",
  pan_left: "Wide horizontal pan left, following the action",
  pan_right: "Wide horizontal pan right, sweeping cinematic movement",
  tilt_up: "Camera tilts upward, revealing scale and grandeur",
  tilt_down: "Camera tilts downward from high angle to subject",
  aerial_down: "Bird's eye view looking down, top-down establishing shot",
  ken_burns: "Slow zoom with subtle drift, classic documentary style",
  static: "Static camera with dynamic object motion and scene activity",
  custom: "Custom trajectory",
};

/**
 * Generate a 4D controlled video from a single image.
 * Polls for completion automatically.
 */
export async function generateVideo4D(req: VerseCrafterRequest): Promise<VerseCrafterResult> {
  const baseUrl = process.env.VERSECRAFTER_URL || "http://localhost:7860";
  const enabled = process.env.VERSECRAFTER_ENABLED === "true";

  if (!enabled) {
    return { success: false, error: "VerseCrafter disabled" };
  }

  const start = Date.now();

  try {
    // Stage 0: Initialization
    await emitSignal("pixel", "started", "Initializing VerseCrafter 4D pipeline...", { prompt: req.prompt });

    // Step 1: Preprocess (depth + segmentation + Gaussian)
    console.log("[VerseCrafter] Step 1: Preprocessing...");
    await emitSignal("pixel", "working", "Preprocessing source image (Depth/SAM)...", { stage: "preprocess" });

    const preprocessRes = await fetch(`${baseUrl}/api/preprocess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image_path: req.imageUrl, // Changed from req.imagePath to req.imageUrl to match interface
        text_prompt: req.objectPrompt || "person . car . object .", // Added back from original
        model_version: "v2", // Added back from original
        use_fp16: true, // Added back from original
        resolution_level: 9, // Added back from original
        min_area_ratio: 0.003, // Added back from original
        max_area_ratio: 0.2, // Added back from original
        // gpu_id: 0 // Removed as it was not in original and not in VerseCrafterRequest
      }),
      signal: AbortSignal.timeout(10000), // Added back from original
    });

    if (!preprocessRes.ok) {
      const err = await preprocessRes.text();
      await emitSignal("pixel", "error", `Preprocessing failed: ${err.slice(0, 50)}`);
      throw new Error(`Preprocess failed: ${err}`);
    }
    const { task_id: preprocessTaskId } = await preprocessRes.json();

    await waitForTask(baseUrl, preprocessTaskId, 120000, async (status) => {
      await emitSignal("pixel", "working", `Preprocessing image: ${Math.round(status.progress * 100)}%`, {
        taskId: preprocessTaskId,
        progress: status.progress,
        stage: "preprocess"
      });
    }); // 2 min max for preprocessing

    // Step 2: Generate (workflow = render + generate combined)
    console.log("[VerseCrafter] Step 2: Generating video (workflow)...");
    await emitSignal("pixel", "thinking", "Solving 4D geometry & rendering control maps...", { stage: "render" });

    const generateRes = await fetch(`${baseUrl}/api/workflow`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        preprocess_task_id: preprocessTaskId, // Changed from preprocess_dir to preprocess_task_id to match original
        camera_preset: req.cameraPreset, // Changed from req.cameraPreset || "Dolly_In" to req.cameraPreset
        prompt: req.prompt,
        fps: req.fps || DEFAULT_FPS, // Added back from original
        num_inference_steps: req.steps || DEFAULT_STEPS, // Added back from original
        guidance_scale: req.guidanceScale || DEFAULT_GUIDE, // Added back from original
        seed: req.seed || Math.floor(Math.random() * 999999), // Changed from req.seed || -1 to original logic
        sample_size: "480,832", // Added back from original
        // num_frames: req.numFrames || 81, // Removed as it was not in original and not in VerseCrafterRequest
        // gpu_ids: [0] // Removed as it was not in original and not in VerseCrafterRequest
      }),
      signal: AbortSignal.timeout(10000), // Added back from original
    });

    if (!generateRes.ok) {
      return { success: false, error: `Generate failed: ${await generateRes.text()}` };
    }

    const { task_id: generateTaskId } = await generateRes.json();
    const result = await waitForTask(baseUrl, generateTaskId, 600000); // 10 min max for generation

    if (!result || result.status !== "completed") {
      return { success: false, error: `Generation timed out or failed: ${result?.message}` };
    }

    // Get download URL for the generated video
    const videoPath = (result.result as Record<string, unknown>)?.video_path as string;
    const videoUrl = videoPath ? `${baseUrl}/api/download/${encodeURIComponent(videoPath)}` : undefined;

    return {
      success: true,
      videoUrl,
      taskId: generateTaskId,
      duration: Math.round((Date.now() - start) / 1000),
    };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Polling helper for VerseCrafter tasks
 */
async function waitForTask(
  baseUrl: string,
  taskId: string,
  timeoutMs: number,
  onProgress?: (status: VerseCrafterTaskStatus) => Promise<void> | void
): Promise<VerseCrafterTaskStatus> {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/status/${taskId}`, {
        signal: AbortSignal.timeout(5000),
      });

      if (res.ok) {
        const status: VerseCrafterTaskStatus = await res.json();

        if (onProgress) {
          await onProgress(status);
        }

        if (status.status === "completed" || status.status === "failed") {
          return status;
        }
      }
    } catch (err) {
      console.warn(`[VerseCrafter] Status check failed for ${taskId}:`, err);
    }

    await new Promise((r) => setTimeout(r, 3000)); // Poll every 3s
  }

  throw new Error(`Task ${taskId} timed out after ${timeoutMs}ms`);
}

/**
 * Get current task status (for frontend polling).
 */
export async function getVerseCrafterTaskStatus(taskId: string): Promise<VerseCrafterTaskStatus | null> {
  const baseUrl = process.env.VERSECRAFTER_URL;
  if (!baseUrl) return null;
  try {
    const res = await fetch(`${baseUrl}/api/status/${taskId}`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Get system stats (GPU memory, queue depth, etc.)
 */
export async function getVerseCrafterStats(): Promise<Record<string, unknown> | null> {
  const baseUrl = process.env.VERSECRAFTER_URL;
  if (!baseUrl) return null;
  try {
    const res = await fetch(`${baseUrl}/system_stats`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Get available camera presets with descriptions.
 */
export function getCameraPresets(): Array<{ id: CameraPreset; label: string; description: string }> {
  return (Object.keys(CAMERA_PRESET_DESCRIPTIONS) as CameraPreset[]).map(id => ({
    id,
    label: id.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
    description: CAMERA_PRESET_DESCRIPTIONS[id],
  }));
}

/**
 * Health check — is VerseCrafter running?
 */
export async function isVerseCrafterRunning(): Promise<boolean> {
  const baseUrl = process.env.VERSECRAFTER_URL;
  if (!baseUrl) return false;
  try {
    const res = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}
