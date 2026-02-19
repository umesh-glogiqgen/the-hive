// PitchForge - Job Match Scorer
// Pure client-side scoring, no API calls needed

// ── Master skill keyword database ────────────────────────────────────────────
const SKILL_ALIASES = {
  // Frontend
  "react":        ["react", "react.js", "reactjs"],
  "nextjs":       ["next.js", "nextjs", "next js"],
  "vue":          ["vue", "vue.js", "vuejs"],
  "angular":      ["angular", "angularjs"],
  "typescript":   ["typescript", "ts"],
  "javascript":   ["javascript", "js", "vanilla js", "es6", "es2015"],
  "tailwind":     ["tailwind", "tailwindcss", "tailwind css"],
  "html":         ["html", "html5"],
  "css":          ["css", "css3", "scss", "sass", "less"],
  "figma":        ["figma"],
  "threejs":      ["three.js", "threejs", "webgl"],

  // Backend
  "nodejs":       ["node.js", "nodejs", "node"],
  "python":       ["python"],
  "django":       ["django"],
  "fastapi":      ["fastapi", "fast api"],
  "flask":        ["flask"],
  "golang":       ["golang", "go lang", "go"],
  "rust":         ["rust"],
  "php":          ["php"],
  "laravel":      ["laravel"],
  "ruby":         ["ruby", "ruby on rails", "rails"],
  "java":         ["java"],
  "springboot":   ["spring boot", "spring", "springboot"],
  "csharp":       ["c#", "c sharp", ".net", "dotnet"],
  "express":      ["express", "expressjs", "express.js"],

  // Databases
  "postgresql":   ["postgresql", "postgres"],
  "mysql":        ["mysql"],
  "mongodb":      ["mongodb", "mongo"],
  "supabase":     ["supabase"],
  "firebase":     ["firebase"],
  "redis":        ["redis"],
  "graphql":      ["graphql"],
  "prisma":       ["prisma"],

  // Cloud & DevOps
  "aws":          ["aws", "amazon web services"],
  "gcp":          ["gcp", "google cloud"],
  "azure":        ["azure", "microsoft azure"],
  "docker":       ["docker"],
  "kubernetes":   ["kubernetes", "k8s"],
  "vercel":       ["vercel"],
  "cloudflare":   ["cloudflare"],
  "ci/cd":        ["ci/cd", "github actions", "jenkins", "circleci"],

  // Mobile
  "reactnative":  ["react native"],
  "flutter":      ["flutter"],
  "swift":        ["swift"],
  "kotlin":       ["kotlin"],

  // AI / ML
  "openai":       ["openai", "gpt", "chatgpt"],
  "langchain":    ["langchain"],
  "pytorch":      ["pytorch"],
  "tensorflow":   ["tensorflow"],
  "llm":          ["llm", "large language model"],

  // Other tools
  "git":          ["git", "github", "gitlab"],
  "rest":         ["rest", "rest api", "restful"],
  "stripe":       ["stripe"],
  "shopify":      ["shopify"],
  "wordpress":    ["wordpress"],
  "webflow":      ["webflow"],
  "seo":          ["seo"],
  "zapier":       ["zapier"],
  "n8n":          ["n8n"],

  // Freelance specifics
  "video editing":   ["video editing", "video editor", "premiere", "after effects", "davinci"],
  "graphic design":  ["graphic design", "illustrator", "photoshop", "canva"],
  "content writing": ["content writing", "copywriting", "blog", "article"],
  "data entry":      ["data entry"],
  "virtual assistant":["virtual assistant", "va"],
  "bookkeeping":     ["bookkeeping", "quickbooks", "xero", "accounting"],
};

// ── Extract normalized skill tokens from any text ─────────────────────────────
function extractSkills(text) {
  const lower = text.toLowerCase();
  const found = new Set();

  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    for (const alias of aliases) {
      // Word-boundary aware matching
      const regex = new RegExp(`(^|[\\s,./()\\[\\]"'])${escapeRegex(alias)}($|[\\s,./()\\[\\]"'])`, "i");
      if (regex.test(lower)) {
        found.add(canonical);
        break;
      }
    }
  }

  return [...found];
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ── Calculate match score between job and profile ────────────────────────────
function calculateMatchScore(jobText, profile) {
  // 1. Extract skills from the job
  const jobSkills = extractSkills(jobText);

  // 2. Get profile skills (normalized)
  const profileSkillsRaw = (profile.skills || "").toLowerCase();
  const profileSkills = extractSkills(profileSkillsRaw + " " + profileSkillsRaw);

  // 3. Find matches
  const matched = jobSkills.filter(s => profileSkills.includes(s));
  const missing = jobSkills.filter(s => !profileSkills.includes(s));

  // 4. Skill score (0-100)
  let skillScore = 0;
  if (jobSkills.length > 0) {
    skillScore = Math.round((matched.length / jobSkills.length) * 100);
  } else {
    // No specific skills in job → neutral
    skillScore = 60;
  }

  // 5. Experience level match (bonus)
  let expBonus = 0;
  const jobLower = jobText.toLowerCase();
  const profileExp = (profile.experienceLevel || "mid").toLowerCase();

  if (
    (jobLower.includes("junior") || jobLower.includes("entry level") || jobLower.includes("beginner")) &&
    profileExp === "junior"
  ) expBonus = 10;
  else if (
    (jobLower.includes("senior") || jobLower.includes("experienced") || jobLower.includes("expert")) &&
    profileExp === "senior"
  ) expBonus = 10;
  else if (
    !jobLower.includes("junior") && !jobLower.includes("senior") &&
    profileExp === "mid"
  ) expBonus = 5;

  // 6. Title/role match (bonus)
  let titleBonus = 0;
  const profileTitle = (profile.title || "").toLowerCase();
  if (profileTitle) {
    const titleWords = profileTitle.split(" ").filter(w => w.length > 3);
    const titleMatches = titleWords.filter(w => jobLower.includes(w));
    if (titleMatches.length > 0) titleBonus = Math.min(10, titleMatches.length * 5);
  }

  // 7. Final score (capped at 100)
  const finalScore = Math.min(100, skillScore + expBonus + titleBonus);

  return {
    score: finalScore,
    jobSkills,
    matched,
    missing,
    profileSkills,
    breakdown: {
      skillScore,
      expBonus,
      titleBonus,
    }
  };
}

// ── Score label and color ─────────────────────────────────────────────────────
function getScoreLabel(score) {
  if (score >= 80) return { label: "Excellent Match", color: "#22c55e" };
  if (score >= 60) return { label: "Good Match",      color: "#3b82f6" };
  if (score >= 40) return { label: "Partial Match",   color: "#f59e0b" };
  return              { label: "Low Match",           color: "#ef4444" };
}

// Export for use in content.js
if (typeof module !== "undefined") {
  module.exports = { calculateMatchScore, extractSkills, getScoreLabel };
}