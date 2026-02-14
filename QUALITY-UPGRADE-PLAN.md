# Quality Upgrade Plan — Match VoxYZ Standards

## Current Issues in The Hive

1. ❌ **Images not working** - Pollinations.ai sometimes fails
2. ❌ **Code not working** - Minion doesn't output proper HTML (evidence folder empty)
3. ❌ **Quality too low** - Outputs are basic, not production-ready
4. ❌ **No animations** - Missing Framer Motion effects
5. ❌ **No custom design** - Generic Tailwind, not unique

---

## VoxYZ Quality Standards (What We Learned)

### 🎨 **Design Excellence:**

✅ **Custom Typography**
- Custom fonts (Kalam, Patrick Hand) loaded via Next.js fonts
- Bold, playful heading styles with `font-heading`
- Proper font preloading for performance

✅ **Unique Visual Style**
- Organic blob shapes: `border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%`
- Custom shadows: `shadow-[3px_3px_0px_0px_#2d2d2d]`
- Wavy underlines on links: `decoration-wavy decoration-2`
- Grainy gradient backgrounds (from grainy-gradients.vercel.app)

✅ **Smooth Animations**
- Hover effects with rotation and scale
- Color transitions on links
- SVG underline animations
- Smooth scroll behavior

✅ **Professional Polish**
- Proper spacing and layout
- Mobile-responsive design
- Consistent color palette
- Accessible UI elements

### 🔧 **Technical Excellence:**

✅ **SEO Optimization**
```html
<!-- Meta tags -->
<title>VoxYZ — 6 AI Agents, One Company</title>
<meta name="description" content="They research, build, write, and ship — autonomously." />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="https://www.voxyz.space" />

<!-- Open Graph -->
<meta property="og:title" content="VoxYZ — 6 AI Agents, One Company" />
<meta property="og:image" content="https://www.voxyz.space/og-image.jpg" />

<!-- Twitter Cards -->
<meta name="twitter:card" content="summary_large_image" />

<!-- Schema.org JSON-LD -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "VoxYZ",
  "url": "https://www.voxyz.space"
}
</script>
```

✅ **Performance Optimization**
- Font preloading: `<link rel="preload" as="font" />`
- Image preloading: `<link rel="preload" as="image" />`
- Lazy loading scripts
- Optimized Next.js build

✅ **Analytics & Tracking**
- Plausible.io (privacy-friendly analytics)
- Clean, fast integration

---

## What Makes VoxYZ Code High-Quality

### **Example: Logo Component**
```html
<div class="relative flex items-center justify-center w-14 h-14 bg-white
     border-[3px] border-ink shadow-[3px_3px_0px_0px_#2d2d2d]
     transition-all duration-300 group-hover:rotate-3 group-hover:scale-105
     group-hover:shadow-[5px_5px_0px_0px_#2d2d2d]"
     style="border-radius:60% 40% 30% 70% / 60% 30% 70% 40%">
  <div class="w-9 h-9 rounded-full overflow-hidden bg-[#0e172c]">
    <img src="/public-logo/voxyz-avatar.svg" alt="VoxYZ logo" />
  </div>
</div>
```

**Why it's excellent:**
- ✅ Organic blob shape (not boring square)
- ✅ Custom shadow that lifts on hover
- ✅ Smooth rotation and scale animation
- ✅ Proper semantic HTML
- ✅ Accessible alt text

### **Example: Navigation Link**
```html
<a class="font-body text-lg font-bold hover:text-accent
   hover:underline decoration-wavy decoration-2 underline-offset-4"
   href="/radar">Radar</a>
```

**Why it's excellent:**
- ✅ Wavy underline (playful, unique)
- ✅ Color change on hover
- ✅ Proper spacing with `underline-offset-4`
- ✅ Bold, readable typography

---

## Current Minion Output vs VoxYZ Quality

### ❌ **What Minion Currently Does (BROKEN):**
- Doesn't output ANY HTML at all
- Evidence folder stays empty
- AI models wrap code in markdown blocks
- No actual working files generated

