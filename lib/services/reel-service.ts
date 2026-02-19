/**
 * Reel Service — Short-form video script generation
 * Used by the Reel agent (Growth Team)
 *
 * Generates hooks, scripts, captions, and hashtags for:
 * TikTok, Instagram Reels, YouTube Shorts
 */

import { askAgent } from "@/lib/services/ai-service";

export interface ReelScript {
  hook: string;          // Opening 3 seconds (scroll-stopping)
  script: string;        // Full voiceover script (60 words max)
  visualNotes: string;   // On-screen actions, b-roll, transitions
  caption: string;       // Social caption (150 chars)
  hashtags: string[];    // Trending hashtags
  cta: string;           // Call to action at end
  duration: number;      // Estimated seconds
}

/**
 * Generate a complete reel script for a given topic
 */
export async function generateReelScript(topic: string, platform: "tiktok" | "reels" | "shorts" = "reels"): Promise<ReelScript> {
  const platformGuide = {
    tiktok:  "TikTok (15-60 sec, Gen-Z audience, trending sounds, POV hooks)",
    reels:   "Instagram Reels (30-90 sec, millennial/Gen-Z, aesthetic visuals, save-worthy content)",
    shorts:  "YouTube Shorts (60 sec max, educational/entertaining, subscribe hooks)",
  }[platform];

  const prompt = `You are Reel, an elite short-form video scriptwriter for ${platformGuide}.

Topic: "${topic}"

Generate a scroll-stopping video script. Return ONLY this JSON (no markdown):
{
  "hook": "First 3 seconds — opening line that stops scrolling",
  "script": "Full voiceover script (max 60 words, punchy, conversational)",
  "visualNotes": "Camera angles, text overlays, b-roll, transitions (2-3 bullet points)",
  "caption": "Social media caption (max 150 chars, engaging)",
  "hashtags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "cta": "Closing call-to-action (5 words max)",
  "duration": 30
}`;

  try {
    const raw = await askAgent("reel", topic, prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as ReelScript;
    }
  } catch { /* fall through to default */ }

  // Fallback structured response
  return {
    hook: `Wait — nobody talks about this side of ${topic}`,
    script: `Here's what you need to know about ${topic}. Most people get this wrong. The real secret is staying consistent and taking action daily. Start today and you'll see results faster than you think.`,
    visualNotes: "- Open with face-to-camera hook\n- Quick cut to text overlays\n- End with product/result reveal",
    caption: `The truth about ${topic} that nobody tells you 👇 Save this for later!`,
    hashtags: ["fyp", "learnontiktok", "viral", topic.toLowerCase().replace(/\s+/g, ""), "tips"],
    cta: "Follow for more tips",
    duration: 30,
  };
}

/**
 * Generate a batch of 5 reel ideas for a topic
 */
export async function generateReelIdeas(niche: string): Promise<string[]> {
  const prompt = `Generate 5 viral short-form video ideas for the "${niche}" niche.
Each idea should be a specific, actionable concept that would get high engagement.
Return ONLY a JSON array of 5 strings: ["idea1", "idea2", "idea3", "idea4", "idea5"]`;

  try {
    const raw = await askAgent("reel", niche, prompt);
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as string[];
  } catch { /* fall through */ }

  return [
    `5 ${niche} mistakes beginners make`,
    `How I went from 0 to expert in ${niche} in 30 days`,
    `${niche} hack nobody talks about`,
    `The ${niche} checklist that changed my life`,
    `Day in my life as a ${niche} professional`,
  ];
}
