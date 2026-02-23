# Use Full Repos — What We Have, What to Use, How

> 4D search result + airllm + all remaining repos we should use.

---

## 1. 4D Repo Search Result

**Searched:** 4d, 4D, four dimension, tesseract, hyperspace, hypercube, geometric control across the repo.

**Only 4D repo found:** **VerseCrafter**

- **Full name:** "VerseCrafter: Dynamic Realistic Video World Model with 4D Geometric Control"
- **Location:** `_repos/VerseCrafter`
- **Already in The Hive:** Studio (`/studio`), `lib/services/versecrafter-service.ts`
- **4D meaning:** 3D space + time → camera + object motion control

There is no other 4D-specific repo in the workspace. If you saw another "4D" name elsewhere, it may be a different project (e.g. 4D visualization math libs); we only have VerseCrafter for 4D geometric video.

---

## 2. Repos We Should Use — Full List (Priority Order)

### Tier 1 — Use First (Foundation + Free AI + 24/7)

| # | Repo | What it does | How to use it |
|---|------|--------------|----------------|
| 1 | **airllm** | 70B LLM on 4GB VRAM — FREE unlimited local AI | Run Python server that wraps airllm with OpenAI-compatible API; add `AIRLLM_URL` to ai-service as last fallback. Or run: `pip install airllm` + small FastAPI in _repos/airllm that exposes `/v1/chat/completions`. |
| 2 | **Cronicle** | 24/7 job scheduler (cron on steroids) | Run on VPS or always-on PC; schedule `GET https://your-app/api/cron/master` every 6h. No code change in The Hive. |
| 3 | **statusnook** | Public status page | Deploy; link from The Hive footer "Systems operational". |
| 4 | **openlit** | LLM observability + cost | Add OpenLit SDK to the-hive; track every call to Groq/Gemini/airllm. |
| 5 | **VerseCrafter** | 4D geometric video | Already used in Studio. Add: batch 4D from agent outputs, camera presets per agent. |

### Tier 2 — AI + Memory + Voice

| # | Repo | What it does | How to use it |
|---|------|--------------|----------------|
| 6 | **openwhale** | Multi-provider AI routing | Use as failover/orchestration: Groq → Gemini → OpenRouter → airllm. |
| 7 | **Memori** or **claude-brain** | Long-term agent memory | Replace or extend current memory-service; persist across sessions. |
| 8 | **amica** | 3D avatar + voice + emotions | Add `/assistant` page; embed or iframe; wire chat backend to Hivemind. |
| 9 | **voice-chat** | Real-time voice (Whisper + LLM + TTS) | "Hey Hive" on dashboard; STT → route to engine. |
| 10 | **AI-Researcher** | Automated deep research | Scout/Sage pipeline: run research agent; feed results into tasks. |

### Tier 3 — Distribution + Video + Build

| # | Repo | What it does | How to use it |
|---|------|--------------|----------------|
| 11 | **go-whatsapp-web-multidevice** | WhatsApp REST API | Client channel; bot responds with status/proposals. |
| 12 | **vibecraft** | 3D visualization of agents | /live or /show: agents as 3D nodes at stations; real-time movement. |
| 13 | **videoeditor** | AI video editing | Post-process Pixel/Studio outputs; trim, captions, multi-clip. |
| 14 | **ralph** | Story-driven autonomous coding | Compare with our dev pipeline; adopt "story" handoff pattern. |
| 15 | **napkins** | Screenshot → working app | Minion/Flux: screenshot of a UI → generate app. |

### Tier 4 — Security + OS + Skills

| # | Repo | What it does | How to use it |
|---|------|--------------|----------------|
| 16 | **hexstrike-ai** | MCP server — 150+ security tools | Security pipeline; "Free scan" product; Phantom/Cipher agents. |
| 17 | **awesome-agent-skills** | 565+ agent skills | Copy useful skills into `skills/`; reference in skill-service. |
| 18 | **arozos** or **Aurora-OS.js** | Web-based OS | Optional: full browser OS shell for "NeuralOS" style UI. |
| 19 | **restreamer** | Live streaming | Stream /live or agent activity to YouTube/Twitch. |
| 20 | **social_stream** | Multi-platform streaming | Post to 15+ platforms in one flow. |

### Tier 5 — Reference + Optional

| # | Repo | What it does | How to use it |
|---|------|--------------|----------------|
| 21 | **Auto-Company** | 14-agent, convergence rules | Use: guardrails doc, Munger pre-mortem, "Ship > Plan > Discuss". |
| 22 | **skill-compose** | Compose skills together | Orchestrate multi-skill tasks. |
| 23 | **nanobot** | Lightweight AI agent | Alternative agent runtime if we need smaller footprint. |
| 24 | **threejs-skills** | 10 Three.js skills | 3D/WebGL prompts for Canvas or Showcase. |
| 25 | **Pake** | Wrap URL as desktop app | Package The Hive as 5MB desktop app. |

