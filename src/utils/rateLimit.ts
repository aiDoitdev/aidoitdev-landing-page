const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_BUCKETS = 5000;

const buckets = new Map<string, number[]>();

/**
 * In-memory limiter for a single server process.
 * Returns true when the caller is still within the window.
 */
export function rateLimit(key: string): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) || []).filter((timestamp) => now - timestamp < WINDOW_MS);

  if (recent.length >= MAX_REQUESTS) {
    buckets.set(key, recent);
    return false;
  }

  recent.push(now);

  if (!buckets.has(key) && buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey) {
      buckets.delete(oldestKey);
    }
  }

  buckets.set(key, recent);
  return true;
}
