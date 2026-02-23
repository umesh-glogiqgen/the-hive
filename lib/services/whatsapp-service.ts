/**
 * WhatsApp Service — direct messaging via go-whatsapp-web-multidevice
 * Docker: docker run -d -p 3001:3000 aldinokemal2104/go-whatsapp-web-multidevice:latest
 * Scan QR once at http://localhost:3001 — stays authenticated
 *
 * Env vars:
 *   WHATSAPP_API_URL=http://localhost:3001
 *   WHATSAPP_PHONE=628123456789          (your WhatsApp number, E.164 no +)
 *   WHATSAPP_GROUP_JID=                  (optional — group broadcast JID)
 *   WHATSAPP_WEBHOOK_SECRET=             (optional — validate inbound webhooks)
 */

export interface WhatsAppMessage {
  id: string;
  from: string;       // phone number or group JID
  fromName?: string;
  body: string;
  mediaUrl?: string;
  mediaType?: "image" | "video" | "audio" | "document";
  timestamp: number;
  isGroup: boolean;
}

// ── Outbound ──────────────────────────────────────────────────────────

/**
 * Send a text message to a specific phone number.
 * phone: "628123456789" (no +, no spaces)
 */
export async function sendWhatsAppMessage(phone: string, text: string): Promise<{ success: boolean; error?: string }> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  if (!apiUrl) return { success: false, error: "WHATSAPP_API_URL not set" };

  try {
    const res = await fetch(`${apiUrl}/send/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, message: text.slice(0, 4096) }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return { success: false, error: await res.text() };
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Send a message to a WhatsApp group.
 * groupJID: "120363000000000000@g.us" (get from WhatsApp group info)
 */
export async function sendWhatsAppGroupMessage(groupJID: string, text: string): Promise<{ success: boolean; error?: string }> {
  return sendWhatsAppMessage(groupJID, text);
}

/**
 * Send an image with caption.
 */
export async function sendWhatsAppImage(phone: string, imageUrl: string, caption?: string): Promise<{ success: boolean; error?: string }> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  if (!apiUrl) return { success: false, error: "WHATSAPP_API_URL not set" };

  try {
    const res = await fetch(`${apiUrl}/send/image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, image: imageUrl, caption: (caption || "").slice(0, 1024) }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) return { success: false, error: await res.text() };
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Send a video with caption.
 */
export async function sendWhatsAppVideo(phone: string, videoUrl: string, caption?: string): Promise<{ success: boolean; error?: string }> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  if (!apiUrl) return { success: false, error: "WHATSAPP_API_URL not set" };

  try {
    const res = await fetch(`${apiUrl}/send/video`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, video: videoUrl, caption: (caption || "").slice(0, 1024), compress: false }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) return { success: false, error: await res.text() };
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

// ── Inbound (webhook parsing) ─────────────────────────────────────────

/**
 * Parses the inbound webhook payload from go-whatsapp-web-multidevice.
 * Returns null if payload is invalid or from self.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseWhatsAppWebhook(payload: any): WhatsAppMessage | null {
  try {
    // go-whatsapp sends { Data: { Message: { Conversation: "..." }, Info: { RemoteJid, PushName, ... } } }
    const info = payload?.Data?.Info;
    const msg  = payload?.Data?.Message;

    if (!info || !msg) return null;

    const body = msg.Conversation || msg.ExtendedTextMessage?.Text || "";
    if (!body) return null;

    const from     = info.RemoteJid?.replace("@s.whatsapp.net", "").replace("@g.us", "") || "";
    const isGroup  = info.RemoteJid?.endsWith("@g.us") || false;
    const fromName = info.PushName || from;

    return {
      id:        info.Id || "",
      from,
      fromName,
      body,
      timestamp: info.Timestamp || Date.now(),
      isGroup,
    };
  } catch {
    return null;
  }
}

/**
 * Health check — is the WhatsApp API reachable and authenticated?
 */
export async function isWhatsAppConnected(): Promise<boolean> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  if (!apiUrl) return false;
  try {
    const res = await fetch(`${apiUrl}/app/devices`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return false;
    const data = await res.json();
    return Array.isArray(data?.results) && data.results.length > 0;
  } catch {
    return false;
  }
}
