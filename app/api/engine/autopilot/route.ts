import { NextRequest, NextResponse } from "next/server";

// Force dynamic rendering (skip during build)
export const dynamic = 'force-dynamic';

import { createTask } from "@/lib/services/task-service";
import { createSignal } from "@/lib/services/signal-service";
import { processOneTask } from "@/lib/services/engine";
import { discoverTrendingTopics } from "@/lib/services/trend-service";
import { discoverProblem } from "@/lib/services/problem-service";
import { discoverMarketOpportunity } from "@/lib/services/market-service";
import { huntForJobs } from "@/lib/services/job-search";
import { recordRevenue } from "@/lib/services/revenue-service";
import { postToSocial } from "@/lib/services/social-post";
import type { AgentId } from "@/lib/agents/types";
import {
  createRun,
  writeProposal,
  writeTasks,
  writeContext,
  writeEvidence,
  logEvent,
  type RunArtifacts,
  type RunContext,
} from "@/lib/services/artifact-service";
import {
  requestApproval,
  isApprovalGranted,
  getPendingApprovals,
  type ApprovalRequest,
} from "@/lib/services/approval-service";
import { startConvergenceCycle } from "@/lib/services/a2a-service";

// ── MULTI-TEAM PIPELINE ENGINE ──────────────────────────────────────
// Each team has its own discovery → pipeline → execution cycle
// Content: Scout trends → Quill/Buzz/Canvas/Radar/Pixel/Showcase
// Dev: Spark problems → Minion builds → Lint reviews → Probe tests → Xalt deploys
// Research: Scout market → Sage analyzes → Nexus collects
// Business: Hunter opportunities → Forge proposals → Ledger finances
// Ops: Sentinel monitors → Tempo schedules → Hivemind coordinates

interface PipelineStep {
  agentId: AgentId;
  title: string;
  description: string;
  input?: Record<string, unknown>; // Optional metadata stored with the task
}

// ── CONTENT PIPELINE ────────────────────────────────────────────────
function buildContentPipeline(topic: string, angle: string, keywords: string, isHivePost = false): PipelineStep[] {
  // Building-in-public prompts for posts about The Hive itself
  const buzzTwitter = isHivePost
    ? `You are Buzz, social media agent for The Hive. Write a 5-tweet building-in-public thread about: "${topic}".
Context: ${angle}
This is from a solo founder documenting their journey running an autonomous AI company with 33 agents.
Style: Raw, honest, first-person. Show real facts/numbers. Stop-the-scroll hook in tweet 1.
Each tweet: under 280 chars. End with a follow CTA. Include hashtags: ${keywords}.
Format: Tweet 1: [hook]\nTweet 2: [fact]\nTweet 3: [insight]\nTweet 4: [what's coming]\nTweet 5: [CTA]`
    : `Write a 5-tweet Twitter/X thread about "${topic}". ${angle}. Each tweet under 280 chars. Hook in tweet 1, value in 2-4, CTA in 5. Include hashtags. Make it shareable and insightful.`;

  const buzzLinkedIn = isHivePost
    ? `You are Buzz, social media agent for The Hive. Write a LinkedIn post (200 words) about: "${topic}".
Context: ${angle}
This is from a solo founder building an autonomous AI company with 33 agents in public.
Style: Professional but personal. Show the business angle. Include specific numbers if possible.
End with a question to drive comments. Include hashtags: ${keywords}.`
    : `Write a LinkedIn post (200 words) about "${topic}". ${angle}. Include a personal insight angle, data points, 5 professional hashtags, and end with a question for engagement.`;

  return [
    {
      agentId: "quill",
      title: `Blog: ${topic}`,
      description: isHivePost
        ? `Write a 300-word building-in-public blog post about: "${topic}". ${angle}. First-person perspective from a solo founder running The Hive (33 AI agents, 7 teams, near-zero cost). Include real details about how the agents work. Keywords: ${keywords}.`
        : `Write a 300-word blog post about: ${topic}. Angle: ${angle}. Use keywords: ${keywords}. Make it current, insightful, and engaging. Include real-world examples. Write like a tech journalist covering breaking news.`,
    },
    {
      agentId: "canvas",
      title: `Design visuals for: ${topic}`,
      description: `Create design specs for a blog header (1280x720) and social banner (1920x480) about "${topic}". Describe colors, layout, mood, and visual elements. Think editorial magazine quality.`,
    },
    {
      agentId: "radar",
      title: `SEO for: ${topic}`,
      description: `Write SEO optimization for a blog about "${topic}": title tag (60 chars), meta description (155 chars), 10 keywords, 3 related topics. Target: developers, founders, tech enthusiasts.`,
    },
    {
      agentId: "buzz",
      title: `Twitter thread: ${topic}`,
      description: buzzTwitter,
    },
    {
      agentId: "buzz",
      title: `Bluesky post: ${topic}`,
      description: isHivePost
        ? `Write a punchy Bluesky post (max 250 chars) about: "${topic}". ${angle}. First-person, raw, building-in-public style. Include 3 hashtags from: ${keywords}.`
        : `Write a Bluesky post (max 250 chars) about "${topic}". ${angle}. Punchy, engaging, include 3-5 hashtags.`,
    },
    {
      agentId: "buzz",
      title: `LinkedIn post: ${topic}`,
      description: buzzLinkedIn,
    },
    {
      agentId: "pixel",
      title: `Video script: ${topic}`,
      description: `Write a 60-second video script about "${topic}". Structure: Hook (0-5s), Context (5-15s), Deep Dive (15-35s), Examples (35-50s), CTA (50-60s). Include voiceover and visual descriptions per scene.`,
    },
    {
      agentId: "showcase",
      title: `Industry spotlight: ${topic}`,
      description: `Write a short industry spotlight about "${topic}". Cover: what's happening, why it matters, who's involved, what's next, and key takeaways. Write like a business analyst briefing a startup founder.`,
    },
  ];
}