---

## 3. How to Use airllm (Free Unlimited Local AI)

**airllm** is Python; The Hive is Next.js. Two options:

### Option A: Wrapper API (recommended)

1. In `_repos/airllm` (or new folder), create a small FastAPI app:
   - Load model once: `AutoModel.from_pretrained("garage-bAInd/Platypus2-70B-instruct")` or smaller model for 4GB.
   - Expose `POST /v1/chat/completions` (OpenAI-compatible).
   - Run on GPU machine: `uvicorn app:app --host 0.0.0.0 --port 8000`.
2. In The Hive `.env.local`: `AIRLLM_URL=http://your-gpu-machine:8000`.
3. In `lib/services/ai-service.ts`: add a fallback that calls `AIRLLM_URL/v1/chat/completions` when Gemini/Groq fail (same as Ollama fallback pattern).

### Option B: Use Ollama instead

- Ollama is already in `.env.example` (OLLAMA_HOST). Run Ollama on same machine; ai-service can call it as OpenAI-compatible.
- airllm advantage: runs 70B on 4GB VRAM; Ollama typically needs more for 70B. Use airllm if you have low VRAM.

---

## 4. Remaining Repos (From 52) — All Listed

Use the table below to tick off as you integrate.

| Repo | Use? | Tier |
|------|-----|------|
| airllm | ✅ Yes — free local AI | 1 |
| Cronicle | ✅ Yes — 24/7 cron | 1 |
| statusnook | ✅ Yes — status page | 1 |
| openlit | ✅ Yes — observability | 1 |
| VerseCrafter | ✅ Already in Studio | 1 |
| openwhale | ✅ Yes — AI failover | 2 |
| Memori | ✅ Yes — memory | 2 |
| claude-brain | ✅ Yes — memory | 2 |
| amica | ✅ Yes — 3D voice assistant | 2 |
| voice-chat | ✅ Yes — voice control | 2 |
| AI-Researcher | ✅ Yes — deep research | 2 |
| go-whatsapp-web-multidevice | ✅ Yes — WhatsApp | 3 |
| vibecraft | ✅ Yes — 3D show | 3 |
| videoeditor | ✅ Yes — video edit | 3 |
| ralph | ✅ Yes — dev pipeline | 3 |
| napkins | ✅ Yes — screenshot→app | 3 |
| hexstrike-ai | ✅ Yes — security | 4 |
| awesome-agent-skills | ✅ Yes — skills | 4 |
| arozos | Optional — web OS | 4 |
| Aurora-OS.js | Optional — web OS | 4 |
| restreamer | ✅ Yes — streaming | 4 |
| social_stream | ✅ Yes — multi-post | 4 |
| Auto-Company | ✅ Reference only | 5 |
| skill-compose | ✅ Yes — compose skills | 5 |
| nanobot | Optional | 5 |
| threejs-skills | ✅ Yes — 3D skills | 5 |
| Pake | Optional — desktop app | 5 |
| deepresearch-datagen-cli | ✅ Research pipeline | — |
| production-agentic-rag-course | Reference | — |
| awesome-ai-system-prompts | ✅ Prompts | — |
| antigravity-awesome-skills | ✅ Skills | — |
| awesome-n8n-templates | ✅ n8n | — |
| seo-checklist | ✅ SEO | — |
| it-tools | Optional — dev tools | — |
| codemap | Optional — code viz | — |
| gilfoyle | Optional — IaC | — |
| sherlock | ✅ OSINT | — |
| CLOAK | ✅ Security TTPs | — |
| Dark-Web-Osint-Tools- | ✅ OSINT | — |
| camofox-browser | Already used (job search) | — |
| picoclaw | Optional — lightweight bot | — |
| picobot | Optional | — |
| portal | Optional | — |
| WebRL | Reference | — |

---

## 5. Summary

| Question | Answer |
|----------|--------|
| **4D repo?** | Only **VerseCrafter** (already in use). No other 4D repo in workspace. |
| **airllm?** | Use: run Python OpenAI-compatible API wrapper; add `AIRLLM_URL` fallback in ai-service. |
| **Remaining repos we should use?** | Tier 1–5 above: airllm, Cronicle, statusnook, openlit, openwhale, Memori, amica, voice-chat, AI-Researcher, go-whatsapp, vibecraft, videoeditor, ralph, napkins, hexstrike-ai, awesome-agent-skills, restreamer, social_stream, Auto-Company (reference), skill-compose, threejs-skills, + SEO/prompts/OSINT. |
| **Order to use them?** | 1) airllm (or Ollama) + Cronicle + statusnook + openlit. 2) amica + voice-chat + Memori. 3) vibecraft + go-whatsapp + videoeditor. 4) hexstrike + awesome-agent-skills. |
