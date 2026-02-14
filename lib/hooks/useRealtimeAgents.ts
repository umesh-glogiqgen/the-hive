"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { AGENTS } from "@/lib/agents/definitions";
import type { Agent, AgentId, AgentStatus } from "@/lib/agents/types";

export function useRealtimeAgents() {
  const [agents, setAgents] = useState<Agent[]>(AGENTS);
  const [loading, setLoading] = useState(true);

  // Fetch initial agents from Supabase
  useEffect(() => {
    async function fetchAgents() {
      const { data, error } = await supabase
        .from("agents")
        .select("*")
        .order("id");

      if (!error && data && data.length > 0) {
        setAgents(
          data.map((row) => ({
            id: row.id as AgentId,
            name: row.name,
            role: row.role,
            team: row.team,
            description: row.description,
            status: row.status as AgentStatus,
            tasksCompleted: row.tasks_completed,
            currentTaskId: row.current_task_id,
            color: row.color,
            icon: row.icon,
          }))
        );
      }
      setLoading(false);
    }

    fetchAgents();
  }, []);

  // Subscribe to real-time changes
  useEffect(() => {
    const channel = supabase
      .channel("agents-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "agents" },
        (payload) => {
          if (payload.eventType === "UPDATE" && payload.new) {
            const updated = payload.new;
            setAgents((prev) =>
              prev.map((agent) =>
                agent.id === updated.id
                  ? {
                      ...agent,
                      status: updated.status as AgentStatus,
                      tasksCompleted: updated.tasks_completed,
                      currentTaskId: updated.current_task_id,
                    }
                  : agent
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { agents, loading };
}
