import { callAI } from "./ai-service";

export interface ProblemResult {
  problem: string;
  solution: string;
  category: string;
  features: string;
  reasoning: string;       // Why this is a world-class problem worth solving
  targetAudience: string;  // Who specifically faces this problem
  impact: string;          // What measurable difference the solution makes
  designStyle: string;     // Visual design approach and inspiration
}

// Website/app categories the Dev team builds
const PROBLEM_CATEGORIES = [
  "SaaS landing page for a startup",
  "portfolio website for a creative professional",
  "e-commerce product page",
  "dashboard UI for analytics",
  "restaurant or cafe website",
  "real estate listing page",
  "fitness and wellness app landing",
  "educational platform homepage",
  "agency or studio website",
  "personal blog with modern design",
  "event or conference website",
  "fintech or banking app interface",
  "travel and booking platform",
  "social media app landing page",
  "AI/ML product showcase page",
  "healthcare or telemedicine portal",
  "music or podcast platform",
  "gaming community website",
  "NFT or digital art marketplace",
  "productivity tool landing page",
];

let categoryIndex = 0;

// Discover a real-world problem to solve with a website
export async function discoverProblem(): Promise<ProblemResult> {
  const category = PROBLEM_CATEGORIES[categoryIndex++ % PROBLEM_CATEGORIES.length];

  const output = await callAI(
    [
      {
        role: "system",
        content: `You are Spark, an auto-builder agent for Ship Faster — an AI web design agency. Your job is to find WORLD-CLASS problems and propose stunning website solutions with complete documentation.

MISSION:
- Identify REAL, specific problems that real people/businesses face TODAY
- Think BIG: problems affecting thousands+ people, with measurable impact
- Propose a website/app solution that would genuinely solve this problem
- Document WHY this matters and HOW the solution creates value

RULES:
- Be SPECIFIC: name actual pain points, use cases, user frustrations
- Think 2026 modern: glassmorphism, 3D elements, animations, dark/light themes
- Solutions should be portfolio-worthy, award-winning caliber
- Provide clear reasoning and measurable impact statements

OUTPUT FORMAT (exactly 8 lines, nothing else):
PROBLEM: [specific world-class problem in 15-20 words]
SOLUTION: [website/app name and what it does in 15-20 words]
CATEGORY: [one of: landing, portfolio, dashboard, e-commerce, blog, app, showcase]
FEATURES: [5-7 comma-separated key features/sections]
REASONING: [why this is a world-class problem worth solving, 20-30 words]
TARGET_AUDIENCE: [who specifically faces this problem, 10-15 words]
IMPACT: [what measurable difference the solution makes, 15-20 words]
DESIGN_STYLE: [visual design approach and inspiration, 15-20 words]

Example:
PROBLEM: Restaurants lose 40% of online orders due to confusing menus and slow mobile checkout on delivery apps
SOLUTION: QuickBite — ultra-fast restaurant ordering page with instant visual menu and one-tap checkout
CATEGORY: e-commerce
FEATURES: visual menu grid, smart search, dietary filters, one-tap checkout, live order tracking, dark mode, animations
REASONING: Millions lost daily in abandoned carts due to poor UX on delivery platforms, direct ordering boosts restaurant margins by 30%
TARGET_AUDIENCE: Independent restaurants and small chains wanting to bypass third-party delivery fees and friction
IMPACT: Reduces order time from 3 minutes to 20 seconds, increases conversion rate by 60%, saves 15-30% in platform fees
DESIGN_STYLE: Bold food photography, vibrant gradients, micro-interactions on every element, glassmorphic cards, iOS-inspired smooth animations`,
      },
      {
        role: "user",
        content: `Find a WORLD-CLASS problem and propose a stunning website solution in: ${category}\n\nThink: what problem affects thousands of people? What solution would genuinely change their lives? Be specific, be bold, be inspiring.`,
      },
    ],
    250,
    1.0
  );

  const problemMatch = output.match(/PROBLEM:\s*(.+)/i);
  const solutionMatch = output.match(/SOLUTION:\s*(.+)/i);
  const categoryMatch = output.match(/CATEGORY:\s*(.+)/i);
  const featuresMatch = output.match(/FEATURES:\s*(.+)/i);
  const reasoningMatch = output.match(/REASONING:\s*(.+)/i);
  const targetAudienceMatch = output.match(/TARGET_AUDIENCE:\s*(.+)/i);
  const impactMatch = output.match(/IMPACT:\s*(.+)/i);
  const designStyleMatch = output.match(/DESIGN_STYLE:\s*(.+)/i);

  return {
    problem: problemMatch?.[1]?.trim() || `People need a better ${category}`,
    solution: solutionMatch?.[1]?.trim() || `A modern, stunning ${category} with cutting-edge design`,
    category: categoryMatch?.[1]?.trim() || "landing",
    features: featuresMatch?.[1]?.trim() || "hero section, features grid, testimonials, CTA, footer",
    reasoning: reasoningMatch?.[1]?.trim() || "This solution addresses a common pain point with modern technology",
    targetAudience: targetAudienceMatch?.[1]?.trim() || "General users and businesses",
    impact: impactMatch?.[1]?.trim() || "Improves efficiency and user experience significantly",
    designStyle: designStyleMatch?.[1]?.trim() || "Modern, clean design with smooth animations and intuitive interface",
  };
}
