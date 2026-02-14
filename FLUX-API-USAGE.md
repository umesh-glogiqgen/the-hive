# Flux Agent - API Usage Guide

## 🎯 How Flux Works (Automated)

When you submit a task to Flux, it:
1. **Receives task** with title and input data
2. **Auto-generates enhanced prompt** using Builder.io best practices
3. **Sends prompt to AI** (Groq for speed)
4. **Returns component code** (TypeScript + Tailwind + shadcn/ui)
5. **Stores result** in task output

**No manual copy-paste needed!** 🎉

---

## 📡 API Endpoints

### Create Task for Flux

```bash
POST /api/tasks
Content-Type: application/json

{
  "title": "Build Ferrari Hero Section",
  "description": "Create a hero section for Ferrari showroom",
  "agent_id": "flux",
  "input": {
    "projectType": "landing-page",
    "theme": "Luxury Automotive",
    "industry": "Ferrari Showroom",
    "colors": ["#D40000", "#000000"],
    "fonts": ["Playfair Display", "Inter"],
    "features": ["Full-screen video", "CTA buttons"]
  }
}
```

### Response

```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "agent_id": "flux",
  "title": "Build Ferrari Hero Section",
  "status": "queued",
  "created_at": "2026-02-14T10:30:00Z"
}
```

---

## 🚀 Usage Examples

### Example 1: Ferrari Showroom Hero

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build Ferrari showroom hero with video",
    "agent_id": "flux",
    "input": {
      "projectType": "landing-page",
      "theme": "Luxury Automotive",
      "colors": ["#D40000", "#000000"],
      "fonts": ["Playfair Display", "Inter"]
    }
  }'
```

**Flux will:**
- Detect "Ferrari" in title
- Use Ferrari preset prompt template
- Generate HeroSection component
- Include video background, CTAs, animations
- Return TypeScript code ready to use

---

### Example 2: Gaming Portfolio Particle Hero

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Create gaming portfolio particle hero",
    "agent_id": "flux",
    "input": {
      "projectType": "portfolio",
      "theme": "Cyberpunk Command Center",
      "colors": ["#9333EA", "#06B6D4", "#EC4899"],
      "fonts": ["Rajdhani", "Space Mono"],
      "features": ["Three.js particles", "Mouse interaction"]
    }
  }'
```

**Flux will:**
- Detect "gaming" + "portfolio" in title
- Use Gaming preset template
- Generate ParticleHero component
- Include Three.js setup, particle system, mouse tracking
- Return complete React Three Fiber code

---

### Example 3: Journal App Calendar

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build journal app calendar view",
    "agent_id": "flux",
    "input": {
      "projectType": "app",
      "theme": "Late-Night Café",
      "colors": ["#F59E0B", "#78350F", "#FEF3C7"],
      "fonts": ["Crimson Pro", "Lora"],
      "features": ["Mood indicators", "Entry count badges"]
    }
  }'
```

**Flux will:**
- Detect "journal" + "calendar" in title
- Use Journal preset template
- Generate JournalCalendar component
- Include shadcn/ui Calendar, mood dots, custom styling
- Return TypeScript code with date-fns integration

---

### Example 4: Custom Component

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Design pricing table component",
    "description": "Create a pricing table with 3 tiers (Basic, Pro, Enterprise). Include feature lists, pricing toggle (monthly/yearly), and highlight Pro tier.",
    "agent_id": "flux",
    "input": {
      "projectType": "component",
      "theme": "SaaS Modern",
      "colors": ["#3B82F6", "#1E40AF"],
      "features": ["3 tiers", "Toggle switch", "Highlight middle"]
    }
  }'
```

**Flux will:**
- Use AI to generate custom prompt
- Create detailed component spec
- Generate PricingTable component
- Include shadcn/ui components (Card, Button, Switch)
- Return production-ready code

---

## 🔄 Full Workflow Example

### Step 1: Create Task
```javascript
const response = await fetch('/api/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Build Ferrari hero section',
    agent_id: 'flux',
    input: {
      projectType: 'landing-page',
      theme: 'Luxury Automotive'
    }
  })
});

const task = await response.json();
console.log('Task created:', task.id);
```

### Step 2: Engine Processes Task
```bash
POST /api/engine/tick
```

The engine will:
1. Assign task to Flux
2. Flux generates enhanced prompt
3. Flux sends to AI (Groq)
4. AI returns component code
5. Task marked as completed

### Step 3: Get Result
```javascript
const taskResult = await fetch(`/api/tasks/${task.id}`);
const data = await taskResult.json();

console.log('Generated code:');
console.log(data.output.result);

// Save to file
const code = data.output.result.split('---')[0]; // Get code part
await fs.writeFile('components/HeroSection.tsx', code);
```

