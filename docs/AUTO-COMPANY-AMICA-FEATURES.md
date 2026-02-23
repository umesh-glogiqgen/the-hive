# Auto-Company vs The Hive + Amica (3D Voice Assistant) + More Features

---

## 1. Auto-Company — Is It Cloned? What Do They Do Better?

### ✅ Auto-Company IS Already Cloned

Location: `d:\ship-faster\_repos\Auto-Company\`

You have: README, Makefile, scripts (core, windows, wsl), CLAUDE.md, INDEX.md, etc.

---

### What Auto-Company Does Better Than Us

| Thing | Auto-Company | The Hive |
|-------|--------------|----------|
| **24/7 trigger** | Daemon (launchd/systemd) runs on your PC — true 24/7 | Vercel cron 1×/day; needs external cron or OpenClaw |
| **Convergence rules** | "Ship > Plan > Discuss" — no endless discussion; pre-mortem (Munger) before big decisions | No explicit convergence; pipelines can feel "in loop" |
| **Expert personas** | 14 agents modeled on real experts (Bezos, DHH, Munger, Seth Godin, etc.) — deep prompts | 21 agents with role descriptions — less "expert" depth |
| **Single state file** | One `memories/consensus.md` — simple handoff | Supabase (richer, but more moving parts) |
| **Guardrails** | Hard rules in CLAUDE.md: no delete repos, no force push, no system files | We have some; can adopt their pattern |
| **Skills structure** | 30+ skills under `.claude/skills/` — any agent can use any skill | skills/ folder; engine has skill-service |
| **Team workflows** | 6 workflows (New Product, Feature Dev, Launch, Pricing, Weekly Review, Opportunity Discovery) | We have autopilot per team; they have explicit chains |

### What We Do Better Than Auto-Company

| Thing | The Hive | Auto-Company |
|-------|----------|--------------|
| **Live UI** | /live, /company — realtime agents + signals | Local dashboard only; no public live |
| **Database** | Supabase — tasks, history, signals, outputs | One file (consensus.md) |
| **Social + jobs** | Content cron, business cron, Hunter, Forge, Telegram, job search | No social posting; no job hunting |
| **Video/4D** | Studio (VerseCrafter), Pixel agent | No video |
| **More agents** | 21+ (content, dev, research, business, ops, sales, analytics) | 14 |
| **Web-first** | Next.js, Vercel — runs in cloud | Requires WSL/macOS, Codex CLI locally |

---

### What to Add from Auto-Company

1. **Convergence rules** — "Ship > Plan > Discuss", "Act at 70% information" in engine prompts
2. **Munger-style pre-mortem** — Before major builds, add a "critic" step (Sage or new agent)
3. **Guardrails doc** — Explicit CLAUDE.md-style rules for engine (no delete repos, no force push)
4. **Skills as tools** — Ensure any agent can invoke any skill when relevant (we have skill-service; verify wiring)
5. **24/7 daemon** — Run Cronicle or OpenClaw on always-on PC to hit /api/cron/master every 6h

---

## 2. 3D Animated Character Assistant with Voice — AMICA

### You Have the Perfect Repo: **Amica** (`_repos/amica`)

**What Amica is:**
- **3D character** using Three.js + @pixiv/three-vrm (VRM models)
- **Voice chat** — natural conversation
- **Emotion engine** — character expresses feelings
- **Customizable** — import VRM files, adjust voice
- **Supports:** Whisper (STT), Eleven Labs, Speech T5, OpenAI TTS, Coqui, RVC, AllTalkTTS
- **Chat backends:** Llama.cpp, ChatGPT, LM Studio, Ollama, OpenRouter
- **Vision** — BakLLaVA for image understanding

**Tech stack:**
- Three.js, @pixiv/three-vrm (3D characters)
- Transformers.js (browser)
- Whisper, Silero VAD
- Next.js, Tauri (desktop app)

### How to Add Amica as "Assistant to Talk With"

**Option A: Embed Amica in The Hive**
1. Add `/assistant` route in the-hive
2. Embed Amica's 3D + voice UI (iframe or React component)
3. Point Amica's chat backend to The Hive's engine or Hivemind
4. User talks → Amica (3D character) responds with voice → routes to agents

**Option B: Run Amica Standalone, Connect to The Hive**
1. Run Amica (`npm run dev` in _repos/amica)
2. Configure Amica to use OpenRouter or your LLM
3. Add custom backend that calls The Hive's `/api/tasks` or `/api/engine/autopilot`
4. User talks to 3D character → character sends command to The Hive → agents execute

**Option C: Build HiveBot Avatar Using Amica's Stack**
1. Reuse: Three.js + three-vrm + Whisper + TTS
2. Replace Amica's chat with Hivemind/engine
3. 3D Hive character (VRM model) that talks, listens, and routes to agents

**Recommended:** Option A or C — embed a 3D talking assistant in The Hive. Amica gives you the full stack (3D + voice + emotions).

---

## 3. Vibecraft — 3D Workshop (Already Have)

**vibecraft** (`_repos/vibecraft`): 3D visualization of Claude Code — character moves between stations, Deepgram voice input.

**Use for:** 3D "workshop" view of agents — each agent at a station, moving when working. Good for "show the company" page. Less for conversational assistant; more for live activity visualization.

---

## 4. 4D Geometry Repo — Correct Name: VerseCrafter

**Repo:** `_repos/VerseCrafter`

**Full title:** "VerseCrafter: Dynamic Realistic Video World Model with **4D Geometric Control**"

- **4D** = 3D space + time — camera + object motion over time
- **Tencent ARC** — Wan2.1-14B backbone, GeoAdapter for control
- **You already have it cloned** and integrated in The Hive (Studio, versecrafter-service.ts)
- Pipeline: depth → segmentation → 3D Gaussian → **4D trajectory** → video diffusion
- Blender addon for trajectory export
- API server: `python api_server.py` on GPU machine

**What to add:** Auto-clips from agent outputs, batch 4D video for social posts, camera presets per agent type.

---

## 5. More Features to Add from Other Repos

### From _repos (52 repos)

| Repo | Feature | Add to The Hive |
|------|---------|-----------------|
| **amica** | 3D talking assistant | /assistant — character talks, listens, routes to Hivemind |
| **vibecraft** | 3D agent workshop | /live — agents as 3D nodes at stations |
| **voice-chat** | Real-time voice | Voice input ("Hey Hive, build X") |
| **Cronicle** | 24/7 scheduling | Hit /api/cron/master every 6h |
| **statusnook** | Public status page | "Systems operational" page |
| **openlit** | LLM observability | Track AI calls, cost, latency |
| **Memori / claude-brain** | Long-term memory | Upgrade agent memory |
| **go-whatsapp-web-multidevice** | WhatsApp | Client channel |
| **ralph** | Autonomous coding | Story-driven dev pipeline |
| **hexstrike-ai** | Pentest MCP | Security pipeline + "Free scan" |
| **VerseCrafter** | **4D geometric video** | Already in Studio; add auto-clips, batch video |
| **videoeditor** | AI video editing | Post-process agent videos |
| **awesome-agent-skills** | 565+ skills | Add skills to skills/ |
| **Auto-Company** | Convergence + guardrails | Munger pre-mortem, CLAUDE rules |
| **arozos** | Web OS | Full browser-based desktop shell |
| **airllm** | 70B LLM on 4GB VRAM | Free unlimited local AI |
| **openwhale** | Multi-provider routing | AI failover |
| **AI-Researcher** | Deep research agent | Scout/Sage upgrade |
| **napkins** | Screenshot → app | Minion/Flux upgrade |
| **restreamer** | Live streaming | Stream agent activity |
| **social_stream** | Multi-platform stream | Post to 15+ platforms at once |

### From NEURAL-OS-INDEX (cyber + more)

| Repo | Feature | Add to The Hive |
|------|---------|-----------------|
| **PentestGPT** | AI pentest (USENIX 2024) | Phantom agent |
| **pentagi** | Multi-agent pentest | Phantom pipeline |
| **shannon** | 96% exploit success | Viper agent |
| **nuclei** | 11K+ CVE templates | Phantom scanning |
| **subfinder** | Subdomain enum | Ghost recon |
| **reconftw** | 20+ tools in one | Ghost pipeline |
| **spiderfoot** | 200+ OSINT sources | Ghost intel |
| **opencti** | Threat intel platform | Shield dashboard |
| **CTFd** | CTF arena | Community competitions |
| **oss-fuzz-gen** | LLM fuzz harnesses | Cipher fuzzing |
| **ChatAFL** | Protocol fuzzing | Cipher pipeline |
| **Aurora-OS.js** | Cyberpunk browser OS | Shell for NeuralOS |
| **ProzillaOS** | Ubuntu-style browser OS | Alternate shell |

---

## 6. Priority Order

### Phase 1: Fix + Prove (No New Repos)
1. Add dev + ops to master cron
2. External cron 2×/day
3. Verify 7 days autonomous

### Phase 2: 3D Talking Assistant (Amica)
1. Run Amica locally, test 3D + voice
2. Add /assistant route — embed or custom Hive character
3. Wire voice → Hivemind → agents

### Phase 3: 24/7 + Observability
1. Cronicle or OpenClaw → /api/cron/master every 6h
2. openlit — track AI calls

### Phase 4: More Features
1. vibecraft-style 3D show for /live
2. go-whatsapp for client channel
3. hexstrike security pipeline
4. Auto-Company convergence rules + guardrails

---

## 7. Summary

| Question | Answer |
|----------|--------|
| **4D geometry repo name?** | **VerseCrafter** — "Dynamic Realistic Video World Model with 4D Geometric Control" (Tencent ARC). Cloned at `_repos/VerseCrafter`. Already integrated in Studio. |
| **Auto-Company cloned?** | Yes — `_repos/Auto-Company` |
| **Their code greater?** | They win on 24/7 daemon, convergence rules, expert personas, simple state. We win on UI, DB, social, jobs, video, more agents. |
| **3D character that talks?** | **Amica** — Three.js + VRM + voice + emotion. Use for /assistant. |
| **What to add?** | Amica (talking assistant), Cronicle (24/7), openlit (observability), Auto-Company rules, vibecraft (3D show), go-whatsapp, hexstrike. |
