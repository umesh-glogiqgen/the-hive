# The Hive — Tools & Repos Status
## Master Reference | Updated March 2026

All 83 repos in `d:\ship-faster\_repos\` — status, what they do, how to wire.

---

## LEGEND
- ✅ **WIRED** — fully integrated and running
- 🔶 **PARTIAL** — stub exists, not fully connected
- ❌ **NOT WIRED** — cloned but not connected
- ⭐ **HIGH PRIORITY** — wire this next

---

## CORE INTERFACE & CONTROL

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **openfang** | ❌ ⭐ | Agent OS — full dashboard at localhost:4200, 7 autonomous "Hands", 40 channel adapters, 27 AI providers, OpenAI-compatible API. **This is THE interface Kevin wants.** | `irm https://openfang.sh/install.ps1 \| iex` then `openfang init && openfang start` | Point it at `http://localhost:3000` (The Hive) as OpenAI-compatible endpoint |
| **mission-control** | ❌ ⭐ | AI Agent Orchestration Dashboard — Next.js 14, task planning, dispatch to agents, watch them work. Live demo at missioncontrol.ghray.com | `cd _repos/mission-control && npm install && npm run dev` (port 3001) | Reads from ClawHub — wire n8n webhook to push task updates |
| **clawdeck** | 🔶 | Kanban board for agent tasks — Rails app, localhost:3010. n8n `claw_status` event already exists. | `cd _repos/clawdeck && bundle install && rails s -p 3010` | n8n event `claw_status` → localhost:3010 |
| **portal** | ❌ | Exposes localhost to public URL (like ngrok but permissionless, encrypted, Go) | `cd _repos/portal && go build && ./portal` | Expose The Hive dev server publicly for demos without Vercel |
| **it-tools** | ❌ | 50+ dev tools in browser (encoder, hash, UUID, JWT decoder, etc.) | `cd _repos/it-tools && npm install && npm run dev` | Standalone utility, share URL with clients |

---

## VOICE & AI ASSISTANT

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **voice-chat** | ❌ ⭐ | 100% in-browser voice AI — Whisper STT + VAD + TTS, all via WebGPU. No keys needed. Swap LLM to point at The Hive. | `cd _repos/voice-chat && pnpm install && pnpm dev` (port 3000) | Edit 10 lines to point LLM at `http://localhost:3000/api/council` |
| **moonshine** | ❌ | Offline STT (Speech-to-Text) engine — faster than Whisper, runs on CPU. `npm install moonshine-onnx` | Already on disk in `_repos/moonshine/` | `lib/services/voice-service.ts` should import moonshine-onnx |
| **OpenVoice** | ❌ | Text-to-Speech with voice cloning — can clone Kevin's voice in 30s. Python. | `cd d:\ship-faster\OpenVoice && pip install -r requirements.txt && python api.py` | POST audio buffer to Python API → get response audio |
| **amica** | ❌ | 3D character AI with voice — Whisper STT + Ollama/OpenRouter. Web app. Could be The Hive's face. | `cd _repos/amica && npm install && npm run dev` | Point LLM config at `http://localhost:3000/api/council` |
| **leon** | ❌ | Open-source personal assistant — Node.js, STT + TTS + skills system | `cd _repos/leon && npm install && npm start` | Can receive voice commands and forward to The Hive API |

---

