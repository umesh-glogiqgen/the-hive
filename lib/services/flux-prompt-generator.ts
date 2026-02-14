/**
 * Flux Prompt Generator Service
 * Automatically generates AI-enhanced prompts based on task input
 * Uses Builder.io best practices for optimal results
 */

import { callAI } from "./ai-service";

interface PromptTemplate {
  context: string;
  structure: string;
  requirements: string[];
  output: string;
}

interface FluxTaskInput {
  projectType: "landing-page" | "portfolio" | "app" | "component" | "custom";
  theme?: string;
  industry?: string;
  features?: string[];
  colors?: string[];
  fonts?: string[];
  sections?: string[];
  customPrompt?: string;
}

/**
 * Generate context block for prompts (framework, tools, design system)
 */
function generateContext(input: FluxTaskInput): string {
  return `
CONTEXT:
- Framework: Next.js 15 (App Router), React 19, TypeScript
- Styling: Tailwind CSS 4.0
- Components: shadcn/ui (button, card, dialog, form, input, select, textarea, etc.)
- Design System: ${input.colors?.join(", ") || "Modern, professional palette"}
- Typography: ${input.fonts?.join(", ") || "System fonts with web-safe fallbacks"}
${input.theme ? `- Theme: ${input.theme}` : ""}
${input.industry ? `- Industry: ${input.industry}` : ""}
`.trim();
}

/**
 * Build detailed component prompt using template structure
 */
function buildComponentPrompt(
  componentName: string,
  purpose: string,
  layout: string,
  context: string,
  additionalSpecs?: Record<string, any>
): string {
  return `
${context}

Generate a Next.js 15 Component using React 19, Tailwind CSS 4.0, shadcn/ui.

Component Name: ${componentName}
Purpose: ${purpose}

Layout Structure:
${layout}

Requirements:
- TypeScript with full type safety
- Use "use client" if interactive, Server Component if static
- Tailwind CSS v4 syntax
- shadcn/ui components where applicable
- Responsive design (mobile, tablet, desktop)
- Accessibility (ARIA labels, keyboard navigation)
- Smooth animations and transitions
${additionalSpecs ? Object.entries(additionalSpecs).map(([key, value]) => `- ${key}: ${value}`).join("\n") : ""}

Output format:
- Complete TypeScript component code
- All necessary imports
- Prop types interface
- Comments for complex logic
`.trim();
}

/**
 * Ferrari Showroom prompt generator
 */
function generateFerrariPrompt(section: string): string {
  const context = generateContext({
    projectType: "landing-page",
    theme: "Luxury Automotive",
    industry: "Ferrari Showroom Dubai",
    colors: ["Rosso Corsa #D40000", "Nero Black #000000"],
    fonts: ["Playfair Display", "Inter"],
  });

  const sections: Record<string, any> = {
    hero: {
      name: "HeroSection",
      purpose: "Full-screen hero with video background and CTAs",
      layout: `
- Full viewport height (min-h-screen)
- Video background layer (absolute, object-cover, z-0)
- Dark overlay gradient (bg-gradient-to-b from-black/50 to-black/80)
- Content layer centered (z-20)
- H1: "Experience Ferrari in Dubai"
- Subtitle: "Where Passion Meets Performance"
- Two CTA buttons (shadcn Button): "Explore Collection", "Book Test Drive"
      `,
      specs: {
        "Video": "/videos/ferrari-hero.mp4, autoplay, loop, muted",
        "Colors": "Rosso Corsa (#D40000) for CTAs",
        "Animations": "Fade in content, slide up heading",
      },
    },
    models: {
      name: "FeaturedModelsGrid",
      purpose: "Grid of Ferrari models with specs and images",
      layout: `
- Container: max-w-7xl mx-auto px-4 py-24
- Section title: "Featured Collection"
- Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8
- Each card (shadcn Card):
  - Image (aspect-video)
  - Model name (text-3xl, Playfair Display)
  - Specs grid (engine, power, top speed, 0-60)
  - Price display
  - "View Details" button
      `,
      specs: {
        "Data": "6 Ferrari models with specs",
        "Hover": "Card elevation, image scale",
        "Responsive": "1 col mobile, 2 tablet, 3 desktop",
      },
    },
    // Add more sections as needed
  };

  const sectionConfig = sections[section];
  if (!sectionConfig) {
    throw new Error(`Unknown Ferrari section: ${section}`);
  }

  return buildComponentPrompt(
    sectionConfig.name,
    sectionConfig.purpose,
    sectionConfig.layout,
    context,
    sectionConfig.specs
  );
}

