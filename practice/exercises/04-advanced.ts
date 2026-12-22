// Deeper exercises: build the things you normally import.
// Run one: node tools/prep.mjs test debounce

function TODO(): never {
  throw new Error('Not implemented yet');
}

/**
 * Return a function that calls fn only after `ms` have passed without another call.
 * It uses the latest arguments. It also has cancel(), which drops a waiting call.
 */
export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number,
): ((...args: A) => void) & { cancel(): void } {
  return TODO();
}

/** Your own Promise.all, without using Promise.all, allSettled, any or race. Accept plain values too. */
export function promiseAll<T>(items: (T | Promise<T>)[]): Promise<T[]> {
  return TODO();
}

/**
 * Deep equality for JSON-like values, plus NaN (equal to itself) and undefined.
 * { a: undefined } and {} are NOT equal. Arrays never equal plain objects.
 */
export function deepEqual(a: unknown, b: unknown): boolean {
  return TODO();
}

/**
 * Publish/subscribe. on() returns an unsubscribe function.
 * If a handler unsubscribes itself or others during emit, handlers present at the start still run.
 */
export class EventBus {
  on(event: string, handler: (payload: unknown) => void): () => void {
    return TODO();
  }
  emit(event: string, payload: unknown): void {
    TODO();
  }
}

/** Min-heap. push and pop are O(log n). pop returns undefined when empty. */
export class MinHeap<T> {
  constructor(compare: (a: T, b: T) => number) {
    TODO();
  }
  get size(): number {
    return TODO();
  }
  push(item: T): void {
    TODO();
  }
  pop(): T | undefined {
    return TODO();
  }
}

/** The most tests running at the same moment. One that ends at t does not overlap one starting at t. */
export function maxConcurrent(tests: { start: number; end: number }[]): number {
  return TODO();
}

/**
 * deps maps a package to the packages it depends on.
 * Return every package that must be tested when `changed` packages change:
 * the changed ones and all that depend on them, directly or not. Sorted. Cycles are possible.
 */
export function affectedPackages(deps: Record<string, string[]>, changed: string[]): string[] {
  return TODO();
}

/**
 * Clean runs in a row needed to be `confidence` sure that a test which failed with
 * probability `rate` is really fixed. Solve (1 - rate)^n <= 1 - confidence for the smallest n.
 */
export function runsToProveFix(rate: number, confidence: number): number {
  return TODO();
}
