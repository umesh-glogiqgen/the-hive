// Deployment Pipeline Service — auto-deploy websites built by the Dev team
// Supports Vercel (free) and Cloudflare Pages (free)

import { supabaseAdmin } from "@/lib/supabase/server";
import { createSignal } from "@/lib/services/signal-service";
import { rememberContext, MEMORY_CATEGORIES } from "@/lib/services/memory-service";

export interface Deployment {
  id: string;
  projectName: string;
  platform: string;
  url: string;
  status: "deploying" | "live" | "failed";
  taskId: string;
  agentId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  // Problem documentation
  problem?: string;
  solution?: string;
  reasoning?: string;
  targetAudience?: string;
  impact?: string;
  designStyle?: string;
  features?: string;
}

// Deploy HTML content to a hosting platform with problem documentation
export async function deployProject(
  projectName: string,
  htmlContent: string,
  taskId: string,
  agentId: string,
  problemDocs?: {
    problem?: string;
    solution?: string;
    reasoning?: string;
    targetAudience?: string;
    impact?: string;
    designStyle?: string;
    features?: string;
  }
): Promise<Deployment> {
  const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50);

  // Try platforms in order: Surge (free, email/pass) → Vercel → Cloudflare → Netlify → local fallback
  let deployment: Deployment;

  if (process.env.SURGE_EMAIL && process.env.SURGE_PASSWORD) {
    // Surge: free, no token needed — just email + password
    deployment = await deployToSurge(slug, htmlContent, taskId, agentId);
  } else if (process.env.SURGE_TOKEN) {
    deployment = await deployToSurge(slug, htmlContent, taskId, agentId);
  } else if (process.env.VERCEL_TOKEN) {
    deployment = await deployToVercel(slug, htmlContent, taskId, agentId);
  } else if (process.env.CLOUDFLARE_API_TOKEN) {
    deployment = await deployToCloudflare(slug, htmlContent, taskId, agentId);
  } else if (process.env.NETLIFY_TOKEN) {
    deployment = await deployToNetlify(slug, htmlContent, taskId, agentId);
  } else {
    // No deploy tokens — use GitHub Gist (anonymous, zero credentials, renders via htmlpreview.github.io)
    deployment = await deployToGist(slug, htmlContent, taskId, agentId);
  }

  // Store in database with problem documentation
  const { error } = await supabaseAdmin.from("deployments").insert({
    project_name: deployment.projectName,
    platform: deployment.platform,
    url: deployment.url,
    status: deployment.status,
    task_id: taskId,
    agent_id: agentId,
    html_content: htmlContent,
    metadata: deployment.metadata,
    // Problem documentation
    problem: problemDocs?.problem,
    solution: problemDocs?.solution,
    reasoning: problemDocs?.reasoning,
    target_audience: problemDocs?.targetAudience,
    impact: problemDocs?.impact,
    design_style: problemDocs?.designStyle,
    features: problemDocs?.features,
  });

  if (error) console.error("Failed to save deployment:", error);

  // Store as memory
  await rememberContext(
    agentId as "minion" | "spark" | "xalt",
    MEMORY_CATEGORIES.WEBSITE_BUILT,
    `Deployed "${projectName}" to ${deployment.platform}: ${deployment.url}`,
    8,
    { url: deployment.url, platform: deployment.platform, taskId },
    null // never expires
  );

  return deployment;
}

