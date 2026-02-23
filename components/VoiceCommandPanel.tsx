"use client";

/**
 * VoiceCommandPanel — browser-based voice control for The Hive
 * Mic → STT → transcript preview → auto-submit to /api/tasks on silence
 * Zero API keys — pure browser Web Speech API
 */

import { useState, useCallback } from "react";
import { useVoiceSTT } from "@/lib/hooks/useVoiceSTT";

interface VoiceCommandPanelProps {
  onTaskCreated?: (taskId: string, title: string) => void;
  placeholder?: string;
  className?: string;
}

export function VoiceCommandPanel({ onTaskCreated, placeholder = "Say something to the hive...", className = "" }: VoiceCommandPanelProps) {
  const [status, setStatus]         = useState<"idle" | "listening" | "submitting" | "done" | "error">("idle");
  const [editText, setEditText]     = useState("");
  const [lastResult, setLastResult] = useState<string | null>(null);

  const handleSilence = useCallback(async (finalText: string) => {
    if (!finalText.trim()) return;
    setEditText(finalText.trim());
    setStatus("submitting");

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: finalText.trim().slice(0, 100),
          description: finalText.trim(),
          priority: "normal",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setLastResult(`Sent to ${data.agentId || "agent"}: "${finalText.slice(0, 60)}"`);
        setStatus("done");
        onTaskCreated?.(data.taskId || data.id, finalText);
        resetTranscript();
        setEditText("");
        setTimeout(() => setStatus("idle"), 3000);
      } else {
        setStatus("error");
        setLastResult("Failed to create task");
      }
    } catch {
      setStatus("error");
      setLastResult("Network error");
    }
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  const { isListening, transcript, interimTranscript, isSupported, startListening, stopListening, resetTranscript, error } = useVoiceSTT({
    silenceTimeoutMs: 2200,
    onSilence: handleSilence,
  });

  const toggleListening = () => {
    if (isListening) {
      stopListening();
      setStatus("idle");
    } else {
      resetTranscript();
      setEditText("");
      setLastResult(null);
      startListening();
      setStatus("listening");
    }
  };

  const handleManualSubmit = async () => {
    const text = editText.trim() || transcript.trim();
    if (text) {
      stopListening();
      await handleSilence(text);
    }
  };

  if (!isSupported) {
    return (
      <div className={`rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-300 ${className}`}>
        Voice control requires Chrome, Edge, or Safari. Firefox not supported.
      </div>
    );
  }

  const displayText = editText || transcript || interimTranscript;

  return (
    <div className={`flex flex-col gap-3 rounded-xl border border-white/10 bg-black/40 p-4 backdrop-blur-sm ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-white/50">Voice Command</span>
        {isListening && (
          <span className="flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Listening
          </span>
        )}
        {status === "submitting" && (
          <span className="text-xs text-amber-400">Sending...</span>
        )}
        {status === "done" && (
          <span className="text-xs text-emerald-400">Sent</span>
        )}
      </div>

      {/* Waveform visualization */}
      <div className="flex h-8 items-center justify-center gap-0.5">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className={`w-1 rounded-full transition-all duration-100 ${
              isListening
                ? "bg-emerald-400"
                : "bg-white/20"
            }`}
            style={{
              height: isListening
                ? `${Math.random() * 28 + 4}px`
                : "4px",
              animationDelay: `${i * 50}ms`,
            }}
          />
        ))}
      </div>

      {/* Transcript area */}
      <textarea
        value={displayText}
        onChange={e => setEditText(e.target.value)}
        placeholder={placeholder}
        rows={2}
        className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/30 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
      />

      {/* Error */}
      {(error) && (
        <p className="text-xs text-red-400">{error}</p>
      )}

      {/* Last result */}
      {lastResult && (
        <p className="text-xs text-emerald-400/80">{lastResult}</p>
      )}

      {/* Controls */}
      <div className="flex gap-2">
        <button
          onClick={toggleListening}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            isListening
              ? "bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30"
              : "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30"
          }`}
        >
          {isListening ? (
            <>
              <span className="text-base">⏹</span> Stop
            </>
          ) : (
            <>
              <span className="text-base">🎤</span> Start
            </>
          )}
        </button>

        {displayText && (
          <button
            onClick={handleManualSubmit}
            disabled={status === "submitting"}
            className="rounded-lg border border-amber-500/30 bg-amber-500/20 px-4 py-2 text-sm font-medium text-amber-400 transition-all hover:bg-amber-500/30 disabled:opacity-50"
          >
            Send
          </button>
        )}
      </div>

      <p className="text-center text-xs text-white/30">
        Speak → auto-sends after 2s silence · or type and press Send
      </p>
    </div>
  );
}
