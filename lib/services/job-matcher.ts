/**
 * Job Matcher Service — stolen from PitchForge Chrome Extension
 *
 * Uses PitchForge's exact skill-matching algorithm (86 skills, word-boundary aware).
 * Hunter agent uses this to score every job before writing proposals —
 * only writes proposals for jobs scoring 50+.
 */

// ── Master skill keyword database (PitchForge's exact list + AI extras) ───────
const SKILL_ALIASES: Record<string, string[]> = {
  // Frontend
  "react":          ["react", "react.js", "reactjs"],
  "nextjs":         ["next.js", "nextjs", "next js"],
  "vue":            ["vue", "vue.js", "vuejs"],
  "angular":        ["angular", "angularjs"],
  "typescript":     ["typescript", "ts"],
  "javascript":     ["javascript", "js", "vanilla js", "es6", "es2015"],
  "tailwind":       ["tailwind", "tailwindcss", "tailwind css"],
  "html":           ["html", "html5"],
  "css":            ["css", "css3", "scss", "sass", "less"],
  "figma":          ["figma"],
  "threejs":        ["three.js", "threejs", "webgl"],
  "framer":         ["framer", "framer motion"],
  "gsap":           ["gsap", "greensock"],

  // Backend
  "nodejs":         ["node.js", "nodejs", "node"],
  "python":         ["python"],
  "django":         ["django"],
  "fastapi":        ["fastapi", "fast api"],
  "flask":          ["flask"],
  "golang":         ["golang", "go lang"],
  "rust":           ["rust"],
  "php":            ["php"],
  "laravel":        ["laravel"],
  "ruby":           ["ruby", "ruby on rails", "rails"],
  "java":           ["java"],
  "springboot":     ["spring boot", "spring", "springboot"],
  "csharp":         ["c#", "c sharp", ".net", "dotnet"],
  "express":        ["express", "expressjs", "express.js"],

  // Databases
  "postgresql":     ["postgresql", "postgres"],
  "mysql":          ["mysql"],
  "mongodb":        ["mongodb", "mongo"],
  "supabase":       ["supabase"],
  "firebase":       ["firebase"],
  "redis":          ["redis"],
  "graphql":        ["graphql"],
  "prisma":         ["prisma"],

  // Cloud & DevOps
  "aws":            ["aws", "amazon web services"],
  "gcp":            ["gcp", "google cloud"],
  "azure":          ["azure", "microsoft azure"],
  "docker":         ["docker"],
  "kubernetes":     ["kubernetes", "k8s"],
  "vercel":         ["vercel"],
  "cloudflare":     ["cloudflare"],
  "cicd":           ["ci/cd", "github actions", "jenkins", "circleci"],

  // Mobile
  "reactnative":    ["react native"],
  "flutter":        ["flutter"],
  "swift":          ["swift"],
  "kotlin":         ["kotlin"],

  // AI / ML
  "openai":         ["openai", "gpt", "chatgpt"],
  "langchain":      ["langchain"],
  "pytorch":        ["pytorch"],
  "tensorflow":     ["tensorflow"],
  "llm":            ["llm", "large language model", "ai agent", "ai agents"],
  "groq":           ["groq"],
  "anthropic":      ["anthropic", "claude"],
  "gemini":         ["gemini"],
  "automation":     ["automation", "automated", "autonomous", "autopilot"],
  "scraping":       ["web scraping", "scraper", "crawler", "beautifulsoup", "playwright", "puppeteer"],

  // Other tools
  "git":            ["git", "github", "gitlab"],
  "rest":           ["rest", "rest api", "restful"],
  "stripe":         ["stripe", "payment", "payments"],
  "shopify":        ["shopify"],
  "wordpress":      ["wordpress", "wp"],
  "webflow":        ["webflow"],
  "seo":            ["seo", "search engine optimization"],
  "zapier":         ["zapier"],
  "n8n":            ["n8n", "make", "integromat"],

  // Freelance specifics
  "video":          ["video editing", "video editor", "premiere", "after effects", "davinci", "video production"],
  "design":         ["graphic design", "illustrator", "photoshop", "canva", "adobe"],
  "writing":        ["content writing", "copywriting", "blog", "article", "technical writing"],
  "dataentry":      ["data entry", "data processing"],
  "va":             ["virtual assistant", "va", "administrative"],
  "bookkeeping":    ["bookkeeping", "quickbooks", "xero", "accounting", "bookkeeper"],
  "analytics":      ["analytics", "data analysis", "tableau", "power bi", "looker"],
  "email":          ["email marketing", "mailchimp", "klaviyo", "email campaign"],
};

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Extract normalized skill tokens from any text */
export function extractSkills(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();

  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    for (const alias of aliases) {
      const regex = new RegExp(
        `(^|[\\s,./()\\[\\]"'])${escapeRegex(alias)}($|[\\s,./()\\[\\]"'])`,
        "i"
      );
      if (regex.test(lower)) {
        found.add(canonical);
        break;
      }
    }
  }

  return [...found];
}

