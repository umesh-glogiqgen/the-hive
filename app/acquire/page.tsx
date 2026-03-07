"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase/client";
import type { Prospect } from "@/lib/services/prospect-service";
import type { OutreachEmail } from "@/lib/services/outreach-service";
export const dynamic = "force-dynamic";

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_CFG: Record<string, { label: string; color: string }> = {
  found:          { label: "Found",          color: "#94a3b8" },
  emailed:        { label: "Emailed",        color: "#60a5fa" },
  replied:        { label: "Replied",        color: "#fbbf24" },
  call_booked:    { label: "Call Booked",    color: "#c084fc" },
  proposal_sent:  { label: "Proposal Sent",  color: "#f97316" },
  won:            { label: "Won",            color: "#22c55e" },
  lost:           { label: "Lost",           color: "#ef4444" },
  not_interested: { label: "Not Interested", color: "#6b7280" },
};

const EMAIL_LABELS: Record<string, string> = {
  introduction:    "Intro",
  value_proof:     "Value",
  different_angle: "Angle",
  social_proof:    "Proof",
  resource_share:  "Resource",
  direct_ask:      "Ask",
  breakup:         "Breakup",
};

const STAGES = ["found", "emailed", "replied", "call_booked", "proposal_sent", "won"];

interface Stats {
  found: number; emailed: number; replied: number; won: number; revenue: number;
}
interface OStats {
  totalSent: number; opened: number; replied: number; sequences: number;
}