/**
 * Gaming Portfolio prompt generator
 */
function generateGamingPrompt(section: string): string {
  const context = generateContext({
    projectType: "portfolio",
    theme: "Cyberpunk Command Center",
    industry: "Gaming Creative Director",
    colors: ["Dark Purple #9333EA", "Electric Blue #06B6D4", "Neon Pink #EC4899"],
    fonts: ["Rajdhani", "Space Mono", "Inter"],
  });

  const sections: Record<string, any> = {
    hero: {
      name: "ParticleHero",
      purpose: "Interactive hero with Three.js particle system",
      layout: `
- Full viewport (h-screen)
- Three.js Canvas layer (absolute, inset-0, z-0)
- 1000 particles, mouse-reactive
- Content layer (relative, z-10, centered)
- Glitch text: "CREATIVE DIRECTOR"
- Main heading: "Alex Chen" (text-8xl, Rajdhani)
- Subtitle: "Crafting Immersive Game Experiences"
- Stats bar (Years, Titles, Players)
- CTA: "View Work Archive"
      `,
      specs: {
        "Dependencies": "three, @react-three/fiber, @react-three/drei",
        "Particles": "1000 points, purple to blue gradient, mouse tracking",
        "Performance": "60fps, particle pooling, lazy load Three.js",
      },
    },
    levels: {
      name: "GameLevelsCaseStudies",
      purpose: "Case studies designed as unlockable game levels",
      layout: `
- Section: "MISSION ARCHIVE"
- Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Each level card:
  - Level badge (top-left)
  - Lock icon if not unlocked
  - Thumbnail image
  - Progress bar with shimmer animation
  - Title, studio, genre
  - "EXPAND MISSION" button
- Modal: Full-screen with video trailer and details
      `,
      specs: {
        "Progress Bars": "Animated fill, shimmer effect, percentage",
        "Modal": "Video player, image gallery, tech stack pills",
        "Data": "6 case studies with varying progress",
      },
    },
  };

  const sectionConfig = sections[section];
  if (!sectionConfig) {
    throw new Error(`Unknown Gaming section: ${section}`);
  }

  return buildComponentPrompt(
    sectionConfig.name,
    sectionConfig.purpose,
    sectionConfig.layout,
    context,
    sectionConfig.specs
  );
}

/**
 * Journal App prompt generator
 */
function generateJournalPrompt(section: string): string {
  const context = generateContext({
    projectType: "app",
    theme: "Late-Night Café Aesthetic",
    industry: "Personal Journal",
    colors: ["Warm Amber #F59E0B", "Coffee Brown #78350F", "Cream #FEF3C7"],
    fonts: ["Crimson Pro", "Lora", "JetBrains Mono"],
  });

  const sections: Record<string, any> = {
    dashboard: {
      name: "JournalDashboard",
      purpose: "Main dashboard with stats and ambient effects",
      layout: `
- Background: Gradient (cream to amber)
- Ambient coffee steam animation
- Time-based greeting ("Good Evening")
- Stats cards:
  1. Writing Streak (7 Days)
  2. Total Entries (142)
  3. Word Count (24,589)
- Quick actions: "New Entry", "Browse Entries", "Mood Check"
      `,
      specs: {
        "Ambient": "CSS steam animation, subtle blur",
        "Cards": "bg-white/80, backdrop-blur, rounded-3xl, shadow",
        "Time": "Dynamic greeting based on current hour",
      },
    },
    calendar: {
      name: "JournalCalendar",
      purpose: "Calendar view with mood indicators",
      layout: `
- shadcn/ui Calendar component
- Custom day cells:
  - Mood indicator dot (top-right)
  - Entry count badge (bottom-right)
  - Has entry: bg-amber-100
  - Today: border-2 border-coffee-brown
- Month navigation buttons
- Entry preview tooltip on hover
      `,
      specs: {
        "Dependencies": "date-fns, react-day-picker",
        "Moods": "Happy (green), Neutral (gray), Sad (blue), Anxious (purple), Excited (yellow)",
        "Interactions": "Click day to view entries, hover for preview",
      },
    },
    editor: {
      name: "JournalEditor",
      purpose: "Rich text editor for writing entries",
      layout: `
- Title input (text-3xl, Crimson Pro)
- Metadata row (date, mood selector emojis)
- Toolbar (sticky): Bold, Italic, Heading, Lists, etc.
- Tiptap editor (min-h-[400px])
- Footer: word count, auto-save indicator, action buttons
      `,
      specs: {
        "Dependencies": "@tiptap/react, @tiptap/starter-kit, @tiptap/extension-placeholder",
        "Auto-save": "Debounce 2s, localStorage draft",
        "Shortcuts": "Cmd+B (bold), Cmd+I (italic), Cmd+S (save)",
      },
    },
  };

  const sectionConfig = sections[section];
  if (!sectionConfig) {
    throw new Error(`Unknown Journal section: ${section}`);
  }

  return buildComponentPrompt(
    sectionConfig.name,
    sectionConfig.purpose,
    sectionConfig.layout,
    context,
    sectionConfig.specs
  );
}

