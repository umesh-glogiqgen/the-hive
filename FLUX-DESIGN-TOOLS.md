# Flux UI/UX Design Tools Guide

## 🎨 Tools Available for Flux Agent

### 1. **Figma API** (Primary Tool)
**Status**: ✅ Configured
**API Key**: Set in `.env.local`

#### What Flux Can Do:
- Fetch designs from Figma files
- Extract design tokens (colors, typography, spacing)
- Convert Figma frames to React components
- Export images as PNG/SVG/JPG
- Access team projects and shared libraries

#### Usage Example:
```typescript
import { getFigmaFile, generateComponentFromFigma } from "@/lib/services/figma-service";

// Get design file
const design = await getFigmaFile("FILE_KEY");

// Generate React component from a specific frame
const component = await generateComponentFromFigma(
  "FILE_KEY",
  "NODE_ID",
  "Button"
);
```

#### How to Get File Key:
From Figma URL: `https://www.figma.com/file/ABC123/MyDesign`
File Key = `ABC123`

---

### 2. **Pencil (VS Code Extension)** (Alternative)
**Status**: 🟡 Available to install
**Cost**: FREE

#### What It Is:
- Wireframing and prototyping tool built into VS Code
- Create mockups without leaving the editor
- Export designs as images or HTML

#### Installation:
```bash
# In VS Code
1. Ctrl+Shift+X (open Extensions)
2. Search for "Pencil"
3. Install "Pencil - Wireframe & Prototyping"
```

#### Features:
- Built-in UI stencils (web, mobile, flowchart)
- Quick mockups and wireframes
- No account or API key needed
- Offline-first (works without internet)

---

### 3. **shadcn/ui** (Component Library)
**Status**: ✅ Installed
**Cost**: FREE & Open Source

#### What It Is:
- Pre-built, customizable React components
- Based on Radix UI + Tailwind CSS
- Copy-paste components (not a package dependency)

#### Available Components:
Run to see all available components:
```bash
npx shadcn@latest add
```

Common components:
- `button` - Button variants
- `card` - Card layouts
- `dialog` - Modals
- `form` - Form components
- `input` - Input fields
- `select` - Dropdowns
- `table` - Data tables
- `tabs` - Tab navigation

#### Add Components:
```bash
# Add a single component
npx shadcn@latest add button

# Add multiple
npx shadcn@latest add button card dialog
```

---

### 4. **v0.dev** (AI UI Generator)
**Status**: 🟡 Available (requires account)
**Cost**: Free tier with limits

#### What It Is:
- Vercel's AI that generates React/Next.js components from text
- Creates production-ready shadcn/ui components
- Iterative design with chat interface

#### Usage:
1. Go to https://v0.dev
2. Describe the UI: "Create a pricing card with 3 tiers"
3. Copy generated code directly into your project

#### Best For:
- Quick component prototypes
- Landing page sections
- Form layouts
- Dashboard widgets

---

## 🔄 Flux Workflow Integration

### Design → Code Pipeline:
1. **Design Phase** (Flux)
   - Create mockup in Figma OR use Pencil
   - Extract design tokens (colors, fonts, spacing)
   - Generate component structure

2. **Development Phase** (Flux → Minion)
   - Flux: Convert design to React component
   - Flux: Use shadcn/ui for base components
   - Flux: Pass specs to Minion for implementation
   - Minion: Write the actual code

3. **Review Phase** (Lint)
   - Check accessibility (WCAG standards)
   - Verify responsive design
   - Code quality review

4. **Testing Phase** (Probe)
   - Visual regression tests
   - Component unit tests
   - Cross-browser testing

5. **Deploy Phase** (Xalt)
   - Deploy to Vercel/Cloudflare
   - Generate preview URL

---

## 📚 Resources

### Figma API Docs:
- https://www.figma.com/developers/api

### shadcn/ui Docs:
- https://ui.shadcn.com

### Pencil Tool:
- https://pencil.evolus.vn

### v0.dev:
- https://v0.dev

### Tailwind CSS (for styling):
- https://tailwindcss.com

---

## 🎯 Quick Start for Flux

### Task: "Design a hero section"

**Step 1**: Flux uses Figma API to check for existing designs
```typescript
const designs = await getFigmaFile(process.env.FIGMA_PROJECT_KEY);
```

**Step 2**: If no design exists, Flux creates structure using v0.dev prompt:
```
"Create a hero section with:
- Large heading
- Subtitle
- CTA buttons (primary + secondary)
- Background gradient
- Responsive layout"
```

**Step 3**: Flux generates component using shadcn/ui:
```bash
npx shadcn@latest add button card
```

**Step 4**: Flux passes specs to Minion to implement
```typescript
// Component specs
- Heading: text-5xl font-bold
- Gradient: from-blue-600 to-purple-600
- Buttons: shadcn Button component (variant: default & outline)
- Layout: flex flex-col items-center gap-6
```

**Step 5**: Minion writes the code, Lint reviews, Probe tests, Xalt deploys!

---

## 💡 Pro Tips

1. **Reuse Figma Designs**: Keep a shared Figma library for consistency
2. **Design Tokens**: Extract colors/fonts once, reuse across all components
3. **Component Library**: Build up a custom shadcn component collection
4. **Accessibility First**: Always include ARIA labels, keyboard navigation
5. **Mobile-First**: Design for mobile, enhance for desktop

---

## 🚀 Next Steps

- [ ] Create Figma design system (brand colors, typography)
- [ ] Add more shadcn components as needed
- [ ] Install Pencil extension for quick wireframes
- [ ] Integrate v0.dev for rapid prototyping
- [ ] Build component showcase in `/gallery` route