export interface MatchResult {
  score: number;           // 0-100
  label: string;           // "Excellent" | "Good" | "Partial" | "Low"
  color: string;           // hex color for UI
  jobSkills: string[];
  matched: string[];
  missing: string[];
  breakdown: {
    skillScore: number;
    expBonus: number;
    titleBonus: number;
  };
  shouldApply: boolean;    // true if score >= 50
}

const HIVE_PROFILE = {
  title: "AI developer full stack Next.js React automation agent",
  skills: "react nextjs typescript javascript tailwind python nodejs supabase ai llm automation scraping vercel stripe graphql",
  experienceLevel: "senior",
};

/** Score a job posting against The Hive's skills */
export function scoreJob(jobText: string): MatchResult {
  const jobSkills = extractSkills(jobText);
  const profileSkills = extractSkills(HIVE_PROFILE.skills + " " + HIVE_PROFILE.title);

  const matched = jobSkills.filter((s) => profileSkills.includes(s));
  const missing = jobSkills.filter((s) => !profileSkills.includes(s));

  let skillScore = 0;
  if (jobSkills.length > 0) {
    skillScore = Math.round((matched.length / jobSkills.length) * 100);
  } else {
    skillScore = 60; // No specific skills = neutral
  }

  // Experience bonus
  let expBonus = 0;
  const lower = jobText.toLowerCase();
  if (lower.includes("senior") || lower.includes("expert") || lower.includes("experienced")) {
    expBonus = 10;
  } else if (!lower.includes("junior") && !lower.includes("entry level")) {
    expBonus = 5;
  }

  // Title match bonus
  let titleBonus = 0;
  const titleWords = HIVE_PROFILE.title.split(" ").filter((w) => w.length > 3);
  const titleMatches = titleWords.filter((w) => lower.includes(w));
  if (titleMatches.length > 0) titleBonus = Math.min(10, titleMatches.length * 3);

  const score = Math.min(100, skillScore + expBonus + titleBonus);

  let label = "Low Match";
  let color = "#ef4444";
  if (score >= 80) { label = "Excellent Match"; color = "#22c55e"; }
  else if (score >= 60) { label = "Good Match"; color = "#3b82f6"; }
  else if (score >= 40) { label = "Partial Match"; color = "#f59e0b"; }

  return {
    score,
    label,
    color,
    jobSkills,
    matched,
    missing,
    breakdown: { skillScore, expBonus, titleBonus },
    shouldApply: score >= 40, // Apply to anything 40+ (PitchForge "Partial Match" threshold)
  };
}

/** Filter and rank a list of jobs — return only the best matches */
export function rankJobs<T extends { title: string; skills?: string; description?: string }>(
  jobs: T[]
): (T & { matchScore: number; matchLabel: string; shouldApply: boolean })[] {
  return jobs
    .map((job) => {
      const text = [job.title, job.skills, job.description].filter(Boolean).join(" ");
      const result = scoreJob(text);
      return {
        ...job,
        matchScore: result.score,
        matchLabel: result.label,
        shouldApply: result.shouldApply,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
