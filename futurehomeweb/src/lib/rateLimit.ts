/**
 * Client-side rate limiting utility
 * Provides basic throttling/debouncing to prevent rapid duplicate API calls from the frontend.
 * Note: True rate limiting must be implemented on the backend/edge.
 */

const rateLimitCache = new Map<string, number>()

export const rateLimit = (
  key: string,
  limitMs: number = 1000
): boolean => {
  const now = Date.now()
  const lastCall = rateLimitCache.get(key)

  if (lastCall && now - lastCall < limitMs) {
    // Too many requests
    return false
  }

  rateLimitCache.set(key, now)
  return true
}

export const clearRateLimit = (key: string) => {
  rateLimitCache.delete(key)
}
