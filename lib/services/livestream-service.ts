/**
 * Livestream Service — Restreamer Integration
 * datarhei/restreamer: self-hosted live streaming to YouTube/Twitch/RTMP
 *
 * Docker: docker-compose -f docker-compose.integrations.yml up -d restreamer
 * UI: http://localhost:8082 (configure RTMP keys here)
 * RTMP input: rtmp://localhost:1935/live/hive
 *
 * Env vars:
 *   RESTREAMER_URL=http://localhost:8082
 *   RESTREAMER_USERNAME=admin
 *   RESTREAMER_PASSWORD=your_password
 *   YOUTUBE_RTMP_KEY=xxxx-xxxx-xxxx
 *   TWITCH_RTMP_KEY=live_xxxx
 */

export interface LivestreamPlatform {
  name:    "youtube" | "twitch" | "twitter" | "facebook" | "custom";
  rtmpKey: string;
  enabled: boolean;
}

export interface StreamSession {
  id:          string;
  title:       string;
  status:      "starting" | "live" | "stopped" | "error";
  rtmpInputUrl: string;
  watchUrls:   Record<string, string>; // { youtube: "...", twitch: "..." }
  viewerCount: number;
  startedAt:   string;
}

export interface StreamStats {
  isLive:      boolean;
  viewerCount: number;
  duration:    number; // seconds
  bitrate:     number; // kbps
  fps:         number;
}

// Restreamer RTMP URLs by platform
const RTMP_DESTINATIONS: Record<string, string> = {
  youtube:  "rtmp://a.rtmp.youtube.com/live2/",
  twitch:   "rtmp://live.twitch.tv/app/",
  twitter:  "rtmps://ingest.pscp.tv:443/x/",
  facebook: "rtmps://live-api-s.facebook.com:443/rtmp/",
};

let authToken: string | null = null;

async function getAuthToken(): Promise<string | null> {
  const baseUrl  = process.env.RESTREAMER_URL;
  const username = process.env.RESTREAMER_USERNAME || "admin";
  const password = process.env.RESTREAMER_PASSWORD || "";

  if (!baseUrl) return null;
  if (authToken) return authToken;

  try {
    const res = await fetch(`${baseUrl}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    authToken = data.access_token || data.token || null;
    return authToken;
  } catch {
    return null;
  }
}

/**
 * Start a live stream to multiple platforms.
 * Returns RTMP input URL + watch URLs for each platform.
 */
export async function startHiveLivestream(
  title: string,
  platforms: Array<"youtube" | "twitch" | "twitter" | "facebook"> = ["youtube"],
): Promise<{ streamId: string; rtmpInputUrl: string; watchUrls: Record<string, string> } | null> {
  const baseUrl = process.env.RESTREAMER_URL;
  if (!baseUrl) return null;

  const token = await getAuthToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    // Create a process in Restreamer for each platform
    const watchUrls: Record<string, string> = {};
    const streamId = `hive-${Date.now()}`;

    for (const platform of platforms) {
      const rtmpKey = process.env[`${platform.toUpperCase()}_RTMP_KEY`];
      if (!rtmpKey) continue;

      const destination = `${RTMP_DESTINATIONS[platform]}${rtmpKey}`;

      await fetch(`${baseUrl}/api/v3/process`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          id:   `${streamId}-${platform}`,
          type: "ffmpeg",
          reference: streamId,
          input: [{
            id:      "input_0",
            address: `{rtmp,name=${streamId}}/{memfs}`,
          }],
          output: [{
            id:      `output_${platform}`,
            address: destination,
            options: ["-c", "copy", "-f", "flv"],
          }],
        }),
        signal: AbortSignal.timeout(10000),
      });

      // Build watch URL
      if (platform === "youtube") {
        watchUrls.youtube = `https://youtube.com/watch?v=LIVE`; // user gets actual URL after starting
      } else if (platform === "twitch") {
        watchUrls.twitch = `https://twitch.tv/${process.env.TWITCH_CHANNEL || "thehiveai"}`;
      }
    }

    const rtmpInputUrl = `rtmp://${new URL(baseUrl).hostname}:1935/live/${streamId}`;

    return { streamId, rtmpInputUrl, watchUrls };
  } catch {
    return null;
  }
}

/**
 * Stop an active stream.
 */
export async function stopStream(streamId: string): Promise<boolean> {
  const baseUrl = process.env.RESTREAMER_URL;
  if (!baseUrl) return false;

  const token = await getAuthToken();
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    const res = await fetch(`${baseUrl}/api/v3/process/${streamId}`, {
      method: "DELETE",
      headers,
      signal: AbortSignal.timeout(5000),
    });
    authToken = null; // reset after operations
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Get current stream stats (viewer count, bitrate, fps).
 */
export async function getStreamStatus(streamId: string): Promise<StreamStats | null> {
  const baseUrl = process.env.RESTREAMER_URL;
  if (!baseUrl) return null;

  const token = await getAuthToken();
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    const res = await fetch(`${baseUrl}/api/v3/process/${streamId}`, {
      headers,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = await res.json();

    return {
      isLive:      data.state?.exec === "running",
      viewerCount: data.metadata?.viewers || 0,
      duration:    data.runtime?.uptime || 0,
      bitrate:     data.state?.progress?.bitrate || 0,
      fps:         data.state?.progress?.fps || 0,
    };
  } catch {
    return null;
  }
}

/**
 * Health check — is Restreamer running?
 */
export async function isRestreamerRunning(): Promise<boolean> {
  const baseUrl = process.env.RESTREAMER_URL;
  if (!baseUrl) return false;
  try {
    const res = await fetch(`${baseUrl}/api`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}
