/**
 * useVoiceTTS — Text-to-Speech hook
 * Uses browser's built-in Web Speech API (no API key, works everywhere)
 * Zero cost, zero dependencies.
 */

"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface UseVoiceTTSOptions {
  rate?: number;    // 0.1 – 10 (default 1)
  pitch?: number;   // 0 – 2 (default 1)
  volume?: number;  // 0 – 1 (default 1)
  lang?: string;
  voiceName?: string;  // prefer a specific voice (partial match)
}

interface UseVoiceTTSReturn {
  speak: (text: string) => void;
  stop: () => void;
  isSpeaking: boolean;
  isSupported: boolean;
  voices: SpeechSynthesisVoice[];
}

export function useVoiceTTS({
  rate    = 1,
  pitch   = 1,
  volume  = 1,
  lang    = "en-US",
  voiceName,
}: UseVoiceTTSOptions = {}): UseVoiceTTSReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setIsSupported(!!window.speechSynthesis);

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) setVoices(available);
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, []);

  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) return;

    // Cancel any current speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate   = rate;
    utterance.pitch  = pitch;
    utterance.volume = volume;
    utterance.lang   = lang;

    // Pick best voice
    const available = window.speechSynthesis.getVoices();
    if (voiceName) {
      const match = available.find(v => v.name.toLowerCase().includes(voiceName.toLowerCase()));
      if (match) utterance.voice = match;
    } else {
      // Prefer a natural English voice
      const naturalVoices = ["Google US English", "Microsoft David", "Samantha", "Daniel"];
      for (const name of naturalVoices) {
        const v = available.find(v => v.name.includes(name));
        if (v) { utterance.voice = v; break; }
      }
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend   = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [rate, pitch, volume, lang, voiceName]);

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => { window.speechSynthesis?.cancel(); };
  }, []);

  return { speak, stop, isSpeaking, isSupported, voices };
}
