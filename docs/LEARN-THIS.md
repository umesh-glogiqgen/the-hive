# YOUR Learning Roadmap — From Zero to Building AI Companies

> This is YOUR personal guide. Not for the agents. For YOU.
> Read this when you feel lost. Come back to this when stuck.

---

## FIRST: How to Think Like an Intelligent Builder

### Rule 1: Think in SYSTEMS, not features

Bad thinking: "I want to add voice commands"
Good thinking: "Voice is an INPUT method. Input → Processing → Output. I need: microphone capture → speech-to-text → task routing → agent execution → result display"

**Always break things into: INPUT → PROCESS → OUTPUT**

Everything in tech is this. Everything.
- Instagram post: (image + caption) → Instagram API → published post
- Voice command: (microphone audio) → speech-to-text API → text command
- AI agent: (text prompt) → LLM API → text response
- Website: (user clicks) → server logic → page renders

### Rule 2: You don't need to know everything. You need to know WHAT TO SEARCH.

You don't memorize code. You learn:
- What is possible
- What tools exist
- How to connect things together
- How to ask the right question to AI/Google

Example: You don't need to know the Instagram API by heart.
You need to know: "Instagram has an API. I can POST images to it. I need an access token."
Then you search: "Instagram Graph API post image Node.js example"

### Rule 3: Build SMALL, then connect

Never try to build everything at once.
- Day 1: Make one button that records your voice
- Day 2: Make that voice convert to text
- Day 3: Make that text create a task
- Day 4: Make the task go to an agent
- Day 5: Now you have voice commands

5 small steps = 1 big feature.

### Rule 4: Read error messages. They tell you exactly what's wrong.

```
Error: Cannot find module '@google/genai'
```
This means: you forgot to install it. Run `npm install @google/genai`

```
Error: GEMINI_API_KEY is not defined
```
This means: you forgot to add the key to `.env.local`

Errors are not scary. They are instructions.

### Rule 5: Copy, then modify, then create

1. **Copy** — find working code (from docs, tutorials, AI)
2. **Modify** — change it to fit your project
3. **Create** — once you understand the pattern, write your own

Never start from zero. Always start from something that works.

---

## WHAT YOU NEED TO LEARN (in order)

### Level 1: The Basics (Week 1-2)

You MUST know these. Without these, nothing else makes sense.

#### 1. JavaScript / TypeScript
- **What:** The language everything runs on (frontend + backend)
- **Learn from:**
  - https://javascript.info (free, best tutorial)
  - YouTube: "JavaScript Full Course" by Bro Code (free, 12 hrs)
- **Focus on:**
  - Variables, functions, objects, arrays
  - async/await (how to wait for API calls)
  - Arrow functions: `const add = (a, b) => a + b`
  - Template literals: `Hello ${name}`
  - Destructuring: `const { name, age } = person`
- **TypeScript extra:**
  - Types: `const name: string = "hello"`
  - Interfaces: `interface Agent { id: string; name: string; }`
  - Just add `: type` after variables. That's 80% of TypeScript.

#### 2. React (the UI framework)
- **What:** How you build web pages with components
- **Learn from:**
  - https://react.dev/learn (official, free, excellent)
  - YouTube: "React Full Course" by Dave Gray
- **Focus on:**
  - Components: `function AgentCard({ name }) { return <div>{name}</div> }`
  - useState: `const [count, setCount] = useState(0)`
  - useEffect: run code when component loads
  - Props: passing data between components
  - Map: `agents.map(a => <AgentCard key={a.id} agent={a} />)`

#### 3. Next.js (the full framework)
- **What:** React + routing + API routes + server-side rendering
- **Learn from:**
  - https://nextjs.org/learn (official free course, ~4 hours)
- **Focus on:**
  - File-based routing: `app/page.tsx` → shows at `/`
  - API routes: `app/api/tasks/route.ts` → API at `/api/tasks`
  - Server vs Client components: `"use client"` at top = runs in browser
  - Layout: `app/layout.tsx` wraps all pages

#### 4. Tailwind CSS (styling)
- **What:** CSS utility classes. Instead of writing CSS files, use class names.
- **Learn from:**
  - https://tailwindcss.com/docs (just search what you need)
- **Key patterns:**
  - `flex items-center gap-2` = horizontal layout with spacing
  - `grid grid-cols-3 gap-4` = 3-column grid
  - `bg-black text-white p-4 rounded-xl` = dark card
  - `hover:bg-gray-800 transition` = hover effect
  - `text-sm font-bold uppercase` = small bold caps text

