# Flux AI-Enhanced Prompts for Layout Building

## 🎯 Prompting Best Practices (from Builder.io)

### Core Principles:
1. **High Specificity**: Exact components, layout requirements, container types
2. **Framework Explicit**: Always mention Next.js 15, React 19, Tailwind CSS 4.0, shadcn/ui
3. **Design System Context**: Reference existing patterns, colors, typography
4. **Template-Based**: Use structured format for consistency
5. **Code Delimiters**: Use triple backticks for code blocks

### Prompt Template:
```
Generate a [semantic HTML/Next.js component] using [React 19, Next.js 15, Tailwind CSS 4.0, shadcn/ui].

Component: [specific component name]
Purpose: [what it does]
Layout: [exact layout structure]
Components: [shadcn components to use]
Colors: [specific color values]
Typography: [font families, sizes, weights]
Responsive: [breakpoint specifications]
Accessibility: [ARIA labels, keyboard nav]
Animations: [transition effects, durations]

Output format:
- TypeScript with full type safety
- Client component ("use client") if interactive
- Server component if static
- CSS classes using Tailwind v4 syntax
- shadcn/ui components where applicable
```

---

## 🏎️ PROJECT 1: Ferrari Showroom Dubai

### Enhanced Prompt for Flux:

```markdown
CONTEXT:
- Framework: Next.js 15 (App Router), React 19, TypeScript
- Styling: Tailwind CSS 4.0
- Components: shadcn/ui (button, card, dialog, form, input)
- Design System: Ferrari official colors (Rosso Corsa #D40000, Nero black #000000)
- Typography: Playfair Display (headings), Inter (body)

PROJECT: Ferrari Showroom Dubai - Premium Automotive Landing Page

SECTIONS TO BUILD (in order):

---

### 1. Hero Section with Full-Screen Video Background

Generate a Next.js 15 Server Component using React 19, Tailwind CSS 4.0.

Component Name: HeroSection
File: components/sections/hero-section.tsx

Layout Structure:
- Full viewport height (min-h-screen)
- Video background layer (absolute, object-cover, z-0)
- Dark overlay gradient (bg-gradient-to-b from-black/50 to-black/80, z-10)
- Content layer centered (z-20)

Content Elements:
1. H1 heading: "Experience Ferrari in Dubai" (text-7xl, Playfair Display, text-white, font-bold)
2. Subtitle: "Where Passion Meets Performance" (text-2xl, Inter, text-white/90, font-light)
3. Two CTA buttons (shadcn/ui Button component):
   - Primary: "Explore Collection" (bg-[#D40000], hover:bg-[#B00000])
   - Secondary: "Book Test Drive" (border-white, text-white, hover:bg-white/10)

Video Specifications:
- Source: /videos/ferrari-hero.mp4
- Autoplay, loop, muted, playsInline
- Poster frame: /images/ferrari-poster.jpg
- Fallback: solid black background

Responsive Design:
- Mobile (< 768px): text-4xl heading, single column buttons, stacked
- Tablet (768px - 1024px): text-5xl heading
- Desktop (> 1024px): text-7xl heading, flex-row buttons with gap-4

Accessibility:
- aria-label on video element
- Keyboard navigation for CTA buttons
- Reduced motion support (prefers-reduced-motion)

Animations:
- Fade in content: animate-in fade-in duration-1000 delay-500
- Slide up heading: slide-in-from-bottom-10
- Button hover: transition-all duration-300

Output:
TypeScript, "use client" (for video playback), full component code with imports.

---

### 2. Featured Models Grid

Generate a Next.js 15 Server Component using React 19, Tailwind CSS 4.0, shadcn/ui Card.

Component Name: FeaturedModelsGrid
File: components/sections/featured-models.tsx

Data Structure (TypeScript interface):
```typescript
interface FerrariModel {
  id: string;
  name: string;
  tagline: string;
  image: string;
  specs: {
    engine: string;
    power: string;
    topSpeed: string;
    acceleration: string;
  };
  price: string;
  availability: "available" | "sold-out" | "pre-order";
}
```

Layout Structure:
- Container: max-w-7xl mx-auto px-4 py-24
- Section title: "Featured Collection" (text-5xl, Playfair Display, text-center, mb-16)
- Grid: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8

Card Design (shadcn/ui Card):
- Image: aspect-video, object-cover, rounded-t-lg
- Content padding: p-6
- Model name: text-3xl, Playfair Display, text-[#D40000]
- Tagline: text-lg, text-gray-600, italic
- Specs grid: 2x2 grid with labels and values
- Price: text-2xl, font-bold, text-black
- CTA: shadcn Button "View Details" full-width

Hover Effects:
- Card elevation: hover:shadow-2xl transition-shadow duration-300
- Image scale: hover:scale-105 transition-transform duration-500
- Button: hover:bg-[#D40000] hover:text-white

Featured Models (hardcoded data for now):
1. Ferrari SF90 Stradale
2. Ferrari 296 GTB
3. Ferrari F8 Tributo
4. Ferrari Roma
5. Ferrari Portofino M
6. Ferrari 812 Competizione

Responsive:
- Mobile: 1 column, full-width images
- Tablet: 2 columns
- Desktop: 3 columns

Accessibility:
- Alt text for all images
- Semantic HTML (article, header, dl for specs)
- Focus visible states on buttons

Output:
TypeScript, Server Component (static data), include sample data array.

---

### 3. Virtual Tour CTA Section

Generate a Next.js 15 Client Component using React 19, Tailwind CSS 4.0, shadcn/ui Dialog.

Component Name: VirtualTourCTA
File: components/sections/virtual-tour-cta.tsx

Layout Structure:
- Full-width section with parallax background image
- Dark overlay: bg-black/70
- Content centered: max-w-4xl mx-auto text-center py-32
- Background image: /images/showroom-dubai.jpg with background-attachment: fixed

Content:
1. Icon: 360° symbol (text-6xl, text-[#D40000])
2. Heading: "Explore Our Dubai Showroom" (text-5xl, Playfair Display, text-white)
3. Description: "Take a virtual tour..." (text-xl, text-white/90, max-w-2xl mx-auto)
4. CTA Button: "Start Virtual Tour" (bg-[#D40000], px-12, py-6, text-xl)

Dialog Integration (shadcn/ui Dialog):
- Opens full-screen modal on button click
- Embed iframe: Matterport or 360° tour viewer
- Close button: top-right corner with hover effect
- Keyboard close: ESC key

Parallax Effect:
- Background moves slower than content on scroll
- Use transform: translateY with scroll position

Accessibility:
- Dialog has aria-labelledby and aria-describedby
- Focus trap when dialog opens
- Return focus to trigger button on close

Output:
TypeScript, "use client" (for dialog state), include useState hook.

---

### 4. Contact Form Section

Generate a Next.js 15 Client Component using React 19, Tailwind CSS 4.0, shadcn/ui Form components.

Component Name: ContactForm
File: components/sections/contact-form.tsx

Form Library: React Hook Form + Zod validation

Layout Structure:
- Two-column layout: form (left 60%) + info (right 40%)
- Container: max-w-7xl mx-auto px-4 py-24
- Background: bg-gray-50

Form Fields (using shadcn/ui Input, Select, Textarea):
1. Full Name (required, min 2 chars)
2. Email (required, valid email format)
3. Phone (required, international format)
4. Preferred Model (Select dropdown with Ferrari models)
5. Inquiry Type (Select: Test Drive, Purchase, Service, General)
6. Message (Textarea, optional, max 500 chars)
7. Preferred Contact Method (Radio: Email, Phone, WhatsApp)

Validation (Zod schema):
```typescript
const formSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^\+[1-9]\d{1,14}$/, "Invalid phone number"),
  preferredModel: z.string(),
  inquiryType: z.enum(["test-drive", "purchase", "service", "general"]),
  message: z.string().max(500).optional(),
  contactMethod: z.enum(["email", "phone", "whatsapp"]),
});
```

Contact Info Panel (right side):
- Showroom address with Google Maps link
- Phone number (clickable tel: link)
- Email (clickable mailto: link)
- WhatsApp (clickable wa.me link)
- Opening hours
- Social media icons (Instagram, YouTube, Facebook)

Submit Button (shadcn Button):
- Text: "Submit Inquiry"
- Loading state with spinner
- Success state with checkmark
- Error state with retry option

Form Submission:
- POST to /api/contact endpoint
- Show toast notification on success/error (shadcn/ui Toast)
- Clear form on success
- Disable submit during loading

Styling:
- Inputs: border-gray-300, focus:border-[#D40000], focus:ring-[#D40000]
- Labels: text-gray-700, font-medium
- Error messages: text-red-600, text-sm
- Submit button: bg-[#D40000], hover:bg-[#B00000]

Responsive:
- Mobile: Single column, form then info
- Desktop: Two columns

Accessibility:
- Proper label associations (htmlFor)
- Error announcements (aria-live)
- Required field indicators
- Focus management

Output:
TypeScript, "use client", include Zod schema, form component with all handlers.

---

### 5. Layout & Page Assembly

Generate a Next.js 15 page component that assembles all sections.

File: app/ferrari-showroom/page.tsx

Structure:
```tsx
import { HeroSection } from "@/components/sections/hero-section";
import { FeaturedModelsGrid } from "@/components/sections/featured-models";
import { VirtualTourCTA } from "@/components/sections/virtual-tour-cta";
import { ContactForm } from "@/components/sections/contact-form";

