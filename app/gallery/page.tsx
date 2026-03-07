"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { AGENT_MAP } from "@/lib/agents/definitions";
import {
  ArrowLeft, Code2, Eye, Layers, Sparkles,
  ExternalLink, Copy, Check, FileCode,
  Palette, Shield, FlaskConical, BookOpen,
} from "lucide-react";
import Link from "next/link";
export const dynamic = "force-dynamic";

interface TaskRow {
  id: string;
  agent_id: string;
  title: string;
  description: string;
  status: string;
  output: { result?: string; images?: string[] } | null;
  created_at: string;
}

// Map agent IDs to their role in the pipeline
const PIPELINE_ICONS: Record<string, { icon: React.ReactNode; label: string }> = {
  spark: { icon: <Sparkles size={12} />, label: "Concept" },
  minion: { icon: <Code2 size={12} />, label: "Code" },
  canvas: { icon: <Palette size={12} />, label: "Design" },
  lint: { icon: <Shield size={12} />, label: "Review" },
  probe: { icon: <FlaskConical size={12} />, label: "Testing" },
  showcase: { icon: <BookOpen size={12} />, label: "Case Study" },
};

// Group tasks into projects (every 6 tasks from dev pipeline = 1 project)
interface Project {
  id: string;
  name: string;
  tasks: TaskRow[];
  createdAt: string;
  hasCode: boolean;
  hasDesign: boolean;
  hasReview: boolean;
  hasTests: boolean;
  hasCaseStudy: boolean;
  images: string[];
}

