/**
 * POST /api/voice
 * Audio → text → agent → audio response
 *
 * Accepts: multipart/form-data with field "audio" (blob)
 *          OR application/json with field "audioBase64" + "mimeType"
 *
 * Returns: { text, agentId, response, audioBase64 | null }
 */

import { NextRequest, NextResponse } from "next/server";
import { transcribeAudio, synthesizeSpeech, processVoiceCommand } from "@/lib/services/voice-service";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let audioBuffer: Buffer;
    let mimeType = "audio/webm";

    if (contentType.includes("multipart/form-data")) {
      // Browser MediaRecorder sends multipart
      const formData = await req.formData();
      const audioFile = formData.get("audio") as File | null;
      if (!audioFile) {
        return NextResponse.json({ error: "No audio field in form data" }, { status: 400 });
      }
      mimeType = audioFile.type || "audio/webm";
      const arrayBuffer = await audioFile.arrayBuffer();
      audioBuffer = Buffer.from(arrayBuffer);
    } else {
      // JSON with base64 audio
      const body = await req.json().catch(() => ({}));
      if (!body.audioBase64) {
        return NextResponse.json({ error: "audioBase64 or audio file required" }, { status: 400 });
      }
      audioBuffer = Buffer.from(body.audioBase64, "base64");
      mimeType = body.mimeType || "audio/webm";
    }

    if (audioBuffer.length < 100) {
      return NextResponse.json({ error: "Audio too short" }, { status: 400 });
    }

    // Full pipeline: transcribe → route → respond → TTS
    const result = await processVoiceCommand(audioBuffer, mimeType);

    return NextResponse.json({
      text: result.text,
      agentId: result.agentId,
      response: result.response,
      audioBase64: result.audioBuffer ? result.audioBuffer.toString("base64") : null,
      audioMime: result.audioBuffer ? "audio/mpeg" : null,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[/api/voice] error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// ── GET: health check ─────────────────────────────────────────────────────────
export async function GET() {
  return NextResponse.json({
    status: "ready",
    stt: process.env.GROQ_API_KEY ? "groq-whisper" : process.env.GEMINI_API_KEY ? "gemini" : "none",
    tts: process.env.ELEVENLABS_API_KEY ? "elevenlabs" : "none",
    usage: "POST /api/voice with multipart audio or { audioBase64, mimeType }",
  });
}
