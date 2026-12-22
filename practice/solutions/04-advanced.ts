export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number,
): ((...args: A) => void) & { cancel(): void } {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const debounced = (...args: A) => {
    clearTimeout(timer); // safe when undefined
    timer = setTimeout(() => fn(...args), ms);
  };
  return Object.assign(debounced, { cancel: () => clearTimeout(timer) });
}

export function promiseAll<T>(items: (T | Promise<T>)[]): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const results = new Array<T>(items.length);
    let waiting = items.length;
    if (waiting === 0) return resolve(results); // otherwise it would hang forever
    items.forEach((item, i) => {
      // Promise.resolve accepts plain values. Later rejections are ignored: a promise settles once.
      Promise.resolve(item).then((value) => {
        results[i] = value; // by index, not push: completion order differs from input order
        if (--waiting === 0) resolve(results);
      }, reject);
    });
  });
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b || (Number.isNaN(a) && Number.isNaN(b))) return true;
  // typeof null is 'object', so null needs its own check.
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((k) => Object.hasOwn(b, k)
    && deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}
// Follow-ups: Date, Map and Set need special cases. Cyclic objects need a record of visited pairs.

export class EventBus {
  #handlers = new Map<string, Set<{ run: (payload: unknown) => void }>>();
  on(event: string, handler: (payload: unknown) => void): () => void {
    // A wrapper object lets the same function be registered twice and removed separately.
    const entry = { run: handler };
    const set = this.#handlers.get(event) ?? new Set();
    set.add(entry);
    this.#handlers.set(event, set);
    return () => { set.delete(entry); };
  }
  emit(event: string, payload: unknown): void {
    // Copy first, so changes during emit do not affect this round.
    for (const entry of [...(this.#handlers.get(event) ?? [])]) entry.run(payload);
  }
}

/** Array-based binary heap. Parent of i is (i-1)>>1; children are 2i+1 and 2i+2. */
export class MinHeap<T> {
  #items: T[] = [];
  #compare: (a: T, b: T) => number;
  constructor(compare: (a: T, b: T) => number) {
    this.#compare = compare;
  }
  get size(): number {
    return this.#items.length;
  }
  push(item: T): void {
    const h = this.#items;
    let i = h.push(item) - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.#compare(h[i], h[parent]) >= 0) break;
      [h[i], h[parent]] = [h[parent], h[i]];
      i = parent;
    }
  }
  pop(): T | undefined {
    const h = this.#items;
    if (h.length === 0) return undefined;
    const top = h[0];
    const last = h.pop() as T;
    if (h.length > 0) {
      h[0] = last; // move the last item to the root, then sift it down
      let i = 0;
      while (true) {
        let smallest = i;
        for (const child of [2 * i + 1, 2 * i + 2]) {
          if (child < h.length && this.#compare(h[child], h[smallest]) < 0) smallest = child;
        }
        if (smallest === i) break;
        [h[i], h[smallest]] = [h[smallest], h[i]];
        i = smallest;
      }
    }
    return top;
  }
}

/** Sweep line. Turn intervals into +1 and -1 events and walk through time. O(n log n). */
export function maxConcurrent(tests: { start: number; end: number }[]): number {
  const events = tests.flatMap(({ start, end }) => [[start, 1], [end, -1]]);
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]); // at equal times, ends come before starts
  let running = 0;
  let peak = 0;
  for (const [, change] of events) {
    running += change;
    peak = Math.max(peak, running);
  }
  return peak;
}

/** Reverse the edges, then search from the changed packages. O(V + E). */
export function affectedPackages(deps: Record<string, string[]>, changed: string[]): string[] {
  const usedBy = new Map<string, string[]>();
  for (const [pkg, uses] of Object.entries(deps)) {
    for (const dep of uses) usedBy.set(dep, [...(usedBy.get(dep) ?? []), pkg]);
  }
  const affected = new Set(changed);
  for (const pkg of affected) { // a Set also visits items added during iteration
    for (const user of usedBy.get(pkg) ?? []) affected.add(user); // duplicates are ignored, so cycles end
  }
  return [...affected].sort();
}

/** Take logs on both sides. Both logs are negative, so dividing flips the inequality. */
export function runsToProveFix(rate: number, confidence: number): number {
  return Math.ceil(Math.log(1 - confidence) / Math.log(1 - rate));
}