function groupIntoProjects(tasks: TaskRow[]): Project[] {
  const projects: Project[] = [];
  const devAgents = new Set(["spark", "minion", "canvas", "lint", "probe", "showcase"]);

  // Filter dev team tasks
  const devTasks = tasks.filter((t) => devAgents.has(t.agent_id));

  // Group by solution name (extract from title)
  const groups = new Map<string, TaskRow[]>();
  for (const task of devTasks) {
    // Extract project name from titles like "Build: SolutionName" or "Review: SolutionName"
    const match = task.title.match(/(?:Concept|Build|Mockup|Review|Test|Case study):\s*(.+)/i);
    const key = match?.[1]?.trim() || task.title;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(task);
  }

  for (const [name, groupTasks] of groups) {
    const agentIds = new Set(groupTasks.map((t) => t.agent_id));
    const allImages = groupTasks.flatMap((t) => t.output?.images ?? []);

    projects.push({
      id: groupTasks[0].id,
      name,
      tasks: groupTasks,
      createdAt: groupTasks[0].created_at,
      hasCode: agentIds.has("minion"),
      hasDesign: agentIds.has("canvas"),
      hasReview: agentIds.has("lint"),
      hasTests: agentIds.has("probe"),
      hasCaseStudy: agentIds.has("showcase"),
      images: allImages,
    });
  }

  return projects.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export default function GalleryPage() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<string>("code");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDevTasks() {
      const { data } = await supabase
        .from("tasks")
        .select("*")
        .eq("status", "completed")
        .in("agent_id", ["spark", "minion", "canvas", "lint", "probe", "showcase"])
        .order("created_at", { ascending: false })
        .limit(200);

      if (data) setTasks(data as TaskRow[]);
    }

    fetchDevTasks();
    const interval = setInterval(fetchDevTasks, 15000);

    const channel = supabase
      .channel("gallery-page")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => fetchDevTasks())
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  const projects = groupIntoProjects(tasks);

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[var(--color-hive-bg)] text-[var(--color-hive-text)]">
      <div className="max-w-7xl mx-auto p-4 md:p-8">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)] transition-colors"
          >
            <ArrowLeft size={14} /> Dashboard
          </Link>
          <div className="flex-1" />
          <div className="flex items-center gap-4 text-[10px] text-[var(--color-hive-muted)]">
            <span className="flex items-center gap-1">
              <Layers size={12} className="text-[#facc15]" />
              {projects.length} templates
            </span>
            <span className="flex items-center gap-1">
              <Code2 size={12} />
              {tasks.filter((t) => t.agent_id === "minion").length} built
            </span>
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold mb-2">Template Gallery</h1>
        <p className="text-sm text-[var(--color-hive-muted)] mb-8">
          Websites & templates built autonomously by the Dev team — solving real-world problems with modern design
        </p>

        {projects.length === 0 ? (
          <div className="glass rounded-xl p-12 text-center">
            <Code2 size={32} className="text-[var(--color-hive-muted)] mx-auto mb-4" />
            <p className="text-[var(--color-hive-muted)] mb-2">No templates built yet.</p>
            <p className="text-xs text-[var(--color-hive-muted)]">
              Start the Dev team pipeline from the dashboard to auto-build websites.
            </p>
          </div>
        ) : selectedProject ? (
          /* ── PROJECT DETAIL VIEW ──────────────────────────── */
          <div>
            <button
              onClick={() => setSelectedProject(null)}
              className="flex items-center gap-1.5 text-xs text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)] transition-colors mb-6"
            >
              <ArrowLeft size={12} /> Back to gallery
            </button>

            <div className="glass rounded-xl overflow-hidden mb-6">
              <div className="px-6 py-4 border-b border-[var(--color-hive-border)]">
                <h2 className="text-xl font-bold">{selectedProject.name}</h2>
                <p className="text-xs text-[var(--color-hive-muted)] mt-1">
                  Built on {new Date(selectedProject.createdAt).toLocaleDateString("en-US", {
                    weekday: "long", year: "numeric", month: "long", day: "numeric",
                  })}
                </p>

                {/* Pipeline badges */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {selectedProject.tasks.map((task) => {
                    const pipe = PIPELINE_ICONS[task.agent_id];
                    const agent = AGENT_MAP[task.agent_id];
                    if (!pipe || !agent) return null;
                    return (
                      <span
                        key={task.id}
                        className="flex items-center gap-1 text-[10px] px-2 py-1 rounded-full"
                        style={{ color: agent.color, backgroundColor: `${agent.color}15` }}
                      >
                        {pipe.icon} {pipe.label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Preview images */}
              {selectedProject.images.length > 0 && (
                <div className="p-4 border-b border-[var(--color-hive-border)]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedProject.images.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-lg overflow-hidden border border-[var(--color-hive-border)] hover:border-[var(--color-hive-muted)] transition-colors group"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`${selectedProject.name} preview ${i + 1}`}
                          className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Tabs */}
              <div className="flex border-b border-[var(--color-hive-border)]">
                {selectedProject.tasks.map((task) => {
                  const pipe = PIPELINE_ICONS[task.agent_id];
                  if (!pipe) return null;
                  return (
                    <button
                      key={task.id}
                      onClick={() => setActiveTab(task.agent_id)}
                      className={`flex items-center gap-1.5 px-4 py-2.5 text-xs transition-colors ${
                        activeTab === task.agent_id
                          ? "text-[var(--color-hive-text)] border-b-2 border-[var(--color-hive-text)]"
                          : "text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)]"
                      }`}
                    >
                      {pipe.icon} {pipe.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab content */}
              <div className="p-5">
                {selectedProject.tasks
                  .filter((t) => t.agent_id === activeTab)
                  .map((task) => (
                    <div key={task.id}>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold">{task.title}</h3>
                        <button
                          onClick={() => copyText(task.id, task.output?.result ?? "")}
                          className="flex items-center gap-1 text-[10px] text-[var(--color-hive-muted)] hover:text-[var(--color-hive-text)] transition-colors"
                        >
                          {copiedId === task.id ? (
                            <><Check size={10} className="text-[#22c55e]" /> Copied</>
                          ) : (
                            <><Copy size={10} /> Copy</>
                          )}
                        </button>
                      </div>
                      <div className="bg-[var(--color-hive-surface-2)] rounded-lg p-4 max-h-[500px] overflow-y-auto">
                        <pre className={`text-[13px] whitespace-pre-wrap leading-relaxed opacity-90 ${
                          task.agent_id === "minion" ? "font-mono text-[12px]" : "font-sans"
                        }`}>
                          {task.output?.result ?? "No output"}
                        </pre>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          /* ── GALLERY GRID ─────────────────────────────────── */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => {
                  setSelectedProject(project);
                  setActiveTab(project.tasks[0]?.agent_id || "minion");
                }}
                className="glass rounded-xl overflow-hidden text-left hover:border-[var(--color-hive-muted)] transition-all duration-300 group"
              >
                {/* Preview image */}
                {project.images.length > 0 ? (
                  <div className="aspect-video overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.images[0]}
                      alt={project.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-[#facc15]/10 to-[#ec4899]/10 flex items-center justify-center">
                    <FileCode size={40} className="text-[var(--color-hive-muted)]" />
                  </div>
                )}

                {/* Card content */}
                <div className="p-4">
                  <h3 className="font-semibold text-sm mb-1 line-clamp-1">{project.name}</h3>
                  <p className="text-[10px] text-[var(--color-hive-muted)] mb-3">
                    {new Date(project.createdAt).toLocaleDateString("en-US", {
                      month: "short", day: "numeric", year: "numeric",
                    })}
                  </p>

                  {/* Pipeline status */}
                  <div className="flex flex-wrap gap-1.5">
                    {project.hasCode && (
                      <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded bg-[#facc15]/10 text-[#facc15]">
                        <Code2 size={8} /> Code
                      </span>
                    )}
                    {project.hasDesign && (
                      <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded bg-[#06b6d4]/10 text-[#06b6d4]">
                        <Palette size={8} /> Design
                      </span>
                    )}
                    {project.hasReview && (
                      <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded bg-[#ef4444]/10 text-[#ef4444]">
                        <Shield size={8} /> Reviewed
                      </span>
                    )}
                    {project.hasTests && (
                      <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded bg-[#8b5cf6]/10 text-[#8b5cf6]">
                        <FlaskConical size={8} /> Tested
                      </span>
                    )}
                    {project.hasCaseStudy && (
                      <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded bg-[#f472b6]/10 text-[#f472b6]">
                        <BookOpen size={8} /> Case Study
                      </span>
                    )}
                  </div>
                </div>

                {/* View button */}
                <div className="px-4 pb-3">
                  <span className="flex items-center gap-1.5 text-[10px] text-[var(--color-hive-muted)] group-hover:text-[var(--color-hive-text)] transition-colors">
                    <Eye size={10} /> View project details
                    <ExternalLink size={8} className="ml-auto" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
