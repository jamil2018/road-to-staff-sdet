export type ListNode = { value: number; next: ListNode | null };
export type TreeNode = { value: number; left?: TreeNode; right?: TreeNode };

/** Point each node backwards. Save `next` before overwriting it. O(n) time, O(1) space. */
export function reverseList(head: ListNode | null): ListNode | null {
  let previous: ListNode | null = null;
  let current = head;
  while (current) {
    const next: ListNode | null = current.next;
    current.next = previous;
    previous = current;
    current = next;
  }
  return previous;
}

/** Breadth-first search, one whole level per loop. O(n). */
export function levelOrder(root: TreeNode | undefined): number[][] {
  const levels: number[][] = [];
  let level = root ? [root] : [];
  while (level.length) {
    levels.push(level.map((n) => n.value));
    level = level.flatMap((n) => [n.left, n.right].filter((c) => c !== undefined));
  }
  return levels;
}

/** Flood fill from each unvisited land cell. O(rows * cols). Iterative, so no stack overflow. */
export function countIslands(grid: number[][]): number {
  const visited = grid.map((row) => row.map(() => false));
  let islands = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== 1 || visited[r][c]) continue;
      islands++;
      const stack: [number, number][] = [[r, c]];
      while (stack.length) {
        const [y, x] = stack.pop()!;
        if (grid[y]?.[x] !== 1 || visited[y][x]) continue;
        visited[y][x] = true;
        stack.push([y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]);
      }
    }
  }
  return islands;
}

/** Kahn's algorithm: repeatedly run whatever has no unmet dependencies. O(V + E). */
export function courseOrder(count: number, deps: [number, number][]): number[] | null {
  const unmet = new Array<number>(count).fill(0);
  const unlocks: number[][] = Array.from({ length: count }, () => []);
  for (const [job, dependsOn] of deps) {
    unmet[job]++;
    unlocks[dependsOn].push(job);
  }
  const order: number[] = [];
  for (let i = 0; i < count; i++) if (unmet[i] === 0) order.push(i);
  // `order` doubles as the queue: for...of sees items pushed during iteration.
  for (const job of order) {
    for (const next of unlocks[job]) if (--unmet[next] === 0) order.push(next);
  }
  return order.length === count ? order : null; // anything left over is in or behind a cycle
}

/** best[a] = fewest coins for amount a. O(amount * coins). Greedy fails for coins like [1, 3, 4]. */
export function coinChange(coins: number[], amount: number): number {
  const best = new Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) best[a] = Math.min(best[a], best[a - coin] + 1);
    }
  }
  return best[amount] === Infinity ? -1 : best[amount];
}

/** Map iterates in insertion order, so the first key is the oldest. */
export class LRUCache<K, V> {
  #items = new Map<K, V>();
  #capacity: number;
  constructor(capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new RangeError('capacity must be a positive integer');
    this.#capacity = capacity;
  }
  get(key: K): V | undefined {
    if (!this.#items.has(key)) return undefined;
    const value = this.#items.get(key) as V;
    this.#items.delete(key); // re-insert to mark as newest
    this.#items.set(key, value);
    return value;
  }
  set(key: K, value: V): void {
    this.#items.delete(key);
    this.#items.set(key, value);
    if (this.#items.size > this.#capacity) this.#items.delete(this.#items.keys().next().value as K);
  }
}
// Follow-up: in a language without ordered maps, use a hash map plus a doubly linked list.
