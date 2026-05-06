/**
 * Simple in-memory rate limiter
 * Mitigates OWASP A01 by preventing API abuse.
 * Uses a sliding window approach per IP address.
 */

const MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_MAX || '10', 10);
const WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10);

/** @type {Map<string, number[]>} */
const requestLog = new Map();

/**
 * Check if a request from the given identifier should be rate-limited.
 * @param {string} identifier - IP address or user ID
 * @returns {{ allowed: boolean, remaining: number, resetMs: number }}
 */
export function checkRateLimit(identifier) {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  // Get existing timestamps for this identifier
  let timestamps = requestLog.get(identifier) || [];

  // Filter to only keep timestamps within the window
  timestamps = timestamps.filter((t) => t > windowStart);

  const allowed = timestamps.length < MAX_REQUESTS;
  const remaining = Math.max(0, MAX_REQUESTS - timestamps.length - (allowed ? 1 : 0));
  const resetMs = timestamps.length > 0 ? timestamps[0] + WINDOW_MS - now : 0;

  if (allowed) {
    timestamps.push(now);
    requestLog.set(identifier, timestamps);
  }

  // Periodic cleanup to prevent memory leaks
  if (requestLog.size > 1000) {
    for (const [key, ts] of requestLog.entries()) {
      const filtered = ts.filter((t) => t > windowStart);
      if (filtered.length === 0) {
        requestLog.delete(key);
      } else {
        requestLog.set(key, filtered);
      }
    }
  }

  return { allowed, remaining, resetMs };
}
