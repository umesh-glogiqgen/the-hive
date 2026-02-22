# GPU Setup — Local AI Stack for Zero Cost

Run 33 agents with your GPU. Zero API costs. Unlimited generation.
This is your #1 competitive advantage over every AI agency paying $2K/month in API fees.

---

## Step 1 — Install Ollama (Local LLM)

```powershell
# Download and install
winget install Ollama.Ollama
# OR: https://ollama.com/download/windows
```

### Choose model based on your GPU VRAM:

| GPU VRAM | Best model | Command |
|----------|-----------|---------|
| 8 GB | Llama 3.1 8B | `ollama pull llama3.1:8b` |
| 12 GB | DeepSeek R1 14B | `ollama pull deepseek-r1:14b` |
| 16 GB | Qwen2.5 Coder 32B (4-bit) | `ollama pull qwen2.5-coder:32b-instruct-q4_K_M` |
| 24 GB | DeepSeek R1 32B | `ollama pull deepseek-r1:32b` |
| 24 GB+ | Llama 3.3 70B (4-bit) | `ollama pull llama3.3:70b-instruct-q4_K_M` |

### Set in .env.local:
```
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=deepseek-r1:14b
OLLAMA_ENABLED=true
```

Ollama starts automatically on boot. Test it:
```powershell
ollama run deepseek-r1:14b "Write a one-sentence pitch for an AI agency"
```

---

## Step 2 — Install AUTOMATIC1111 (Local Image Gen — FLUX quality)

```powershell
# Prerequisites: Python 3.10+, Git
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui.git C:\AI\a1111
cd C:\AI\a1111

# Run with API enabled (required for The Hive)
.\webui.bat --api --nowebui --xformers
```

### Download FLUX model (best quality, free):
1. Go to: https://huggingface.co/black-forest-labs/FLUX.1-dev
2. Download `flux1-dev.safetensors` → save to `C:\AI\a1111\models\Stable-diffusion\`
3. Restart A1111

**Simpler alternative — use Fooocus (easier setup):**
```powershell
git clone https://github.com/lllyasviel/Fooocus.git C:\AI\fooocus
cd C:\AI\fooocus
# Run: python launch.py --share
# API: python launch.py --share --always-high-vram
```

### Set in .env.local:
```
LOCAL_IMG_URL=http://localhost:7860
```

Test image gen:
```powershell
curl -X POST http://localhost:7860/sdapi/v1/txt2img `
  -H "Content-Type: application/json" `
  -d '{"prompt":"a futuristic AI company logo, dark background, amber glow","steps":20}'
```

---

## Step 3 — Local Video Generation (Wan2.1 — best free video)

Wan2.1 is better than Sora for short clips. Free. Local.

```powershell
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
pip install git+https://github.com/Wan-Video/Wan2.1.git
```

Or use the ComfyUI + Wan2.1 node (easier):
1. Install ComfyUI: https://github.com/comfyanonymous/ComfyUI
2. Install: ComfyUI-WanVideoWrapper node
3. Download Wan2.1-T2V-1.3B model from HuggingFace

**Set a simple API wrapper** — see `scripts/local-video-api.py` below.

---

## Step 4 — Wire Everything to The Hive

Add to `.env.local` (and Vercel env vars):
```
# Local GPU (when running locally)
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=deepseek-r1:14b
OLLAMA_ENABLED=true
LOCAL_IMG_URL=http://localhost:7860

# NVIDIA Cloud (when deployed on Vercel — your GPU isn't accessible)
NVIDIA_API_KEY=nvapi-YOURNEWKEYHERE
```

**Important:** Vercel runs in the cloud — it can't reach your local GPU.
- Local dev: agents use your GPU (Ollama + A1111)
- Vercel prod: agents use NVIDIA NIM + Groq + Gemini (all free tier)

---

## The Cost Comparison

| Setup | Monthly API cost | Image quality | Video | Speed |
|-------|-----------------|--------------|-------|-------|
| Most AI agencies | $1,000-5,000 | Good | Paid | Medium |
| The Hive (cloud only) | $0 (free tiers) | Good | Images only | Fast |
| **The Hive + Your GPU** | **$0** | **Best** | **Real video** | **Instant** |

You win on every dimension when running locally.

---

## GPU Model Recommendations by Card

**RTX 3060 (12GB):**
- Ollama: `deepseek-r1:14b` or `qwen2.5-coder:14b`
- Images: SDXL or FLUX.1-schnell (faster)
- Video: Wan2.1-1.3B

**RTX 3080/3090 (10/24GB):**
- Ollama: `deepseek-r1:32b` or `llama3.3:70b-q4`
- Images: FLUX.1-dev (best quality)
- Video: Wan2.1-14B (better quality)

**RTX 4080/4090 (16/24GB):**
- Ollama: `deepseek-r1:32b` or `llama3.3:70b-q8` (near-GPT4 quality)
- Images: FLUX.1-dev with LoRA fine-tuning
- Video: Wan2.1-14B + real-time preview

---

## Quick Test — Is It Working?

```powershell
# Test Ollama
curl http://localhost:11434/api/generate -d '{"model":"deepseek-r1:14b","prompt":"hello"}'

# Test A1111 image gen
curl http://localhost:7860/sdapi/v1/txt2img -H "Content-Type: application/json" `
  -d '{"prompt":"a bee in a hexagonal hive","steps":10,"width":512,"height":512}'

# Test The Hive health (after starting app)
curl http://localhost:3000/api/health
```

Once Ollama is running and OLLAMA_ENABLED=true is set, The Hive automatically uses
your GPU for all 33 agents — unlimited, instant, zero cost.
