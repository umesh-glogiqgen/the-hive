"use client";

import { useState, useCallback } from "react";
import { Mic, MicOff } from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SpeechRecognitionConstructor = new () => any;

interface VoiceButtonProps {
  onTranscript: (text: string) => void;
}

export function VoiceButton({ onTranscript }: VoiceButtonProps) {
  const [isListening, setIsListening] = useState(false);

  const toggleListening = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    const SpeechRecognition: SpeechRecognitionConstructor | undefined =
      win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser. Try Chrome.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => setIsListening(true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript: string = event.results[0][0].transcript;
      onTranscript(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  }, [isListening, onTranscript]);

  return (
    <button
      onClick={toggleListening}
      className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
        isListening
          ? "bg-red-500/20 text-red-400 animate-pulse"
          : "bg-white/5 text-[var(--color-hive-muted)] hover:text-white hover:bg-white/10"
      }`}
      title={isListening ? "Stop listening" : "Speak a task"}
    >
      {isListening ? <MicOff size={18} /> : <Mic size={18} />}
    </button>
  );
}
