/**
 * OpenClaw Service — Personal AI Assistant Gateway
 *
 * OpenClaw is the original TypeScript personal AI assistant.
 * It runs locally at ws://localhost:18789 and connects to:
 * Telegram, WhatsApp, Discord, Slack, Signal, iMessage, Teams, Matrix, etc.
 *
 * HOW IT WORKS:
 *   The Hive → sends a message to OpenClaw gateway via WebSocket
 *   OpenClaw → routes to the right session/channel → executes with tools
 *   OpenClaw → sends response back to Telegram/Discord/etc.
 *
 * INSTALL (one-time, run in terminal):
 *   npm install -g openclaw@latest
 *   openclaw onboard --install-daemon
 *
 * START:
 *   openclaw start   (gateway runs at ws://localhost:18789)
 *   openclaw chat    (start a session)
 *
 * Env: OPENCLAW_WS_URL=ws://localhost:18789  (optional)
 *      OPENCLAW_SESSION=default              (optional, which session to send to)
 *
 * NOTE: Only works when The Hive runs locally (localhost:3000).
 * For Vercel production: expose OpenClaw via Tailscale or cloudflared tunnel,
 * then set OPENCLAW_WS_URL=wss://your-tunnel.trycloudflare.com
 */

const OPENCLAW_WS  = process.env.OPENCLAW_WS_URL  || "ws://localhost:18789";
const OPENCLAW_HTTP = OPENCLAW_WS.replace("ws://", "http://").replace("wss://", "https://");
const SESSION_ID   = process.env.OPENCLAW_SESSION  || "default";

export interface OpenClawMessage {
  type: "message" | "ping" | "sessions_send";
  session?: string;
  content?: string;
  text?: string;
}

export interface OpenClawResponse {
  type: string;
  content?: string;
  text?: string;
  session?: string;
}

// ── Check if OpenClaw gateway is up ──────────────────────────────────────────
export async function isOpenClawRunning(): Promise<boolean> {
  try {
    // Try HTTP health endpoint first
    const res = await fetch(`${OPENCLAW_HTTP}/health`, {
      signal: AbortSignal.timeout(2000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ── Send a message to OpenClaw via WebSocket ─────────────────────────────────
// Returns the response text, or null if OpenClaw is not running
export async function sendToOpenClaw(
  message: string,
  sessionId: string = SESSION_ID,
  timeoutMs = 30000
): Promise<string | null> {
  if (typeof WebSocket === "undefined") {
    // Node.js: use ws package if available
    try {
      const { default: WS } = await import("ws" as string);
      return await sendViaNodeWS(WS, message, sessionId, timeoutMs);
    } catch {
      console.log("[openclaw] ws package not installed. Run: npm install ws");
      return null;
    }
  }

  // Browser WebSocket
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), timeoutMs);
    try {
      const ws = new WebSocket(OPENCLAW_WS);
      ws.onopen = () => {
        ws.send(JSON.stringify({
          type: "sessions_send",
          session: sessionId,
          text: message,
        }));
      };
      ws.onmessage = (event) => {
        try {
          const data: OpenClawResponse = JSON.parse(event.data);
          if (data.content || data.text) {
            clearTimeout(timer);
            ws.close();
            resolve(data.content || data.text || null);
          }
        } catch {}
      };
      ws.onerror = () => { clearTimeout(timer); resolve(null); };
      ws.onclose = () => { clearTimeout(timer); };
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

// Node.js WebSocket implementation
async function sendViaNodeWS(
  WS: typeof import("ws").default,
  message: string,
  sessionId: string,
  timeoutMs: number
): Promise<string | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      ws.close();
      resolve(null);
    }, timeoutMs);

    const ws = new WS(OPENCLAW_WS);

    ws.on("open", () => {
      ws.send(JSON.stringify({
        type: "sessions_send",
        session: sessionId,
        text: message,
      }));
    });

    ws.on("message", (raw: Buffer) => {
      try {
        const data: OpenClawResponse = JSON.parse(raw.toString());
        if (data.content || data.text) {
          clearTimeout(timer);
          ws.close();
          resolve(data.content || data.text || null);
        }
      } catch {}
    });

    ws.on("error", () => { clearTimeout(timer); resolve(null); });
  });
}

// ── Ask OpenClaw to do something with a specific tool ────────────────────────
export async function openClawDo(task: string): Promise<string | null> {
  if (!(await isOpenClawRunning())) {
    console.log("[openclaw] Not running. Install: npm install -g openclaw@latest && openclaw onboard");
    return null;
  }
  return sendToOpenClaw(task);
}

// ── Common tasks The Hive delegates to OpenClaw ───────────────────────────────

// Scout delegates web browsing to OpenClaw (it has browser tools built in)
export async function openClawBrowse(url: string, task: string): Promise<string | null> {
  return openClawDo(`Browse ${url} and ${task}. Return key findings.`);
}

// Hunter delegates WhatsApp/LinkedIn outreach to OpenClaw
export async function openClawOutreach(
  platform: "whatsapp" | "telegram" | "discord",
  contact: string,
  message: string
): Promise<string | null> {
  return openClawDo(
    `Send this message to ${contact} on ${platform}: "${message}"`
  );
}

// Buzz delegates social posting to OpenClaw (it handles Discord, Slack etc)
export async function openClawPost(
  platform: string,
  content: string
): Promise<string | null> {
  return openClawDo(`Post this content to ${platform}: "${content}"`);
}

// List all active OpenClaw sessions
export async function getOpenClawSessions(): Promise<string[] | null> {
  const result = await openClawDo("List all active sessions");
  return result ? [result] : null;
}