export const metadata = {
  title: "Ferrari Dubai Showroom | Luxury Sports Cars",
  description: "Experience the finest Ferrari collection in Dubai...",
};

export default function FerrariShowroomPage() {
  return (
    <main className="min-h-screen bg-white">
      <HeroSection />
      <FeaturedModelsGrid />
      <VirtualTourCTA />
      <ContactForm />
    </main>
  );
}
```

Global Styles (add to globals.css):
```css
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@300;400;500;600&display=swap');

:root {
  --ferrari-red: #D40000;
  --ferrari-red-dark: #B00000;
  --ferrari-black: #000000;
}

.font-playfair {
  font-family: 'Playfair Display', serif;
}

.font-inter {
  font-family: 'Inter', sans-serif;
}
```

Output:
Complete page component, metadata, and CSS additions.
```

---

## 🎮 PROJECT 2: Gaming Creative Director Portfolio

### Enhanced Prompt for Flux:

```markdown
CONTEXT:
- Framework: Next.js 15 (App Router), React 19, TypeScript
- Styling: Tailwind CSS 4.0
- Components: shadcn/ui + custom WebGL components
- Design System: Cyberpunk aesthetic (Dark Purple #9333EA, Electric Blue #06B6D4, Neon Pink #EC4899)
- Typography: Rajdhani (headings), Space Mono (code/tech), Inter (body)
- Special: Three.js + React Three Fiber for particle system

PROJECT: Gaming Creative Director Portfolio - Cyberpunk Command Center

SECTIONS TO BUILD (in order):

---

### 1. Hero Section with Interactive Particle System

Generate a Next.js 15 Client Component using React 19, Three.js, React Three Fiber, Tailwind CSS 4.0.

Component Name: ParticleHero
File: components/sections/particle-hero.tsx

Dependencies to install:
```bash
npm install three @react-three/fiber @react-three/drei
```

Layout Structure:
- Full viewport: h-screen relative overflow-hidden
- Canvas layer (Three.js): absolute inset-0 z-0
- Content layer: relative z-10 centered

Particle System Specs:
- 1000 particles in 3D space
- Purple to blue gradient colors (#9333EA → #06B6D4)
- Mouse-reactive: particles move toward cursor
- Smooth easing: lerp with factor 0.1
- Particle size: 0.05 units
- Random initial positions in cube (-5 to 5 on all axes)
- Rotation animation: slow auto-rotate on idle

Content Elements:
1. Glitch effect text: "CREATIVE DIRECTOR" (text-sm, uppercase, tracking-widest, text-electric-blue, glitch animation)
2. Main heading: "Alex Chen" (text-8xl, Rajdhani, font-black, text-white, hover: glitch effect)
3. Subtitle: "Crafting Immersive Game Experiences" (text-2xl, Space Mono, text-purple-300)
4. Stats bar (flex row):
   - "15+ Years" (Experience)
   - "50+ Titles" (Shipped)
   - "30M+ Players" (Reached)
   - Style: border-l-2 border-electric-blue, pl-4, text-white/80
5. CTA: "View Work Archive" (bg-purple-600, border-2 border-purple-400, shadow-[0_0_20px_rgba(147,51,234,0.5)], hover: shadow-[0_0_40px_rgba(147,51,234,0.8)])

Particle System Code Structure:
```typescript
function Particles() {
  const particlesRef = useRef();
  const mouse = useRef({ x: 0, y: 0 });

  // Generate particle positions
  const particlePositions = useMemo(() => {
    const positions = new Float32Array(1000 * 3);
    for (let i = 0; i < 1000; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return positions;
  }, []);

  // Mouse tracking
  useEffect(() => {
    const handleMouseMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Animation loop
  useFrame(() => {
    if (particlesRef.current) {
      // Move particles toward mouse
      // Implement lerp for smooth following
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={1000}
          array={particlePositions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#9333EA"
        sizeAttenuation
        transparent
        opacity={0.8}
      />
    </points>
  );
}
```

Glitch Text Effect (CSS):
```css
@keyframes glitch {
  0%, 100% { transform: translate(0); }
  20% { transform: translate(-2px, 2px); }
  40% { transform: translate(-2px, -2px); }
  60% { transform: translate(2px, 2px); }
  80% { transform: translate(2px, -2px); }
}

.glitch {
  animation: glitch 0.3s infinite;
}
```

Responsive:
- Mobile: Reduce particles to 500, disable mouse tracking, text-4xl heading
- Tablet: 750 particles, text-6xl
- Desktop: Full 1000 particles, text-8xl

Performance:
- Use requestAnimationFrame for smooth 60fps
- Implement particle pooling
- Lazy load Three.js (dynamic import)

Accessibility:
- Provide "Skip to content" link
- Reduced motion: disable particle animations
- Keyboard navigation for CTA

Output:
TypeScript, "use client", full Three.js setup with Canvas, Particles component, and content overlay.

---

### 2. Case Studies as Game Levels

Generate a Next.js 15 Client Component using React 19, Tailwind CSS 4.0, shadcn/ui Card + Dialog.

Component Name: GameLevelsCaseStudies
File: components/sections/game-levels.tsx

Data Structure:
```typescript
interface CaseStudy {
  id: string;
  level: number;
  title: string;
  studio: string;
  role: string;
  genre: string;
  platform: string[];
  description: string;
  achievements: string[];
  progress: number; // 0-100
  unlocked: boolean;
  thumbnail: string;
  videoTrailer: string;
  images: string[];
  tech: string[];
  year: number;
}
```

Layout Structure:
- Container: max-w-7xl mx-auto px-4 py-24
- Background: bg-black with grid pattern overlay
- Section title: "MISSION ARCHIVE" (text-5xl, Rajdhani, text-electric-blue, mb-16, glitch effect)
- Level grid: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6

Level Card Design (like game level select):
- Card background: bg-gradient-to-br from-purple-900/50 to-black
- Border: border-2 border-purple-500/30, hover: border-electric-blue
- Padding: p-6
- Corner decoration: Diagonal corner clips (clip-path)

Card Content:
1. Level badge: Top-left corner "LVL {level}" (bg-purple-600, text-white, px-3 py-1, text-xs, font-mono)
2. Lock icon: If !unlocked, show padlock icon (text-gray-500)
3. Thumbnail: aspect-video, object-cover, rounded-lg, filter grayscale if locked
4. Progress bar:
   - Background: bg-gray-800
   - Fill: bg-gradient-to-r from-purple-600 to-electric-blue, width based on progress
   - Animated shimmer effect
   - Label: "{progress}% COMPLETE" (text-xs, font-mono, text-purple-300)
5. Title: text-2xl, Rajdhani, font-bold, text-white
6. Studio: text-sm, text-gray-400
7. Genre badge: bg-purple-600/30, text-purple-200, rounded-full, px-3, py-1
8. Unlock button: If locked, show "UNLOCK" button (disabled, bg-gray-700)
9. View button: If unlocked, "EXPAND MISSION" (bg-electric-blue, hover glow effect)

Progress Bar Component:
```tsx
<div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
  <div
    className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full transition-all duration-500"
    style={{ width: `${progress}%` }}
  >
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
  </div>
</div>
```

Shimmer Animation:
```css
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
.animate-shimmer {
  animation: shimmer 2s infinite;
}
```

Dialog/Modal (Expanded View):
- Full-screen overlay: bg-black/95
- Content max-width: max-w-6xl
- Two-column layout:
  - Left (60%): Video trailer (autoplay on open)
  - Right (40%): Details

Modal Content:
1. Video player: Trailer with custom controls, muted initially
2. Image gallery: Scrollable horizontal gallery below video
3. Title + Level badge
4. Description: text-gray-300, leading-relaxed
5. Achievements list: Checkmarks with text (text-purple-300)
6. Tech stack: Pills with tech names (bg-purple-600/20, border border-purple-500/50)
7. Links: "View on Steam" | "Read Article" (external links)
8. Close button: Top-right X, hover: text-red-500

Video Player Features:
- Play/Pause on click
- Mute/Unmute button
- Progress bar
- Full-screen toggle
- Keyboard controls (Space = play/pause, F = fullscreen)

Interactions:
- Card hover: lift effect (translate-y-[-4px]), glow border
- Progress bar fill animation on scroll into view
- Stagger animation: Cards appear one by one (delay based on index)

Sample Data (6 case studies):
1. "Neon Uprising" - Cyberpunk FPS - 100% Complete
2. "Shadow Protocol" - Stealth Action - 85% Complete
3. "Void Runners" - Sci-Fi Racing - 100% Complete
4. "Eclipse Wars" - Space Strategy - 60% Complete
5. "Ghost Frequency" - Horror Adventure - 40% Complete (locked)
6. "Quantum Shift" - Puzzle Platformer - 15% Complete (locked)

Responsive:
- Mobile: 1 column, modal becomes full-screen vertical scroll
- Tablet: 2 columns
- Desktop: 3 columns

Accessibility:
- Keyboard navigation for cards (arrow keys)
- Focus visible states
- Screen reader announcements for progress
- ESC to close modal

Output:
TypeScript, "use client", include useState for modal, sample data array, full dialog implementation.

---

### 3. Footer with Social Links & Contact

Generate a Next.js 15 Server Component using Tailwind CSS 4.0.

Component Name: CyberpunkFooter
File: components/sections/footer.tsx

Layout:
- Full-width: bg-black border-t-2 border-purple-600
- Scanline effect overlay (subtle animation)
- Content: max-w-7xl mx-auto px-4 py-16

Structure:
- Three columns (desktop), stacked (mobile)
- Column 1: About
- Column 2: Quick Links
- Column 3: Connect

About Column:
- Logo: "ALEX CHEN" (Rajdhani, text-2xl, text-electric-blue)
- Tagline: "Pushing the boundaries..." (text-gray-400, text-sm)
- Copyright: "© 2026 Alex Chen. All rights reserved."

Quick Links:
- Work Archive
- About
- Blog
- Contact
- Style: text-gray-400, hover:text-electric-blue, transition

Connect (Social Icons):
- Icons: LinkedIn, Twitter, GitHub, ArtStation, Behance
- Style: bg-purple-600/20, hover:bg-purple-600, rounded-lg, p-3, transition
- Icon library: lucide-react
- Layout: flex flex-wrap gap-2

Scanline Effect:
```css
@keyframes scanline {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100%); }
}

.scanline {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    transparent 0%,
    rgba(147, 51, 234, 0.1) 50%,
    transparent 100%
  );
  animation: scanline 8s linear infinite;
  pointer-events: none;
}
```

Output:
TypeScript, Server Component, include all links and social icons.
```

---

## 📔 PROJECT 3: Personal Journal App (Late-Night Café Aesthetic)

### Enhanced Prompt for Flux:

```markdown
CONTEXT:
- Framework: Next.js 15 (App Router), React 19, TypeScript
- Styling: Tailwind CSS 4.0
- Components: shadcn/ui (calendar, form, textarea, badge)
- Design System: Warm amber palette (Amber #F59E0B, Warm Cream #FEF3C7, Coffee Brown #78350F)
- Typography: Crimson Pro (headings), Lora (body text), JetBrains Mono (dates/metadata)
- UI Style: Rounded corners, soft shadows, gentle transitions

PROJECT: Personal Journal App - Late-Night Café Vibe

SECTIONS TO BUILD (in order):

---

### 1. Dashboard Layout with Ambient Background

Generate a Next.js 15 Client Component using React 19, Tailwind CSS 4.0.

Component Name: JournalDashboard
File: app/journal/page.tsx

Layout Structure:
- Full viewport: min-h-screen
- Background: Gradient from warm cream to soft amber (bg-gradient-to-br from-[#FEF3C7] via-[#FDE68A] to-[#FCD34D])
- Ambient effect: Subtle animated coffee steam rising (CSS animation)
- Content: max-w-6xl mx-auto px-4 py-8

Ambient Coffee Steam Effect:
```css
@keyframes steam {
  0% {
    opacity: 0.6;
    transform: translateY(0) scale(1);
  }
  50% {
    opacity: 0.3;
  }
  100% {
    opacity: 0;
    transform: translateY(-100px) scale(1.5);
  }
}

.steam {
  position: absolute;
  width: 3px;
  height: 30px;
  background: linear-gradient(to top, transparent, rgba(120, 53, 15, 0.3));
  animation: steam 4s ease-in-out infinite;
  filter: blur(2px);
}
```

Header Section:
- Time-based greeting: "Good Evening" | "Good Morning" (based on current hour)
- User name: "Welcome back, [Name]" (text-3xl, Crimson Pro, text-coffee-brown)
- Current date: formatted as "Friday, February 14, 2026" (text-sm, JetBrains Mono, text-amber-700)
- Coffee icon: Subtle coffee cup icon with steam (top-right)

Stats Cards (flex row):
1. Writing Streak:
   - Number: "7 Days" (text-4xl, font-bold, text-amber-600)
   - Label: "Current Streak" (text-sm, text-gray-600)
   - Icon: Fire emoji or streak icon
   - Background: bg-white/80, rounded-3xl, p-6, shadow-lg shadow-amber-200/50

2. Total Entries:
   - Number: "142 Entries"
   - Label: "Since Jan 2024"
   - Icon: Book icon

3. Word Count:
   - Number: "24,589 Words"
   - Label: "Total Written"
   - Icon: Pen icon

Card Styling:
- Backdrop blur: backdrop-blur-sm
- Border: border border-amber-200
- Hover: scale-[1.02], transition-transform duration-300
- Shadow: shadow-xl shadow-amber-100/50

Quick Actions Bar:
- "New Entry" button (bg-amber-500, hover:bg-amber-600, rounded-full, px-6, py-3, shadow-lg)
- "Browse Entries" button (bg-white, text-amber-700, border-2 border-amber-300)
- "Mood Check" button (outline, with mood emoji icons)

Responsive:
- Mobile: Stack stats cards vertically
- Tablet: 2 cards per row
- Desktop: 3 cards in a row

Accessibility:
- Time-based greeting announced to screen readers
- Focus visible on all buttons
- Semantic HTML (header, main, section)

Output:
TypeScript, "use client" (for time-based greeting), include date formatting logic.

---

### 2. Calendar View with Entry Indicators

Generate a Next.js 15 Client Component using shadcn/ui Calendar, Tailwind CSS 4.0.

Component Name: JournalCalendar
File: components/journal/calendar-view.tsx

Component: shadcn/ui Calendar (install: npx shadcn@latest add calendar)

Dependencies:
```bash
npm install date-fns react-day-picker
```

Data Structure:
```typescript
interface JournalEntry {
  id: string;
  date: Date;
  title: string;
  content: string;
  mood: "happy" | "neutral" | "sad" | "anxious" | "excited";
  wordCount: number;
  createdAt: Date;
}

interface CalendarDay {
  date: Date;
  hasEntry: boolean;
  mood?: string;
  entryCount: number;
}
```

Layout:
- Container: bg-white/90, backdrop-blur-md, rounded-3xl, p-8, shadow-2xl shadow-amber-200/50
- Header: "Your Journal Timeline" (text-2xl, Crimson Pro, text-coffee-brown, mb-6)
- Calendar: Full month view with custom day rendering

Custom Day Cell:
- Base: rounded-lg, hover:bg-amber-50
- Has entry: bg-amber-100, border-2 border-amber-300
- Selected: bg-amber-500, text-white
- Today: border-2 border-coffee-brown, font-bold
- Mood indicator: Small colored dot in corner
  - Happy: bg-green-400
  - Neutral: bg-gray-400
  - Sad: bg-blue-400
  - Anxious: bg-purple-400
  - Excited: bg-yellow-400

Mood Indicator Position:
- Top-right corner of day cell
- Size: w-2 h-2, rounded-full
- If multiple entries: show dominant mood

Entry Count Badge:
- If day has entries: show small badge with count
- Bottom-right corner
- Style: bg-amber-600, text-white, text-xs, rounded-full, w-5 h-5, flex items-center justify-center

Interactions:
- Click day: Navigate to entry list for that day
- Hover day: Show tooltip with entry title preview
- Month navigation: Previous/Next buttons with smooth transition

Month Navigation Buttons:
- Position: Above calendar, flex justify-between
- Style: rounded-full, bg-amber-100, hover:bg-amber-200, p-2
- Icons: ChevronLeft, ChevronRight from lucide-react

Entry Preview Tooltip:
- Shows on hover if day has entry
- Content: Entry title, word count, mood emoji
- Style: bg-coffee-brown, text-white, rounded-lg, p-3, shadow-lg
- Animation: fade-in duration-200

Calendar Customization (shadcn/ui):
```tsx
<Calendar
  mode="single"
  selected={selectedDate}
  onSelect={setSelectedDate}
  className="rounded-3xl border-none"
  classNames={{
    months: "space-y-4",
    month: "space-y-4",
    caption: "flex justify-center pt-1 relative items-center",
    caption_label: "text-lg font-medium text-coffee-brown Crimson Pro",
    nav: "space-x-1 flex items-center",
    nav_button: "h-8 w-8 bg-amber-100 hover:bg-amber-200 rounded-full",
    table: "w-full border-collapse space-y-1",
    head_row: "flex",
    head_cell: "text-amber-700 rounded-md w-9 font-normal text-sm",
    row: "flex w-full mt-2",
    cell: "relative p-0 text-center focus-within:relative focus-within:z-20",
    day: cn(
      "h-9 w-9 p-0 font-normal rounded-lg hover:bg-amber-50",
      "aria-selected:bg-amber-500 aria-selected:text-white"
    ),
    day_selected: "bg-amber-500 text-white hover:bg-amber-600",
    day_today: "border-2 border-coffee-brown font-bold",
    day_outside: "text-gray-300",
  }}
/>
```

Legend (below calendar):
- Small boxes showing mood colors
- Text: "Happy", "Neutral", "Sad", etc.
- Style: flex gap-4, text-sm, text-gray-600

Responsive:
- Mobile: Full-width calendar, smaller day cells
- Tablet: Standard size
- Desktop: Larger day cells (w-12 h-12)

Accessibility:
- Keyboard navigation (arrow keys)
- Screen reader labels for each day
- Focus visible states
- ARIA labels for mood indicators

Output:
TypeScript, "use client", include useState for selected date, sample entries data, custom day cell renderer.

---

### 3. Rich Text Editor for Writing

Generate a Next.js 15 Client Component using Tiptap editor, Tailwind CSS 4.0, shadcn/ui.

Component Name: JournalEditor
File: components/journal/editor.tsx

Editor Library: Tiptap (rich text editor)

Dependencies:
```bash
npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-placeholder @tiptap/extension-character-count
```

Layout:
- Container: bg-white/95, backdrop-blur, rounded-3xl, p-8, shadow-2xl
- Header: Title input + metadata row
- Editor: Full-featured text editor
- Footer: Word count + Save button

Header Section:
1. Title input:
   - Placeholder: "Entry title..."
   - Style: text-3xl, Crimson Pro, font-semibold, text-coffee-brown, border-none, outline-none, bg-transparent
   - Full width: w-full

2. Metadata row (flex between):
   - Date: formatted as "Feb 14, 2026 • 10:30 PM" (text-sm, JetBrains Mono, text-gray-500)
   - Mood selector: Emoji buttons (😊 😐 😢 😰 😆)
   - Style: hover:scale-110, transition, active mood has bg-amber-100 rounded-full

Toolbar (sticky top):
- Background: bg-amber-50, border-b border-amber-200, rounded-t-2xl, p-2
- Buttons: flex gap-1, wrapped

Toolbar Buttons:
- Bold, Italic, Underline, Strike
- Heading 1, 2, 3
- Bullet List, Ordered List
- Blockquote
- Horizontal Rule
- Undo, Redo
- Style: p-2, rounded-lg, hover:bg-amber-100, active:bg-amber-200
- Icons: lucide-react (Bold, Italic, List, etc.)
- Active state: bg-amber-200, text-coffee-brown

Editor Configuration:
```typescript
const editor = useEditor({
  extensions: [
    StarterKit,
    Placeholder.configure({
      placeholder: 'Start writing your thoughts...',
    }),
    CharacterCount,
  ],
  content: initialContent,
  editorProps: {
    attributes: {
      class: 'prose prose-amber max-w-none focus:outline-none min-h-[400px] px-4 py-6',
    },
  },
  onUpdate: ({ editor }) => {
    // Save draft to localStorage
    localStorage.setItem('draft', editor.getHTML());
  },
});
```

Editor Styling (Tailwind Typography):
```css
.prose {
  @apply text-gray-800 leading-relaxed;
}
.prose h1 {
  @apply text-3xl font-bold text-coffee-brown Crimson Pro mb-4;
}
.prose h2 {
  @apply text-2xl font-semibold text-coffee-brown Crimson Pro mb-3;
}
.prose p {
  @apply mb-4 text-lg Lora;
}
.prose ul {
  @apply list-disc pl-6 mb-4;
}
.prose blockquote {
  @apply border-l-4 border-amber-400 pl-4 italic text-gray-600;
}
```

Footer Section:
1. Word count indicator:
   - Text: "247 words • 1,234 characters"
   - Style: text-sm, JetBrains Mono, text-gray-500

2. Reading time:
   - Calculated: ~2 min read (based on 200 words/min)

3. Auto-save indicator:
   - "Saved" with checkmark (text-green-600)
   - "Saving..." with spinner (text-amber-600)
   - Last saved time: "Last saved at 10:32 PM"

4. Action buttons:
   - "Discard" (text-gray-600, hover:text-red-600)
   - "Save Draft" (bg-gray-200, hover:bg-gray-300)
   - "Publish Entry" (bg-amber-500, hover:bg-amber-600, text-white, rounded-full, px-6, py-2, shadow-lg)

Auto-save Logic:
- Debounce 2 seconds after typing stops
- Save to localStorage as draft
- Show "Saving..." indicator
- On success: "Saved" with fade-out after 2s

Keyboard Shortcuts:
- Cmd/Ctrl + B: Bold
- Cmd/Ctrl + I: Italic
- Cmd/Ctrl + S: Save entry
- Cmd/Ctrl + Enter: Publish entry

Responsive:
- Mobile: Toolbar wraps, smaller buttons, full-width
- Tablet: Two-row toolbar
- Desktop: Single-row toolbar

Accessibility:
- Toolbar buttons have aria-labels
- Keyboard shortcuts announced
- Focus visible states
- Screen reader-friendly editor

Output:
TypeScript, "use client", include Tiptap setup, all toolbar handlers, auto-save logic, word count calculation.

---

### 4. Mood Tracking Dashboard

Generate a Next.js 15 Client Component using Chart.js or Recharts, Tailwind CSS 4.0.

Component Name: MoodTracker
File: components/journal/mood-tracker.tsx

Chart Library: Recharts (React charts)

Dependencies:
```bash
npm install recharts
```

Data Structure:
```typescript
interface MoodData {
  date: string; // "2026-02-14"
  mood: "happy" | "neutral" | "sad" | "anxious" | "excited";
  entries: number;
}

// Aggregate data for chart
interface MoodSummary {
  mood: string;
  count: number;
  percentage: number;
  color: string;
}
```

Layout:
- Container: bg-white/90, backdrop-blur, rounded-3xl, p-8, shadow-2xl
- Header: "Mood Insights" (text-2xl, Crimson Pro, text-coffee-brown, mb-6)
- Two sections: Line chart (top) + Pie chart (bottom)

Line Chart (Mood Over Time):
- X-axis: Last 30 days
- Y-axis: Mood rating (1-5 scale)
- Line: Smooth curve, color gradient from amber to coffee
- Data points: Show mood emoji on hover
- Grid: Subtle dotted lines (stroke-dasharray)

Mood Rating Scale:
- Happy: 5
- Excited: 4
- Neutral: 3
- Anxious: 2
- Sad: 1

Line Chart Component:
```tsx
<ResponsiveContainer width="100%" height={300}>
  <LineChart data={moodData}>
    <CartesianGrid strokeDasharray="3 3" stroke="#FDE68A" />
    <XAxis
      dataKey="date"
      tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      stroke="#78350F"
    />
    <YAxis
      domain={[1, 5]}
      ticks={[1, 2, 3, 4, 5]}
      tickFormatter={(value) => moodLabels[value]}
      stroke="#78350F"
    />
    <Tooltip
      contentStyle={{
        backgroundColor: '#FEF3C7',
        border: '2px solid #F59E0B',
        borderRadius: '12px',
      }}
      formatter={(value, name) => [moodEmojis[value], 'Mood']}
    />
    <Line
      type="monotone"
      dataKey="moodValue"
      stroke="#F59E0B"
      strokeWidth={3}
      dot={{ fill: '#78350F', strokeWidth: 2, r: 5 }}
      activeDot={{ r: 8 }}
    />
  </LineChart>
</ResponsiveContainer>
```

Pie Chart (Mood Distribution):
- Shows percentage of each mood over selected period
- Colors:
  - Happy: #10B981 (green)
  - Excited: #FBBF24 (yellow)
  - Neutral: #6B7280 (gray)
  - Anxious: #8B5CF6 (purple)
  - Sad: #3B82F6 (blue)

Pie Chart Component:
```tsx
<ResponsiveContainer width="100%" height={300}>
  <PieChart>
    <Pie
      data={moodSummary}
      cx="50%"
      cy="50%"
      labelLine={false}
      label={({ mood, percentage }) => `${mood} ${percentage}%`}
      outerRadius={100}
      fill="#8884d8"
      dataKey="count"
    >
      {moodSummary.map((entry, index) => (
        <Cell key={`cell-${index}`} fill={entry.color} />
      ))}
    </Pie>
    <Tooltip
      contentStyle={{
        backgroundColor: '#FEF3C7',
        border: '2px solid #F59E0B',
        borderRadius: '12px',
      }}
    />
  </PieChart>
</ResponsiveContainer>
```

Time Period Selector:
- Buttons: "7 Days", "30 Days", "3 Months", "Year"
- Style: bg-amber-100, active:bg-amber-500, text-coffee-brown, rounded-full, px-4, py-2
- Flex row with gap-2

Stats Summary Cards (below charts):
1. Most Common Mood:
   - Emoji + mood name
   - "42% of entries"

2. Current Streak:
   - "5 days of positive moods"
   - Flame icon

3. Insight:
   - "You tend to feel happier on weekends"
   - AI-generated or template-based

Card Style:
- bg-amber-50, rounded-2xl, p-4, text-center
- Icon: text-3xl emoji or Lucide icon
- Text: text-sm, text-gray-600

Responsive:
- Mobile: Stack charts vertically, smaller height
- Tablet: Side-by-side charts
- Desktop: Full width charts with larger height

Accessibility:
- Chart data available in table format (hidden, for screen readers)
- Keyboard navigation for period selector
- Color-blind friendly palette option

Output:
TypeScript, "use client", include Recharts setup, sample mood data, calculation logic for summaries.

---

### 5. Entry List View

Generate a Next.js 15 Client Component using Tailwind CSS 4.0, shadcn/ui Card.

Component Name: EntryList
File: components/journal/entry-list.tsx

Layout:
- Container: max-w-4xl mx-auto
- Header: Search bar + filter buttons
- List: Virtualized list for performance (react-window)

Search Bar:
- Input: rounded-full, bg-white, border-2 border-amber-200, focus:border-amber-500
- Placeholder: "Search entries..."
- Icon: Search icon (left side)
- Clear button: X icon (right side, appears when typing)

Filter Bar:
- Buttons: All, Happy, Neutral, Sad, Anxious, Excited
- Style: bg-amber-100, active:bg-amber-500, rounded-full, px-4, py-2, text-sm
- Icons: Mood emojis
- Count badge: Show number of entries per mood (bg-coffee-brown, text-white, rounded-full, ml-2, text-xs)

Entry Card:
- Background: bg-white/90, backdrop-blur, rounded-2xl, p-6, shadow-lg, hover:shadow-2xl
- Border: border-l-4 (color based on mood)
- Spacing: mb-4

Card Content:
1. Header row (flex between):
   - Date: "Feb 14, 2026" (JetBrains Mono, text-sm, text-gray-500)
   - Mood emoji: Large emoji (text-2xl)

2. Title:
   - text-2xl, Crimson Pro, font-semibold, text-coffee-brown, mb-2

3. Excerpt:
   - First 150 characters of content
   - text-gray-600, Lora, line-clamp-3

4. Metadata row (flex gap-4, text-sm, text-gray-500):
   - Word count: "247 words"
   - Reading time: "~2 min"
   - Created time: "10:30 PM"

5. Action buttons (hover reveal):
   - Edit icon button
   - Delete icon button (confirm dialog)
   - Share icon button

Card Interactions:
- Click anywhere: Navigate to full entry view
- Hover: Lift effect (translate-y-[-2px]), shadow increase
- Animation: Fade-in on load, stagger by 100ms per card

Empty State (no entries):
- Illustration: Coffee cup with steam (SVG or image)
- Text: "No entries yet. Start writing!"
- CTA: "Create First Entry" button (bg-amber-500)

Virtualization (react-window):
- Load 10 entries initially
- Infinite scroll: Load more on reaching bottom
- Virtual scrolling for 1000+ entries

Dependencies:
```bash
npm install react-window
```

Sort Options:
- Dropdown menu (shadcn/ui DropdownMenu)
- Options: Newest first, Oldest first, Most words, By mood
- Style: bg-white, border-amber-200, rounded-lg

Responsive:
- Mobile: Full-width cards, stack metadata
- Tablet: Same as mobile with more padding
- Desktop: max-w-4xl cards

Accessibility:
- Each card is a semantic article
- Focus visible on cards
- Keyboard navigation (Tab, Enter to open)
- Screen reader labels for actions

Output:
TypeScript, "use client", include search/filter logic, sample entries, virtualized list setup.
```

---

## 🎯 Usage Instructions for Flux

### Step-by-Step Process:

1. **Copy the specific project prompt** (Ferrari, Gaming Portfolio, or Journal App)
2. **Paste into Groq/Gemini API** via Flux's task processor
3. **Flux generates each section** one by one
4. **Minion reviews and implements** the generated code
5. **Lint checks** for quality and accessibility
6. **Probe tests** all interactive features
7. **Xalt deploys** to Vercel

### Prompt Execution Order:

Each project should be built in the exact section order listed:
- Ferrari: Hero → Models Grid → Virtual Tour → Contact Form → Assembly
- Gaming: Particle Hero → Game Levels → Footer
- Journal: Dashboard → Calendar → Editor → Mood Tracker → Entry List

### Quality Checklist (per section):

- ✅ TypeScript with full types
- ✅ "use client" or Server Component correctly marked
- ✅ All shadcn/ui components properly imported
- ✅ Tailwind classes using v4 syntax
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Accessibility (ARIA, keyboard nav, screen readers)
- ✅ Loading states for async operations
- ✅ Error handling with user-friendly messages
- ✅ Performance optimizations (lazy loading, memoization)

---

## 🚀 Next Actions

1. Choose which project to build first
2. Run Flux with the enhanced prompts
3. Monitor output quality
4. Iterate and refine as needed
5. Deploy to production

**Flux is now ready to build production-grade layouts!** 🎨✨