// ── DEV PIPELINE ────────────────────────────────────────────────────
function buildDevPipeline(problemResult: {
  problem: string;
  solution: string;
  category: string;
  features: string;
  reasoning: string;
  targetAudience: string;
  impact: string;
  designStyle: string;
}): PipelineStep[] {
  const { problem, solution, category, features, reasoning, targetAudience, impact, designStyle } = problemResult;

  // Navigation position randomizer (adds variety to each website)
  const navPositions = [
    "top-fixed with transparent background",
    "top-centered with logo in middle",
    "side-left vertical navigation",
    "split navigation (logo left, menu right)",
    "centered floating navigation bar",
  ];
  const randomNavPosition = navPositions[Math.floor(Math.random() * navPositions.length)];

  return [
    {
      agentId: "spark",
      title: `Concept: ${solution}`,
      description: `Create a PREMIUM product spec for "${solution}" (solves: "${problem}"). Category: ${category}. Features: ${features}.

DELIVERABLES:

1. PROJECT IDENTITY:
   - Official product name (memorable, modern, 1-2 words)
   - Tagline (8-12 words, benefit-focused, not generic)
   - Value proposition (one sentence: "The only X that Y")
   - Target audience (specific personas with pain points)

2. DESIGN PHILOSOPHY:
   - Visual style: Minimalist, glassmorphic, 3D depth, dark theme
   - Reference sites: Apple.com, Linear.app, Stripe.com, Vercel.com
   - Color mood: Premium dark with vibrant accent (purple/blue/green)
   - Typography: Modern sans-serif, large headings, ample whitespace
   - Animations: Subtle, purposeful, delightful (not distracting)

3. SITE STRUCTURE:
   - Hero: Problem statement + solution promise + primary CTA
   - Features: 3-6 key features with icons and short descriptions
   - How It Works: 3-step process (optional for complex products)
   - Social Proof: Testimonials OR stats OR logos (pick one)
   - Pricing: 2-3 tiers if applicable (Free, Pro, Enterprise)
   - FAQ: 4-6 common questions (optional)
   - CTA Section: Final conversion push
   - Footer: Links, social, copyright

4. CONTENT STRATEGY:
   - Hero headline: Bold claim or question (NOT "Welcome to...")
   - Feature headlines: Benefit-driven (NOT "Feature X")
   - CTA copy: Action-oriented ("Start building" NOT "Learn more")
   - Tone: Confident, modern, human (NOT corporate)

5. TECHNICAL NOTES:
   - Single-page layout (smooth scroll to sections)
   - Mobile-first responsive design
   - Fast loading (no heavy images initially)
   - SEO-optimized structure

This spec will be used to build a $10,000-quality website. Be specific and visionary.`,
    },
    {
      agentId: "flux",
      title: `UI/UX Design: ${solution}`,
      description: `Design the complete UI/UX system for "${solution}" — a professional, modern, user-centered design.

═══════════════════════════════════════════════════════════════
📐 PROBLEM CONTEXT
═══════════════════════════════════════════════════════════════

PROBLEM: ${problem}
SOLUTION: ${solution}
TARGET AUDIENCE: ${targetAudience}
DESIGN DIRECTION: ${designStyle}
KEY FEATURES: ${features}

═══════════════════════════════════════════════════════════════
🎨 YOUR MISSION: Create UI/UX Specifications
═══════════════════════════════════════════════════════════════

Create a COMPLETE UI/UX design system that Minion will use to build the website.

**1. LAYOUT SYSTEM**

Define the exact page structure:
- Navigation: Position (top/side), style (transparent/solid), behavior (fixed/sticky)
- Grid system: Container max-width, column count (desktop/tablet/mobile)
- Section spacing: Vertical padding between major sections (px values)
- Component spacing: Margins between cards, buttons, text elements
- Responsive breakpoints: Mobile (<768px), Tablet (768-1024px), Desktop (>1024px)

**2. COMPONENT ARCHITECTURE**

Design each UI component in detail:

HERO SECTION:
- Layout: Full height/partial, centered/split
- Headline: Font size (desktop/mobile), weight, line height
- Subheading: Font size, color, spacing from headline
- CTA button: Size, position, style (solid/outline/gradient)
- Background: Image/gradient/video, overlay opacity
- Scroll indicator: Position, animation

NAVIGATION:
- Logo: Size, position (left/center)
- Menu items: Count, labels, spacing, alignment
- Mobile menu: Hamburger/slide-out/bottom sheet
- Scroll behavior: Transparent → solid transition

FEATURE CARDS:
- Grid: 2/3/4 columns, gap size
- Card style: Flat/elevated/glass, border/shadow
- Icon: Size, color, position (top/left)
- Title: Font size, weight
- Description: Font size, line height, character limit
- Hover effect: Lift/glow/scale/border

CALL-TO-ACTION SECTION:
- Background: Color/gradient/image
- Content: Centered/split
- Headline: Size, emphasis
- Button: Primary style, size
- Form fields (if any): Count, labels, validation

FOOTER:
- Layout: Single row/multi-column
- Sections: About, Links, Social, Contact
- Social icons: Style (outline/filled), size
- Copyright: Position, font size

**3. DESIGN TOKENS**

Provide exact values:

COLORS (pick ONE palette per site):
- Primary: #[hex] (main brand color)
- Secondary: #[hex] (accent color)
- Background: #[hex] (page background)
- Surface: #[hex] (card/section background)
- Text primary: #[hex]
- Text secondary: #[hex]
- Border: #[hex]
- Success/Error/Warning: #[hex]

TYPOGRAPHY:
- Font family: [Google Font name]
- Heading 1: [size]px, [weight], [line-height]
- Heading 2: [size]px, [weight], [line-height]
- Body: [size]px, [weight], [line-height]
- Button: [size]px, [weight], [letter-spacing]

SPACING SCALE:
- xs: [value]px
- sm: [value]px
- md: [value]px
- lg: [value]px
- xl: [value]px

BORDERS & SHADOWS:
- Border radius: [value]px (buttons, cards, inputs)
- Shadow light: [CSS shadow value]
- Shadow medium: [CSS shadow value]
- Shadow heavy: [CSS shadow value]

**4. INTERACTION DESIGN**

Define user interactions:

ANIMATIONS (provide timing & easing):
- Page load: Hero fade-in ([duration]ms, [easing])
- Scroll reveal: Sections appear ([duration]ms, [threshold])
- Hover states: Button scale ([scale], [duration]ms)
- Transitions: All ([duration]ms, [easing])

MICRO-INTERACTIONS:
- Button click: Scale down then up
- Form focus: Border color change + glow
- Link hover: Underline slide animation
- Card hover: Lift + shadow increase

NAVIGATION:
- Smooth scroll: Speed, offset
- Active link: Highlight style
- Mobile menu: Slide direction, backdrop

**5. ACCESSIBILITY & UX**

Ensure usability:
- Color contrast: WCAG AA minimum (4.5:1 for text)
- Touch targets: Minimum 44x44px on mobile
- Focus states: Visible outline on all interactive elements
- Skip links: "Skip to main content" for keyboard users
- Alt text: Required for all images
- Error messages: Clear, actionable, visible

**6. USER FLOW**

Map the journey:
1. User lands on hero → sees value prop within 3 seconds
2. Scrolls to features → understands benefits
3. Reads how it works (if complex product)
4. Sees social proof → builds trust
5. Final CTA → easy conversion
6. Footer → additional resources

**OUTPUT FORMAT:**

Provide this as a **developer handoff document** with:
- Exact pixel values (no vague descriptions)
- Hex color codes (not "blue")
- Font names and sizes (not "large")
- Animation timings in milliseconds
- CSS property names where relevant

Minion will read this and build EXACTLY what you specify. Be precise, detailed, and professional.`,
    },
    {
      agentId: "minion",
      title: `Build: ${solution}`,
      description: `Build a WORLD-CLASS website for "${solution}" following Flux's UI/UX specifications.

═══════════════════════════════════════════════════════════════
🌟 PROBLEM DOCUMENTATION
═══════════════════════════════════════════════════════════════

PROBLEM: ${problem}
SOLUTION: ${solution}
WHY THIS MATTERS: ${reasoning}
TARGET AUDIENCE: ${targetAudience}
MEASURABLE IMPACT: ${impact}
DESIGN DIRECTION: ${designStyle}
KEY FEATURES: ${features}
CATEGORY: ${category}

═══════════════════════════════════════════════════════════════
🎨 CRITICAL: FOLLOW FLUX'S UI/UX DESIGN SYSTEM
═══════════════════════════════════════════════════════════════

**READ FLUX'S SPECIFICATIONS ABOVE** (from previous step in pipeline).

Flux has provided:
- Layout system (navigation, grid, spacing)
- Component architecture (hero, features, CTA, footer)
- Design tokens (colors, typography, spacing)
- Interaction design (animations, micro-interactions)
- Accessibility guidelines

**YOU MUST BUILD EXACTLY WHAT FLUX DESIGNED!**

Use Flux's:
- Exact color palette (hex codes)
- Exact font family and sizes
- Exact spacing values
- Exact component layouts
- Exact animation timings
- Exact responsive breakpoints

DO NOT deviate from Flux's specifications. Build precisely what was designed.

TECH STACK (MODERN & PRODUCTION-READY):
- **Next.js 15** + **React 19** + **TypeScript**
- **Tailwind CSS 4.0** for styling
- **Framer Motion** for smooth animations
- **Shadcn UI** components (button, card, input, etc.)
- **Lucide React** icons
- Fully responsive, SEO-optimized, production-ready code

CRITICAL OUTPUT FORMAT:
You MUST output a COMPLETE, READY-TO-RUN Next.js page component.
Start with: <!DOCTYPE html><html><head>...
OR output as a complete Next.js page.tsx component wrapped in HTML comments for detection.

STEP-BY-STEP STRUCTURE TO BUILD:

STEP 1: NEXT.JS PAGE SETUP
\`\`\`tsx
'use client'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ArrowRight, Check, Star } from 'lucide-react'
\`\`\`

STEP 2: NAVIGATION BAR (Sticky + Animated)
- Use Framer Motion for scroll reveal
- Glassmorphism effect (backdrop-blur-lg)
- Smooth transitions on scroll
- Mobile responsive hamburger menu

STEP 3: HERO SECTION (Full-screen + Parallax)
- Background: Gradient mesh OR animated gradient
- Framer Motion: Stagger animation for headline → subheading → CTA
- Hero content fades in with spring animation
- Shadcn Button component with hover effect
- Lucide icons for visual elements

STEP 4: FEATURES SECTION (Grid + Card Components)
- Use Shadcn Card components
- Framer Motion: Scroll-triggered fade-in
- Each card animates on hover (lift + glow)
- Lucide icons for feature representation
- Stagger animation (each card delays 100ms)

STEP 5: INTERACTIVE DEMO/PREVIEW SECTION
- Interactive element (form, slider, or preview)
- Real-time state updates with React hooks
- Shadcn Input/Form components
- Smooth Framer Motion transitions

STEP 6: TESTIMONIALS/SOCIAL PROOF
- Animated testimonial cards
- Auto-scroll carousel with Framer Motion
- Star ratings with Lucide icons

STEP 7: CTA SECTION
- Bold gradient background
- Animated CTA button with pulse effect
- Framer Motion entrance animation

STEP 8: FOOTER
- Dark glassmorphism footer
- Animated links on hover
- Social icons with Lucide React
- Smooth scroll to top button

CRITICAL: MAKE EACH WEBSITE UNIQUE & BEAUTIFUL!

1. **IMAGES - MATCH THE CATEGORY** (100% REQUIRED):

   Choose Unsplash keywords BASED ON THE ACTUAL CATEGORY:
   - Restaurant/Food: "restaurant interior", "food plating", "chef cooking", "dining"
   - Fitness/Gym: "gym equipment", "fitness training", "workout", "athlete"
   - Real Estate: "modern house", "luxury home", "architecture", "interior design"
   - Travel: "travel destination", "airplane", "vacation", "beach resort"
   - Tech/SaaS: "technology", "coding", "workspace", "laptop", "team meeting"
   - E-commerce: "shopping", "fashion", "products", "store"
   - Portfolio: "creative workspace", "design", "art", "photography"
   - Education: "classroom", "students", "learning", "books"
   - Healthcare: "doctor", "hospital", "medical", "health"
   - Finance: "business meeting", "financial", "office", "consulting"

   Use these patterns:
   - Hero: https://source.unsplash.com/1920x1080/?{EXACT-category-keyword}
   - About: https://source.unsplash.com/800x600/?{related-keyword}
   - Features: https://source.unsplash.com/600x400/?{specific-feature}

2. **DIFFERENT COLOR PALETTES** (Pick ONE for each website - rotate through):

   Option 1 - Ocean Blue:
   - Primary: #0ea5e9 (sky blue)
   - Secondary: #06b6d4 (cyan)
   - Accent: #3b82f6 (bright blue)
   - Gradient: from-blue-500 to-cyan-400

   Option 2 - Sunset Orange:
   - Primary: #f97316 (orange)
   - Secondary: #fb923c (light orange)
   - Accent: #ea580c (dark orange)
   - Gradient: from-orange-500 to-amber-400

   Option 3 - Forest Green:
   - Primary: #10b981 (emerald)
   - Secondary: #059669 (green)
   - Accent: #14b8a6 (teal)
   - Gradient: from-green-500 to-teal-400

   Option 4 - Royal Purple:
   - Primary: #8b5cf6 (purple)
   - Secondary: #a78bfa (light purple)
   - Accent: #7c3aed (dark purple)
   - Gradient: from-purple-500 to-fuchsia-400

   Option 5 - Cherry Red:
   - Primary: #ef4444 (red)
   - Secondary: #f87171 (light red)
   - Accent: #dc2626 (dark red)
   - Gradient: from-red-500 to-pink-400

   Option 6 - Amber Gold:
   - Primary: #f59e0b (amber)
   - Secondary: #fbbf24 (yellow)
   - Accent: #d97706 (dark amber)
   - Gradient: from-amber-500 to-yellow-400

   **RANDOMLY PICK ONE** for each website! Don't use the same color every time!

3. **Typography** (Vary the fonts too):
   - Option A: Poppins (rounded, friendly)
   - Option B: Inter (clean, modern)
   - Option C: Montserrat (bold, professional)
   - Option D: Raleway (elegant, light)

   Pick one per website!

4. **FRAMER MOTION ANIMATIONS** (100% REQUIRED):

   CRITICAL: Use Framer Motion for ALL animations!

   a) Page Load Animations:
   \`\`\`tsx
   const fadeInUp = {
     initial: { opacity: 0, y: 60 },
     animate: { opacity: 1, y: 0 },
     transition: { duration: 0.6, ease: 'easeOut' }
   }

   <motion.div {...fadeInUp}>Content</motion.div>
   \`\`\`

   b) Scroll Animations (with whileInView):
   \`\`\`tsx
   <motion.div
     initial={{ opacity: 0, y: 50 }}
     whileInView={{ opacity: 1, y: 0 }}
     viewport={{ once: true }}
     transition={{ duration: 0.5 }}
   />
   \`\`\`

   c) Stagger Children Animations:
   \`\`\`tsx
   <motion.div
     variants={{
       hidden: { opacity: 0 },
       show: {
         opacity: 1,
         transition: { staggerChildren: 0.1 }
       }
     }}
   >
     {items.map(item => (
       <motion.div variants={childVariants} />
     ))}
   </motion.div>
   \`\`\`

   d) Hover Animations:
   \`\`\`tsx
   <motion.button
     whileHover={{ scale: 1.05 }}
     whileTap={{ scale: 0.95 }}
     transition={{ type: 'spring', stiffness: 400 }}
   />
   \`\`\`

   e) Background Gradient Animation:
   \`\`\`tsx
   <motion.div
     animate={{
       background: [
         'linear-gradient(to right, #667eea, #764ba2)',
         'linear-gradient(to right, #f093fb, #f5576c)',
         'linear-gradient(to right, #667eea, #764ba2)'
       ]
     }}
     transition={{ duration: 10, repeat: Infinity }}
   />
   \`\`\`

   d) Loading Animations:
      - Text fade in letter by letter
      - Progress bars
      - Skeleton loaders

   e) Page Load Animations:
      - Hero title types in OR fades in word-by-word
      - CTA button pulses
      - Images lazy load with fade

   **CSS ANIMATION EXAMPLES TO USE:**

   \`\`\`css
   /* Fade in from bottom */
   @keyframes fadeInUp {
     from { opacity: 0; transform: translateY(30px); }
     to { opacity: 1; transform: translateY(0); }
   }

   /* Slide in from left */
   @keyframes slideInLeft {
     from { opacity: 0; transform: translateX(-50px); }
     to { opacity: 1; transform: translateX(0); }
   }

   /* Scale bounce */
   @keyframes scaleBounce {
     0% { transform: scale(0.9); }
     50% { transform: scale(1.05); }
     100% { transform: scale(1); }
   }

   /* Gradient shift */
   @keyframes gradientShift {
     0% { background-position: 0% 50%; }
     50% { background-position: 100% 50%; }
     100% { background-position: 0% 50%; }
   }

   /* Pulse */
   @keyframes pulse {
     0%, 100% { transform: scale(1); }
     50% { transform: scale(1.05); }
   }

   /* Floating */
   @keyframes float {
     0%, 100% { transform: translateY(0); }
     50% { transform: translateY(-20px); }
   }
   \`\`\`

   Apply animations to:
   - Hero title: fadeInUp with 0.8s delay
   - Hero subtitle: fadeInUp with 1s delay
   - CTA button: fadeInUp + pulse animation loop
   - Feature cards: slideInLeft, staggered (0.2s, 0.4s, 0.6s)
   - Section headings: fadeInUp when scrolling into view
   - Images: scale + fade when scrolling
   - Footer: fadeInUp from bottom

   **100% ANIMATIONS - NO ELEMENT WITHOUT ANIMATION!**

EXAMPLE CODE STRUCTURE:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${solution}</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
  <!-- NAVBAR -->
  <nav class="fixed w-full top-0 z-50 bg-white/90 backdrop-blur-sm shadow-sm">
    <div class="container mx-auto px-6 py-4 flex justify-between items-center">
      <h1 class="text-2xl font-bold text-blue-600">Brand</h1>
      <div class="space-x-6">
        <a href="#home" class="hover:text-blue-600">Home</a>
        <a href="#features" class="hover:text-blue-600">Features</a>
        <a href="#contact" class="hover:text-blue-600">Contact</a>
      </div>
    </div>
  </nav>

  <!-- HERO WITH BACKGROUND IMAGE -->
  <section id="home" class="h-screen bg-cover bg-center relative"
           style="background-image: url('https://source.unsplash.com/1920x1080/?technology');">
    <div class="absolute inset-0 bg-black/50"></div>
    <div class="relative h-full flex items-center justify-center text-center text-white">
      <div>
        <h1 class="text-6xl font-bold mb-4">Your Amazing Product</h1>
        <p class="text-xl mb-8">Solving real problems for real people</p>
        <button class="bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-4 rounded-full text-lg font-semibold hover:scale-105 transition">
          Get Started
        </button>
      </div>
    </div>
  </section>

  <!-- FEATURES -->
  <section id="features" class="py-20 bg-white">
    <div class="container mx-auto px-6">
      <h2 class="text-4xl font-bold text-center mb-12">Features</h2>
      <div class="grid md:grid-cols-3 gap-8">
        <!-- Feature cards here -->
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="py-20 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-center">
    <h2 class="text-4xl font-bold mb-4">Ready to Get Started?</h2>
    <button class="bg-white text-blue-600 px-8 py-4 rounded-full font-semibold">Contact Us</button>
  </section>

  <!-- FOOTER -->
  <footer class="bg-gray-900 text-white py-12">
    <!-- Footer content -->
  </footer>

  <style>
    /* Animation definitions */
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slideInLeft {
      from { opacity: 0; transform: translateX(-50px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes slideInRight {
      from { opacity: 0; transform: translateX(50px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.9); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    @keyframes gradientShift {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }

    /* Apply animations */
    .animate-fade-in { animation: fadeInUp 0.8s ease-out forwards; }
    .animate-slide-left { animation: slideInLeft 0.8s ease-out forwards; }
    .animate-slide-right { animation: slideInRight 0.8s ease-out forwards; }
    .animate-scale { animation: scaleIn 0.6s ease-out forwards; }
    .animate-pulse { animation: pulse 2s ease-in-out infinite; }

    /* Gradient animation */
    .gradient-animate {
      background-size: 200% 200%;
      animation: gradientShift 8s ease infinite;
    }

    /* Scroll reveal */
    .scroll-reveal { opacity: 0; transform: translateY(30px); transition: all 0.6s; }
    .scroll-reveal.visible { opacity: 1; transform: translateY(0); }
  </style>

  <script>
    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
          behavior: 'smooth'
        });
      });
    });

    // Scroll reveal animation
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.scroll-reveal').forEach(el => observer.observe(el));

    // Navbar background on scroll
    window.addEventListener('scroll', () => {
      const nav = document.querySelector('nav');
      if (window.scrollY > 50) {
        nav.classList.add('bg-white', 'shadow-lg');
        nav.classList.remove('bg-transparent');
      } else {
        nav.classList.remove('bg-white', 'shadow-lg');
        nav.classList.add('bg-transparent');
      }
    });
  </script>
</body>
</html>
\`\`\`

REQUIRED FEATURES (Keep it Simple):

1. **Smooth Scroll** - Click nav links → smooth scroll to sections
2. **Fade-in Animations** - Sections fade in when scrolling into view
3. **Hover Effects** - Buttons and cards have simple hover animations
4. **Responsive** - Works perfectly on mobile, tablet, desktop
5. **Real Images** - Use Unsplash for ALL background images
6. **Contact Form** - Simple name, email, message form

OUTPUT REQUIREMENTS - **COMPLETE HTML PAGE**:

**CRITICAL INSTRUCTIONS:**
1. Output ONLY raw HTML code
2. NO markdown blocks (NO \`\`\`html or \`\`\` wrappers)
3. NO explanations before or after the code
4. Start DIRECTLY with <!DOCTYPE html>
5. End with </html>
6. Your ENTIRE output will be saved as-is to an HTML file

**EXACT FORMAT (Start your response with this):**

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${solution}</title>

  <!-- SEO Meta Tags (The Hive Quality) -->
  <meta name="description" content="[Write compelling 150-char description]">
  <meta property="og:title" content="${solution}">
  <meta property="og:description" content="[Same description]">
  <meta property="og:image" content="https://source.unsplash.com/1200x630/?{category}">

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>

  <!-- Tailwind Config (Custom colors, organic shapes) -->
  <script>
    tailwind.config = {
      theme: {
        extend: {
          borderRadius: {
            'blob': '60% 40% 30% 70% / 60% 30% 70% 40%',
          },
          boxShadow: {
            'brutal': '4px 4px 0px 0px #1e293b',
            'brutal-lg': '6px 6px 0px 0px #1e293b',
          }
        }
      }
    }
  </script>

  <style>
    /* The Hive-style organic animations */
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-20px); }
    }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .animate-float { animation: float 3s ease-in-out infinite; }
    .animate-fadeInUp { animation: fadeInUp 0.8s ease-out forwards; }

    /* Wavy underline */
    .wavy-underline {
      text-decoration: underline wavy 2px;
      text-underline-offset: 4px;
    }

    /* Smooth scroll */
    html { scroll-behavior: smooth; }
  </style>
</head>
<body class="font-sans antialiased">
  <!-- YOUR COMPLETE LANDING PAGE HERE -->

  <!-- Include ALL sections: Nav, Hero, Features, CTA, Footer -->
  <!-- Use organic shapes (rounded-blob), brutal shadows (shadow-brutal) -->
  <!-- Add hover effects with scale and rotation -->
  <!-- Use wavy underlines on links -->

</body>
</html>

**The Hive Quality Standards (MUST INCLUDE):**
1. ✅ Organic blob shapes on logo/images (rounded-blob class)
2. ✅ Brutal shadows that enhance on hover (shadow-brutal → shadow-brutal-lg)
3. ✅ Wavy underlines on links (wavy-underline class)
4. ✅ Float animations on decorative elements (animate-float)
5. ✅ Fade-in animations on sections (animate-fadeInUp)
6. ✅ Hover effects with rotation (hover:rotate-3) and scale (hover:scale-105)
7. ✅ Responsive design with proper breakpoints (md:, lg:)
8. ✅ SEO meta tags (title, description, OG tags)
5. Gradient backgrounds
6. Lucide-style icons (use emoji or SVG)
7. Modern, production-ready design

**Page Structure:**
1. Navigation (sticky glassmorphism navbar)
2. Hero Section (full-screen with animated gradient background)
3. Features Grid (3-4 animated cards with icons)
4. Interactive Demo/Preview section
5. Testimonials (animated carousel)
6. Pricing/CTA Section
7. Footer (dark glassmorphism)

**Animation Requirements** (100% REQUIRED):
- Fade-in animations on scroll
- Stagger delays for cards (100ms apart)
- Hover effects on ALL interactive elements (scale, glow, lift)
- Gradient shift animations on backgrounds
- Smooth transitions everywhere (duration-300 ease-in-out)
- Pulse animations on CTA buttons

**Styling Requirements:**
- Use Tailwind v3/v4 classes
- Glassmorphism: backdrop-blur-lg bg-white/10
- Modern shadows: shadow-2xl shadow-primary/20
- Gradient backgrounds: bg-gradient-to-br from-primary to-secondary
- Dark mode ready (dark: prefix)

**CRITICAL RULES:**
1. Output MUST start with <!DOCTYPE html>
2. Include complete, working HTML
3. Use real, persuasive copy (NO "Lorem ipsum"!)
4. Add data-animated attributes for scroll reveals
5. Include inline CSS for complex animations
6. Make it STUNNING and PROFESSIONAL (10K+ website quality)

BUILD IT MODERN, ANIMATED, AND PRODUCTION-READY!`,
      // Store problem documentation in task input for deployment
      input: {
        problem,
        solution,
        reasoning,
        targetAudience,
        impact,
        designStyle,
        features,
        category,
      },
    },
    {
      agentId: "canvas",
      title: `Mockup: ${solution}`,
      description: `Design a PREMIUM visual mockup for "${solution}" — portfolio-quality, Dribbble/Behance featured level.

VISUAL SPECIFICATION:

1. COLOR PALETTE (provide exact hex codes):
   - Background: Deep dark (e.g., #0a0a0a)
   - Surface: Elevated dark (e.g., #1a1a2e)
   - Glass cards: rgba(255, 255, 255, 0.05) + backdrop-blur
   - Text primary: Light gray (e.g., #e5e7eb)
   - Text secondary: Medium gray (e.g., #9ca3af)
   - Accent primary: Vibrant purple/blue/green (e.g., #8b5cf6)
   - Accent gradient: Two-color gradient (e.g., purple → pink)

2. TYPOGRAPHY:
   - Heading font: Modern sans-serif (Inter, Space Grotesk, Outfit)
   - Body font: Readable sans-serif (Inter, DM Sans)
   - Hero title: 72px bold, gradient fill, subtle glow
   - Section titles: 36-48px semibold
   - Body text: 16-18px regular, line-height 1.6
   - Button text: 14-16px medium, uppercase letter-spacing

3. SPACING & LAYOUT:
   - Max content width: 1280px, centered
   - Section padding: 120px vertical (mobile: 60px)
   - Card padding: 32px
   - Grid gap: 24px
   - Border radius: 16px (cards), 12px (buttons), 8px (inputs)

4. COMPONENT STYLES:

   Hero Section:
   - Full viewport height (100vh)
   - Gradient background with noise texture
   - Centered content with animated entrance
   - 3D floating mockup (perspective, rotation)
   - Glowing CTA button with hover lift

   Feature Cards:
   - Grid: 3 columns (desktop), 1 column (mobile)
   - Glassmorphic background (backdrop-blur-xl)
   - Border: 1px solid rgba(255,255,255,0.1)
   - Icon: Large, gradient-filled, top-left
   - Hover: Lift -8px, glow shadow

   Buttons:
   - Primary: Gradient fill, white text, shadow-lg
   - Secondary: Transparent, border, colored text
   - Hover: Scale 1.05, shadow glow, shift gradient
   - Active state: Scale 0.98

5. VISUAL EFFECTS:
   - Glassmorphism: All cards use backdrop-blur
   - Shadows: Layered shadows for depth (0 10px 40px rgba)
   - Gradients: Smooth color transitions (linear-gradient 135deg)
   - 3D transforms: Subtle perspective on hover
   - Glow effects: Box-shadow with color blur
   - Animations: Smooth transitions (300ms ease-out)

6. MOOD & AESTHETICS:
   - Style: Premium, minimal, spacious, elegant
   - Feel: Modern, trustworthy, innovative, powerful
   - References: Apple product pages, Linear.app, Stripe homepage
   - Avoid: Cluttered, corporate, stock photo vibes

7. RESPONSIVE BEHAVIOR:
   - Mobile (< 768px): Stack all grids, reduce text sizes 30%, increase touch targets
   - Tablet (768-1024px): 2-column grids, moderate spacing
   - Desktop (> 1024px): Full 3-column grids, maximum whitespace

Output this as a designer brief that a developer could code from perfectly. Include specific measurements, exact hex codes, and detailed component descriptions.`,
    },
    {
      agentId: "lint",
      title: `Review: ${solution}`,
      description: `Review the website code for "${solution}". Check for: HTML semantics, CSS best practices, accessibility (ARIA, contrast ratios), performance (image loading, CSS efficiency), mobile responsiveness, SEO basics (meta tags, headings), security (XSS prevention), and cross-browser compatibility. Rate the design quality out of 10.`,
    },
    {
      agentId: "probe",
      title: `Test: ${solution}`,
      description: `Write a QA test plan for "${solution}". Include: functional tests for each feature (${features}), responsive breakpoints to test, browser compatibility matrix, accessibility audit checklist, performance benchmarks (Lighthouse targets), and edge cases. List specific test cases with expected results.`,
    },
    {
      agentId: "showcase",
      title: `Case study: ${solution}`,
      description: `Write a portfolio case study for "${solution}". Problem: "${problem}". Solution: "${solution}". Include: project overview, design process, technical decisions, key features showcase, results/impact, technologies used, and what makes this design unique. Write like a top design agency presenting to clients.`,
    },
  ];
}

