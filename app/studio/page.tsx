"use client";

/**
 * /studio — 4D Video Studio
 * Powered by VerseCrafter (Tencent ARC, Jan 2026)
 * Create cinematic AI videos with precise camera control
 * Falls back to Pollinations when VerseCrafter is offline
 */

import { useState, useEffect } from "react";
export const dynamic = "force-dynamic";

const CAMERA_PRESETS = [
  { id: "dolly_in",     label: "Dolly In",      icon: "🎯", desc: "Push toward subject" },
  { id: "dolly_out",    label: "Dolly Out",     icon: "🔭", desc: "Pull back to reveal" },
  { id: "orbit_left",   label: "Orbit Left",    icon: "↺",  desc: "Circle around left" },
  { id: "orbit_right",  label: "Orbit Right",   icon: "↻",  desc: "Circle around right" },
  { id: "pan_left",     label: "Pan Left",      icon: "←",  desc: "Sweep camera left" },
  { id: "pan_right",    label: "Pan Right",     icon: "→",  desc: "Sweep camera right" },
  { id: "tilt_up",      label: "Tilt Up",       icon: "↑",  desc: "Look upward to sky" },
  { id: "aerial_down",  label: "Aerial",        icon: "🚁", desc: "Bird's eye view" },
  { id: "ken_burns",    label: "Ken Burns",     icon: "📽", desc: "Slow zoom + drift" },
  { id: "static",       label: "Static",        icon: "⬜", desc: "Fixed camera, motion only" },
];

const PROMPT_EXAMPLES = [
  "A futuristic city at golden hour, flying cars streak through skyscrapers",
  "An AI research lab where robot arms assemble circuit boards at high speed",
  "A lone developer at a glowing terminal in a dark server room",
  "Startup office at night, screens glow, autonomous agents processing tasks",
  "An ocean wave crashing on rocks at sunset, spray catching the light",
];

interface GeneratedVideo {
  id:           string;
  prompt:       string;
  cameraPreset: string;
  videoUrl:     string;
  source:       string;
  createdAt:    string;
}

