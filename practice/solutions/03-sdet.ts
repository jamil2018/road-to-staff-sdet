const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function retry<T>(
  fn: (attempt: number) => Promise<T>,
  options: { attempts: number; baseMs: number; shouldRetry?: (error: unknown) => boolean },
): Promise<T> {
  const { attempts, baseMs, shouldRetry = () => true } = options;
  if (attempts < 1) throw new RangeError('attempts must be at least 1');
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn(attempt); // `return fn()` without await would skip the catch
    } catch (error) {
      if (attempt >= attempts || !shouldRetry(error)) throw error;
      await sleep(baseMs * 2 ** (attempt - 1));
    }
  }
}
// Follow-up: add random jitter in production so many clients do not retry in lockstep.

export async function pollUntil<T>(
  check: () => Promise<T> | T,
  options: { timeoutMs: number; intervalMs: number },
): Promise<T> {
  const deadline = Date.now() + options.timeoutMs;
  while (true) {
    const value = await check();
    if (value) return value;
    if (Date.now() + options.intervalMs > deadline) {
      throw new Error(`Timed out after ${options.timeoutMs}ms`);
    }
    await sleep(options.intervalMs);
  }
}
// Follow-up: a check() that never settles would hang this. Promise.race with a timer fixes that.

export async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  if (limit < 1) throw new RangeError('limit must be at least 1');
  const results = new Array<R>(items.length);
  let next = 0;
  // Each worker pulls the next index. No lock is needed: `next++` cannot be interrupted in JavaScript.
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index], index);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

export type TestRun = { test: string; commit: string; passed: boolean };

export function findFlaky(runs: TestRun[]): string[] {
  const outcomes = new Map<string, { test: string; results: Set<boolean> }>();
  for (const { test, commit, passed } of runs) {
    const key = JSON.stringify([test, commit]); // safe even if a name contains the separator
    const entry = outcomes.get(key) ?? { test, results: new Set<boolean>() };
    entry.results.add(passed);
    outcomes.set(key, entry);
  }
  const flaky = [...outcomes.values()].filter((o) => o.results.size === 2).map((o) => o.test);
  return [...new Set(flaky)].sort();
}

export function shardByDuration(files: { name: string; ms: number }[], shards: number): string[][] {
  const buckets = Array.from({ length: shards }, () => ({ total: 0, names: [] as string[] }));
  for (const file of [...files].sort((a, b) => b.ms - a.ms)) {
    // Strict < keeps the lowest index on ties. A heap would help only with many shards.
    const target = buckets.reduce((best, b) => (b.total < best.total ? b : best));
    target.total += file.ms;
    target.names.push(file.name);
  }
  return buckets.map((b) => b.names);
}

export class TokenBucket {
  #tokens: number;
  #last: number;
  #capacity: number;
  #perSecond: number;
  #now: () => number;
  constructor(capacity: number, perSecond: number, now: () => number) {
    this.#capacity = capacity;
    this.#perSecond = perSecond;
    this.#now = now;
    this.#tokens = capacity;
    this.#last = now();
  }
  take(): boolean {
    // Refill lazily on each call. No background timer to manage or leak.
    const time = this.#now();
    const refill = ((time - this.#last) / 1000) * this.#perSecond;
    this.#tokens = Math.min(this.#capacity, this.#tokens + refill);
    this.#last = time;
    if (this.#tokens < 1) return false;
    this.#tokens -= 1;
    return true;
  }
}

export function summarizeLog(log: string): Record<string, { count: number; errors: number; p95: number }> {
  const byPath = new Map<string, { errors: number; times: number[] }>();
  for (const line of log.split(/\r?\n/)) {
    const match = /^[A-Z]+ (\S+) (\d{3}) (\d+)ms$/.exec(line.trim());
    if (!match) continue;
    const [, path, status, ms] = match;
    const entry = byPath.get(path) ?? { errors: 0, times: [] };
    if (status.startsWith('5')) entry.errors++;
    entry.times.push(Number(ms));
    byPath.set(path, entry);
  }
  return Object.fromEntries(
    [...byPath].map(([path, { errors, times }]) => {
      times.sort((a, b) => a - b); // default sort is alphabetical: [100, 9] would stay as is
      return [path, { count: times.length, errors, p95: times[Math.ceil(0.95 * times.length) - 1] }];
    }),
  );
}
