export type AgentId =
  | "minion" | "sage" | "scout" | "quill" | "xalt"
  | "pixel" | "buzz" | "canvas" | "radar" | "showcase"
  | "lint" | "probe" | "spark" | "flux"
  | "nexus"
  | "forge" | "ledger" | "hunter"
  | "hivemind" | "sentinel" | "tempo"
  // Growth Team
  | "pulse" | "orbit" | "vibe" | "reel" | "rank"
  // Intelligence Team
  | "phantom" | "echo" | "rival" | "oracle" | "herald"
  // Dev Team (extra)
  | "cipher"
  // Business Team (extra)
  | "aide"
  // Founders Team
  | "lens" | "drift" | "gap" | "nova" | "proof" | "blueprint" | "flare";

export type AgentTeam = "content" | "dev" | "research" | "business" | "ops" | "growth" | "intelligence" | "founders";

export type AgentStatus = "idle" | "working" | "thinking" | "blocked" | "paused" | "error";

export type SignalType =
  | "started"
  | "completed"
  | "found"
  | "published"
  | "error"
  | "thinking"
  | "client_proposal"
  | "working"
  | "response"
  | "won"
  | "analysis"
  | "discovery"
  | "info"
  | "escalation"
  | "spawn"
  | "fund"
  | "terminate"
  | "coordination"
  | "task"
  | "boss_command"
  | "job_matched"
  | "market_insight"
  | "seo_research"
  | "seo_audit"
  | "content_created"
  | "competitor_alert"
  | "intel"
  | "performance_report"
  | "weekly_report";

export type TaskStatus = "queued" | "in_progress" | "completed" | "failed";

export interface Agent {
  id: AgentId;
  name: string;
  role: string;
  team: AgentTeam;
  description: string;
  status: AgentStatus;
  tasksCompleted: number;
  currentTaskId: string | null;
  color: string;
  icon: string;
}

export interface Signal {
  id: string;
  agentId: AgentId;
  type: SignalType;
  message: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface Task {
  id: string;
  agentId: AgentId | null;
  title: string;
  description: string;
  status: TaskStatus;
  priority: number;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
}

export const TEAM_LABELS: Record<AgentTeam, string> = {
  content:      "Content Team",
  dev:          "Dev Team",
  research:     "Research Team",
  business:     "Business Team",
  ops:          "Operations",
  growth:       "Growth Team",
  intelligence: "Intelligence Team",
  founders:     "Founders Team",
};

export const TEAM_ORDER: AgentTeam[] = [
  "content", "dev", "research", "business", "ops", "growth", "intelligence", "founders"
];