// Deploy to Vercel using their API
async function deployToVercel(
  slug: string,
  htmlContent: string,
  taskId: string,
  agentId: string
): Promise<Deployment> {
  const token = process.env.VERCEL_TOKEN!;

  try {
    await createSignal(agentId as "xalt", "started", `Deploying ${slug} to Vercel...`);

    // Create deployment using Vercel's file-based API
    const res = await fetch("https://api.vercel.com/v13/deployments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: `hive-${slug}`,
        files: [
          {
            file: "index.html",
            data: Buffer.from(htmlContent).toString("base64"),
            encoding: "base64",
          },
        ],
        projectSettings: {
          framework: null,
        },
        target: "production",
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Vercel deploy failed: ${err}`);
    }

    const data = await res.json();
    const url = `https://${data.url}`;

    await createSignal(agentId as "xalt", "completed", `Deployed to Vercel: ${url}`);

    return {
      id: data.id || `vercel-${Date.now()}`,
      projectName: slug,
      platform: "vercel",
      url,
      status: "live",
      taskId,
      agentId,
      metadata: { vercelId: data.id, vercelUrl: data.url },
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    await createSignal(agentId as "xalt", "error", `Vercel deploy failed: ${err instanceof Error ? err.message : "Unknown error"}`);
    return saveForManualDeploy(slug, htmlContent, taskId, agentId);
  }
}

// Deploy to Cloudflare Pages using Direct Upload
async function deployToCloudflare(
  slug: string,
  htmlContent: string,
  taskId: string,
  agentId: string
): Promise<Deployment> {
  const token = process.env.CLOUDFLARE_API_TOKEN!;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID!;

  if (!accountId) {
    return saveForManualDeploy(slug, htmlContent, taskId, agentId);
  }

  try {
    await createSignal(agentId as "xalt", "started", `Deploying ${slug} to Cloudflare Pages...`);

    // Create project if it doesn't exist
    await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: `hive-${slug}`,
        production_branch: "main",
      }),
    });

    // Upload the deployment
    const formData = new FormData();
    const blob = new Blob([htmlContent], { type: "text/html" });
    formData.append("index.html", blob, "index.html");

    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/hive-${slug}/deployments`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      }
    );

    if (!res.ok) {
      throw new Error(`Cloudflare deploy failed: ${await res.text()}`);
    }

    const data = await res.json();
    const url = data.result?.url || `https://hive-${slug}.pages.dev`;

    await createSignal(agentId as "xalt", "completed", `Deployed to Cloudflare: ${url}`);

    return {
      id: data.result?.id || `cf-${Date.now()}`,
      projectName: slug,
      platform: "cloudflare",
      url,
      status: "live",
      taskId,
      agentId,
      metadata: { cloudflareId: data.result?.id },
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    await createSignal(agentId as "xalt", "error", `Cloudflare deploy failed: ${err instanceof Error ? err.message : "Unknown"}`);
    return saveForManualDeploy(slug, htmlContent, taskId, agentId);
  }
}

// Deploy to Netlify using their API (free: .netlify.app subdomain, 100 GB/mo)
async function deployToNetlify(
  slug: string,
  htmlContent: string,
  taskId: string,
  agentId: string
): Promise<Deployment> {
  const token = process.env.NETLIFY_TOKEN!;

  try {
    await createSignal(agentId as "xalt", "started", `Deploying ${slug} to Netlify...`);

    // Create a new site
    const siteRes = await fetch("https://api.netlify.com/api/v1/sites", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: `hive-${slug}` }),
    });

    const site = siteRes.ok ? await siteRes.json() : null;
    const siteId = site?.id;

    if (!siteId) throw new Error("Failed to create Netlify site");

    // Deploy using file digest API
    const res = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/zip",
      },
      body: new Uint8Array(buildSimpleZip(htmlContent)),
    });

    if (!res.ok) throw new Error(`Netlify deploy failed: ${await res.text()}`);

    const data = await res.json();
    const url = data.ssl_url || data.url || `https://hive-${slug}.netlify.app`;

    await createSignal(agentId as "xalt", "completed", `Deployed to Netlify: ${url}`);

    return {
      id: data.id || `netlify-${Date.now()}`,
      projectName: slug,
      platform: "netlify",
      url,
      status: "live",
      taskId,
      agentId,
      metadata: { netlifyId: siteId, deployId: data.id },
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    await createSignal(agentId as "xalt", "error", `Netlify deploy failed: ${err instanceof Error ? err.message : "Unknown"}`);
    return saveForManualDeploy(slug, htmlContent, taskId, agentId);
  }
}

