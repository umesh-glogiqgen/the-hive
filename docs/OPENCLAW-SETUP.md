# OpenClaw Setup Guide — Connect The Hive to WhatsApp, Discord, Telegram

> OpenClaw (formerly ClaudeBot) = an open-source gateway that lets AI agents talk through messaging apps.
> FREE, self-hosted, connects to 19+ channels.

---

## Step 1: Install OpenClaw (2 minutes)

### Windows (PowerShell — Run as Administrator)
```powershell
iwr -useb https://openclaw.ai/install.ps1 | iex
```

### macOS / Linux
```bash
curl -fsSL https://openclaw.ai/install.sh | bash
```

### Or via npm (if above doesn't work)
```bash
npm install -g openclaw@latest
```

**Check it works:**
```bash
openclaw --version
```

---

## Step 2: First-Time Setup (5 minutes)

```bash
openclaw onboard --install-daemon
```

This wizard will:
- Set up the gateway (the server that connects everything)
- Ask for your AI model API key (use Anthropic or set up later)
- Optionally connect channels

**Or manual setup:**
```bash
openclaw setup
```

---

## Step 3: Start the Gateway

```bash
# Start it
openclaw gateway

# Or with a specific port
openclaw gateway --port 18789

# Check if it's running
openclaw gateway status
```

**Open the dashboard (web UI):**
```bash
openclaw dashboard
```
This opens **http://127.0.0.1:18789/** in your browser — a control panel for everything.

---

## Step 4: Connect Channels

### Discord Bot (FREE)

**Get the bot token:**
1. Go to https://discord.com/developers/applications
2. Click **"New Application"** → name it "The Hive"
3. Go to **Bot** → **Add Bot** → Copy the **Token**
4. Under **Privileged Gateway Intents** → enable **Message Content Intent**
5. Go to **OAuth2** → **URL Generator** → check `bot` + `applications.commands`
6. Under **Bot Permissions** → check: View Channels, Send Messages, Read Message History, Attach Files
7. Copy the generated URL → open it → add bot to your server

**Add to OpenClaw config** (`~/.openclaw/openclaw.json`):
```json5
{
  channels: {
    discord: {
      enabled: true,
      token: "YOUR_DISCORD_BOT_TOKEN",
      dm: { enabled: true, policy: "pairing" },
      guilds: {
        "*": { requireMention: true }
      }
    }
  }
}
```

**Test:** Mention your bot in Discord: `@TheHive hello`

---

### WhatsApp (FREE — No API key needed!)

WhatsApp uses QR code pairing — no API key required.

```bash
# Start gateway first
openclaw gateway

# Then link WhatsApp
openclaw channels login
```

**Scan the QR code:**
1. Open WhatsApp on your phone
2. Go to **Settings** → **Linked Devices**
3. Scan the QR code shown in your terminal

**Config:**
```json5
{
  channels: {
    whatsapp: {
      dmPolicy: "allowlist",
      allowFrom: ["+91XXXXXXXXXX"]  // Your phone number
    }
  }
}
```

**Test:** Send a WhatsApp message to the linked number.

---

### Telegram Bot (FREE)

**Get the bot token:**
1. Open Telegram → search for **@BotFather**
2. Send `/newbot`
3. Follow prompts → choose name + username
4. Copy the **token** (looks like `123456:ABC-DEF1234ghIkl...`)

**Config:**
```json5
{
  channels: {
    telegram: {
      enabled: true,
      botToken: "123456:ABC-DEF1234...",
      dmPolicy: "pairing",
      groups: {
        "*": { requireMention: true }
      }
    }
  }
}
```

**Test:** Message your bot on Telegram.

---

## Step 5: Connect to The Hive (Next.js)

OpenClaw has an **HTTP API** compatible with OpenAI format. The Hive calls this API to run agent tasks.

### Enable the HTTP endpoint

Add to `~/.openclaw/openclaw.json`:
```json5
{
  gateway: {
    port: 18789,
    auth: {
      mode: "token",
      token: "generate-a-random-token-here"  // Run: openssl rand -hex 32
    },
    http: {
      endpoints: {
        chatCompletions: { enabled: true }
      }
    }
  }
}
```

