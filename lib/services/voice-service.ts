/**
 * VOICE SERVICE — Moonshine STT + ElevenLabs/OpenVoice TTS
 *
 * STT: Uses Groq Whisper API (free tier, fast) as primary
 *      Falls back to Web Speech API hint for client-side
 *      Local moonshine-onnx can replace Groq when running on laptop
 *
 * TTS: Uses ElevenLabs free tier OR Groq TTS
 *      Falls back to plain text if no TTS key
 *
 * Exports:
 *   transcribeAudio(buffer, mimeType) → string
 *   synthesizeSpeech(text) → Buffer | null
 *   processVoiceCommand(audioBuffer) → { text, response, audioBuffer }
 */

import { routeTask, askAgent } from "./ai-service";

// ── STT: Groq Whisper (fastest, free) ────────────────────────────────────────
export async function transcribeAudio(
  audioBuffer: Buffer,
  mimeType: string = "audio/webm"
): Promise<string> {
  const GROQ_KEY = process.env.GROQ_API_KEY;

  if (GROQ_KEY) {
    try {
      const formData = new FormData();
      const blob = new Blob([audioBuffer as unknown as BlobPart], { type: mimeType });
      formData.append("file", blob, "audio.webm");
      formData.append("model", "whisper-large-v3-turbo");
      formData.append("response_format", "json");
      formData.append("language", "en");

      const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
        method: "POST",
        headers: { Authorization: `Bearer ${GROQ_KEY}` },
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        return data.text?.trim() ?? "";
      }
      console.warn("[voice] Groq Whisper failed:", res.status);
    } catch (e) {
      console.warn("[voice] Groq Whisper error:", e);
    }
  }

  // Fallback: Gemini audio understanding
  const GEMINI_KEY = process.env.GEMINI_API_KEY;
  if (GEMINI_KEY) {
    try {
      const base64 = audioBuffer.toString("base64");
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: "Transcribe this audio exactly. Return only the transcribed text, nothing else." },
                { inline_data: { mime_type: mimeType, data: base64 } },
              ],
            }],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
      }
    } catch (e) {
      console.warn("[voice] Gemini transcription error:", e);
    }
  }

  return "";
}

// ── TTS: ElevenLabs free tier OR Groq TTS ───────────────────────────────────
export async function synthesizeSpeech(text: string): Promise<Buffer | null> {
  const truncated = text.slice(0, 500); // keep it short for voice

  // ElevenLabs (free tier: 10k chars/month)
  const EL_KEY = process.env.ELEVENLABS_API_KEY;
  if (EL_KEY) {
    try {
      const res = await fetch("https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM", {
        method: "POST",
        headers: {
          "xi-api-key": EL_KEY,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: truncated,
          model_id: "eleven_turbo_v2_5",
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        return Buffer.from(buf);
      }
    } catch (e) {
      console.warn("[voice] ElevenLabs TTS error:", e);
    }
  }

  // No TTS available — caller handles text-only response
  return null;
}

// ── Full voice command pipeline ──────────────────────────────────────────────
export interface VoiceResult {
  text: string;         // what Kevin said
  agentId: string;      // which agent handled it
  response: string;     // agent's text response
  audioBuffer: Buffer | null; // agent's voice response (null if TTS unavailable)
}

export async function processVoiceCommand(
  audioBuffer: Buffer,
  mimeType: string = "audio/webm"
): Promise<VoiceResult> {
  // 1. Transcribe
  const text = await transcribeAudio(audioBuffer, mimeType);
  if (!text) {
    return {
      text: "",
      agentId: "hivemind",
      response: "Sorry, I couldn't hear that clearly. Please try again.",
      audioBuffer: await synthesizeSpeech("Sorry, I couldn't hear that clearly. Please try again."),
    };
  }

  // 2. Route to best agent
  const agentId = await routeTask(text);

  // 3. Get agent response
  const response = await askAgent(
    agentId as any,
    text,
    `Voice command from Kevin: "${text}"\n\nRespond concisely (2-3 sentences max) since this will be spoken aloud. Be direct and actionable.`
  );

  // 4. Synthesize speech
  const audio = await synthesizeSpeech(response);

  return { text, agentId, response, audioBuffer: audio };
}