---

### Level 2: Connecting Things (Week 3-4)

#### 5. APIs — How apps talk to each other
- **What:** You send a request, you get data back. That's it.
- **The only 2 things you need:**
  - `GET` = fetch data ("give me all agents")
  - `POST` = send data ("create a new task")
- **In code:**
  ```typescript
  // GET data
  const response = await fetch("/api/agents");
  const agents = await response.json();

  // POST data
  await fetch("/api/tasks", {
    method: "POST",
    body: JSON.stringify({ title: "Write blog post" }),
  });
  ```
- **Every external service is just an API:**
  - Gemini API = send prompt, get text back
  - Instagram API = send image+caption, it posts for you
  - Supabase API = send query, get database rows back

#### 6. Supabase (database)
- **What:** A database you access through a dashboard or code
- **Learn from:** https://supabase.com/docs/guides/getting-started
- **Think of it as:** A Google Sheet that code can read/write
- **Key operations:**
  ```typescript
  // Read
  const { data } = await supabase.from("agents").select("*");
  // Write
  await supabase.from("tasks").insert({ title: "My task" });
  // Update
  await supabase.from("agents").update({ status: "working" }).eq("id", "minion");
  // Real-time (live updates)
  supabase.channel("agents").on("postgres_changes", ...).subscribe();
  ```

#### 7. Environment Variables (.env)
- **What:** Secret keys stored in a file that code can read
- **Never commit to GitHub** (add `.env.local` to `.gitignore`)
- **How to use:**
  ```
  # .env.local
  GEMINI_API_KEY=abc123
  ```
  ```typescript
  // In code
  const key = process.env.GEMINI_API_KEY;
  ```

---

### Level 3: AI & Agents (Week 5-6)

#### 8. How LLMs work (the AI brain)
- **Simple version:** You send text in, you get text out
- **System prompt:** Tells the AI WHO it is and HOW to behave
- **User prompt:** The actual question/task
- **That's it.** An "AI agent" is just: system prompt + user prompt + saving the output
  ```typescript
  const response = await ai.generateContent({
    model: "gemini-2.0-flash",
    contents: "Write a blog post about AI",
    config: { systemInstruction: "You are Quill, a content writer." },
  });
  ```

#### 9. Prompt Engineering (making AI do what you want)
- **Be specific:** "Write a 200-word blog post about AI agents for a tech audience" > "Write about AI"
- **Give examples:** "Write a caption like: 'Just shipped our new feature! Here's what changed...'"
- **Give format:** "Reply as JSON: { title: '...', body: '...', hashtags: [...] }"
- **Give constraints:** "Keep it under 280 characters for Twitter"
- **Learn from:** https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering

#### 10. Agent Orchestration (making agents work together)
- **Task queue:** tasks go in a list, agents pick them up
- **Routing:** read the task, decide which agent handles it
- **Chaining:** Agent A's output becomes Agent B's input
- **This is the core of The Hive.** Master this pattern.

---

### Level 4: Media & Social (Week 7-8)

#### 11. Web Speech API (voice commands — FREE, built into browser)
- **What:** Browser can listen to your voice and convert to text. No API key needed.
  ```typescript
  const recognition = new webkitSpeechRecognition();
  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    console.log("You said:", text);
    // Now send this text as a task!
  };
  recognition.start(); // Start listening
  ```
- **That's it.** Voice commands = speech-to-text + send as task.

#### 12. Image/Video Generation
- **Images:** Call Pollinations URL (no key) or Replicate API
- **Videos:** Replicate API or Remotion (React-based videos)
- **Motion graphics:** Remotion + React + CSS animations

#### 13. Social Media APIs
- **Instagram:** Facebook Developer → Graph API → post images/videos
- **Twitter/X:** Developer portal → API v2 → post tweets
- **Each platform is just an API call with a token**

---

### Level 5: Advanced (Month 3+)

#### 14. Real-time Systems
- Supabase Realtime, WebSockets, Server-Sent Events
- How to make dashboards update instantly

#### 15. Deployment & DevOps
- Vercel for frontend
- Docker for backend services
- GitHub Actions for CI/CD

#### 16. OpenClaw / Multi-channel
- Setting up messaging bots
- WhatsApp, Discord, Telegram integration

---

## WHAT TO DO RIGHT NOW (Today)

### Immediate Actions (30 minutes)

