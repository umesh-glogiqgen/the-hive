"use client";

import { useState, useCallback } from "react";
import { Send, Loader2 } from "lucide-react";
import { VoiceButton } from "./VoiceButton";

interface TaskInputProps {
  onTaskSubmitted?: () => void;
}

export function TaskInput({ onTaskSubmitted }: TaskInputProps) {
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastStatus, setLastStatus] = useState<string | null>(null);

  const submitTask = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isSubmitting) return;

      setIsSubmitting(true);
      setLastStatus(null);

      try {
        const res = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: trimmed }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error ?? "Failed to submit task");
        }

        setInput("");
        setLastStatus("Task sent to Hive Mind!");
        onTaskSubmitted?.();
        setTimeout(() => setLastStatus(null), 3000);
      } catch (err) {
        setLastStatus(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, onTaskSubmitted]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitTask(input);
  };

  const handleVoiceTranscript = (text: string) => {
    setInput(text);
    submitTask(text);
  };

  return (
    <div className="glass rounded-xl px-4 py-2.5">
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <VoiceButton onTranscript={handleVoiceTranscript} />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Give the company a task..."
          className="flex-1 bg-transparent text-sm text-[var(--color-hive-text)] placeholder:text-[var(--color-hive-muted)] outline-none font-mono"
          disabled={isSubmitting}
        />
        {lastStatus && (
          <span className="text-[10px] text-[#22c55e] shrink-0 animate-[signal-in_0.3s_ease-out]">
            {lastStatus}
          </span>
        )}
        <button
          type="submit"
          disabled={isSubmitting || !input.trim()}
          className="w-9 h-9 rounded-lg flex items-center justify-center bg-[var(--color-hive-surface-2)] text-[var(--color-hive-muted)] hover:text-white hover:bg-[var(--color-hive-border)] transition-all disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
        >
          {isSubmitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Send size={16} />
          )}
        </button>
      </form>
    </div>
  );
}