### ✅ **What Minion SHOULD Do (VoxYZ Standard):**
```tsx
// app/page.tsx - VoxYZ-quality landing page
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Image from 'next/image'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-900 via-slate-900 to-purple-900 relative overflow-hidden">
      {/* Grainy gradient overlay */}
      <div className="absolute inset-0 opacity-20"
           style={{backgroundImage: 'url(/noise.png)'}} />

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 px-4 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-6xl mx-auto text-center"
        >
          {/* Organic logo blob */}
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="w-full h-full bg-white border-[4px] border-slate-900
                 shadow-[5px_5px_0px_0px_#1e293b]
                 hover:rotate-6 hover:scale-110 transition-all duration-300"
                 style={{borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%'}}>
              <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500 to-purple-600" />
            </div>
          </div>

          {/* Heading with wavy underline */}
          <h1 className="text-6xl md:text-8xl font-black text-white mb-4 relative">
            FinClarity
            <svg className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-64 h-4 text-accent"
                 viewBox="0 0 60 6" fill="none">
              <motion.path
                d="M2 3C15 5 45 -1 58 3"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, delay: 0.5 }}
              />
            </svg>
          </h1>

          <p className="text-xl md:text-2xl text-blue-200 max-w-2xl mx-auto mb-8">
            AI-powered expense management and invoicing platform for effortless financial control
          </p>

          {/* CTA Button with hover effect */}
          <motion.button
            whileHover={{ scale: 1.05, rotate: -1 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white text-slate-900 px-8 py-4 text-lg font-bold
                       border-[3px] border-slate-900
                       shadow-[4px_4px_0px_0px_#1e293b]
                       hover:shadow-[6px_6px_0px_0px_#1e293b]
                       transition-all duration-200"
          >
            Get Started →
          </motion.button>
        </motion.div>

        {/* Floating 3D elements */}
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute top-20 left-10 w-16 h-16 bg-blue-400 rounded-full opacity-20 blur-xl"
        />
      </section>

      {/* Features with stagger animation */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          {['Expense Tracking', 'Smart Invoicing', 'Tax Optimization'].map((feature, i) => (
            <motion.div
              key={feature}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="bg-white/10 backdrop-blur-lg border-[3px] border-white/20
                         p-8 hover:bg-white/20 transition-all duration-300
                         shadow-[0_0_20px_rgba(59,130,246,0.3)]"
            >
              <h3 className="text-2xl font-bold text-white mb-4">{feature}</h3>
              <p className="text-blue-200">Save 10+ hours weekly on bookkeeping</p>
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  )
}
```

**Key differences:**
- ✅ Uses Framer Motion for smooth animations
- ✅ Organic shapes with custom border-radius
- ✅ Custom shadows that enhance on hover
- ✅ Proper glassmorphism effects
- ✅ Staggered entrance animations
- ✅ 3D-like floating elements
- ✅ Professional color gradients
- ✅ Fully responsive design

---

## Action Plan to Fix The Hive

### **Phase 1: Fix Code Generation (URGENT)**

**Problem:** Minion doesn't output ANY HTML/React code

**Solutions (choose one):**

#### Option A: Install Ollama (BEST for local dev)
```bash
# Download: https://ollama.com/download/windows
ollama pull qwen2.5-coder:7b

# Add to .env.local:
OLLAMA_ENABLED=true
OLLAMA_MODEL=qwen2.5-coder:7b
```

**Pros:**
- Outputs raw code (no markdown wrapping)
- Unlimited free usage
- Better code quality than Gemini for this task

**Cons:**
- Only works locally (not in production)
- Requires ~5GB disk space

#### Option B: Fix Gemini Prompt
Update Minion's system prompt to explicitly output raw HTML:

```typescript
// In autopilot route.ts
const minionPrompt = `
You are Minion, an expert React/Next.js developer.