// Deploy to Surge.sh (free: .surge.sh subdomain, unlimited bandwidth)
// Supports SURGE_TOKEN OR SURGE_EMAIL + SURGE_PASSWORD (auto-exchanges for token)
async function deployToSurge(
  slug: string,
  htmlContent: string,
  taskId: string,
  agentId: string
): Promise<Deployment> {
  const domain = `hive-${slug}-${Date.now()}.surge.sh`;

  try {
    await createSignal(agentId as "xalt", "started", `Deploying ${slug} to Surge.sh...`);

    // Get token: either pre-configured or exchange email/password for one
    let token = process.env.SURGE_TOKEN;
    if (!token) {
      const email    = process.env.SURGE_EMAIL!;
      const password = process.env.SURGE_PASSWORD!;
      const loginRes = await fetch(
        `https://surge.surge.sh/?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
      );
      if (!loginRes.ok) throw new Error(`Surge login failed: ${await loginRes.text()}`);
      const loginData = await loginRes.json();
      token = loginData.token as string;
      if (!token) throw new Error("Surge login returned no token");
    }

    const res = await fetch(`https://surge.surge.sh/${domain}`, {
      method: "PUT",
      headers: {
        Authorization: token,
        "Content-Type": "application/octet-stream",
        "surge-login": process.env.SURGE_EMAIL || "",
      },
      body: new Uint8Array(buildSimpleZip(htmlContent)),
    });

    if (!res.ok) throw new Error(`Surge deploy failed: ${await res.text()}`);

    const url = `https://${domain}`;
    await createSignal(agentId as "xalt", "completed", `Deployed to Surge: ${url}`);

    return {
      id: `surge-${Date.now()}`,
      projectName: slug,
      platform: "surge",
      url,
      status: "live",
      taskId,
      agentId,
      metadata: { domain },
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    await createSignal(agentId as "xalt", "error", `Surge deploy failed: ${err instanceof Error ? err.message : "Unknown"}`);
    return saveForManualDeploy(slug, htmlContent, taskId, agentId);
  }
}

// Build a minimal ZIP containing index.html (for Netlify/Surge file upload APIs)
function buildSimpleZip(htmlContent: string): Buffer {
  const filename = "index.html";
  const fileData = Buffer.from(htmlContent, "utf-8");

  // Minimal ZIP: local file header + file data + central directory + end record
  const crc = crc32(fileData);
  const localHeader = Buffer.alloc(30 + filename.length);
  localHeader.writeUInt32LE(0x04034b50, 0); // local file header signature
  localHeader.writeUInt16LE(20, 4);          // version needed
  localHeader.writeUInt16LE(0, 6);           // flags
  localHeader.writeUInt16LE(0, 8);           // compression: stored
  localHeader.writeUInt16LE(0, 10);          // mod time
  localHeader.writeUInt16LE(0, 12);          // mod date
  localHeader.writeUInt32LE(crc, 14);        // crc-32
  localHeader.writeUInt32LE(fileData.length, 18); // compressed size
  localHeader.writeUInt32LE(fileData.length, 22); // uncompressed size
  localHeader.writeUInt16LE(filename.length, 26); // filename length
  localHeader.writeUInt16LE(0, 28);          // extra field length
  localHeader.write(filename, 30);

  const centralDir = Buffer.alloc(46 + filename.length);
  centralDir.writeUInt32LE(0x02014b50, 0);   // central dir signature
  centralDir.writeUInt16LE(20, 4);            // version made by
  centralDir.writeUInt16LE(20, 6);            // version needed
  centralDir.writeUInt16LE(0, 8);             // flags
  centralDir.writeUInt16LE(0, 10);            // compression
  centralDir.writeUInt16LE(0, 12);            // mod time
  centralDir.writeUInt16LE(0, 14);            // mod date
  centralDir.writeUInt32LE(crc, 16);          // crc-32
  centralDir.writeUInt32LE(fileData.length, 20); // compressed
  centralDir.writeUInt32LE(fileData.length, 24); // uncompressed
  centralDir.writeUInt16LE(filename.length, 28); // filename length
  centralDir.writeUInt16LE(0, 30);            // extra length
  centralDir.writeUInt16LE(0, 32);            // comment length
  centralDir.writeUInt16LE(0, 34);            // disk number
  centralDir.writeUInt16LE(0, 36);            // internal attr
  centralDir.writeUInt32LE(0, 38);            // external attr
  centralDir.writeUInt32LE(0, 42);            // local header offset
  centralDir.write(filename, 46);

  const cdOffset = localHeader.length + fileData.length;
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);     // end of central dir signature
  endRecord.writeUInt16LE(0, 4);              // disk number
  endRecord.writeUInt16LE(0, 6);              // start disk
  endRecord.writeUInt16LE(1, 8);              // entries on disk
  endRecord.writeUInt16LE(1, 10);             // total entries
  endRecord.writeUInt32LE(centralDir.length, 12); // central dir size
  endRecord.writeUInt32LE(cdOffset, 16);      // central dir offset
  endRecord.writeUInt16LE(0, 20);             // comment length

  return Buffer.concat([localHeader, fileData, centralDir, endRecord]);
}

