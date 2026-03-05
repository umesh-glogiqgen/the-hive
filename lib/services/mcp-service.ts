/**
 * MCP Service — Model Context Protocol (Rowboat Desktop pattern)
 *
 * Standard protocol for giving AI agents access to external tools.
 * Rowboat uses MCP for: GitHub, Slack, Databases, Web search, etc.
 *
 * We implement a lightweight client that supports:
 * - STDIO transport (local MCP servers)
 * - HTTP/SSE transport (remote MCP servers)
 * - Tool discovery + execution
 *
 * Free MCP servers: https://github.com/modelcontextprotocol/servers
 *
 * Set in .env.local:
 *   MCP_GITHUB_URL=http://localhost:3001  (GitHub MCP server)
 *   MCP_BRAVE_URL=http://localhost:3002   (Brave Search MCP server)
 *   MCP_SLACK_URL=http://localhost:3003   (Slack MCP server)
 */

export interface McpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  serverName: string;
}

export interface McpToolResult {
  success: boolean;
  content?: string;
  error?: string;
}

// Available MCP server URLs from environment
function getMcpServers(): Record<string, string> {
  const servers: Record<string, string> = {};

  const envMap: Record<string, string> = {
    github: process.env.MCP_GITHUB_URL ?? "",
    brave: process.env.MCP_BRAVE_URL ?? "",
    slack: process.env.MCP_SLACK_URL ?? "",
    filesystem: process.env.MCP_FILESYSTEM_URL ?? "",
    postgres: process.env.MCP_POSTGRES_URL ?? "",
    linear: process.env.MCP_LINEAR_URL ?? "",
    // Phase 9 additions
    duckduckgo: process.env.MCP_DUCKDUCKGO_URL ?? "http://localhost:3010",
    supabase: process.env.MCP_SUPABASE_URL ?? "",
    stripe: process.env.MCP_STRIPE_URL ?? "",
    n8n: process.env.MCP_N8N_URL ?? "http://localhost:5678/mcp",
  };

  for (const [name, url] of Object.entries(envMap)) {
    if (url) servers[name] = url;
  }
  return servers;
}

/** List all available MCP tools across all configured servers */
export async function listMcpTools(): Promise<McpTool[]> {
  const servers = getMcpServers();
  if (Object.keys(servers).length === 0) return [];

  const allTools: McpTool[] = [];

  await Promise.allSettled(
    Object.entries(servers).map(async ([serverName, url]) => {
      try {
        const res = await fetch(`${url}/tools/list`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
          signal: AbortSignal.timeout(3000),
        });
        if (!res.ok) return;
        const data = await res.json();
        const tools = data.result?.tools ?? [];
        for (const tool of tools) {
          allTools.push({
            name: tool.name,
            description: tool.description ?? "",
            inputSchema: tool.inputSchema ?? {},
            serverName,
          });
        }
      } catch { /* server not running — skip */ }
    })
  );

  return allTools;
}

/** Execute an MCP tool by name */
export async function executeMcpTool(
  toolName: string,
  params: Record<string, unknown>
): Promise<McpToolResult> {
  const servers = getMcpServers();

  // Find which server has this tool
  let targetUrl: string | null = null;
  for (const [, url] of Object.entries(servers)) {
    try {
      const res = await fetch(`${url}/tools/list`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
        signal: AbortSignal.timeout(2000),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const tools: { name: string }[] = data.result?.tools ?? [];
      if (tools.some((t) => t.name === toolName)) {
        targetUrl = url;
        break;
      }
    } catch { continue; }
  }

  if (!targetUrl) {
    return { success: false, error: `MCP tool "${toolName}" not found in any server` };
  }

  try {
    const res = await fetch(`${targetUrl}/tools/call`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: toolName, arguments: params },
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) return { success: false, error: `HTTP ${res.status}` };

    const data = await res.json();
    if (data.error) return { success: false, error: data.error.message };

    const content = data.result?.content ?? [];
    const text = content
      .filter((c: { type: string }) => c.type === "text")
      .map((c: { text: string }) => c.text)
      .join("\n");

    return { success: true, content: text };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

/**
 * Get MCP context for an agent's system prompt.
 * Lists available tools so the agent knows what it can use.
 */
export async function getMcpToolsContext(): Promise<string> {
  const tools = await listMcpTools();
  if (tools.length === 0) return "";

  const toolList = tools
    .map((t) => `- ${t.name} (${t.serverName}): ${t.description}`)
    .join("\n");

  return `\n\n--- EXTERNAL TOOLS AVAILABLE (MCP) ---\n${toolList}\n--- END TOOLS ---\n`;
}

/** Check which MCP servers are running */
export async function checkMcpServers(): Promise<Record<string, boolean>> {
  const servers = getMcpServers();
  const status: Record<string, boolean> = {};

  await Promise.allSettled(
    Object.entries(servers).map(async ([name, url]) => {
      try {
        const res = await fetch(`${url}/ping`, { signal: AbortSignal.timeout(2000) });
        status[name] = res.ok;
      } catch {
        status[name] = false;
      }
    })
  );

  return status;
}