---

## 📋 Input Schema

```typescript
interface FluxTaskInput {
  // Project type (auto-selects template)
  projectType: "landing-page" | "portfolio" | "app" | "component" | "custom";

  // Theme/aesthetic (optional)
  theme?: string; // e.g., "Luxury Automotive", "Cyberpunk", "Late-Night Café"

  // Industry context (optional)
  industry?: string; // e.g., "Ferrari Showroom", "Gaming Studio"

  // Features to include (optional)
  features?: string[]; // e.g., ["Video background", "CTA buttons"]

  // Color palette (optional)
  colors?: string[]; // e.g., ["#D40000", "#000000"]

  // Font families (optional)
  fonts?: string[]; // e.g., ["Playfair Display", "Inter"]

  // Sections to build (optional)
  sections?: string[]; // e.g., ["hero", "features", "contact"]

  // Custom prompt (used if no preset matches)
  customPrompt?: string;
}
```

---

## 🎨 Preset Detection

Flux automatically detects project type from task title:

| Keywords in Title | Preset Used | Template |
|-------------------|-------------|----------|
| "ferrari", "showroom" | Ferrari | Luxury automotive landing page |
| "gaming", "portfolio", "cyberpunk" | Gaming | Cyberpunk portfolio |
| "journal", "diary", "café" | Journal | Cozy journal app |
| Custom title | Custom | AI-generated prompt |

---

## 📊 Response Format

```json
{
  "id": "...",
  "agent_id": "flux",
  "title": "Build Ferrari Hero Section",
  "status": "completed",
  "output": {
    "result": "# Generated Component\n\n```tsx\n...\n```\n\n---\n\n# Prompt Used\n\n...",
    "images": [],
    "videos": []
  },
  "created_at": "...",
  "completed_at": "..."
}
```

The `output.result` contains:
1. **Generated Component Code** (TypeScript)
2. **Prompt Used** (for transparency)

---

## 🛠️ Integration with Dev Pipeline

### Flux → Minion → Lint → Probe → Xalt

```bash
# 1. Flux designs the component
POST /api/tasks
{
  "title": "Design hero section",
  "agent_id": "flux"
}

# 2. Minion implements it
POST /api/tasks
{
  "title": "Implement hero section from Flux design",
  "agent_id": "minion",
  "description": "Use the component code from task [flux-task-id]"
}

# 3. Lint reviews
POST /api/tasks
{
  "title": "Review hero section code",
  "agent_id": "lint"
}

# 4. Probe tests
POST /api/tasks
{
  "title": "Test hero section",
  "agent_id": "probe"
}

# 5. Xalt deploys
POST /api/tasks
{
  "title": "Deploy hero section",
  "agent_id": "xalt"
}
```

### Or use Autopilot (runs full pipeline)

```bash
POST /api/engine/autopilot
{
  "team": "dev",
  "initialTask": "Build Ferrari showroom landing page"
}
```

Autopilot will:
- Spark finds problem → **Flux designs UX** → Minion codes → Lint reviews → Probe tests → Xalt deploys

---

## 🎯 Best Practices

### 1. **Be Specific in Titles**
❌ Bad: "Create component"
✅ Good: "Build Ferrari hero section with video background"

### 2. **Use Input Data for Context**
```json
{
  "input": {
    "theme": "Luxury",
    "colors": ["#D40000"],
    "features": ["Video", "CTAs"]
  }
}
```

### 3. **Let Flux Handle Prompts**
Don't write prompts yourself - just describe what you need:
```json
{
  "title": "Design pricing table",
  "description": "3 tiers, monthly/yearly toggle, highlight Pro"
}
```

### 4. **Chain Tasks**
Use Flux output in next task:
```bash
# Task 1: Flux designs
# Task 2: Minion implements using Task 1 output
```

---

## 🚀 Try It Now!

### Quick Test (Ferrari Hero)
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build Ferrari hero section",
    "agent_id": "flux",
    "input": {
      "projectType": "landing-page"
    }
  }'

# Then process it
curl -X POST http://localhost:3000/api/engine/tick

# Check results in Supabase or dashboard
```

---

## 📚 Related Files

- [FLUX-DESIGN-TOOLS.md](FLUX-DESIGN-TOOLS.md) - Tools guide (Figma, shadcn/ui, v0.dev)
- [FLUX-PROJECT-PROMPTS.md](FLUX-PROJECT-PROMPTS.md) - Prompt templates (reference)
- [lib/services/flux-prompt-generator.ts](lib/services/flux-prompt-generator.ts) - Prompt generator (code)
- [lib/services/figma-service.ts](lib/services/figma-service.ts) - Figma API integration

---

**Flux is ready to design! 🎨✨**