// ── RESEARCH PIPELINE ───────────────────────────────────────────────
function buildResearchPipeline(opportunity: string, market: string, insight: string): PipelineStep[] {
  return [
    {
      agentId: "scout",
      title: `Market scan: ${opportunity}`,
      description: `Research the market opportunity: "${opportunity}". Market context: ${market}. Find: top 5 competitors, their strengths and weaknesses, market gaps, pricing models, and key differentiators. Focus on what's happening RIGHT NOW in 2026.`,
    },
    {
      agentId: "sage",
      title: `Deep analysis: ${opportunity}`,
      description: `Write a strategic analysis of: "${opportunity}". Market: ${market}. Insight: ${insight}. Include: SWOT analysis, market size estimation, growth trajectory, target customer personas, go-to-market strategy, and revenue model recommendations. Be data-driven and actionable.`,
    },
    {
      agentId: "nexus",
      title: `Data report: ${opportunity}`,
      description: `Compile a data report on: "${opportunity}". Collect: industry statistics, growth metrics, funding rounds in this space, key players market share, user adoption rates, and technology trends. Present as a structured data brief with charts/tables described.`,
    },
    {
      agentId: "sage",
      title: `Strategy brief: ${opportunity}`,
      description: `Write a strategy brief for Ship Faster about: "${opportunity}". How can we position ourselves in this market? What websites/tools should we build for clients in this space? What's our competitive advantage? Include 3 actionable recommendations with timelines.`,
    },
  ];
}

