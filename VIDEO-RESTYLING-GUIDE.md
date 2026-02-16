# Video Restyling with Decart AI - Complete Guide

## 🎬 **What is Video Restyling?**

Transform ANY video into different artistic styles:
- **Anime** - Vibrant colors, cel shading, Japanese animation style
- **Cartoon** - Bold outlines, flat colors, animated look
- **3D Render** - Realistic lighting, materials, CGI style
- **Cyberpunk** - Neon lights, futuristic, dystopian aesthetics
- **Watercolor** - Soft brushstrokes, painting style
- **Sketch** - Hand-drawn, pencil art style
- **Oil Painting** - Rich textures, classical art
- **Pixel Art** - Retro 8-bit, video game style

**Example:**
```
Input Video:  Person walking in city
Output Video: Same person, same motion, but in anime style!
```

---

## 🚀 **Setup (5 minutes)**

### **Step 1: Get API Key**

1. Visit: https://platform.decart.ai/
2. Sign up for free account
3. Go to: API Keys section
4. Create new key
5. Copy the key

### **Step 2: Add to The Hive**

Add to `.env.local`:
```env
DECART_API_KEY=your-key-here
```

### **Step 3: Test**

```typescript
import { restyleVideo } from '@/lib/services/video-restyle'

const originalVideo = "https://example.com/video.mp4"
const animeVideo = await restyleVideo(originalVideo, {
  style: "anime"
})

console.log("Restyled video:", animeVideo)
```

---

## 💡 **How to Use in The Hive**

### **Method 1: Pixel Agent Auto-Restyle**

Pixel agent can automatically restyle generated videos:

```typescript
// In Pixel agent workflow:
1. Generate video (text-to-video)
2. Restyle to anime/cartoon/3D
3. Upload to Supabase
4. Post to social media
```

### **Method 2: Manual API Call**

Create a restyle endpoint:

```typescript
// app/api/video/restyle/route.ts
import { restyleVideo } from '@/lib/services/video-restyle'

export async function POST(req: Request) {
  const { videoUrl, style } = await req.json()

  const restyled = await restyleVideo(videoUrl, {
    style,
    onProgress: (status) => {
      console.log(`Progress: ${status}`)
    }
  })

  return Response.json({ url: restyled })
}
```

Usage:
```bash
curl -X POST http://localhost:3000/api/video/restyle \
  -H "Content-Type: application/json" \
  -d '{
    "videoUrl": "https://example.com/video.mp4",
    "style": "anime"
  }'
```

### **Method 3: Batch Processing**

Restyle multiple videos at once:

```typescript
import { restyleVideoBatch } from '@/lib/services/video-restyle'

const videos = [
  { url: "video1.mp4", style: "anime" },
  { url: "video2.mp4", style: "cyberpunk" },
  { url: "video3.mp4", style: "3d-render" }
]

const restyled = await restyleVideoBatch(videos, (i, total) => {
  console.log(`Processing ${i}/${total}...`)
})
```

---

## 🎨 **Available Styles**

### **1. Anime** 🇯🇵
```typescript
await restyleVideo(videoUrl, { style: "anime" })
```
- **Best for:** People, action scenes, storytelling
- **Characteristics:** Vibrant colors, cel shading, expressive
- **Use cases:** Social media content, promotional videos

### **2. Cartoon** 🎨
```typescript
await restyleVideo(videoUrl, { style: "cartoon" })
```
- **Best for:** Fun content, kids videos, explainers
- **Characteristics:** Bold outlines, flat colors, playful
- **Use cases:** Educational videos, brand mascots

### **3. 3D Render** 🎮
```typescript
await restyleVideo(videoUrl, { style: "3d-render" })
```
- **Best for:** Product demos, architecture, games
- **Characteristics:** Realistic lighting, materials, depth
- **Use cases:** Product showcases, real estate

### **4. Cyberpunk** 🌃
```typescript
await restyleVideo(videoUrl, { style: "cyberpunk" })
```
- **Best for:** Tech content, futuristic themes
- **Characteristics:** Neon lights, dark atmosphere, sci-fi
- **Use cases:** Tech demos, music videos

### **5. Watercolor** 🖌️
```typescript
await restyleVideo(videoUrl, { style: "watercolor" })
```
- **Best for:** Artistic content, elegant videos
- **Characteristics:** Soft brushstrokes, dreamy, artistic
- **Use cases:** Wedding videos, art portfolios

### **6. Sketch** ✏️
```typescript
await restyleVideo(videoUrl, { style: "sketch" })
```
- **Best for:** Storyboards, artistic content
- **Characteristics:** Hand-drawn, pencil lines, black & white
- **Use cases:** Concept art, animations

### **7. Oil Painting** 🎨
```typescript
await restyleVideo(videoUrl, { style: "oil_painting" })
```
- **Best for:** Classic art style, elegant videos
- **Characteristics:** Rich textures, painterly, classical
- **Use cases:** Art videos, documentaries

### **8. Pixel Art** 👾
```typescript
await restyleVideo(videoUrl, { style: "pixel_art" })
```
- **Best for:** Retro content, gaming videos
- **Characteristics:** 8-bit style, blocky, nostalgic
- **Use cases:** Game trailers, retro content