1. [ ] Get Gemini API key: https://aistudio.google.com/apikey
2. [ ] Get Supabase project: https://supabase.com/dashboard
3. [ ] Copy `.env.local.example` to `.env.local` and add your keys
4. [ ] Open http://localhost:3099 and look at your dashboard

### This Week

1. [ ] Go through https://react.dev/learn (takes ~4 hours)
2. [ ] Go through https://nextjs.org/learn (takes ~4 hours)
3. [ ] Read through the BUILD-PLAN.md Phase 2 and Phase 3
4. [ ] Set up Supabase tables (copy SQL from BUILD-PLAN.md)
5. [ ] Try calling Gemini API from your code

### This Month

1. [ ] Complete Phase 2 (Supabase + real-time)
2. [ ] Complete Phase 3 (AI engine with Gemini)
3. [ ] Complete Phase 4 (content agents)
4. [ ] Add voice commands (Web Speech API — very easy)
5. [ ] Deploy to Vercel

---

## HOW TO THINK ABOUT PROBLEMS

When you're stuck, ask yourself these 5 questions:

### Q1: "What is the INPUT?"
- Voice → microphone audio
- Task → text string
- Design → prompt + style parameters

### Q2: "What is the OUTPUT?"
- Blog post → text string
- Instagram post → image URL + caption
- Design → image file

### Q3: "What CONVERTS input to output?"
- Voice to text → Web Speech API
- Text to blog → Gemini API
- Text to image → Pollinations / Replicate
- Image to Instagram → Graph API

### Q4: "What do I need to STORE?"
- Tasks → Supabase tasks table
- Outputs → Supabase outputs table
- Signals → Supabase signals table

### Q5: "What do I need to SHOW?"
- Agent status → AgentCard component
- Activity log → SignalFeed component
- Results → OutputGallery component

**If you can answer these 5 questions for any feature, you can build it.**

---

## TOOLS TO LEARN WITH (all free)

| Tool | Use For | Link |
|------|---------|------|
| **VS Code** | Write code | https://code.visualstudio.com |
| **GitHub Copilot** | AI autocomplete in editor | Free for students/OSS |
| **Cursor** | AI-powered code editor | https://cursor.com (free tier) |
| **v0.dev** | Generate React components | https://v0.dev (free tier) |
| **Bolt.new** | Build full apps with AI | https://bolt.new |
| **ChatGPT** | Ask coding questions | https://chat.openai.com |
| **Gemini** | Ask coding questions | https://gemini.google.com |
| **YouTube** | Watch tutorials | Search "[topic] tutorial 2025/2026" |
| **javascript.info** | Learn JavaScript | https://javascript.info |
| **react.dev** | Learn React | https://react.dev/learn |
| **nextjs.org** | Learn Next.js | https://nextjs.org/learn |

---

## THE MINDSET

1. **You don't need permission to build.** Just start.
2. **Errors are normal.** Even senior developers Google errors every day.
3. **AI is your co-pilot.** Use Gemini/ChatGPT to explain code, debug errors, write functions.
4. **Ship ugly first, polish later.** A working ugly app > a beautiful idea in your head.
5. **Learn by building, not by watching.** Tutorials are useful, but building is 10x faster.
6. **Every expert was once a beginner.** The difference is they kept building.

---

## WHEN YOU GET STUCK

1. Copy the error message
2. Paste it into Gemini/ChatGPT and ask "what does this mean and how do I fix it?"
3. If still stuck, search on Google/StackOverflow
4. If still stuck, ask in Discord communities (Next.js Discord, Supabase Discord)
5. If still stuck, simplify — break the problem into smaller pieces

---

## YOUR JOURNEY MAP

```
WHERE YOU ARE NOW
     │
     ▼
[Level 1] JavaScript + React + Next.js + Tailwind
     │     (2 weeks — follow tutorials above)
     ▼
[Level 2] APIs + Supabase + Environment Variables
     │     (2 weeks — build Phase 2-3 of The Hive)
     ▼
[Level 3] AI Agents + Prompt Engineering + Orchestration
     │     (2 weeks — build Phase 4 of The Hive)
     ▼
[Level 4] Media Generation + Social APIs + Voice
     │     (2 weeks — build Phase 5)
     ▼
[Level 5] Deployment + Multi-channel + Advanced
     │     (ongoing — build Phase 6-7)
     ▼
YOU CAN BUILD ANYTHING
```

**Total time to competence: ~2 months of consistent daily practice (1-2 hours/day)**

You're not learning to become a professor. You're learning to BUILD THINGS.
Focus on that and you'll be dangerous fast.