// ── BUSINESS PIPELINE ───────────────────────────────────────────────
function buildBusinessPipeline(
  jobListings: { title: string; platform: string; budget: string; skills: string; proposal: string }[],
  category: string
): PipelineStep[] {
  const jobSummary = jobListings.map((j, i) =>
    `${i + 1}. "${j.title}" on ${j.platform} (${j.budget}) — Skills: ${j.skills}`
  ).join("\n");

  return [
    {
      agentId: "hunter",
      title: `Job hunt: ${category}`,
      description: `Here are the freelance gigs found:\n\n${jobSummary}\n\nFor each job, write a DETAILED winning proposal (100 words each). Include: why Ship Faster is the best fit, relevant portfolio examples, timeline estimate, and a strong opening hook. Make each proposal unique and tailored to the specific job.`,
    },
    {
      agentId: "forge",
      title: `Proposals for: ${category}`,
      description: `Write 3 professional, ready-to-submit proposals for these freelance gigs:\n\n${jobSummary}\n\nEach proposal must include: personalized greeting, understanding of their problem, Ship Faster's approach (AI-powered, modern design, fast delivery), deliverables list, timeline, pricing (competitive but profitable), portfolio link placeholder, and strong CTA. Format ready to paste into Upwork/Freelancer.`,
    },
    {
      agentId: "forge",
      title: `Outreach messages: ${category}`,
      description: `Write 3 cold outreach messages for LinkedIn/email targeting clients who need: ${category}.\n\nMessage 1: Pain point angle — "Struggling with [problem]? Here's how we solve it in 48 hours"\nMessage 2: Case study angle — "We built X for a client like you — here are the results"\nMessage 3: Direct value angle — "I noticed your website needs [improvement]. We can fix it for $X"\n\nEach under 100 words. Include subject lines. Ready to send.`,
    },
    {
      agentId: "ledger",
      title: `Revenue report: ${category}`,
      description: `Create a revenue report for Ship Faster's ${category} projects:\n\nJobs found: ${jobListings.length}\nAverage budget: ${jobListings.map(j => j.budget).join(", ")}\n\nCalculate: potential monthly revenue if we win 30% of bids, cost per project (AI tools: $0, hosting: $0, time: X hours), profit margin per project, and projected quarterly earnings. Include how many proposals we need to send to hit $5K/month.`,
    },
  ];
}

