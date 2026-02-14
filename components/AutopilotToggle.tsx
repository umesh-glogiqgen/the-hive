"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Square, Circle } from "lucide-react";

type TeamName = "content" | "dev" | "research" | "business" | "ops";

const TEAMS: { id: TeamName; label: string; color: string }[] = [
  { id: "content", label: "Content", color: "#ec4899" },
  { id: "dev", label: "Dev", color: "#facc15" },
  { id: "research", label: "Research", color: "#22c55e" },
  { id: "business", label: "Business", color: "#f97316" },
  { id: "ops", label: "Ops", color: "#6366f1" },
];

// Gap between pipeline steps (seconds to wait after one task finishes before starting next)
const STEP_GAP = 10000;

export function AutopilotToggle() {
  const [stoppedTeams, setStoppedTeams] = useState<Set<TeamName>>(
    new Set(["ops"])
  );
  const [runningStep, setRunningStep] = useState<string | null>(null);
  const runningRef = useRef<Set<TeamName>>(new Set());
  const abortRef = useRef<Map<TeamName, AbortController>>(new Map());

  // Sequential pipeline runner — calls autopilot, waits for completion, repeats
  const runPipeline = useCallback(async (team: TeamName) => {
    runningRef.current.add(team);

    while (runningRef.current.has(team)) {
      try {
        const abort = new AbortController();
        abortRef.current.set(team, abort);

        setRunningStep(team);
        const res = await fetch("/api/engine/autopilot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ team }),
          signal: abort.signal,
        });

        const data = await res.json();
        setRunningStep(null);

        // If pipeline complete, wait longer before restarting
        if (data.step === 0 || data.message?.includes("complete")) {
          await new Promise((r) => setTimeout(r, 30000));
        } else {
          // Wait gap between steps
          await new Promise((r) => setTimeout(r, STEP_GAP));
        }
      } catch {
        setRunningStep(null);
        // If aborted, stop loop
        if (!runningRef.current.has(team)) break;
        // On error, wait before retry
        await new Promise((r) => setTimeout(r, 15000));
      }
    }
  }, []);

  const stopPipeline = useCallback((team: TeamName) => {
    runningRef.current.delete(team);
    const abort = abortRef.current.get(team);
    if (abort) {
      abort.abort();
      abortRef.current.delete(team);
    }
    setRunningStep(null);
  }, []);

  // Auto-start active teams on mount (staggered to avoid API overload)
  useEffect(() => {
    const timers = [
      setTimeout(() => runPipeline("content"), 3000),
      setTimeout(() => runPipeline("dev"), 8000),
      setTimeout(() => runPipeline("research"), 13000),
      setTimeout(() => runPipeline("business"), 18000),
    ];
    return () => {
      timers.forEach(clearTimeout);
      runningRef.current.clear();
      abortRef.current.forEach((a) => a.abort());
    };
  }, [runPipeline]);

  // Listen for universal STOP / START
  useEffect(() => {
    const handleStop = () => {
      TEAMS.forEach((t) => stopPipeline(t.id));
      setStoppedTeams(new Set(TEAMS.map((t) => t.id)));
    };
    const handleStart = () => {
      setStoppedTeams(new Set());
      TEAMS.forEach((t, i) => setTimeout(() => runPipeline(t.id), i * 2000));
    };

    window.addEventListener("hive-stop-all", handleStop);
    window.addEventListener("hive-start-all", handleStart);
    return () => {
      window.removeEventListener("hive-stop-all", handleStop);
      window.removeEventListener("hive-start-all", handleStart);
    };
  }, [runPipeline, stopPipeline]);

  const toggleTeam = (teamId: TeamName) => {
    setStoppedTeams((prev) => {
      const next = new Set(prev);
      if (next.has(teamId)) {
        next.delete(teamId);
        runPipeline(teamId);
      } else {
        next.add(teamId);
        stopPipeline(teamId);
      }
      return next;
    });
  };

  return (
    <div className="flex items-center gap-1.5">
      {TEAMS.map((team) => {
        const isStopped = stoppedTeams.has(team.id);
        const isActive = runningStep === team.id;
        return (
          <button
            key={team.id}
            onClick={() => toggleTeam(team.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[10px] font-mono font-medium transition-all duration-300 ${
              isStopped
                ? "bg-red-500/10 text-red-400/60 border border-red-500/20"
                : isActive
                  ? "bg-white/10 border border-white/20"
                  : "bg-white/5 border border-white/10"
            }`}
            style={{ color: isStopped ? undefined : team.color }}
            title={isStopped ? `Start ${team.label}` : `Stop ${team.label}`}
          >
            {isStopped ? (
              <Square size={8} className="fill-current" />
            ) : (
              <Circle size={8} className={`fill-current ${isActive ? "animate-pulse" : ""}`} />
            )}
            {team.label}
          </button>
        );
      })}
    </div>
  );
}
