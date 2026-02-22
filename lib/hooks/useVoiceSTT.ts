/**
 * useVoiceSTT — Speech-to-Text hook
 * Uses browser's built-in Web Speech API (no API key, works in Chrome/Edge/Safari)
 * Falls back gracefully if not supported.
 *
 * Adapted from voice-chat repo patterns.
 * Zero dependencies — pure browser APIs.
 */

"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface UseVoiceSTTOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  silenceTimeoutMs?: number;   // auto-stop after silence (default 2000ms)
  onTranscript?: (text: string, isFinal: boolean) => void;
  onSilence?: (finalText: string) => void;  // called after silence timeout
}

interface UseVoiceSTTReturn {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  error: string | null;
}

export function useVoiceSTT({
  language = "en-US",
  continuous = true,
  interimResults = true,
  silenceTimeoutMs = 2000,
  onTranscript,
  onSilence,
}: UseVoiceSTTOptions = {}): UseVoiceSTTReturn {
  const [isListening, setIsListening]       = useState(false);
  const [transcript, setTranscript]         = useState("");
  const [interimTranscript, setInterim]     = useState("");
  const [error, setError]                   = useState<string | null>(null);
  const [isSupported, setIsSupported]       = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef  = useRef<any>(null);
  const silenceTimer    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finalTextRef    = useRef("");

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);
  }, []);

  const resetSilenceTimer = useCallback((currentFinal: string) => {
    if (silenceTimer.current) clearTimeout(silenceTimer.current);
    if (silenceTimeoutMs > 0 && currentFinal.trim()) {
      silenceTimer.current = setTimeout(() => {
        onSilence?.(currentFinal.trim());
      }, silenceTimeoutMs);
    }
  }, [silenceTimeoutMs, onSilence]);

  const startListening = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition not supported in this browser. Use Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang            = language;
    recognition.continuous      = continuous;
    recognition.interimResults  = interimResults;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interim = "";
      let final   = finalTextRef.current;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + " ";
          onTranscript?.(result[0].transcript, true);
        } else {
          interim += result[0].transcript;
          onTranscript?.(result[0].transcript, false);
        }
      }

      finalTextRef.current = final;
      setTranscript(final.trim());
      setInterim(interim);
      resetSilenceTimer(final);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      if (event.error === "no-speech") return; // ignore no-speech, just keep listening
      setError(`Speech error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterim("");
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [language, continuous, interimResults, onTranscript, resetSilenceTimer]);

  const stopListening = useCallback(() => {
    if (silenceTimer.current) clearTimeout(silenceTimer.current);
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsListening(false);
    setInterim("");
  }, []);

  const resetTranscript = useCallback(() => {
    finalTextRef.current = "";
    setTranscript("");
    setInterim("");
  }, []);

  useEffect(() => {
    return () => {
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      recognitionRef.current?.stop();
    };
  }, []);

  return { isListening, transcript, interimTranscript, isSupported, startListening, stopListening, resetTranscript, error };
}