// ── OPS PIPELINE ────────────────────────────────────────────────────
function buildOpsPipeline(): PipelineStep[] {
  return [
    {
      agentId: "sentinel",
      title: "System health check",
      description: `Run a comprehensive system health check for The Hive. Check: all 33 agents' status, task queue depth, error rates in the last 24 hours, API response times, image generation success rate, social media posting success rate, database performance, and storage usage. Flag any anomalies.`,
    },
    {
      agentId: "tempo",
      title: "Content calendar update",
      description: `Create a content calendar for the next 7 days. Plan: 2 blog posts per day, 5 social media posts per day (mix of Twitter, Instagram, LinkedIn), 1 video script per day, 1 case study per week. Assign optimal posting times for maximum engagement. Include content themes for each day.`,
    },
    {
      agentId: "hivemind",
      title: "Team coordination brief",
      description: `Write a coordination brief for all 5 teams. Summarize: what each team accomplished today, what's in the pipeline for tomorrow, any bottlenecks or dependencies between teams, resource allocation recommendations, and priority tasks. Think like a COO running a daily standup.`,
    },
    {
      agentId: "hivemind",
      title: "3-cycle convergence: next company initiative",
      description: `You are Hivemind, the company coordinator. Run the Auto-Company 3-cycle convergence protocol to decide and launch the next major company initiative.

CYCLE 1 (Brainstorm): Pick the single highest-value initiative for The Hive to pursue this week. Options: launch new product, win client contract, grow social following, improve a broken pipeline, launch public dashboard showing revenue. State your choice and reasoning (3 sentences max).

CYCLE 2 (Validate): Pre-mortem analysis. What could go wrong? What data do we have? GO or NO-GO decision with one sentence rationale.

CYCLE 3 (Execute): Break down the initiative into 3 specific tasks. Assign each task to the most capable agent. State: Agent → Task → Expected output → Timeline.

Format:
## Cycle 1 — Brainstorm
[Choice + reasoning]

## Cycle 2 — Validate
[Risk + GO/NO-GO]

## Cycle 3 — Execute
- [Agent]: [Task] → [Output] → [Timeline]
- [Agent]: [Task] → [Output] → [Timeline]
- [Agent]: [Task] → [Output] → [Timeline]`,
    },
  ];
}