---

## 🔧 **Advanced Usage**

### **Custom Prompts**

Override default style with custom prompt:

```typescript
await restyleVideo(videoUrl, {
  style: "anime",
  customPrompt: "Transform to Studio Ghibli style with soft colors, nature scenes, and magical atmosphere"
})
```

### **Progress Tracking**

Monitor restyling progress:

```typescript
await restyleVideo(videoUrl, {
  style: "cyberpunk",
  onProgress: (status) => {
    if (status === "queued") console.log("⏳ Queued...")
    if (status === "processing") console.log("🎨 Restyling...")
    if (status === "completed") console.log("✅ Done!")
  }
})
```

### **Quick Presets**

Use convenience functions:

```typescript
import { quickRestyle } from '@/lib/services/video-restyle'

// One-liners:
const anime = await quickRestyle.makeAnime(videoUrl)
const cyberpunk = await quickRestyle.makeCyberpunk(videoUrl)
const cartoon = await quickRestyle.makeCartoon(videoUrl)
const threeD = await quickRestyle.make3D(videoUrl)
```

---

## 🎯 **Use Cases for The Hive**

### **Content Marketing**
```
1. Generate stock video
2. Restyle to anime for Instagram Reels
3. Restyle to cartoon for TikTok
4. Restyle to cyberpunk for Twitter
→ Same content, 3 different styles, 3x engagement
```

### **Client Work**
```
1. Shoot video for client
2. Offer 3 style options:
   - Original
   - Anime
   - 3D Render
3. Client picks favorite
4. Deliver final video
→ Higher value, premium pricing
```

### **Social Media Automation**
```
1. Pixel agent generates weekly video
2. Auto-restyle to anime
3. Post to Telegram/Bluesky
4. Track engagement
→ Consistent, unique content
```

---

## 💰 **Pricing & Limits**

**Decart AI Pricing:**
- Free tier: Check https://platform.decart.ai/pricing
- Pay-as-you-go: $X per minute of video
- Processing time: ~5-10 minutes per minute of video

**Comparison:**
- **Manual video editing:** $50-200/hour (human editor)
- **Stock video:** $50-500 per clip
- **AI restyling:** $X per video (automated)

---

## 🔐 **Security & Privacy**

**What gets sent to Decart:**
- Original video file
- Style prompt

**What stays private:**
- Your API key (never exposed)
- Local files (not uploaded)

**Data retention:**
- Decart stores videos temporarily for processing
- Check their privacy policy: https://platform.decart.ai/privacy

---

## 🎬 **Pixel Agent Integration**

Update Pixel agent to use video restyling:

```typescript
// lib/agents/definitions.ts - Pixel agent

{
  id: "pixel",
  name: "Pixel",
  role: "Video Creator & Stylist",
  description: "Generates videos and transforms them to anime, cartoon, 3D, and artistic styles",
  capabilities: [
    "Text-to-video generation",
    "Video restyling (8 styles)",
    "Batch processing",
    "Social media optimization"
  ]
}
```

**Workflow:**
```
1. User: "Create anime video about AI trends"
2. Pixel: Generates base video
3. Pixel: Restyles to anime
4. Pixel: Uploads to Supabase
5. Buzz: Posts to Telegram/Bluesky
```

---

## 📊 **Performance Tips**

**Optimize Processing Time:**
1. Use shorter videos (< 30 seconds faster)
2. Lower resolution = faster processing
3. Batch process during off-hours

**Quality vs Speed:**
- **Fast:** 720p, simple styles (cartoon, sketch)
- **Balanced:** 1080p, anime, watercolor
- **High Quality:** 4K, 3D render, oil painting

---

## 🚨 **Troubleshooting**

### **Error: "API key not set"**
```bash
# Add to .env.local:
DECART_API_KEY=your-key-here
```

### **Error: "Video too large"**
```typescript
// Compress video first or use shorter clip
// Max size: Check Decart AI docs
```

### **Error: "Processing timeout"**
```typescript
// Increase timeout or split into shorter clips
```

---

## 🎉 **Saturday Showcase**

**For deployment demo:**

1. **Generate 3 videos** (Pixel agent)
2. **Restyle to different styles:**
   - Video 1: Anime
   - Video 2: Cyberpunk
   - Video 3: 3D Render
3. **Show in gallery:**
   - Side-by-side comparison
   - Before/After slider
4. **Post to social media**
5. **Track engagement**

**Demo Script:**
```
"Watch Pixel transform a regular video into 8 different artistic styles.
Same content, infinite possibilities.
All automated, all AI-powered."
```

---

## 📚 **Resources**

- **Decart AI Docs:** http://docs.platform.decart.ai/
- **API Reference:** http://docs.platform.decart.ai/models/video/video-restyling
- **Examples:** https://platform.decart.ai/examples
- **Support:** support@decart.ai

---

**Next Steps:**
1. Get Decart API key
2. Test with sample video
3. Integrate into Pixel agent
4. Deploy on Saturday! 🚀