/**
 * Custom prompt generator based on user input
 */
async function generateCustomPrompt(input: FluxTaskInput): Promise<string> {
  const context = generateContext(input);

  // Use AI to generate detailed prompt based on custom input
  const aiPrompt = `
You are a UI/UX design prompt engineer. Generate a detailed, specific prompt for building a web component.

User wants: ${input.customPrompt}
Project type: ${input.projectType}
Theme: ${input.theme || "Not specified"}
Features: ${input.features?.join(", ") || "Not specified"}

Use this template structure:
${context}

Generate a prompt following Builder.io best practices:
1. High specificity (exact components, layout, colors)
2. Framework explicit (Next.js 15, React 19, Tailwind 4.0)
3. Include accessibility requirements
4. Specify responsive breakpoints
5. Define animations and interactions

Output the complete prompt in the same format as these examples.
  `;

  const generatedPrompt = await callAI(
    [
      { role: "system", content: "You are an expert at creating detailed, structured prompts for UI/UX design." },
      { role: "user", content: aiPrompt },
    ],
    2000,
    0.7
  );

  return generatedPrompt;
}

/**
 * Main prompt generator - routes to appropriate template
 */
export async function generateFluxPrompt(
  taskTitle: string,
  taskInput: FluxTaskInput
): Promise<string> {
  // Auto-detect project type from title
  const title = taskTitle.toLowerCase();

  // Ferrari Showroom
  if (title.includes("ferrari")) {
    if (title.includes("hero")) return generateFerrariPrompt("hero");
    if (title.includes("model") || title.includes("grid")) return generateFerrariPrompt("models");
    // Default to hero
    return generateFerrariPrompt("hero");
  }

  // Gaming Portfolio
  if (title.includes("gaming") || title.includes("portfolio") || title.includes("cyberpunk")) {
    if (title.includes("particle") || title.includes("hero")) return generateGamingPrompt("hero");
    if (title.includes("level") || title.includes("case")) return generateGamingPrompt("levels");
    return generateGamingPrompt("hero");
  }

  // Journal App
  if (title.includes("journal") || title.includes("diary")) {
    if (title.includes("dashboard")) return generateJournalPrompt("dashboard");
    if (title.includes("calendar")) return generateJournalPrompt("calendar");
    if (title.includes("editor") || title.includes("write")) return generateJournalPrompt("editor");
    return generateJournalPrompt("dashboard");
  }

  // Custom prompt
  if (taskInput.customPrompt) {
    return generateCustomPrompt(taskInput);
  }

  // Fallback: generic component
  const context = generateContext(taskInput);
  return buildComponentPrompt(
    "CustomComponent",
    taskTitle,
    "Layout structure not specified - generate based on component purpose",
    context
  );
}

/**
 * Generate component code using Flux prompt
 */
export async function generateComponentFromPrompt(prompt: string): Promise<string> {
  const code = await callAI(
    [
      { role: "system", content: "You are an expert frontend developer specializing in React and modern web technologies." },
      { role: "user", content: prompt },
    ],
    4000,
    0.7
  );

  return code;
}

/**
 * Example usage in Flux agent task handler:
 *
 * const prompt = await generateFluxPrompt("Build Ferrari Hero Section", {
 *   projectType: "landing-page",
 *   theme: "Luxury Automotive"
 * });
 *
 * const componentCode = await generateComponentFromPrompt(prompt);
 * return componentCode;
 */
