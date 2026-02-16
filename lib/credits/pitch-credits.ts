import { randomUUID } from "crypto";

// In-memory credit token storage
// Key: token (UUID), Value: { count: number, expiresAt: Date }
const creditStore = new Map<string, { count: number; expiresAt: Date }>();

// Cleanup interval: Remove expired tokens every 24 hours
const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
const TOKEN_EXPIRY_DAYS = 90;

// Auto-cleanup function
function cleanupExpiredTokens() {
  const now = new Date();
  let removed = 0;

  for (const [token, data] of creditStore.entries()) {
    if (data.expiresAt < now || data.count <= 0) {
      creditStore.delete(token);
      removed++;
    }
  }

  if (removed > 0) {
    console.log(`[PitchCredits] Cleaned up ${removed} expired tokens`);
  }
}

// Start cleanup interval
if (typeof setInterval !== "undefined") {
  setInterval(cleanupExpiredTokens, CLEANUP_INTERVAL_MS);
}

/**
 * Generate new credit tokens
 * @param count Number of credits to generate tokens for
 * @returns Array of token UUIDs
 */
export function generateCreditTokens(count: number): string[] {
  const tokens: string[] = [];
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + TOKEN_EXPIRY_DAYS);

  for (let i = 0; i < count; i++) {
    const token = randomUUID();
    creditStore.set(token, { count: 1, expiresAt });
    tokens.push(token);
  }

  console.log(`[PitchCredits] Generated ${count} tokens, expires: ${expiresAt.toISOString()}`);
  return tokens;
}

/**
 * Validate if a token exists and is not expired
 * @param token Token UUID to validate
 * @returns True if token is valid, false otherwise
 */
export function validateToken(token: string): boolean {
  if (!token) return false;

  const data = creditStore.get(token);
  if (!data) return false;

  const now = new Date();
  if (data.expiresAt < now) {
    creditStore.delete(token);
    return false;
  }

  if (data.count <= 0) {
    creditStore.delete(token);
    return false;
  }

  return true;
}

/**
 * Consume a credit token (removes it from storage)
 * @param token Token UUID to consume
 * @throws Error if token is invalid
 */
export function consumeToken(token: string): void {
  if (!validateToken(token)) {
    throw new Error("Invalid or expired credit token");
  }

  creditStore.delete(token);
  console.log(`[PitchCredits] Token consumed: ${token.substring(0, 8)}...`);
}

/**
 * Get total number of active tokens (for debugging)
 */
export function getActiveTokenCount(): number {
  cleanupExpiredTokens(); // Cleanup before counting
  return creditStore.size;
}

/**
 * Check if any tokens exist in array
 * @param tokens Array of token UUIDs
 * @returns Number of valid tokens
 */
export function countValidTokens(tokens: string[]): number {
  return tokens.filter(validateToken).length;
}
