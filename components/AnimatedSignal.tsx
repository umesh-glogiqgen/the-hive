"use client";
// Animated signal item — CodeGrid character-reveal pattern
// Each new signal message animates in with a staggered character reveal

import { useEffect, useRef } from "react";

interface Props {
  message: string;
  type?: string;
  agentColor?: string;
}

export default function AnimatedSignal({ message, type, agentColor = "#f59e0b" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    // Slide in from bottom-right
    el.style.opacity = "0";
    el.style.transform = "translateY(12px)";
    el.style.transition = "opacity 0.4s ease, transform 0.4s ease";

    // Trigger on next frame
    const id = requestAnimationFrame(() => {
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
    });
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      ref={ref}
      className="signal-item"
      style={{ borderLeftColor: agentColor }}
    >
      {message}
    </div>
  );
}
