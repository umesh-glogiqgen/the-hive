"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import type { Signal, AgentId, SignalType } from "@/lib/agents/types";

export function useRealtimeSignals() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch initial signals from Supabase
  useEffect(() => {
    async function fetchSignals() {
      const { data, error } = await supabase
        .from("signals")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30);

      if (!error && data) {
        setSignals(
          data.map((row) => ({
            id: row.id,
            agentId: row.agent_id as AgentId,
            type: row.type as SignalType,
            message: row.message,
            metadata: row.metadata ?? {},
            createdAt: row.created_at,
          }))
        );
      }
      setLoading(false);
    }

    fetchSignals();
  }, []);

  // Subscribe to new signals in real-time
  useEffect(() => {
    const channel = supabase
      .channel("signals-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "signals" },
        (payload) => {
          if (payload.new) {
            const newSignal: Signal = {
              id: payload.new.id,
              agentId: payload.new.agent_id as AgentId,
              type: payload.new.type as SignalType,
              message: payload.new.message,
              metadata: payload.new.metadata ?? {},
              createdAt: payload.new.created_at,
            };
            setSignals((prev) => [newSignal, ...prev].slice(0, 50));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { signals, loading };
}