// ── Score dot ─────────────────────────────────────────────────────────────────
function ScoreDot({ score }: { score: number }) {
  const c = score >= 80 ? "#22c55e" : score >= 60 ? "#f59e0b" : score >= 40 ? "#60a5fa" : "#475569";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: c, fontFamily: "monospace", fontWeight: 700 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: c, display: "inline-block" }} />
      {score}
    </span>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AcquirePage() {
  const [prospects, setProspects]     = useState<Prospect[]>([]);
  const [stats, setStats]             = useState<Stats | null>(null);
  const [ostats, setOstats]           = useState<OStats | null>(null);
  const [filter, setFilter]           = useState("all");
  const [selected, setSelected]       = useState<Prospect | null>(null);
  const [history, setHistory]         = useState<OutreachEmail[]>([]);
  const [loading, setLoading]         = useState(true);
  const [hunting, setHunting]         = useState(false);
  const [action, setAction]           = useState<string | null>(null);
  const [expandedEmail, setExpanded]  = useState<string | null>(null);

  const load = useCallback(async () => {
    const res  = await fetch("/api/prospects").catch(() => null);
    if (!res?.ok) { setLoading(false); return; }
    const json = await res.json();
    setProspects(json.prospects || []);
    setStats(json.prospectStats || null);
    setOstats(json.outreachStats || null);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const ch = supabase
      .channel("acquire-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "prospects" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "outreach_campaigns" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [load]);

  useEffect(() => {
    if (!selected) { setHistory([]); return; }
    fetch(`/api/prospects?id=${selected.id}`)
      .then(r => r.json())
      .then(j => setHistory(j.history || []))
      .catch(() => {});
  }, [selected]);

  // ── Actions ──────────────────────────────────────────────────────────────────
  const post = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/prospects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.json();
  };

  const triggerHunt = async () => {
    setHunting(true);
    await post({ action: "hunt" });
    setHunting(false);
    load();
  };

  const startOutreach = async (id: string) => {
    setAction(id + "_email");
    await post({ action: "outreach", id });
    setAction(null);
    load();
    if (selected?.id === id) {
      fetch(`/api/prospects?id=${id}`)
        .then(r => r.json())
        .then(j => setHistory(j.history || []));
    }
  };

  const genSequence = async (id: string) => {
    setAction(id + "_seq");
    await post({ action: "sequence", id });
    setAction(null);
    fetch(`/api/prospects?id=${id}`)
      .then(r => r.json())
      .then(j => setHistory(j.history || []));
  };

  const updateStatus = async (id: string, status: string) => {
    await post({ action: "status", id, status });
    load();
    setSelected(p => p?.id === id ? { ...p, status } : p);
  };

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filtered = filter === "all" ? prospects : prospects.filter(p => p.status === filter);

  // ── Kanban counts ──────────────────────────────────────────────────────────
  const kanban = STAGES.map(s => ({ s, n: prospects.filter(p => p.status === s).length }));
  const maxKan = Math.max(...kanban.map(k => k.n), 1);

  return (
    <div style={{ minHeight: "100vh", background: "#080b12", color: "#e2e8f0", fontFamily: "system-ui,-apple-system,sans-serif" }}>

      {/* ── TOP BAR ── */}
      <div style={{ borderBottom: "1px solid #1a2235", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#0c1220" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 22 }}>🌐</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>Client Acquisition</div>
            <div style={{ fontSize: 11, color: "#475569" }}>Hunter finds worldwide leads — Forge closes deals via cold email sequences</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <a href="/jobs" style={{ background: "#1a2235", color: "#64748b", border: "1px solid #263347", borderRadius: 6, padding: "7px 14px", textDecoration: "none", fontSize: 12 }}>
            Job Board
          </a>
          <a href="/" style={{ background: "#1a2235", color: "#64748b", border: "1px solid #263347", borderRadius: 6, padding: "7px 14px", textDecoration: "none", fontSize: 12 }}>
            Dashboard
          </a>
          <button
            onClick={triggerHunt}
            disabled={hunting}
            style={{
              background: hunting ? "#1a2235" : "linear-gradient(135deg, #e879f9, #a855f7)",
              color: hunting ? "#475569" : "#fff",
              border: "none", borderRadius: 6, padding: "7px 18px",
              cursor: hunting ? "not-allowed" : "pointer",
              fontWeight: 600, fontSize: 12,
            }}
          >
            {hunting ? "Hunting..." : "Hunt for Clients"}
          </button>
        </div>
      </div>

      {/* ── STATS ROW ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", borderBottom: "1px solid #1a2235" }}>
        {[
          { label: "Prospects",     v: stats?.found ?? "—",          color: "#94a3b8" },
          { label: "Emailed",       v: stats?.emailed ?? "—",        color: "#60a5fa" },
          { label: "Replied",       v: stats?.replied ?? "—",        color: "#fbbf24" },
          { label: "Clients Won",   v: stats?.won ?? "—",            color: "#22c55e" },
          { label: "Emails Sent",   v: ostats?.totalSent ?? "—",     color: "#c084fc" },
          { label: "Sequences",     v: ostats?.sequences ?? "—",     color: "#f97316" },
        ].map(s => (
          <div key={s.label} style={{ padding: "18px 20px", borderRight: "1px solid #1a2235" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color, fontFamily: "monospace" }}>{s.v}</div>
            <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── PIPELINE BAR ── */}
      <div style={{ padding: "12px 28px", borderBottom: "1px solid #1a2235", background: "#0c1220" }}>
        <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 44 }}>
          {kanban.map(({ s, n }) => {
            const h    = n > 0 ? Math.max(10, Math.round((n / maxKan) * 32)) : 4;
            const cfg  = STATUS_CFG[s];
            const active = filter === s;
            return (
              <div key={s} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer" }}
                onClick={() => setFilter(active ? "all" : s)}>
                <span style={{ fontSize: 10, color: cfg.color, fontWeight: 700 }}>{n}</span>
                <div style={{ width: "100%", background: active ? cfg.color : `${cfg.color}30`, borderRadius: 3, height: h }} />
                <span style={{ fontSize: 9, color: active ? cfg.color : "#475569", fontWeight: active ? 700 : 400 }}>{cfg.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 440px" : "1fr", minHeight: "calc(100vh - 220px)" }}>

        {/* ── PROSPECT LIST ── */}
        <div style={{ padding: "20px 28px", overflowY: "auto" }}>
          {/* Filter chips */}
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 16 }}>
            <button onClick={() => setFilter("all")} style={{ background: filter === "all" ? "#1e3a5f" : "#1a2235", color: filter === "all" ? "#93c5fd" : "#475569", border: `1px solid ${filter === "all" ? "#3b82f6" : "#263347"}`, borderRadius: 5, padding: "4px 10px", cursor: "pointer", fontSize: 11 }}>
              All ({prospects.length})
            </button>
            {STAGES.map(s => {
              const n   = prospects.filter(p => p.status === s).length;
              const cfg = STATUS_CFG[s];
              return (
                <button key={s} onClick={() => setFilter(s)} style={{ background: filter === s ? `${cfg.color}20` : "#1a2235", color: filter === s ? cfg.color : "#475569", border: `1px solid ${filter === s ? cfg.color + "50" : "#263347"}`, borderRadius: 5, padding: "4px 10px", cursor: "pointer", fontSize: 11 }}>
                  {cfg.label} ({n})
                </button>
              );
            })}
          </div>

          {loading ? (
            <div style={{ textAlign: "center", color: "#475569", padding: 40 }}>Loading prospects...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🌐</div>
              <p style={{ color: "#475569", fontSize: 14 }}>
                {prospects.length === 0
                  ? "No prospects yet. Click Hunt for Clients to start worldwide outreach."
                  : `No prospects in "${STATUS_CFG[filter]?.label}" stage.`}
              </p>
              {prospects.length === 0 && (
                <button onClick={triggerHunt} style={{ marginTop: 12, background: "linear-gradient(135deg, #e879f9, #a855f7)", color: "#fff", border: "none", borderRadius: 8, padding: "10px 24px", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
                  Find Clients Worldwide
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {filtered.map(p => {
                const cfg    = STATUS_CFG[p.status] || STATUS_CFG.found;
                const active = selected?.id === p.id;
                return (
                  <div key={p.id}
                    onClick={() => setSelected(active ? null : p)}
                    style={{
                      background: active ? "#0f1929" : "#0c1220",
                      border: `1px solid ${active ? "#3b82f6" : "#1a2235"}`,
                      borderRadius: 10,
                      padding: "14px 18px",
                      cursor: "pointer",
                      transition: "border-color 0.15s",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                          <span style={{ fontWeight: 700, color: "#f1f5f9", fontSize: 14 }}>{p.company_name}</span>
                          <ScoreDot score={p.score} />
                          <span style={{ fontSize: 10, color: cfg.color, background: `${cfg.color}15`, border: `1px solid ${cfg.color}30`, borderRadius: 3, padding: "1px 6px", fontWeight: 600 }}>
                            {cfg.label}
                          </span>
                        </div>
                        <p style={{ margin: "0 0 6px", color: "#94a3b8", fontSize: 12, lineHeight: 1.5 }}>{p.need}</p>
                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                          {p.platform && <span style={{ fontSize: 10, color: "#475569" }}>📡 {p.platform}</span>}
                          {p.industry && <span style={{ fontSize: 10, color: "#475569" }}>{p.industry}</span>}
                          {p.location && <span style={{ fontSize: 10, color: "#475569" }}>📍 {p.location}</span>}
                          {p.budget   && <span style={{ fontSize: 10, color: "#22c55e" }}>💰 {p.budget}</span>}
                          {p.email    && <span style={{ fontSize: 10, color: "#60a5fa" }}>✉ {p.email}</span>}
                        </div>
                      </div>
                      {/* Quick actions */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                        {p.status === "found" && (
                          <button onClick={() => startOutreach(p.id)} disabled={action === p.id + "_email"}
                            style={{ background: "#1e3a5f", color: "#93c5fd", border: "1px solid #3b82f630", borderRadius: 4, padding: "3px 8px", fontSize: 10, cursor: "pointer", fontWeight: 600 }}>
                            {action === p.id + "_email" ? "..." : "Email"}
                          </button>
                        )}
                        {p.status === "replied" && (
                          <button onClick={() => updateStatus(p.id, "call_booked")}
                            style={{ background: "#2d1b5e", color: "#c084fc", border: "1px solid #7c3aed30", borderRadius: 4, padding: "3px 8px", fontSize: 10, cursor: "pointer", fontWeight: 600 }}>
                            Book Call
                          </button>
                        )}
                        {["call_booked", "proposal_sent"].includes(p.status) && (
                          <button onClick={() => updateStatus(p.id, "won")}
                            style={{ background: "#14532d", color: "#22c55e", border: "1px solid #22c55e30", borderRadius: 4, padding: "3px 8px", fontSize: 10, cursor: "pointer", fontWeight: 600 }}>
                            Won
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── SIDE PANEL ── */}
        {selected && (
          <div style={{ borderLeft: "1px solid #1a2235", padding: "20px 24px", background: "#080b12", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#f1f5f9" }}>{selected.company_name}</div>
                {selected.contact_name && <div style={{ fontSize: 11, color: "#64748b" }}>{selected.contact_name}</div>}
              </div>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 18, lineHeight: 1 }}>✕</button>
            </div>

            {/* Details grid */}
            <div style={{ background: "#0c1220", borderRadius: 8, padding: 14, marginBottom: 14, fontSize: 12 }}>
              {[
                ["Need",     selected.need],
                ["Platform", selected.platform],
                ["Industry", selected.industry],
                ["Location", selected.location],
                ["Budget",   selected.budget],
                ["Email",    selected.email],
                ["Website",  selected.website],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={k as string} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                  <span style={{ color: "#475569", minWidth: 64 }}>{k}:</span>
                  <span style={{ color: "#cbd5e1", flex: 1, wordBreak: "break-word" }}>
                    {k === "Website" && v ? (
                      <a href={v as string} target="_blank" rel="noopener noreferrer" style={{ color: "#60a5fa" }}>{v as string}</a>
                    ) : v as string}
                  </span>
                </div>
              ))}
              {selected.source_url && (
                <a href={selected.source_url} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 11, color: "#60a5fa", display: "block", marginTop: 4 }}>
                  View original post →
                </a>
              )}
            </div>

            {/* Status change */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: "#475569", marginBottom: 6 }}>Move in pipeline</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {STAGES.map(s => {
                  const cfg  = STATUS_CFG[s];
                  const curr = selected.status === s;
                  return (
                    <button key={s} onClick={() => updateStatus(selected.id, s)}
                      style={{ background: curr ? `${cfg.color}20` : "#1a2235", color: curr ? cfg.color : "#475569", border: `1px solid ${curr ? cfg.color + "50" : "#263347"}`, borderRadius: 4, padding: "3px 8px", fontSize: 10, cursor: "pointer", fontWeight: curr ? 700 : 400 }}>
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Email sequence panel */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0" }}>Email Sequence</div>
                <div style={{ display: "flex", gap: 5 }}>
                  {history.length === 0 && (
                    <button onClick={() => genSequence(selected.id)} disabled={action === selected.id + "_seq"}
                      style={{ background: "#1a2235", color: "#94a3b8", border: "1px solid #263347", borderRadius: 4, padding: "3px 8px", fontSize: 10, cursor: "pointer" }}>
                      {action === selected.id + "_seq" ? "Generating..." : "Generate 7 Emails"}
                    </button>
                  )}
                  <button onClick={() => startOutreach(selected.id)} disabled={action === selected.id + "_email"}
                    style={{ background: "#1e3a5f", color: "#93c5fd", border: "1px solid #3b82f630", borderRadius: 4, padding: "3px 8px", fontSize: 10, cursor: "pointer", fontWeight: 600 }}>
                    {action === selected.id + "_email" ? "Sending..." : "Send Intro"}
                  </button>
                </div>
              </div>

              {history.length === 0 ? (
                <p style={{ color: "#475569", fontSize: 11, fontStyle: "italic" }}>
                  No sequence yet. Generate to see 7 personalized emails.
                </p>
              ) : (
                <div style={{ display: "grid", gap: 6 }}>
                  {history.map(e => {
                    const sentC = e.status === "replied" ? "#22c55e"
                      : e.status === "sent" || e.status === "opened" ? "#60a5fa"
                      : "#334155";
                    const open = expandedEmail === e.id;
                    return (
                      <div key={e.id}
                        style={{ background: "#0c1220", border: "1px solid #1a2235", borderRadius: 6 }}>
                        <button onClick={() => setExpanded(open ? null : e.id)}
                          style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: "8px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ color: "#e2e8f0", fontWeight: 600, fontSize: 11 }}>
                            {EMAIL_LABELS[e.email_type] || `Email ${e.email_number}`}
                          </span>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ fontSize: 9, color: sentC, fontWeight: 700, textTransform: "uppercase" }}>{e.status}</span>
                            <span style={{ color: "#475569", fontSize: 10 }}>{open ? "▲" : "▼"}</span>
                          </div>
                        </button>
                        {open && (
                          <div style={{ padding: "0 12px 12px", borderTop: "1px solid #1a2235" }}>
                            <div style={{ color: "#64748b", fontSize: 10, margin: "8px 0 4px" }}>Subject: {e.subject}</div>
                            <pre style={{ color: "#cbd5e1", fontSize: 10, whiteSpace: "pre-wrap", margin: 0, fontFamily: "inherit", lineHeight: 1.6, maxHeight: 200, overflowY: "auto" }}>
                              {e.body}
                            </pre>
                            {e.reply_text && (
                              <div style={{ marginTop: 8, background: "#0a1f12", border: "1px solid #22c55e30", borderRadius: 4, padding: 8 }}>
                                <div style={{ color: "#22c55e", fontSize: 9, marginBottom: 4, fontWeight: 700 }}>REPLY:</div>
                                <div style={{ color: "#86efac", fontSize: 10 }}>{e.reply_text}</div>
                              </div>
                            )}
                            {e.sent_at && (
                              <div style={{ color: "#475569", fontSize: 9, marginTop: 6 }}>
                                Sent: {new Date(e.sent_at).toLocaleString()}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notes */}
            {selected.notes && (
              <div style={{ marginTop: 14, background: "#0c1220", borderRadius: 8, padding: 12 }}>
                <div style={{ fontSize: 10, color: "#475569", marginBottom: 4 }}>Notes</div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>{selected.notes}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
