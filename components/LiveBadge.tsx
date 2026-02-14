"use client";

export function LiveBadge() {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#22c55e]/8 border border-[#22c55e]/15">
      <span className="relative flex h-2 w-2">
        <span
          className="absolute inline-flex h-full w-full rounded-full bg-[#22c55e]"
          style={{ animation: "live-pulse 2s ease-in-out infinite" }}
        />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22c55e]" />
      </span>
      <span className="text-[10px] font-semibold tracking-wider text-[#22c55e] uppercase">
        Live
      </span>
    </div>
  );
}