## BROWSER & WEB AUTOMATION

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **nanobrowser** | ❌ ⭐ | Chrome extension for AI web automation — free OpenAI Operator alternative, multi-agent. | Load from `_repos/nanobrowser/` in Chrome Extensions dev mode | Point it at The Hive API for tasks. Scout + Hunter use it. |
| **camofox-browser** | 🔶 | Stealth browser that bypasses bot detection — `camofox-search.ts` already exists! | `cd _repos/camofox-browser && docker-compose up -d` (port 9377) | `CAMOFOX_URL=http://localhost:9377` in .env.local — already has service file |
| **openbrowser** | ❌ | TypeScript browser automation library — used inside The Hive's `browser-service.ts` | `npm install` from openbrowser npm package | Create `lib/services/browser-service.ts` wrapping it |
| **bytebot** | ❌ | Desktop AI agent with full virtual desktop — Docker, can use ANY app (browser, email, IDE) | `cd _repos/bytebot && docker-compose up -d` | POST task to bytebot API → it executes on virtual desktop |
| **self-operating-computer** | ❌ | AI controls mouse + keyboard — Multimodal Agents (screenshot → action) | `cd _repos/self-operating-computer && pip install -r requirements.txt` | Alternative to bytebot for desktop control |
| **crawlee** | ❌ | Web scraping + crawling framework (JS) — runs in Node.js | `npm install crawlee` | Wire to Scout agent for deep website research |

---

## LOCAL AI AGENTS

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **nanobot** | ❌ ⭐ | Ultra-lightweight Python AI assistant — 4K LOC, MCP support, OpenRouter free tier, Telegram/Discord | `cd _repos/nanobot && pip install -e . && nanobot` | Point at OpenRouter free model → give it Hive API tools via MCP |
| **zeroclaw** | 🔶 | Task router (Rust, localhost:8080) — n8n `claw_route` event already exists | `cd _repos/zeroclaw && cargo run` | n8n event `claw_route` → localhost:8080/route |
| **agent-zero** | ❌ | Python autonomous agent — can use tools, spawn sub-agents, persistent memory | `cd _repos/agent-zero && pip install -r requirements.txt && python main.py` | Alternative to engine.ts for complex tasks |
| **agenticSeek** | ❌ | Local AI agent with web search + voice | `cd _repos/agenticSeek && pip install -r requirements.txt` | Use for Scout's deep research tasks |
| **suna** | ❌ | Open-source generalist AI agent — Supabase + Docker | `cd _repos/suna && docker-compose up` | Could share Supabase DB with The Hive |
| **sim** | ❌ | Agent simulation environment — build and test agent teams | `cd _repos/sim && npm install && npm run dev` | Test new agent pipelines before deploying |
| **picobot** | ❌ | Tiny bot runtime | `cd _repos/picobot` | Lightweight task runner |
| **picoclaw** | ❌ | Tiny claw — minimal agent | `cd _repos/picoclaw` | Micro-agent for simple tasks |

---