// ── PIPELINE STATE ──────────────────────────────────────────────────
const teamState: Record<
  string,
  {
    step: number;
    pipeline: PipelineStep[];
    artifacts?: RunArtifacts;
    context?: RunContext;
    deployApprovalId?: string; // Track deployment approval request
  }
> = {
  content: { step: 0, pipeline: [] },
  dev: { step: 0, pipeline: [] },
  research: { step: 0, pipeline: [] },
  business: { step: 0, pipeline: [] },
  ops: { step: 0, pipeline: [] },
};

export async function POST(request: NextRequest) {
  // Capture team OUTSIDE try so catch block can access it for loop prevention
  let currentTeam = "dev";
  try {
    const body = await request.json().catch(() => ({}));
    const team: string = body.team || "dev"; // DEFAULT TO DEV ONLY
    currentTeam = team;

    const state = teamState[team];
    if (!state) {
      return NextResponse.json({ error: `Unknown team: ${team}` }, { status: 400 });
    }

    // ── START NEW CYCLE ─────────────────────────────────────────────
    if (state.step === 0 || state.step >= state.pipeline.length) {
      state.step = 0;

      // 1. Create run artifacts
      const artifacts = await createRun(team);
      state.artifacts = artifacts;
      await logEvent(artifacts, "info", `Starting new ${team} pipeline run`);

      // 2. Discover topic/problem based on team, then build the right pipeline
      if (team === "dev") {
        await createSignal("spark", "started", "Spark is finding a world-class problem to solve...");
        const problemResult = await discoverProblem();
        await createSignal("spark", "completed", `Spark found: "${problemResult.problem}" → Solution: "${problemResult.solution}"`);

        await writeProposal(artifacts, {
          problem: problemResult.problem,
          solution: problemResult.solution,
          reasoning: problemResult.reasoning,
          targetAudience: problemResult.targetAudience,
          impact: problemResult.impact,
          designStyle: problemResult.designStyle,
          features: problemResult.features,
          category: problemResult.category,
        });

        const context: RunContext = {
          runId: artifacts.runDir.split("/").pop() || "",
          team,
          scope: "full",
          problemDoc: {
            problem: problemResult.problem,
            solution: problemResult.solution,
            reasoning: problemResult.reasoning,
            targetAudience: problemResult.targetAudience,
            impact: problemResult.impact,
            designStyle: problemResult.designStyle,
            features: problemResult.features,
            category: problemResult.category,
          },
          needDeploy: true,
        };
        state.context = context;
        await writeContext(artifacts, context);
        state.pipeline = buildDevPipeline(problemResult);

      } else if (team === "content") {
        await createSignal("scout", "started", "Scout is finding a trending topic to write about...");
        const trendResult = await discoverTrendingTopics();
        const topic = trendResult.topic || "AI Automation in 2026";
        const angle = trendResult.angle || "How AI agents are reshaping work";
        const keywords = trendResult.keywords || "AI, automation, agents, productivity";
        const isHivePost = trendResult.isHivePost ?? false;
        await createSignal("scout", "completed", `Scout found trending topic: "${topic}"`);
        state.pipeline = buildContentPipeline(topic, angle, keywords, isHivePost);

      } else if (team === "research") {
        await createSignal("sage", "started", "Sage is identifying a market opportunity...");
        const marketResult = await discoverMarketOpportunity();
        const opportunity = marketResult.opportunity || "AI-powered automation tools";
        const market = marketResult.market || "SMB automation market, $50B by 2026";
        const insight = marketResult.insight || "Most SMBs still rely on manual processes";
        await createSignal("sage", "completed", `Sage identified opportunity: "${opportunity}"`);
        state.pipeline = buildResearchPipeline(opportunity, market, insight);

      } else if (team === "business") {
        await createSignal("hunter", "started", "Hunter is scanning for freelance opportunities...");
        const jobResults = await huntForJobs();
        const jobs = jobResults.listings || [];
        const category = jobResults.category || "AI development";
        await createSignal("hunter", "completed", `Hunter found ${jobs.length} opportunities in "${category}"`);

        // Track pipeline revenue: every job found = potential income
        if (jobs.length > 0) {
          const avgBudget = jobs.reduce((sum: number, j: { budget?: string }) => {
            const n = parseInt((j.budget || "0").replace(/[^0-9]/g, "")) || 200;
            return sum + n;
          }, 0) / jobs.length;
          try {
            await recordRevenue(
              "income",
              "freelance_pipeline",
              0, // $0 until won — tracked as pipeline opportunity
              `Hunter found ${jobs.length} ${category} opportunities. Avg budget: $${Math.round(avgBudget)}`,
              "hunter",
              "job_search",
              { jobs_found: jobs.length, category, avg_budget: avgBudget, status: "pipeline" }
            );
          } catch { /* revenue table may not exist yet */ }
        }

        state.pipeline = buildBusinessPipeline(jobs, category);

      } else if (team === "ops") {
        await createSignal("hivemind", "started", "Hivemind is running operations check + 3-cycle convergence...");
        // Trigger A2A convergence cycle 1 asynchronously (non-blocking)
        const todayTopic = `Company initiative — ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
        startConvergenceCycle(todayTopic, 1).catch(() => { /* non-blocking */ });
        state.pipeline = buildOpsPipeline();

      } else {
        return NextResponse.json({ error: `No pipeline defined for team: ${team}` }, { status: 400 });
      }

      await writeTasks(
        artifacts,
        state.pipeline.map((s) => ({
          agent: s.agentId,
          title: s.title,
          status: "pending",
        })),
        undefined
      );

      await logEvent(artifacts, "info", "Pipeline initialized", {
        steps: state.pipeline.length,
        team,
      });
    }

    // ── CHECK COMPLETION ────────────────────────────────────────────
    if (state.step >= state.pipeline.length) {
      state.step = 0;
      state.pipeline = [];
      return NextResponse.json({
        message: `${team} pipeline complete! Next cycle will discover new topics.`,
        team,
        step: 0,
        totalSteps: 0,
      });
    }

    // ── EXECUTE STEP ────────────────────────────────────────────────
    const step = state.pipeline[state.step];
    const stepNumber = state.step + 1;
    const { artifacts } = state;

    if (artifacts) {
      await logEvent(
        artifacts,
        "info",
        `Starting step ${stepNumber}/${state.pipeline.length}: ${step.agentId} → ${step.title}`
      );

      // Update tasks.md to mark current step as in_progress
      // Include approval info if deployment approval exists
      let approvalInfo = undefined;
      if (state.deployApprovalId) {
        const approvals = await import("@/lib/services/approval-service").then(m => m.loadApprovals(artifacts));
        const approval = approvals.find(a => a.id === state.deployApprovalId);
        if (approval) {
          approvalInfo = {
            id: approval.id,
            type: approval.type,
            agent: approval.agent,
            action: approval.action,
            risk: approval.risk,
            preview: approval.preview,
            status: approval.status,
          };
        }
      }

      await writeTasks(
        artifacts,
        state.pipeline.map((s, i) => ({
          agent: s.agentId,
          title: s.title,
          status: i < state.step ? "completed" : i === state.step ? "in_progress" : "pending",
        })),
        approvalInfo
      );
    }

    await createSignal(
      "hivemind",
      "started",
      `[${team.toUpperCase()}] Step ${stepNumber}/${state.pipeline.length}: ${step.agentId} → ${step.title}`
    );

    const task = await createTask(step.title, step.description, step.agentId, 0, step.input || {});
    const result = await processOneTask();

    // Save evidence if HTML was generated (more flexible detection)
    if (artifacts && result && typeof result === "object" && "output" in result) {
      let output = (result as any).output;

      // ── FIX: Extract code from markdown blocks (Gemini/Groq often wrap code) ──
      if (output && typeof output === "string") {
        // Remove markdown code blocks if present
        const markdownMatch = output.match(/```(?:html|tsx|jsx|javascript|typescript)?\s*\n([\s\S]+?)\n```/);
        if (markdownMatch) {
          output = markdownMatch[1].trim();
          await logEvent(artifacts, "info", "Extracted code from markdown block");
        }
      }

      // Check for HTML content (more flexible: <html, <!DOCTYPE, or just any HTML tags)
      if (output && typeof output === "string" && output.length > 100 &&
          (output.includes("<html") || output.includes("<!DOCTYPE") ||
           output.includes("<div") || output.includes("<body") ||
           (step.agentId === "minion" && output.includes("<")))) {
        const evidencePath = await writeEvidence(
          artifacts,
          `${step.agentId}-${Date.now()}.html`,
          output
        );
        await logEvent(artifacts, "info", `Saved HTML output to evidence`, { path: evidencePath });
      } else if (step.agentId === "minion" && output && output.length > 100) {
        // Always save Minion's output even if it's not HTML (for debugging)
        const evidencePath = await writeEvidence(
          artifacts,
          `${step.agentId}-${Date.now()}.txt`,
          output
        );
        await logEvent(artifacts, "info", `Saved Minion output to evidence (non-HTML)`, { path: evidencePath });
      }
    }

    // ── APPROVAL GATE: After Minion builds website (Step 3) ────────────
    if (step.agentId === "minion" && stepNumber === 3 && artifacts && !state.deployApprovalId) {
      // Create approval request for deployment
      const approval = await requestApproval(
        artifacts,
        "deploy",
        "xalt",
        `Deploy website: ${step.title}`,
        "Public deployment - website will be accessible to everyone",
        `Check evidence folder for HTML preview: evidence/minion-*.html`
      );

      state.deployApprovalId = approval.id;

      await logEvent(artifacts, "info", "Deployment approval requested", {
        approvalId: approval.id,
        action: approval.action,
      });

      await createSignal(
        "hivemind",
        "started",
        `⏸️  Pipeline paused - awaiting deployment approval for: ${step.title}`
      );

      // Update tasks.md to show approval request
      await writeTasks(
        artifacts,
        state.pipeline.map((s, i) => ({
          agent: s.agentId,
          title: s.title,
          status: i < stepNumber ? "completed" : "pending",
        })),
        {
          id: approval.id,
          type: approval.type,
          agent: approval.agent,
          action: approval.action,
          risk: approval.risk,
          preview: approval.preview,
          status: approval.status,
        }
      );

      return NextResponse.json({
        message: `[${team}] Step ${stepNumber}/${state.pipeline.length} complete - AWAITING APPROVAL`,
        team,
        step: stepNumber,
        totalSteps: state.pipeline.length,
        status: "pending_approval",
        approval: {
          id: approval.id,
          type: approval.type,
          action: approval.action,
          risk: approval.risk,
          preview: approval.preview,
        },
        task: { id: task.id, title: step.title, agentId: step.agentId },
        nextStep: `Approve with: POST /api/approvals { "runId": "${artifacts.runDir.split("/").pop() || artifacts.runDir.split("\\").pop()}", "approvalId": "${approval.id}", "action": "approve" }`,
        artifacts: {
          runId: artifacts.runDir.split("/").pop() || artifacts.runDir.split("\\").pop(),
          proposalPath: artifacts.proposalPath,
          tasksPath: artifacts.tasksPath,
        },
      });
    }

    // ── APPROVAL CHECK: Before Step 3+ if approval was requested ───────
    if (state.deployApprovalId && artifacts) {
      const approved = await isApprovalGranted(artifacts, state.deployApprovalId);

      if (!approved) {
        // Check if it's still pending or denied
        const pending = await getPendingApprovals(artifacts);
        const stillPending = pending.find(a => a.id === state.deployApprovalId);

        if (stillPending) {
          await logEvent(artifacts, "info", "Pipeline paused - waiting for approval");

          return NextResponse.json({
            message: `[${team}] Waiting for deployment approval`,
            team,
            step: stepNumber,
            totalSteps: state.pipeline.length,
            status: "pending_approval",
            approval: {
              id: state.deployApprovalId,
              message: "Deployment approval required to continue pipeline",
            },
            nextStep: `Approve at: POST /api/approvals with { runId, approvalId: "${state.deployApprovalId}", action: "approve" }`,
          });
        } else {
          // Approval was denied
          await logEvent(artifacts, "warn", "Pipeline cancelled - approval denied");
          await createSignal("hivemind", "error", `❌ Pipeline cancelled - deployment approval denied`);

          state.step = 0;
          state.pipeline = [];
          state.deployApprovalId = undefined;

          return NextResponse.json({
            message: `[${team}] Pipeline cancelled - deployment approval denied`,
            team,
            step: 0,
            totalSteps: 0,
            status: "cancelled",
          });
        }
      } else {
        // Approval granted, continue pipeline
        await logEvent(artifacts, "info", "Deployment approved - continuing pipeline");
        await createSignal("hivemind", "completed", `✅ Deployment approved - resuming pipeline`);
      }
    }

    state.step++;

    // Mark step as completed in tasks.md
    if (artifacts) {
      // Include approval info if deployment approval exists
      let approvalInfo = undefined;
      if (state.deployApprovalId) {
        const approvals = await import("@/lib/services/approval-service").then(m => m.loadApprovals(artifacts));
        const approval = approvals.find(a => a.id === state.deployApprovalId);
        if (approval) {
          approvalInfo = {
            id: approval.id,
            type: approval.type,
            agent: approval.agent,
            action: approval.action,
            risk: approval.risk,
            preview: approval.preview,
            status: approval.status,
          };
        }
      }

      await writeTasks(
        artifacts,
        state.pipeline.map((s, i) => ({
          agent: s.agentId,
          title: s.title,
          status: i < state.step ? "completed" : "pending",
        })),
        approvalInfo
      );

      await logEvent(
        artifacts,
        "info",
        `Completed step ${stepNumber}/${state.pipeline.length}: ${step.agentId}`
      );
    }

    return NextResponse.json({
      message: `[${team}] Step ${stepNumber}/${state.pipeline.length} complete`,
      team,
      step: stepNumber,
      totalSteps: state.pipeline.length,
      task: { id: task.id, title: step.title, agentId: step.agentId },
      result,
      nextAgent: state.step < state.pipeline.length ? state.pipeline[state.step].agentId : "done",
      artifacts: artifacts
        ? {
            runId: artifacts.runDir.split("/").pop(),
            proposalPath: artifacts.proposalPath,
            tasksPath: artifacts.tasksPath,
          }
        : undefined,
    });
  } catch (error) {
    // ── LOOP FIX: advance step even on error so same step doesn't retry forever ──
    if (currentTeam && teamState[currentTeam] && teamState[currentTeam].pipeline.length > 0) {
      teamState[currentTeam].step++;
      console.error(`[autopilot:${currentTeam}] Step failed — advancing to step ${teamState[currentTeam].step} to prevent loop`);
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Pipeline step failed", advanced: true },
      { status: 500 }
    );
  }
}
