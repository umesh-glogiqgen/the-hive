"use client";

/**
 * /broadcast — Live Stream Control Center
 * Control Restreamer from The Hive UI
 * Stream agent outputs live to YouTube, Twitch, Twitter, Facebook
 */

import { useState, useEffect, useCallback } from "react";
export const dynamic = "force-dynamic";

const PLATFORMS = [
  { id: "youtube",  label: "YouTube",  icon: "▶", color: "text-red-400",    envKey: "YOUTUBE_RTMP_KEY" },
  { id: "twitch",   label: "Twitch",   icon: "🎮", color: "text-purple-400", envKey: "TWITCH_RTMP_KEY" },
  { id: "twitter",  label: "Twitter",  icon: "𝕏",  color: "text-sky-400",    envKey: "TWITTER_RTMP_KEY" },
  { id: "facebook", label: "Facebook", icon: "📘", color: "text-blue-400",   envKey: "FACEBOOK_RTMP_KEY" },
];

interface StreamSession {
  streamId:     string;
  rtmpInputUrl: string;
  watchUrls:    Record<string, string>;
  status:       "starting" | "live" | "stopped" | "error";
  title:        string;
  platforms:    string[];
}

export default function BroadcastPage() {
  const [title, setTitle]               = useState("The Hive AI — Live");
  const [selectedPlatforms, setSelected] = useState<string[]>(["youtube"]);
  const [session, setSession]           = useState<StreamSession | null>(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState<string | null>(null);
  const [restreamerOnline, setOnline]   = useState(false);
  const [viewerCount, setViewerCount]   = useState(0);

  useEffect(() => {
    // Check Restreamer status
    fetch("/api/stream")
      .then(r => r.json())
      .then(d => setOnline(d.restreamerOnline || false))
      .catch(() => {});
  }, []);

  // Poll viewer count when live
  const pollStats = useCallback(async () => {
    if (!session?.streamId) return;
    try {
      const res = await fetch(`/api/stream?streamId=${session.streamId}`);
      const stats = await res.json();
      if (stats.viewerCount !== undefined) setViewerCount(stats.viewerCount);
      if (stats.isLive && session.status !== "live") {
        setSession(s => s ? { ...s, status: "live" } : s);
      }
    } catch { /* ignore */ }
  }, [session]);

  useEffect(() => {
    if (!session || session.status === "stopped") return;
    const interval = setInterval(pollStats, 10000);
    return () => clearInterval(interval);
  }, [session, pollStats]);

  const togglePlatform = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const startStream = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", title, platforms: selectedPlatforms }),
      });
      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        setSession({
          streamId:     data.streamId,
          rtmpInputUrl: data.rtmpInputUrl,
          watchUrls:    data.watchUrls || {},
          status:       "starting",
          title,
          platforms:    selectedPlatforms,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start stream");
    } finally {
      setLoading(false);
    }
  };

  const stopStream = async () => {
    if (!session) return;
    setLoading(true);

    try {
      await fetch("/api/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "stop", streamId: session.streamId }),
      });
      setSession(s => s ? { ...s, status: "stopped" } : s);
      setViewerCount(0);
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  };

  const isLive = session?.status === "live" || session?.status === "starting";

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/60 px-6 py-4 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              <span className="text-red-400">●</span> Broadcast
            </h1>
            <p className="text-xs text-white/40">Live stream The Hive to YouTube, Twitch, Twitter</p>
          </div>
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              restreamerOnline ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${restreamerOnline ? "bg-emerald-400" : "bg-red-400"}`} />
              Restreamer {restreamerOnline ? "Online" : "Offline"}
            </div>
            {isLive && (
              <div className="flex items-center gap-1.5 rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                LIVE · {viewerCount} viewers
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">

          {/* Left — Controls */}
          <div className="flex flex-col gap-6">

            {/* Stream Title */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-white/50">
                Stream Title
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                disabled={isLive}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white placeholder-white/30 focus:border-red-500/50 focus:outline-none disabled:opacity-50"
              />
            </div>

            {/* Platform Selection */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-white/50">
                Broadcast Platforms
              </label>
              <div className="grid grid-cols-2 gap-3">
                {PLATFORMS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => togglePlatform(p.id)}
                    disabled={isLive}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all disabled:opacity-50 ${
                      selectedPlatforms.includes(p.id)
                        ? "border-red-500/40 bg-red-500/10"
                        : "border-white/10 bg-black/20 hover:border-white/20"
                    }`}
                  >
                    <span className={`text-xl ${p.color}`}>{p.icon}</span>
                    <div>
                      <p className={`text-sm font-medium ${selectedPlatforms.includes(p.id) ? "text-white" : "text-white/60"}`}>
                        {p.label}
                      </p>
                      <p className="text-[10px] text-white/30">
                        {selectedPlatforms.includes(p.id) ? "Selected" : "Click to add"}
                      </p>
                    </div>
                    {selectedPlatforms.includes(p.id) && (
                      <span className="ml-auto h-2 w-2 rounded-full bg-red-400" />
                    )}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[10px] text-white/30">
                RTMP keys set in Restreamer UI (http://localhost:8082) or via env vars
              </p>
            </div>

            {/* Start/Stop */}
            {!isLive ? (
              <button
                onClick={startStream}
                disabled={loading || selectedPlatforms.length === 0}
                className="flex items-center justify-center gap-3 rounded-2xl bg-red-500 px-8 py-4 text-base font-bold text-white transition-all hover:bg-red-400 disabled:opacity-50"
              >
                {loading ? (
                  <><span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> Starting...</>
                ) : (
                  <><span className="h-3 w-3 rounded-full bg-white" /> Go Live</>
                )}
              </button>
            ) : (
              <button
                onClick={stopStream}
                disabled={loading}
                className="flex items-center justify-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-8 py-4 text-base font-bold text-red-400 transition-all hover:bg-red-500/20 disabled:opacity-50"
              >
                <span className="h-3 w-3 rounded-sm bg-red-400" /> Stop Stream
              </button>
            )}

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                {error}
                {error.includes("Restreamer") && (
                  <code className="mt-2 block rounded bg-black/40 p-2 text-[10px] text-white/50">
                    docker-compose -f docker-compose.integrations.yml up -d restreamer
                  </code>
                )}
              </div>
            )}
          </div>

          {/* Right — Stream Info */}
          <div className="flex flex-col gap-6">

            {/* RTMP Info */}
            {session && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">Stream Info</p>

                <div className="space-y-3">
                  <div>
                    <p className="mb-1 text-[10px] text-white/30">RTMP Input URL (use in OBS/FFmpeg)</p>
                    <code className="block break-all rounded-lg bg-black/40 p-2 text-[10px] text-amber-400">
                      {session.rtmpInputUrl}
                    </code>
                  </div>

                  {Object.entries(session.watchUrls).map(([platform, url]) => (
                    <div key={platform}>
                      <p className="mb-1 text-[10px] text-white/30">Watch on {platform}</p>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate rounded-lg bg-black/40 p-2 text-[10px] text-sky-400 hover:underline"
                      >
                        {url}
                      </a>
                    </div>
                  ))}

                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <div className="rounded-lg bg-black/40 p-3 text-center">
                      <p className="text-lg font-bold text-white">{viewerCount}</p>
                      <p className="text-[10px] text-white/30">Viewers</p>
                    </div>
                    <div className="rounded-lg bg-black/40 p-3 text-center">
                      <p className={`text-lg font-bold ${
                        session.status === "live" ? "text-red-400" :
                        session.status === "starting" ? "text-amber-400" : "text-white/30"
                      }`}>
                        {session.status.toUpperCase()}
                      </p>
                      <p className="text-[10px] text-white/30">Status</p>
                    </div>
                    <div className="rounded-lg bg-black/40 p-3 text-center">
                      <p className="text-lg font-bold text-white">{session.platforms.length}</p>
                      <p className="text-[10px] text-white/30">Platforms</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Setup Guide */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/50">Quick Setup</p>
              <div className="space-y-2 text-[11px] text-white/40">
                <p>1. Start Restreamer container</p>
                <code className="block rounded bg-black/40 p-2 text-[10px] text-emerald-400/70">
                  docker-compose -f docker-compose.integrations.yml up -d restreamer
                </code>
                <p>2. Open Restreamer UI at <span className="text-sky-400">http://localhost:8082</span></p>
                <p>3. Add your YouTube/Twitch RTMP keys</p>
                <p>4. Click &quot;Go Live&quot; — Restreamer handles the rest</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
