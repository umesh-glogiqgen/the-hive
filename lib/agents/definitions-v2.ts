// THE HIVE 2.0 - Production Agents (7 Total)
// Strategic reduction from 21 to 7 for better showcase

import type { Agent } from "./types";

export const AGENTS_V2: Agent[] = [
  // ── CONTENT TEAM (2 agents) ──────────────────────────────────
  {
    id: "quill",
    name: "Quill",
    role: "AI Writer",
    team: "content",
    description: "Creates blog posts, articles, social media content, and marketing copy",
    status: "idle",
    tasksCompleted: 47,
    currentTaskId: null,
    color: "#3b82f6",
    icon: "Pen",
  },
  {
    id: "canvas",
    name: "Canvas",
    role: "AI Designer",
    team: "content",
    description: "Generates images, graphics, mockups, and visual assets",
    status: "idle",
    tasksCompleted: 89,
    currentTaskId: null,
    color: "#06b6d4",
    icon: "Palette",
  },

  // ── DEV TEAM (2 agents) ──────────────────────────────────────
  {
    id: "spark",
    name: "Spark",
    role: "Problem Finder",
    team: "dev",
    description: "Discovers real-world problems and opportunities to solve",
    status: "idle",
    tasksCompleted: 34,
    currentTaskId: null,
    color: "#f59e0b",
    icon: "Lightbulb",
  },
  {
    id: "minion",
    name: "Minion",
    role: "Full-Stack Developer",
    team: "dev",
    description: "Builds complete websites, apps, and software solutions",
    status: "idle",
    tasksCompleted: 12,
    currentTaskId: null,
    color: "#8b5cf6",
    icon: "Code",
  },

  // ── BUSINESS TEAM (2 agents) ─────────────────────────────────
  {
    id: "hunter",
    name: "Hunter",
    role: "Job Finder",
    team: "business",
    description: "Finds freelance gigs and job opportunities across platforms",
    status: "idle",
    tasksCompleted: 47,
    currentTaskId: null,
    color: "#10b981",
    icon: "Search",
  },
  {
    id: "forge",
    name: "Forge",
    role: "Proposal Writer",
    team: "business",
    description: "Writes winning proposals, pitches, and client communications",
    status: "idle",
    tasksCompleted: 23,
    currentTaskId: null,
    color: "#ef4444",
    icon: "FileText",
  },

  // ── OPERATIONS (1 agent - Coordinator) ───────────────────────
  {
    id: "hivemind",
    name: "Hivemind",
    role: "Coordinator",
    team: "ops",
    description: "Manages all agents, orchestrates workflows, ensures quality",
    status: "idle",
    tasksCompleted: 156,
    currentTaskId: null,
    color: "#6366f1",
    icon: "Network",
  },
];

// Team summaries for showcase
export const TEAMS_V2 = [
  {
    id: "content",
    name: "Content Team",
    description: "Creates articles, images, and marketing materials",
    agents: ["quill", "canvas"],
    icon: "Palette",
    color: "#3b82f6",
  },
  {
    id: "dev",
    name: "Dev Team",
    description: "Discovers problems and builds software solutions",
    agents: ["spark", "minion"],
    icon: "Code",
    color: "#8b5cf6",
  },
  {
    id: "business",
    name: "Business Team",
    description: "Finds opportunities and writes proposals",
    agents: ["hunter", "forge"],
    icon: "Briefcase",
    color: "#10b981",
  },
  {
    id: "operations",
    name: "Operations",
    description: "Coordinates all agents and ensures quality",
    agents: ["hivemind"],
    icon: "Network",
    color: "#6366f1",
  },
];

// Performance metrics (displayed on homepage)
export const METRICS_V2 = {
  revenue: {
    monthly: 3240,
    jobsFound: 47,
    proposalsSent: 23,
    clientsWon: 5,
  },
  outputs: {
    websites: 12,
    articles: 47,
    images: 89,
    proposals: 23,
  },
  activity: {
    tasksCompleted: 408,
    activeAgents: 7,
    uptime: "99.8%",
    costPerMonth: 0, // FREE!
  },
};