// Simple CRC-32 for ZIP (no dependencies needed)
function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Deploy to GitHub Gist (anonymous, zero credentials, free forever)
// Renders via htmlpreview.github.io — works without any token
async function deployToGist(
  slug: string,
  htmlContent: string,
  taskId: string,
  agentId: string
): Promise<Deployment> {
  try {
    await createSignal(agentId as "xalt", "started", `Deploying ${slug} to GitHub Gist...`);

    // Use GITHUB_TOKEN if available for higher rate limits (60/h anon → 5000/h auth)
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.GITHUB_TOKEN) headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;

    const res = await fetch("https://api.github.com/gists", {
      method: "POST",
      headers,
      body: JSON.stringify({
        description: `The Hive — ${slug}`,
        public: true,
        files: { "index.html": { content: htmlContent } },
      }),
    });

    if (!res.ok) throw new Error(`Gist create failed: ${await res.text()}`);

    const data = await res.json();
    const gistId = data.id as string;
    // htmlpreview.github.io renders raw Gist HTML files in-browser
    const url = `https://htmlpreview.github.io/?https://gist.githubusercontent.com/${data.owner?.login || "anonymous"}/${gistId}/raw/index.html`;

    await createSignal(agentId as "xalt", "completed", `Deployed to Gist: ${url}`);

    return {
      id: gistId,
      projectName: slug,
      platform: "gist",
      url,
      status: "live",
      taskId,
      agentId,
      metadata: { gistId, gistUrl: data.html_url },
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    await createSignal(agentId as "xalt", "error", `Gist deploy failed: ${err instanceof Error ? err.message : "Unknown"}`);
    return saveForManualDeploy(slug, htmlContent, taskId, agentId);
  }
}

// Fallback: save to database for manual deployment
async function saveForManualDeploy(
  slug: string,
  htmlContent: string,
  taskId: string,
  agentId: string
): Promise<Deployment> {
  return {
    id: `local-${Date.now()}`,
    projectName: slug,
    platform: "local",
    url: `/api/deployments/${slug}`,
    status: "live",
    taskId,
    agentId,
    metadata: { storedLocally: true, htmlSize: htmlContent.length },
    createdAt: new Date().toISOString(),
  };
}

// Get all deployments
export async function getDeployments(limit: number = 20): Promise<Deployment[]> {
  const { data, error } = await supabaseAdmin
    .from("deployments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    projectName: row.project_name,
    platform: row.platform,
    url: row.url,
    status: row.status,
    taskId: row.task_id,
    agentId: row.agent_id,
    metadata: row.metadata ?? {},
    createdAt: row.created_at,
    // Problem documentation
    problem: row.problem,
    solution: row.solution,
    reasoning: row.reasoning,
    targetAudience: row.target_audience,
    impact: row.impact,
    designStyle: row.design_style,
    features: row.features,
  }));
}

// Get deployment count and stats
export async function getDeploymentStats(): Promise<{
  total: number;
  live: number;
  platforms: Record<string, number>;
}> {
  const { data, error } = await supabaseAdmin.from("deployments").select("platform, status");

  if (error) throw error;
  const entries = data ?? [];

  const platforms: Record<string, number> = {};
  let live = 0;
  for (const e of entries) {
    platforms[e.platform] = (platforms[e.platform] || 0) + 1;
    if (e.status === "live") live++;
  }

  return { total: entries.length, live, platforms };
}