## CONTENT & MEDIA AUTOMATION

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **MoneyPrinterV2** | ✅ | YouTube Shorts automation — `lib/v1/money-printer.ts` exists! n8n `v1_money` event wired | Already integrated | n8n event `v1_money` triggers it |
| **VerseCrafter** | ❌ | Auto-generates structured text content (verse, prose, scripts) | `cd _repos/VerseCrafter` | Wire to Quill agent for content generation |
| **videoeditor** | ❌ | AI video editing | `cd _repos/videoeditor` | Wire to Canvas/Pixel agent for video content |
| **social_stream** | ❌ | Multi-platform social media streaming | `cd _repos/social_stream` | Wire to Buzz agent for broader social reach |
| **linkedin-post-automation** | ❌ | Automates LinkedIn posting | `cd _repos/linkedin-post-automation` | Wire to Buzz agent when LinkedIn token added |
| **linkedin-viral-automation** | ❌ ⭐ | Viral LinkedIn content automation | Already in root `d:\ship-faster\linkedin-viral-automation\` | Wire to Buzz with LINKEDIN_ACCESS_TOKEN |
| **AutoViralAI** | ❌ | Auto viral content across platforms | `cd _repos/AutoViralAI` | Wire to Buzz/Radar agents |
| **moyin-creator** | ❌ | AI content creator | `cd _repos/moyin-creator` | Wire to Canvas agent |
| **restreamer** | ❌ | Live stream relay server | `cd _repos/restreamer && docker-compose up -d` | Stream The Hive live dashboard to YouTube/Twitch |

---

## WORKFLOW AUTOMATION

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **agentic-flow** | ❌ ⭐ | MCP server with 213 tools — one install gives ALL agents 213+ capabilities | `cd _repos/agentic-flow && npx agentic-flow init && npx agentic-flow mcp start` (port 3100) | `MCP_AGENTIC_FLOW_URL=http://localhost:3100` in .env.local |
| **n8n-workflows** | 🔶 | 200+ n8n templates in `d:\ship-faster\n8n-workflows\` | Import JSON files at localhost:5678 | Already have webhook at `/api/n8n/webhook` |
| **awesome-n8n-templates** | 🔶 | 500+ n8n templates — voice, AI, Telegram, Gmail, etc. | Import from `_repos/awesome-n8n-templates/` | Use Telegram AI voice template for voice commands |
| **kestra** | ❌ | Workflow orchestrator (Java/Docker) — alternative to n8n | `cd _repos/kestra && docker-compose up -d` (port 8080) | Alternative to n8n for complex workflows |
| **Cronicle** | ❌ | Job scheduler with web UI — cron on steroids | `cd _repos/Cronicle && npm install && node run.js` | Replace Vercel crons for local 24/7 scheduling |

---

## SECURITY & RESEARCH

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **PentestGPT** | ❌ ⭐ | AI-guided penetration testing — GPT-4 + pentesting tools | `cd _repos/PentestGPT && pip install -r requirements.txt` | Wire to Cipher agent for bug bounty pipeline |
| **bbot** | ❌ | Automated recon — subdomains, IPs, emails, open ports | `pip install bbot && bbot -t target.com -p subdomain-enum` | Wire to Cipher agent: `bbot scan → PentestGPT analyze → Cipher report` |
| **amass** | ❌ | OSINT tool — subdomain enumeration, DNS mapping | `cd _repos/amass` | Wire to Phantom (Intelligence) for OSINT |
| **spiderfoot** | ❌ | OSINT automation — comprehensive target intelligence | `cd _repos/spiderfoot && pip install -r requirements.txt && python sf.py -l 127.0.0.1:5001` | Wire to Phantom + Scout for deep research |
| **sherlock** | ❌ | Find usernames across 400+ social networks | `cd _repos/sherlock && pip install -r requirements.txt && python sherlock` | Wire to Phantom for prospect research |
| **GHunt** | ❌ | Google account OSINT | `cd _repos/GHunt && pip install -r requirements.txt` | Wire to Scout for research on prospects |
| **cvemap** | ❌ | CVE vulnerability mapping | `cd _repos/cvemap` | Wire to Cipher for security reporting |
| **nuclei** | ❌ | Fast vulnerability scanner | `cd _repos/nuclei` | Wire to Cipher for bug bounty scanning |
| **reconftw** | ❌ | Full recon automation framework | `cd _repos/reconftw && ./install.sh` | Wire to Cipher: full recon pipeline |
| **subfinder** | ❌ | Subdomain discovery | `cd _repos/subfinder` | Part of recon pipeline |
| **FuzzyAI** | ❌ | AI fuzzing for LLM security | `cd _repos/FuzzyAI` | Test The Hive's own AI endpoints |
| **burp-ai-agent** | ❌ | Burp Suite + AI security analysis | `cd _repos/burp-ai-agent` | Wire to Cipher for web app security |
| **CTFd** | ❌ | CTF competition platform | `cd _repos/CTFd && docker-compose up -d` | Optional: host CTF challenges |

---

## JOB & LEAD AUTOMATION

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **Auto_job_applier_linkedIn** | ❌ ⭐ | Auto-applies to LinkedIn jobs | `cd _repos/Auto_job_applier_linkedIn && pip install -r requirements.txt` | Wire to Hunter agent — auto-apply to dev/AI jobs |
| **InstaPy** | ❌ | Instagram automation (follow, like, DM) | `cd _repos/InstaPy && pip install instapy` | Wire to Buzz for Instagram presence |
| **parchi** | ❌ | Job application automation | `cd _repos/parchi` | Backup to Auto_job_applier |

---

## AI FRAMEWORKS & RESEARCH

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **openlit** | ❌ | LLM observability — trace all AI calls, costs, latency | `cd _repos/openlit && docker-compose up -d` | Add `openlit.init()` to ai-service.ts for cost tracking |
| **OpenManus** | ❌ | Open-source Manus AI agent clone | `cd _repos/OpenManus && pip install -r requirements.txt` | Use for complex multi-step autonomous tasks |
| **llm-council** | ❌ | Multiple LLMs debate to reach consensus — free | `cd _repos/llm-council && pip install llm-council` | Wire to Council AI for better decisions |
| **claude-brain** | ❌ | Claude brain module | `cd _repos/claude-brain` | Enhance council-service.ts |
| **JARVIS** | ❌ | AI assistant framework (Iron Man style) | `cd _repos/JARVIS` | Inspiration for voice assistant |
| **KResearch** | ❌ | Research automation | `cd _repos/KResearch` | Wire to Sage/Nexus agents |
| **airllm** | ❌ ⭐ | Run 70B LLMs on 4GB GPU — quantization magic | `pip install airllm` | `AIRLLM_MODEL=meta-llama/Llama-2-70b` for free local 70B |
| **production-agentic-rag-course** | ❌ | RAG production patterns | `cd _repos/production-agentic-rag-course` | Build knowledge base for Scout/Sage |
| **Triton** | ❌ | GPU kernel compiler | `cd _repos/Triton` | Optimize local AI inference |

---

## SPECIALIZED TOOLS

| Repo | Status | What It Does | How To Start | Wire To Hive |
|------|--------|-------------|--------------|--------------|
| **statusnook** | ❌ | Self-hosted status page | `cd _repos/statusnook && docker-compose up -d` | Public status page for The Hive |
| **codemap** | ❌ | Codebase visualization | `cd _repos/codemap` | Map The Hive's codebase |
| **gilfoyle** | ❌ | Infrastructure management agent | `cd _repos/gilfoyle` | Wire to Sentinel/Xalt for infra management |
| **shannon** | ❌ | Communication-focused agent | `cd _repos/shannon` | Wire to Forge for better client comms |
| **gradwork** | ❌ | Grad school/research workflow | `cd _repos/gradwork` | Wire to Sage for academic research |
| **ralph** | ❌ | Automation tool | `cd _repos/ralph` | Wire to Minion for dev tasks |
| **skill-compose** | ❌ | Skill composition for agents | `cd _repos/skill-compose` | Enhance agent skill system |
| **aurora-OS.js** | ❌ | Browser-based OS | `cd _repos/Aurora-OS.js` | Could be used as web interface |
| **ProzillaOS** | ❌ | Another browser OS | `cd _repos/ProzillaOS` | Web-based desktop interface |
| **arozos** | ❌ | NAS + personal cloud OS | `cd _repos/arozos` | Self-hosted cloud for file storage |
| **deepresearch-datagen-cli** | ❌ | Generate research datasets | `cd _repos/deepresearch-datagen-cli` | Wire to Sage for data generation |
| **comfy-api-liberation** | ❌ | ComfyUI API wrapper | `cd _repos/comfy-api-liberation` | Wire to Pixel for local image gen |
| **vibecraft** | ❌ | Vibe-based content tool | `cd _repos/vibecraft` | Wire to Quill/Canvas |
| **vinext** | ❌ | Vibe → Next.js app | `cd _repos/vinext` | Wire to Minion for quick app generation |
| **napkins** | ❌ | Quick sketch to app | `cd _repos/napkins` | Wire to Flux for sketch → UI |
| **eve** | ❌ | AI agent | `cd _repos/eve` | General purpose backup agent |

---

## ALREADY WIRED (what The Hive currently uses)

| Service | File | What It Does |
|---------|------|-------------|
| HN Algolia API | `lib/v1/hunter.ts` | Finds freelance leads from HN hiring threads |
| Reddit JSON API | `lib/v1/hunter.ts` | Finds leads from r/forhire |
| Gmail SMTP | `lib/services/email-service.ts` | Sends real emails to leads |
| Telegram Bot | `app/api/telegram/webhook/` | Phone command interface |
| Bluesky | `lib/services/social-post.ts` | Social posting |
| n8n webhook | `app/api/n8n/webhook/` | 15 events for automation |
| Gemini AI | `lib/services/ai-service.ts` | Primary AI (3M tokens/day free) |
| Groq AI | `lib/services/ai-service.ts` | Fallback AI |
| Supabase | `lib/supabase/server.ts` | Database + realtime |
| Pollinations | `lib/services/image-gen.ts` | Free image generation |
| ZeroClaw stub | n8n `claw_route` event | Routes to localhost:8080 (needs start) |
| ClawDeck stub | n8n `claw_status` event | Reads localhost:3010 (needs start) |
| Ollama stub | n8n `ollama_ask` event | Local AI at localhost:11434 |
| MoneyPrinter | `lib/v1/money-printer.ts` | YouTube Shorts scripts |
| camofox-search | `lib/services/camofox-search.ts` | Stealth web search |

---

## TOP 5 WIRES TO DO NEXT (highest impact, quickest wins)

### 1. OpenFang — Install as The Interface
```powershell
# Windows — Run PowerShell as Admin
irm https://openfang.sh/install.ps1 | iex
openfang init    # walks through setup
openfang start   # dashboard at http://localhost:4200
# Wire to The Hive: in OpenFang settings, add OpenAI-compatible endpoint:
# URL: https://the-hive-iota.vercel.app/api/council
# Model: hivemind
```

### 2. voice-chat — Voice Interface in 10 minutes
```bash
cd d:\ship-faster\_repos\voice-chat
pnpm install
# Edit src/app/page.tsx — change LLM endpoint to The Hive
# Line: const API_URL = "http://localhost:3000/api/council"
pnpm dev  # Open http://localhost:3001 — speak to The Hive!
```

### 3. agentic-flow — 213 MCP Tools instantly
```bash
cd d:\ship-faster\_repos\agentic-flow
npx agentic-flow init
npx agentic-flow mcp start  # port 3100
# Add to .env.local: MCP_AGENTIC_FLOW_URL=http://localhost:3100
```

### 4. nanobot — 24/7 Python agent (no Claude key needed)
```bash
cd d:\ship-faster\_repos\nanobot
pip install -e .
# Create config.yml pointing at OpenRouter (free tier)
# Add The Hive n8n webhook as a tool
nanobot  # starts listening on Telegram/Discord
```

### 5. airllm — Free 70B model on HP laptop
```bash
pip install airllm
# Add to ai-service.ts as provider before Gemini:
# const res = await airllm.generate(messages) — runs Llama 70B locally!
```

---

## HOW TO START ALL LOCAL SERVICES AT ONCE

Create `d:\ship-faster\START-ALL.bat`:
```batch
:: Start OpenFang dashboard (http://localhost:4200)
start "OpenFang" cmd /k "openfang start"

:: Start Ollama local AI (http://localhost:11434)
start "Ollama" cmd /k "ollama serve"

:: Start ZeroClaw task router (http://localhost:8080)
start "ZeroClaw" cmd /k "cd d:\ship-faster\_repos\zeroclaw && cargo run"

:: Start voice interface (http://localhost:3001)
start "VoiceChat" cmd /k "cd d:\ship-faster\_repos\voice-chat && pnpm dev"

:: Start The Hive app (http://localhost:3000)
start "TheHive" cmd /k "cd d:\ship-faster\the-hive && npm run dev"
```

Run this one file → everything starts → Kevin speaks to The Hive.
