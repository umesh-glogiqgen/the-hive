/**
 * OSINT Service — Phantom agent intelligence gathering
 * Integrates: sherlock (300+ networks), GHunt (Google), spiderfoot (200+ modules)
 *
 * Requires a Python Flask wrapper (user creates once):
 *   _repos/osint-api/server.py
 *   POST /sherlock { username } → runs sherlock CLI
 *   POST /ghunt    { email }    → runs GHunt
 *   GET  /health                → { status: "ok" }
 *
 * Env vars:
 *   OSINT_API_URL=http://localhost:9001
 *   OSINT_ENABLED=true
 */

export interface OsintPlatformResult {
  name:     string;
  url:      string;
  found:    boolean;
  category?: string;
}

export interface OsintReport {
  target:       string;
  targetType:   "username" | "email" | "domain" | "full";
  tool:         string;
  totalFound:   number;
  totalChecked: number;
  platforms:    OsintPlatformResult[];
  fullReport:   Record<string, unknown>;
}

/**
 * Look up a username across 300+ social networks using Sherlock.
 */
export async function lookupUsername(username: string): Promise<OsintReport | null> {
  const apiUrl  = process.env.OSINT_API_URL;
  const enabled = process.env.OSINT_ENABLED === "true";

  if (!enabled || !apiUrl) return null;

  try {
    const res = await fetch(`${apiUrl}/sherlock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.trim() }),
      signal: AbortSignal.timeout(120000), // Sherlock checks 300+ sites — takes time
    });

    if (!res.ok) return null;

    const data = await res.json();

    // Parse sherlock output: { found: [{ name, url }], not_found: [...], total: N }
    const found: OsintPlatformResult[] = (data.found || []).map((p: { name: string; url: string; category?: string }) => ({
      name:     p.name,
      url:      p.url,
      found:    true,
      category: p.category,
    }));

    const notFound: OsintPlatformResult[] = (data.not_found || []).map((p: { name: string } | string) => ({
      name:  typeof p === "string" ? p : p.name,
      url:   "",
      found: false,
    }));

    return {
      target:       username,
      targetType:   "username",
      tool:         "sherlock",
      totalFound:   found.length,
      totalChecked: found.length + notFound.length,
      platforms:    [...found, ...notFound],
      fullReport:   data,
    };
  } catch {
    return null;
  }
}

/**
 * Look up a Google account (email) using GHunt.
 * Returns profile info, location, linked apps, etc.
 */
export async function lookupGoogleAccount(email: string): Promise<OsintReport | null> {
  const apiUrl  = process.env.OSINT_API_URL;
  const enabled = process.env.OSINT_ENABLED === "true";

  if (!enabled || !apiUrl) return null;

  try {
    const res = await fetch(`${apiUrl}/ghunt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
      signal: AbortSignal.timeout(60000),
    });

    if (!res.ok) return null;
    const data = await res.json();

    const platforms: OsintPlatformResult[] = [];
    if (data.profile_found) {
      if (data.name)   platforms.push({ name: "Google Profile", url: `https://plus.google.com/${data.gaia_id}`, found: true });
      if (data.photo)  platforms.push({ name: "Google Photo",   url: data.photo, found: true });
      if (data.maps)   platforms.push({ name: "Google Maps",    url: `https://www.google.com/maps/contrib/${data.gaia_id}`, found: true });
    }

    return {
      target:       email,
      targetType:   "email",
      tool:         "ghunt",
      totalFound:   platforms.length,
      totalChecked: platforms.length,
      platforms,
      fullReport:   data,
    };
  } catch {
    return null;
  }
}

/**
 * Full OSINT profile scan using spiderfoot (200+ modules).
 * Most comprehensive — covers domains, IPs, emails, usernames.
 */
export async function fullProfileScan(target: string): Promise<OsintReport | null> {
  const apiUrl  = process.env.OSINT_API_URL;
  const enabled = process.env.OSINT_ENABLED === "true";

  if (!enabled || !apiUrl) return null;

  try {
    const res = await fetch(`${apiUrl}/spiderfoot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: target.trim() }),
      signal: AbortSignal.timeout(300000), // spiderfoot can take 5+ min
    });

    if (!res.ok) return null;
    const data = await res.json();

    const platforms: OsintPlatformResult[] = (data.findings || []).map((f: { type: string; value: string; source?: string }) => ({
      name:  f.type,
      url:   f.value,
      found: true,
      category: f.source,
    }));

    return {
      target,
      targetType:   "full",
      tool:         "spiderfoot",
      totalFound:   platforms.length,
      totalChecked: data.modules_used || 0,
      platforms,
      fullReport:   data,
    };
  } catch {
    return null;
  }
}

/**
 * Health check — is the OSINT API running?
 */
export async function isOsintRunning(): Promise<boolean> {
  const apiUrl = process.env.OSINT_API_URL;
  if (!apiUrl) return false;
  try {
    const res = await fetch(`${apiUrl}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Format an OSINT report as readable markdown for task output.
 */
export function formatOsintReport(report: OsintReport): string {
  const found = report.platforms.filter(p => p.found);
  const lines = [
    `# OSINT Report: ${report.target}`,
    `**Tool:** ${report.tool} | **Found:** ${report.totalFound}/${report.totalChecked} platforms`,
    "",
    "## Platforms Found",
    ...found.map(p => `- **${p.name}**${p.category ? ` (${p.category})` : ""}: ${p.url}`),
  ];
  if (found.length === 0) lines.push("- No platforms found for this target.");
  return lines.join("\n");
}