export default function StudioPage() {
  const [prompt, setPrompt]             = useState("");
  const [imageUrl, setImageUrl]         = useState("");
  const [cameraPreset, setCameraPreset] = useState("dolly_in");
  const [fps, setFps]                   = useState(16);
  const [steps, setSteps]               = useState(30);
  const [generating, setGenerating]     = useState(false);
  const [result, setResult]             = useState<{ videoUrl: string; source: string } | null>(null);
  const [error, setError]               = useState<string | null>(null);
  const [vcStatus, setVcStatus]         = useState<"unknown" | "online" | "offline">("unknown");
  const [gallery, setGallery]           = useState<GeneratedVideo[]>([]);

  // Check VerseCrafter status
  useEffect(() => {
    fetch("/api/studio/generate")
      .then(r => r.json())
      .then(d => setVcStatus(d.verseCrafter ? "online" : "offline"))
      .catch(() => setVcStatus("offline"));
  }, []);

  const generate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/studio/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, imageUrl: imageUrl || undefined, cameraPreset, fps, steps }),
      });

      const data = await res.json();

      if (data.videoUrl) {
        setResult({ videoUrl: data.videoUrl, source: data.source });
        // Add to gallery
        const newVideo: GeneratedVideo = {
          id:           Date.now().toString(),
          prompt:       prompt.slice(0, 60),
          cameraPreset,
          videoUrl:     data.videoUrl,
          source:       data.source,
          createdAt:    new Date().toLocaleTimeString(),
        };
        setGallery(prev => [newVideo, ...prev.slice(0, 11)]);
      } else {
        setError(data.error || "Generation failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setGenerating(false);
    }
  };

  const isVideo = (url: string) =>
    url.includes(".mp4") || url.includes("video") || url.includes("mp4") || url.includes("seedance");

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/60 px-6 py-4 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              <span className="text-amber-400">4D</span> Video Studio
            </h1>
            <p className="text-xs text-white/40">VerseCrafter · Tencent ARC · Camera-Controlled AI Video</p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              vcStatus === "online"
                ? "bg-emerald-500/20 text-emerald-400"
                : vcStatus === "offline"
                ? "bg-red-500/20 text-red-400"
                : "bg-white/10 text-white/40"
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${
                vcStatus === "online" ? "bg-emerald-400 animate-pulse" :
                vcStatus === "offline" ? "bg-red-400" : "bg-white/40"
              }`} />
              {vcStatus === "online" ? "4D Engine Online" : vcStatus === "offline" ? "Fallback Mode" : "Checking..."}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_400px]">

          {/* Left — Controls */}
          <div className="flex flex-col gap-6">

            {/* Prompt */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-white/50">
                Video Prompt
              </label>
              <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Describe the scene, action, and atmosphere..."
                rows={4}
                className="w-full resize-none rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white placeholder-white/30 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/30"
              />
              {/* Quick examples */}
              <div className="mt-3 flex flex-wrap gap-2">
                {PROMPT_EXAMPLES.slice(0, 3).map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => setPrompt(ex)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/50 transition-all hover:border-amber-500/30 hover:text-amber-400"
                  >
                    {ex.slice(0, 40)}...
                  </button>
                ))}
              </div>
            </div>

            {/* Camera Presets */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-white/50">
                Camera Movement
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {CAMERA_PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    onClick={() => setCameraPreset(preset.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-center transition-all ${
                      cameraPreset === preset.id
                        ? "border-amber-500/50 bg-amber-500/10 text-amber-400"
                        : "border-white/10 bg-black/20 text-white/50 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    <span className="text-lg">{preset.icon}</span>
                    <span className="text-xs font-medium leading-tight">{preset.label}</span>
                    <span className="text-[10px] text-white/30">{preset.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Advanced Settings */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-white/50">
                Advanced Settings
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs text-white/40">FPS: {fps}</label>
                  <input type="range" min={8} max={24} value={fps} onChange={e => setFps(+e.target.value)}
                    className="w-full accent-amber-400" />
                  <div className="flex justify-between text-[10px] text-white/20">
                    <span>8 (slow)</span><span>24 (smooth)</span>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-white/40">Quality Steps: {steps}</label>
                  <input type="range" min={20} max={50} step={5} value={steps} onChange={e => setSteps(+e.target.value)}
                    className="w-full accent-amber-400" />
                  <div className="flex justify-between text-[10px] text-white/20">
                    <span>20 (fast)</span><span>50 (best)</span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1 block text-xs text-white/40">Source Image URL (optional)</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="https://... or leave blank to auto-generate"
                  className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-amber-500/50 focus:outline-none"
                />
                <p className="mt-1 text-[10px] text-white/30">VerseCrafter generates 4D motion FROM this image</p>
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={generate}
              disabled={generating || !prompt.trim()}
              className="relative flex items-center justify-center gap-3 rounded-2xl bg-amber-500 px-8 py-4 text-base font-bold text-black transition-all hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generating ? (
                <>
                  <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-black border-t-transparent" />
                  Generating 4D Video...
                </>
              ) : (
                <>
                  🎬 Generate Video
                </>
              )}
            </button>

            {generating && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-400/80">
                {vcStatus === "online"
                  ? "VerseCrafter is processing: depth estimation → object segmentation → 4D trajectory → video diffusion. This takes 3-8 minutes on GPU."
                  : "Generating with Pollinations AI (30-90 seconds)..."
                }
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                {error}
              </div>
            )}
          </div>

          {/* Right — Preview + Gallery */}
          <div className="flex flex-col gap-6">

            {/* Preview */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-white/50">Preview</span>
                {result && (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-400">
                    {result.source}
                  </span>
                )}
              </div>

              {result ? (
                <div className="overflow-hidden rounded-xl">
                  {isVideo(result.videoUrl) ? (
                    <video
                      src={result.videoUrl}
                      controls
                      autoPlay
                      loop
                      muted
                      className="w-full rounded-xl"
                      style={{ aspectRatio: "16/9" }}
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={result.videoUrl}
                      alt="Generated"
                      className="w-full rounded-xl"
                      style={{ aspectRatio: "16/9", objectFit: "cover" }}
                    />
                  )}
                  <div className="mt-2 flex gap-2">
                    <a
                      href={result.videoUrl}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 rounded-lg border border-white/10 bg-white/5 py-2 text-center text-xs text-white/50 transition-all hover:text-white"
                    >
                      Download
                    </a>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-white/10 text-white/20">
                  {generating ? (
                    <div className="text-center">
                      <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
                      <p className="text-xs">Rendering...</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="mb-2 text-4xl">🎬</div>
                      <p className="text-xs">Your video will appear here</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* How it works */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">How 4D Works</p>
              <div className="flex flex-col gap-2">
                {[
                  ["1", "Depth Estimation", "MoGE-V2 maps 3D structure of scene"],
                  ["2", "Object Detection", "SAM-2 segments each object"],
                  ["3", "3D Gaussians", "Objects fitted as 3D ellipsoids"],
                  ["4", "Camera Path", `${CAMERA_PRESETS.find(p => p.id === cameraPreset)?.label} trajectory applied`],
                  ["5", "Video Diffusion", "Wan2.1-14B renders final 4D video"],
                ].map(([num, title, desc]) => (
                  <div key={num} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                      {num}
                    </span>
                    <div>
                      <p className="text-xs font-medium text-white/70">{title}</p>
                      <p className="text-[10px] text-white/30">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Gallery */}
        {gallery.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/50">
              Session Gallery
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {gallery.map(video => (
                <div key={video.id} className="group overflow-hidden rounded-xl border border-white/10 bg-white/5 transition-all hover:border-amber-500/30">
                  {isVideo(video.videoUrl) ? (
                    <video src={video.videoUrl} muted loop className="aspect-video w-full object-cover"
                      onMouseEnter={e => (e.target as HTMLVideoElement).play()}
                      onMouseLeave={e => { (e.target as HTMLVideoElement).pause(); }}
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={video.videoUrl} alt={video.prompt} className="aspect-video w-full object-cover" />
                  )}
                  <div className="p-2">
                    <p className="truncate text-xs text-white/60">{video.prompt}</p>
                    <div className="mt-1 flex items-center gap-1">
                      <span className="rounded bg-white/5 px-1 py-0.5 text-[10px] text-white/30">
                        {CAMERA_PRESETS.find(p => p.id === video.cameraPreset)?.label}
                      </span>
                      <span className="text-[10px] text-white/20">{video.createdAt}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
