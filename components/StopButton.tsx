"use client";

import { OctagonX, Play } from "lucide-react";

interface StopButtonProps {
  allStopped: boolean;
  onStop: () => void;
  onStart: () => void;
}

export function StopButton({ allStopped, onStop, onStart }: StopButtonProps) {
  return (
    <button
      onClick={allStopped ? onStart : onStop}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all duration-300 shrink-0 ${
        allStopped
          ? "bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/25 hover:bg-[#22c55e]/20"
          : "bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/25 hover:bg-[#ef4444]/20"
      }`}
      title={allStopped ? "Start all agents" : "Stop all agents"}
    >
      {allStopped ? <Play size={14} /> : <OctagonX size={14} />}
      {allStopped ? "START" : "STOP"}
    </button>
  );
}