### Add to The Hive's .env.local
```env
OPENCLAW_GATEWAY_URL=http://localhost:18789
OPENCLAW_GATEWAY_TOKEN=your-token-here
```

### Call OpenClaw from The Hive (API route)

Create `the-hive/app/api/openclaw/route.ts`:
```typescript
export async function POST(req: Request) {
  const { agentId, message } = await req.json();

  const response = await fetch(
    `${process.env.OPENCLAW_GATEWAY_URL}/v1/chat/completions`,
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENCLAW_GATEWAY_TOKEN}`,
        "Content-Type": "application/json",
        "x-openclaw-agent-id": "main",
      },
      body: JSON.stringify({
        model: "openclaw:main",
        messages: [
          { role: "system", content: `You are ${agentId}, an AI agent.` },
          { role: "user", content: message },
        ],
      }),
    }
  );

  const data = await response.json();
  return Response.json({
    result: data.choices[0].message.content,
  });
}
```

### How it flows

```
User types task in The Hive dashboard
        ↓
The Hive → POST /api/openclaw → OpenClaw gateway
        ↓
OpenClaw runs the AI model (Claude/Gemini/etc.)
        ↓
Response sent back to The Hive → displayed on dashboard
        ↓
OpenClaw ALSO sends the result to Discord/WhatsApp/Telegram
        ↓
You get a notification on your phone!
```

---

## Step 6: Make Agents Post to Channels

When an agent completes a task, post the result to Discord/WhatsApp:

```typescript
// In your engine tick, after agent completes task:
async function notifyChannels(agentName: string, message: string) {
  await fetch(`${process.env.OPENCLAW_GATEWAY_URL}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENCLAW_GATEWAY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openclaw:main",
      messages: [
        {
          role: "user",
          content: `Announce to all channels: Agent ${agentName} completed: ${message}`,
        },
      ],
    }),
  });
}
```

---

## Complete Config File (copy-paste ready)

Save to `~/.openclaw/openclaw.json`:

```json5
{
  // Gateway
  gateway: {
    port: 18789,
    bind: "127.0.0.1",
    auth: {
      mode: "token",
      token: "PASTE_YOUR_TOKEN_HERE"  // openssl rand -hex 32
    },
    http: {
      endpoints: {
        chatCompletions: { enabled: true }
      }
    }
  },

  // Channels
  channels: {
    discord: {
      enabled: true,
      token: "YOUR_DISCORD_BOT_TOKEN",
      dm: { enabled: true, policy: "pairing" },
      guilds: { "*": { requireMention: true } }
    },

    whatsapp: {
      dmPolicy: "allowlist",
      allowFrom: ["+91XXXXXXXXXX"]
    },

    telegram: {
      enabled: true,
      botToken: "123456:ABC...",
      dmPolicy: "pairing",
      groups: { "*": { requireMention: true } }
    }
  },

  // AI Model
  env: {
    vars: {
      ANTHROPIC_API_KEY: "sk-ant-..."  // Or use GEMINI_API_KEY
    }
  }
}
```

---

## Quick Troubleshooting

| Problem | Fix |
|---------|-----|
| `openclaw: command not found` | Restart terminal, or `npm install -g openclaw@latest` |
| Gateway won't start | Run `openclaw doctor` to diagnose |
| WhatsApp QR won't scan | Make sure gateway is running: `openclaw gateway status` |
| Discord bot not responding | Check **Message Content Intent** is enabled in Discord Dev Portal |
| "Unauthorized" error | Check your token in config matches what you pass in headers |
| Channel not connecting | Run `openclaw channels status --probe` |

---

## What You Need (Summary)

| Item | Where to Get | Cost |
|------|-------------|------|
| OpenClaw | `openclaw.ai/install.sh` | FREE |
| Discord Bot Token | discord.com/developers | FREE |
| Telegram Bot Token | @BotFather on Telegram | FREE |
| WhatsApp | QR code scan (no token needed) | FREE |
| AI Model Key | aistudio.google.com (Gemini) | FREE |
| Gateway Token | Generate: `openssl rand -hex 32` | FREE |
| **TOTAL** | | **$0** |
