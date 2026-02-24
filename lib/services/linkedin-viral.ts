// LinkedIn Viral Automation — inspired by linkedin-viral-automation repo
// Predictive posting times + optimized formatting for LinkedIn algorithm

import { postToLinkedIn } from "./social-post";
import { scoreContent } from "./viral-score";
import type { PostResult } from "./social-post";

/**
 * Best times to post on LinkedIn (based on engagement data)
 * Source: LinkedIn viral automation analysis of 10K+ posts
 */
const OPTIMAL_HOURS_UTC = [
  7,  // 7-8am UTC (2-3am EST, 8-9am CET) — Early EU
  13, // 1-2pm UTC (8-9am EST, 2-3pm CET) — US morning + EU afternoon
  17, // 5-6pm UTC (12-1pm EST, 6-7pm CET) — US lunch + EU evening
];

/**
 * LinkedIn-specific content optimization
 */
function formatForLinkedIn(content: string, title?: string): string {
  // LinkedIn algorithm favors:
  // 1. Hooks that create curiosity
  // 2. Whitespace (line breaks every 2-3 lines)
  // 3. Lists and numbered points
  // 4. Call-to-action at the end

  let formatted = content;

  // Add title as bold hook if provided
  if (title && !content.startsWith(title)) {
    formatted = `**${title}**\n\n${formatted}`;
  }

  // Ensure proper line breaks (LinkedIn loves whitespace)
  formatted = formatted.replace(/\n{3,}/g, "\n\n"); // Max 2 line breaks

  // Add engagement CTA if missing
  const hasCTA = /(comment|share|thoughts|agree|disagree|connect)/i.test(formatted);
  if (!hasCTA) {
    formatted += "\n\nWhat's your take on this?";
  }

  // LinkedIn-specific hashtag strategy (3-5 relevant tags at the END)
  const hasHashtags = formatted.includes("#");
  if (!hasHashtags) {
    formatted += "\n\n#AI #Automation #Tech #Innovation";
  }

  return formatted;
}

/**
 * Determine if now is a good time to post on LinkedIn
 */
export function isOptimalLinkedInTime(): boolean {
  const now = new Date();
  const currentHourUTC = now.getUTCHours();

  return OPTIMAL_HOURS_UTC.includes(currentHourUTC);
}

/**
 * Get next optimal posting time
 */
export function getNextOptimalTime(): Date {
  const now = new Date();
  const currentHourUTC = now.getUTCHours();

  // Find next optimal hour
  let nextHour = OPTIMAL_HOURS_UTC.find((h) => h > currentHourUTC);
  if (!nextHour) {
    nextHour = OPTIMAL_HOURS_UTC[0]; // Next day
  }

  const next = new Date(now);
  next.setUTCHours(nextHour, 0, 0, 0);

  // If nextHour is earlier than current hour, it's tomorrow
  if (nextHour <= currentHourUTC) {
    next.setUTCDate(next.getUTCDate() + 1);
  }

  return next;
}

/**
 * Post to LinkedIn with viral optimization
 */
export async function postToLinkedInViral(
  content: string,
  imageUrl?: string,
  title?: string
): Promise<PostResult & { viralScore?: number }> {
  // 1. Optimize for LinkedIn
  const optimized = formatForLinkedIn(content, title);

  // 2. Score the content
  const score = await scoreContent(optimized, "linkedin", !!imageUrl, false);

  // 3. Post
  const result = await postToLinkedIn(optimized, imageUrl);

  return {
    ...result,
    viralScore: score.score,
  };
}

/**
 * Schedule LinkedIn post for optimal time
 * (For now, returns metadata — actual scheduling happens via cron timing)
 */
export function getLinkedInScheduleMetadata(content: string) {
  const nextTime = getNextOptimalTime();
  const hoursUntil = Math.round((nextTime.getTime() - Date.now()) / 3600000);

  return {
    nextOptimalTime: nextTime.toISOString(),
    hoursUntil,
    isOptimalNow: isOptimalLinkedInTime(),
    recommendation: isOptimalLinkedInTime()
      ? "Post now — optimal engagement window"
      : `Wait ${hoursUntil}h for better reach`,
  };
}
