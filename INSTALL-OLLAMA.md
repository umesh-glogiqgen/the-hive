# Install Ollama for Perfect Code Generation

## Why Ollama?
- **Qwen 2.5 Coder** outputs raw HTML/React code (not markdown-wrapped)
- Unlimited free usage (runs locally)
- Won't slow your laptop (only active during generation)

---

## Step 1: Download Ollama (1 minute)

1. Visit: https://ollama.com/download/windows
2. Download **OllamaSetup.exe** (~600MB)
3. Run the installer
4. Click "Install" → Done!

---

## Step 2: Install Qwen 2.5 Coder Model (3 minutes)

Open PowerShell or Command Prompt:

```bash
ollama pull qwen2.5-coder:7b
```

This downloads the model (~4.7GB). Wait for "success" message.

---

## Step 3: Test Ollama (30 seconds)

```bash
ollama run qwen2.5-coder:7b "Write a simple HTML button with Tailwind CSS"
```

You should see raw HTML code output (no markdown blocks).

---

## Step 4: Enable Ollama in The Hive

Add to `.env.local`:

```env
# Ollama (local, unlimited, BEST code generation)
OLLAMA_ENABLED=true
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=qwen2.5-coder:7b
```

---

## Step 5: Test The Hive Pipeline

```bash
cd c:\Users\HP\ship-faster\the-hive
npm run dev
```

Visit http://localhost:3000 and trigger a dev pipeline. Ollama will now generate perfect code!

---

## Performance Impact

**Idle**: ~100MB RAM, 0% CPU
**Generating**: ~4-6GB RAM, high CPU for 10-30 seconds
**After generation**: Back to idle

**Total disk space**: ~5GB (model file)

---

## Uninstall (if needed)

```bash
# Remove model
ollama rm qwen2.5-coder:7b

# Uninstall Ollama
# Go to: Settings > Apps > Ollama > Uninstall
```

---

## Expected Output Quality

**Before (Gemini):**
```
Here's a React component for your landing page:
\`\`\`jsx
const LandingPage = () => {
  return <div>Hello</div>
}
\`\`\`
```

**After (Ollama Qwen 2.5 Coder):**
```jsx
const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-slate-900">
      <motion.div initial={{opacity: 0}} animate={{opacity: 1}}>
        <h1 className="text-5xl font-bold">FinClarity</h1>
      </motion.div>
    </div>
  )
}
```

Raw code, ready to save!
