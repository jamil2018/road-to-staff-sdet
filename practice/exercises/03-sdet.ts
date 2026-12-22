// Utilities an SDET is asked to build. These come up in "practical coding" rounds.
// Run one: node tools/prep.mjs test retry

function TODO(): never {
  throw new Error('Not implemented yet');
}

/**
 * Call fn until it resolves, at most `attempts` times. Wait baseMs, 2*baseMs, 4*baseMs... between tries.
 * Do not wait after the final failure. Rethrow the last error.
 * If shouldRetry(error) is false, rethrow at once.
 */
export async function retry<T>(
  fn: (attempt: number) => Promise<T>,
  options: { attempts: number; baseMs: number; shouldRetry?: (error: unknown) => boolean },
): Promise<T> {
  return TODO();
}

/**
 * Call check every intervalMs until it returns a truthy value, then return that value.
 * Check immediately first. After timeoutMs, reject with an Error whose message contains "Timed out".
 */
export async function pollUntil<T>(
  check: () => Promise<T> | T,
  options: { timeoutMs: number; intervalMs: number },
): Promise<T> {
  return TODO();
}

/** Like Promise.all(items.map(fn)) but with at most `limit` running at once. Keep result order. */
export async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  return TODO();
}

export type TestRun = { test: string; commit: string; passed: boolean };

/**
 * A test is flaky if it both passed and failed on the SAME commit.
 * Return flaky test names, sorted alphabetically.
 */
export function findFlaky(runs: TestRun[]): string[] {
  return TODO();
}

/**
 * Split spec files over `shards` machines so the slowest machine finishes as early as you can manage.
 * Greedy is fine: longest file first, always onto the least-loaded shard. Ties: lowest shard index.
 */
export function shardByDuration(files: { name: string; ms: number }[], shards: number): string[][] {
  return TODO();
}

/**
 * Rate limiter. Holds up to `capacity` tokens, refilled continuously at `perSecond`. Starts full.
 * take() uses one token and returns true, or returns false when less than one is left.
 * `now` returns milliseconds and is injected so tests need no real waiting.
 */
export class TokenBucket {
  constructor(capacity: number, perSecond: number, now: () => number) {
    TODO();
  }
  take(): boolean {
    return TODO();
  }
}

/**
 * Lines look like: "GET /api/users 200 35ms". Skip malformed lines.
 * Return per path: number of requests, number of 5xx errors, and the p95 latency using
 * the nearest-rank method: the value at position ceil(0.95 * n), counting from 1, in sorted order.
 */
export function summarizeLog(log: string): Record<string, { count: number; errors: number; p95: number }> {
  return TODO();
}
