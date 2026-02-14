"use client";

import {
  Video, Pen, Share2, Palette, Radar, Layout,
  Image as ImageIcon, Send, FileText, Search,
} from "lucide-react";

const CONTENT_AGENTS = [
  {
    name: "Quill",
    role: "Writer",
    color: "#3b82f6",
    icon: Pen,
    produces: "Blog posts, Twitter threads, articles",
    extras: ["Header image"],
    extrasIcon: ImageIcon,
  },
  {
    name: "Buzz",
    role: "Social Manager",
    color: "#f59e0b",
    icon: Share2,
    produces: "Instagram, Twitter/X, LinkedIn posts",
    extras: ["Platform image", "Auto-post"],
    extrasIcon: Send,
  },
  {
    name: "Pixel",
    role: "Video Creator",
    color: "#ec4899",
    icon: Video,
    produces: "Video scripts, YouTube Shorts concepts",
    extras: ["3 storyboard frames"],
    extrasIcon: ImageIcon,
  },
  {
    name: "Canvas",
    role: "Designer",
    color: "#06b6d4",
    icon: Palette,
    produces: "Design specs, layouts, typography",
    extras: ["Thumbnail + banner"],
    extrasIcon: ImageIcon,
  },
  {
    name: "Radar",
    role: "SEO Specialist",
    color: "#84cc16",
    icon: Radar,
    produces: "Keywords, meta tags, SEO audits",
    extras: ["Rankings data"],
    extrasIcon: Search,
  },
  {
    name: "Showcase",
    role: "Portfolio Manager",
    color: "#f472b6",
    icon: Layout,
    produces: "Case studies, project descriptions",
    extras: ["Preview image"],
    extrasIcon: ImageIcon,
  },
];

export function ContentOverview() {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <FileText size={14} className="text-[var(--color-hive-muted)]" />
        <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--color-hive-muted)]">
          Content Team — What Each Agent Creates
        </h2>
      </div>

      <div className="glass rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CONTENT_AGENTS.map((agent) => {
            const Icon = agent.icon;
            const ExtrasIcon = agent.extrasIcon;
            return (
              <div
                key={agent.name}
                className="flex gap-3 p-3 rounded-lg hover:bg-[var(--color-hive-surface-2)] transition-colors"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${agent.color}15` }}
                >
                  <Icon size={16} style={{ color: agent.color }} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold" style={{ color: agent.color }}>
                      {agent.name}
                    </span>
                    <span className="text-[10px] text-[var(--color-hive-muted)]">
                      {agent.role}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--color-hive-text)] opacity-80 mt-0.5 leading-snug">
                    {agent.produces}
                  </p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <ExtrasIcon size={10} style={{ color: agent.color }} />
                    {agent.extras.map((extra, i) => (
                      <span
                        key={i}
                        className="text-[9px] font-medium px-1.5 py-0.5 rounded-full"
                        style={{
                          color: agent.color,
                          backgroundColor: `${agent.color}15`,
                        }}
                      >
                        {extra}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
