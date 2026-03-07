"use client";

/**
 * /command — Mobile PWA voice command center
 *
 * One big mic button. Kevin speaks → The Hive executes.
 * Works as a PWA (installable on phone home screen).
 * Requires /api/voice endpoint + voice-service.ts
 */

import { useState, useRef, useEffect, useCallback } from "react";
export const dynamic = "force-dynamic";

type VoiceState = "idle" | "recording" | "processing" | "responding";

interface VoiceResult {
  text: string;
  agentId: string;
  response: string;
  audioBase64: string | null;
  audioMime: string | null;
}

const AGENT_COLORS: Record<string, string> = {
  spark: "#f59e0b", minion: "#6366f1", flux: "#0ea5e9", lint: "#10b981",
  scout: "#8b5cf6", sage: "#ec4899", nexus: "#14b8a6", hunter: "#f97316",
  forge: "#06b6d4", ledger: "#84cc16", hivemind: "#a78bfa", sentinel: "#ef4444",
  quill: "#fb923c", canvas: "#e879f9", buzz: "#22d3ee", pixel: "#facc15",
  default: "#6366f1",
};

export default function CommandPage() {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [agentId, setAgentId] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<Array<{ text: string; response: string; agentId: string }>>([]);
  const [isSupported, setIsSupported] = useState(true);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setIsSupported(false);
    }
    // Pre-create audio element
    audioRef.current = new Audio();
  }, []);

  const startRecording = useCallback(async () => {
    setError("");
    setTranscript("");
    setResponse("");
    setAgentId("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const options = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? { mimeType: "audio/webm;codecs=opus" }
        : MediaRecorder.isTypeSupported("audio/webm")
        ? { mimeType: "audio/webm" }
        : {};

      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        await sendAudio(blob, recorder.mimeType || "audio/webm");
      };

      recorder.start(100); // 100ms chunks
      setVoiceState("recording");
    } catch (e) {
      setError("Microphone access denied. Please allow mic access.");
      setVoiceState("idle");
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
      setVoiceState("processing");
    }
  }, []);

  const sendAudio = async (blob: Blob, mimeType: string) => {
    setVoiceState("processing");

    try {
      const formData = new FormData();
      formData.append("audio", blob, "recording.webm");

      const res = await fetch("/api/voice", { method: "POST", body: formData });
      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data: VoiceResult = await res.json();

      setTranscript(data.text || "(no transcript)");
      setResponse(data.response || "");
      setAgentId(data.agentId || "hivemind");

      setHistory((prev) => [
        { text: data.text, response: data.response, agentId: data.agentId },
        ...prev.slice(0, 9),
      ]);

      // Play audio response if available
      if (data.audioBase64 && data.audioMime && audioRef.current) {
        setVoiceState("responding");
        const audioBlob = new Blob(
          [Uint8Array.from(atob(data.audioBase64), (c) => c.charCodeAt(0))],
          { type: data.audioMime }
        );
        const url = URL.createObjectURL(audioBlob);
        audioRef.current.src = url;
        audioRef.current.onended = () => {
          URL.revokeObjectURL(url);
          setVoiceState("idle");
        };
        audioRef.current.play().catch(() => setVoiceState("idle"));
      } else {
        setVoiceState("idle");
      }
    } catch (e) {
      setError(String(e));
      setVoiceState("idle");
    }
  };

  const handleMicPress = () => {
    if (voiceState === "idle") startRecording();
    else if (voiceState === "recording") stopRecording();
    else if (voiceState === "responding" && audioRef.current) {
      audioRef.current.pause();
      setVoiceState("idle");
    }
  };

  const accentColor = AGENT_COLORS[agentId] || AGENT_COLORS.default;

  const micLabel: Record<VoiceState, string> = {
    idle: "Tap to speak",
    recording: "Tap to stop",
    processing: "Processing…",
    responding: "Speaking…",
  };

  const pulseClass = voiceState === "recording" ? "animate-ping" : "";
  const processingClass = voiceState === "processing" ? "animate-spin" : "";

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col select-none" style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-safe pt-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-indigo-500 flex items-center justify-center text-xs font-bold">H</div>
          <span className="text-sm font-semibold text-white/80">The Hive</span>
        </div>
        <a href="/dashboard" className="text-xs text-white/40 hover:text-white/60">Dashboard →</a>
      </div>

      {/* Main mic area */}
      <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6">

        {/* Status label */}
        <div className="text-center">
          <div className="text-xs uppercase tracking-widest text-white/40 mb-1">Voice Command</div>
          {agentId && (
            <div className="text-sm font-medium" style={{ color: accentColor }}>
              → {agentId.toUpperCase()}
            </div>
          )}
        </div>

        {/* Mic button */}
        <div className="relative flex items-center justify-center">
          {/* Outer pulse ring */}
          {voiceState === "recording" && (
            <div className="absolute w-40 h-40 rounded-full border-2 border-red-500/30 animate-ping" />
          )}

          {/* Main button */}
          <button
            onClick={handleMicPress}
            disabled={voiceState === "processing"}
            className="relative w-28 h-28 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 disabled:opacity-60"
            style={{
              background: voiceState === "recording"
                ? "radial-gradient(circle, #ef4444, #b91c1c)"
                : voiceState === "responding"
                ? `radial-gradient(circle, ${accentColor}, ${accentColor}99)`
                : "radial-gradient(circle, #6366f1, #4338ca)",
              boxShadow: voiceState === "recording"
                ? "0 0 40px rgba(239,68,68,0.5)"
                : voiceState === "responding"
                ? `0 0 40px ${accentColor}66`
                : "0 0 30px rgba(99,102,241,0.4)",
            }}
            aria-label={micLabel[voiceState]}
          >
            {voiceState === "processing" ? (
              <svg className="w-10 h-10 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : voiceState === "responding" ? (
              <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
              </svg>
            ) : (
              <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6.91 6c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15A1 1 0 006.09 11H6c-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.9 5.78V20H8c-.55 0-1 .45-1 1s.45 1 1 1h8c.55 0 1-.45 1-1s-.45-1-1-1h-2.9v-2.08a6.996 6.996 0 005.9-5.78c.1-.6-.39-1.14-1-1.14z"/>
              </svg>
            )}
          </button>
        </div>

        {/* Label */}
        <div className="text-sm text-white/50">{micLabel[voiceState]}</div>

        {/* Transcript */}
        {transcript && (
          <div className="w-full max-w-sm bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="text-xs text-white/40 mb-1 uppercase tracking-wider">You said</div>
            <div className="text-white/90 text-sm leading-relaxed">{transcript}</div>
          </div>
        )}

        {/* Response */}
        {response && (
          <div
            className="w-full max-w-sm rounded-2xl p-4 border"
            style={{ background: `${accentColor}11`, borderColor: `${accentColor}33` }}
          >
            <div className="text-xs uppercase tracking-wider mb-1" style={{ color: accentColor }}>
              {agentId || "Hive"} responds
            </div>
            <div className="text-white/90 text-sm leading-relaxed">{response}</div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="w-full max-w-sm bg-red-500/10 rounded-2xl p-4 border border-red-500/20">
            <div className="text-xs text-red-400 mb-1">Error</div>
            <div className="text-white/70 text-sm">{error}</div>
          </div>
        )}

        {/* Not supported */}
        {!isSupported && (
          <div className="text-center text-white/40 text-sm px-6">
            <p>Voice recording not supported in this browser.</p>
            <p className="mt-1 text-xs">Use Chrome on Android or Safari on iOS.</p>
          </div>
        )}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="px-5 pb-8">
          <div className="text-xs text-white/30 uppercase tracking-widest mb-3">Recent Commands</div>
          <div className="space-y-2">
            {history.slice(0, 5).map((item, i) => (
              <div key={i} className="bg-white/5 rounded-xl p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-xs px-1.5 py-0.5 rounded font-medium"
                    style={{ background: `${AGENT_COLORS[item.agentId] || AGENT_COLORS.default}22`, color: AGENT_COLORS[item.agentId] || AGENT_COLORS.default }}
                  >
                    {item.agentId}
                  </span>
                </div>
                <div className="text-white/60 text-xs leading-relaxed truncate">{item.text}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick shortcuts */}
      <div className="px-5 pb-safe pb-6 border-t border-white/5 pt-4">
        <div className="text-xs text-white/30 uppercase tracking-widest mb-3">Quick Actions</div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Build Site", color: "#6366f1" },
            { label: "Find Clients", color: "#10b981" },
            { label: "Post Content", color: "#f59e0b" },
          ].map((action) => (
            <button
              key={action.label}
              onClick={() => {
                setTranscript(action.label.toLowerCase());
                // Trigger text-based command
                fetch("/api/voice", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    audioBase64: btoa(action.label),
                    mimeType: "text/plain",
                    textOverride: action.label,
                  }),
                })
                  .then((r) => r.json())
                  .then((data: VoiceResult) => {
                    setResponse(data.response);
                    setAgentId(data.agentId);
                  })
                  .catch(() => {});
              }}
              className="rounded-xl py-2.5 text-xs font-medium text-white/80 border border-white/10 active:scale-95 transition-transform"
              style={{ background: `${action.color}15` }}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