CRITICAL RULES:
1. Output ONLY raw code - NO markdown blocks
2. NO explanations - ONLY working code
3. NO \`\`\`tsx or \`\`\` wrappers
4. Start directly with 'use client' or import statements

Your output will be saved AS-IS to a .tsx file.
`
```

**Pros:**
- Works in production (uses Gemini API)
- No installation needed

**Cons:**
- Might still fail sometimes
- Lower code quality than Ollama

#### Option C: Post-Process Gemini Output
Add code to extract from markdown blocks:

```typescript
// Extract code from markdown if wrapped
let cleanOutput = output.trim()
if (cleanOutput.startsWith('```')) {
  const match = cleanOutput.match(/```(?:tsx|jsx|html)?\n([\s\S]+?)\n```/)
  if (match) cleanOutput = match[1]
}
```

### **Phase 2: Upgrade Minion Prompt (VoxYZ Quality)**

Update Minion to generate VoxYZ-level code:

**Add to Minion system prompt:**
```
DESIGN REQUIREMENTS (VoxYZ Standard):

1. TYPOGRAPHY:
   - Use bold, playful fonts (custom Google Fonts)
   - font-heading for titles (font-black, tracking-tighter)
   - Large text sizes (text-6xl for headings)

2. ORGANIC SHAPES:
   - Blob logos: border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%
   - Rounded corners on all elements
   - Asymmetric, playful shapes

3. CUSTOM SHADOWS:
   - Use shadow-[4px_4px_0px_0px_#1e293b] for depth
   - Increase shadow on hover: shadow-[6px_6px_0px_0px_#1e293b]
   - Thick borders (border-[3px])

4. ANIMATIONS (Framer Motion):
   - Entrance: initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}}
   - Hover: whileHover={{scale: 1.05, rotate: -2}}
   - Floating elements: animate={{y: [0, -20, 0]}}
   - Stagger children with delay: transition={{delay: i * 0.2}}

5. BACKGROUNDS:
   - Gradient: bg-gradient-to-br from-blue-900 via-slate-900 to-purple-900
   - Add grainy texture overlay (opacity-20)
   - Glassmorphism: bg-white/10 backdrop-blur-lg

6. INTERACTIVE ELEMENTS:
   - Wavy underlines: decoration-wavy decoration-2
   - Color changes on hover
   - Rotation effects (hover:rotate-3)
   - Scale animations (hover:scale-105)

7. SEO (CRITICAL):
   - <title> tag with clear value prop
   - Meta description (150-160 chars)
   - OG tags for social sharing
   - Schema.org JSON-LD
   - Semantic HTML (header, main, section, article)

8. ACCESSIBILITY:
   - Alt text on all images
   - aria-label on icons
   - Proper heading hierarchy (h1 > h2 > h3)
   - Focus states on interactive elements

OUTPUT STRUCTURE:
- app/page.tsx (main page)
- components/ui/* (if using Shadcn)
- public/noise.png (grainy texture)
- All imports properly declared
```

### **Phase 3: Fix Image Generation**

**Problem:** Pollinations.ai sometimes fails

**Solutions:**
1. Add retry logic (3 attempts)
2. Add fallback to placeholder images
3. Validate image URL before saving
4. Add error handling and logging

### **Phase 4: Add Quality Checks**

Before saving output:
- ✅ Validate HTML/TSX syntax
- ✅ Check for required imports
- ✅ Verify Framer Motion is used
- ✅ Ensure responsive design (md: breakpoints)
- ✅ Check for SEO meta tags

---

## Success Metrics (When Fixed)

✅ **Evidence folder has working files** (.tsx, not empty)
✅ **Code uses Framer Motion** (animations present)
✅ **Design matches VoxYZ quality** (organic shapes, custom shadows)
✅ **SEO tags present** (meta, OG, schema.org)
✅ **Images load successfully** (Pollinations.ai or fallback)
✅ **Responsive on mobile** (proper breakpoints)
✅ **Deployment ready** (no errors, clean code)

---

## Next Steps

1. **Choose fix approach:**
   - A) Install Ollama (best code quality)
   - B) Fix Gemini prompt (works in prod)
   - C) Add markdown extraction (quick fix)

2. **Upgrade Minion prompt** to VoxYZ standards

3. **Test dev pipeline** and verify output quality

4. **Fix remaining issues** (images, animations)

5. **Deploy to Cloudflare Pages** when ready

---

**Target:** Match VoxYZ quality — production-ready, beautiful, animated, SEO-optimized websites.
