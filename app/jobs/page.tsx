"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase/client";
import {
  Briefcase, ExternalLink, DollarSign, Clock, CheckCircle,
  Send, Search, RefreshCw, Zap, TrendingUp, Trophy, AlertCircle
} from "lucide-react";
export const dynamic = "force-dynamic";

interface JobApplication {
  id: string;
  agent_id: string;
  job_title: string;
  platform: string;
  link: string;
  budget: string;
  skills: string;
  proposal: string;
  status: "found" | "applied" | "response" | "won" | "lost";
  match_score: number;
  match_label: string;
  client_name: string;
  client_response: string;
  notes: string;
  created_at: string;
  applied_at: string | null;
}

interface Stats {
  totalFound: number;
  applied: number;
  responses: number;
  won: number;
}

const STATUS_CONFIG = {
  found:    { label: "Found",    color: "bg-blue-500/20 text-blue-400 border-blue-500/30",       icon: Search },
  applied:  { label: "Applied",  color: "bg-purple-500/20 text-purple-400 border-purple-500/30", icon: Send },
  response: { label: "Response", color: "bg-green-500/20 text-green-400 border-green-500/30",    icon: CheckCircle },
  won:      { label: "Won!",     color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", icon: Trophy },
  lost:     { label: "Lost",     color: "bg-red-500/20 text-red-400 border-red-500/30",           icon: AlertCircle },
};

const SCORE_COLORS: Record<string, string> = {
  "Perfect": "text-green-400",
  "Strong":  "text-blue-400",
  "Good":    "text-yellow-400",
  "Weak":    "text-gray-500",
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function JobsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [stats, setStats] = useState<Stats>({ totalFound: 0, applied: 0, responses: 0, won: 0 });
  const [loading, setLoading] = useState(true);
  const [hunting, setHunting] = useState(false);
  const [huntMsg, setHuntMsg] = useState("");
  const [filter, setFilter] = useState<"all" | JobApplication["status"]>("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/jobs");
      if (!res.ok) return;
      const data = await res.json();
      setApplications(data.applications || []);
      setStats(data.stats || { totalFound: 0, applied: 0, responses: 0, won: 0 });
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();

    // Realtime subscription — auto-refresh when Hunter adds new jobs
    const channel = supabase
      .channel("job-applications-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "job_applications" }, () => {
        load();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [load]);

  const triggerHunt = async () => {
    setHunting(true);
    setHuntMsg("🔍 Hunter is scanning Upwork, RemoteOK, Freelancer, Arbeitnow...");
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "hunt" }),
      });
      const data = await res.json();
      setHuntMsg(data.message || "Hunt started — results appear below automatically");
      setTimeout(load, 8000);
      setTimeout(load, 20000);
      setTimeout(load, 35000);
    } catch {
      setHuntMsg("Error starting hunt. Is the engine running?");
    }
    setTimeout(() => { setHunting(false); setHuntMsg(""); }, 40000);
  };

  const updateStatus = async (id: string, status: JobApplication["status"]) => {
    await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "status", id, status }),
    });
    load();
  };

  const filtered = filter === "all" ? applications : applications.filter(a => a.status === filter);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
      <div className="max-w-6xl mx-auto">

        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black tracking-tight">
              <span className="text-amber-400">⚡</span> Job Hunt Dashboard
            </h1>
            <p className="text-gray-400 mt-1">
              Hunter scans platforms · Forge writes proposals · track results here
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={load}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg border border-white/20 transition-all"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={triggerHunt}
              disabled={hunting}
              className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-800 disabled:cursor-not-allowed text-black font-bold rounded-xl transition-all shadow-lg shadow-amber-500/20"
            >
              {hunting
                ? <><RefreshCw className="w-4 h-4 animate-spin" /> Hunting...</>
                : <><Zap className="w-4 h-4" /> Hunt Now</>}
            </button>
          </div>
        </div>

        {/* Hunt status message */}
        {huntMsg && (
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-sm">
            {huntMsg}
          </div>
        )}

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Jobs Found", value: stats.totalFound, color: "text-blue-400",   icon: Search,      desc: "Total discovered" },
            { label: "Applied",    value: stats.applied,    color: "text-purple-400", icon: Send,        desc: "Proposals sent" },
            { label: "Responses",  value: stats.responses,  color: "text-green-400",  icon: CheckCircle, desc: "Clients replied" },
            { label: "Won",        value: stats.won,        color: "text-yellow-400", icon: Trophy,      desc: "Deals closed" },
          ].map(({ label, value, color, icon: Icon, desc }) => (
            <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <Icon className={`w-5 h-5 ${color} mb-2`} />
              <div className={`text-3xl font-black ${color}`}>{value}</div>
              <div className="text-sm font-semibold text-white mt-1">{label}</div>
              <div className="text-xs text-gray-500">{desc}</div>
            </div>
          ))}
        </div>

        {/* ── Filter tabs ── */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {(["all", "found", "applied", "response", "won", "lost"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border whitespace-nowrap transition-all ${
                filter === f
                  ? "bg-amber-500 text-black border-amber-500"
                  : "bg-white/5 text-gray-400 border-white/10 hover:border-white/30"
              }`}
            >
              {f === "all"
                ? `All (${applications.length})`
                : `${STATUS_CONFIG[f].label} (${applications.filter(a => a.status === f).length})`}
            </button>
          ))}
        </div>

        {/* ── Job List ── */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3 text-amber-400" />
            <p>Loading applications...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-white/10 rounded-2xl">
            <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <h3 className="text-xl font-bold text-gray-400 mb-2">
              {filter === "all" ? "No jobs yet" : `No ${filter} applications`}
            </h3>
            <p className="text-gray-600 mb-6 text-sm">
              {filter === "all"
                ? "Click \"Hunt Now\" to start finding freelance opportunities"
                : `No applications in "${filter}" status yet`}
            </p>
            {filter === "all" && (
              <button
                onClick={triggerHunt}
                disabled={hunting}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl transition-all"
              >
                <Zap className="w-4 h-4 inline mr-2" />
                Start Hunting
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((job) => {
              const statusCfg = STATUS_CONFIG[job.status];
              const StatusIcon = statusCfg.icon;
              const isOpen = expanded === job.id;

              return (
                <div
                  key={job.id}
                  className={`border rounded-xl overflow-hidden transition-all ${
                    isOpen
                      ? "bg-white/7 border-amber-500/40 shadow-lg shadow-amber-500/5"
                      : "bg-white/5 border-white/10 hover:border-white/25"
                  }`}
                >
                  {/* Card header */}
                  <div
                    className="p-5 cursor-pointer"
                    onClick={() => setExpanded(isOpen ? null : job.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h3 className="font-bold text-white text-lg leading-tight">
                            {job.job_title}
                          </h3>
                          <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusCfg.color}`}>
                            <StatusIcon className="w-3 h-3" />
                            {statusCfg.label}
                          </span>
                          {job.match_score > 0 && (
                            <span className={`text-xs font-bold ${SCORE_COLORS[job.match_label] ?? "text-gray-400"}`}>
                              ⚡ {job.match_score}% {job.match_label}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5" />
                            {job.platform}
                          </span>
                          {job.budget && (
                            <span className="flex items-center gap-1 text-green-400 font-semibold">
                              <DollarSign className="w-3.5 h-3.5" />
                              {job.budget}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {timeAgo(job.created_at)}
                          </span>
                        </div>

                        {job.skills && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {job.skills.split(",").slice(0, 5).map(s => (
                              <span key={s} className="px-2 py-0.5 bg-white/5 text-gray-400 text-xs rounded border border-white/10">
                                {s.trim()}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {job.link && (
                          <a
                            href={job.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={e => e.stopPropagation()}
                            className="p-2 bg-blue-500/20 hover:bg-blue-500/40 text-blue-400 rounded-lg border border-blue-500/30 transition-all"
                            title="View original job posting"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <span className="text-gray-600 text-xs select-none">{isOpen ? "▲" : "▼"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Expanded section */}
                  {isOpen && (
                    <div className="border-t border-white/10 p-5 space-y-4 bg-black/20">

                      {/* Proposal text */}
                      {job.proposal ? (
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Send className="w-4 h-4 text-purple-400" />
                            <span className="text-sm font-bold text-purple-400">Proposal Written by Forge</span>
                            {job.applied_at && (
                              <span className="text-xs text-gray-500">· {timeAgo(job.applied_at)}</span>
                            )}
                          </div>
                          <div className="bg-purple-500/5 border border-purple-500/20 rounded-lg p-4 text-sm text-gray-200 whitespace-pre-wrap leading-relaxed font-mono">
                            {job.proposal}
                          </div>
                          <p className="text-xs text-gray-600 mt-2">
                            Copy this proposal and paste it on {job.platform} to apply.
                            {job.link && <> <a href={job.link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Open job →</a></>}
                          </p>
                        </div>
                      ) : (
                        <div className="text-center py-6 text-gray-600 text-sm border border-dashed border-white/10 rounded-lg">
                          No proposal written yet — Forge will write one when processing this job
                        </div>
                      )}

                      {/* Client response */}
                      {job.client_response && (
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                            <span className="text-sm font-bold text-green-400">Client Response</span>
                          </div>
                          <div className="bg-green-500/5 border border-green-500/20 rounded-lg p-4 text-sm text-gray-200">
                            {job.client_response}
                          </div>
                        </div>
                      )}

                      {/* Status update buttons */}
                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
                        <span className="text-xs text-gray-500">Move to:</span>
                        {(["found", "applied", "response", "won", "lost"] as const)
                          .filter(s => s !== job.status)
                          .map(s => {
                            const cfg = STATUS_CONFIG[s];
                            return (
                              <button
                                key={s}
                                onClick={() => updateStatus(job.id, s)}
                                className={`px-3 py-1 text-xs font-bold rounded-full border transition-all hover:opacity-100 opacity-60 hover:opacity-100 ${cfg.color}`}
                              >
                                {cfg.label}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ── How it works ── */}
        <div className="mt-12 bg-white/3 border border-white/10 rounded-2xl p-8">
          <h2 className="text-xl font-black mb-5 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            How The Job Pipeline Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-sm">
            {[
              {
                step: "1", title: "Hunter Scans",
                desc: "Scans Upwork, RemoteOK, Arbeitnow, Freelancer, Google Jobs every engine cycle",
                color: "text-blue-400",
              },
              {
                step: "2", title: "AI Scores Jobs",
                desc: "86-skill matcher (PitchForge) scores each job — only 40%+ match jobs proceed",
                color: "text-yellow-400",
              },
              {
                step: "3", title: "Forge Applies",
                desc: "Writes tailored, human-sounding proposals under 200 words. No buzzwords.",
                color: "text-purple-400",
              },
              {
                step: "4", title: "You Track",
                desc: "Copy proposal → paste on platform → update status here when client responds",
                color: "text-green-400",
              },
            ].map(({ step, title, desc, color }) => (
              <div key={step} className="flex gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 border ${color} border-current`}>
                  {step}
                </div>
                <div>
                  <div className={`font-bold ${color} mb-1`}>{title}</div>
                  <div className="text-gray-500 leading-relaxed">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
