// Linked lists, trees, graphs, dynamic programming, cache design.
// Run one: node tools/prep.mjs test reverseList

function TODO(): never {
  throw new Error('Not implemented yet');
}

export type ListNode = { value: number; next: ListNode | null };
export type TreeNode = { value: number; left?: TreeNode; right?: TreeNode };

/** Reverse a singly linked list in place and return the new head. O(1) extra space. */
export function reverseList(head: ListNode | null): ListNode | null {
  return TODO();
}

/** Values of a binary tree level by level, e.g. [[1], [2, 3]]. */
export function levelOrder(root: TreeNode | undefined): number[][] {
  return TODO();
}

/** Count groups of 1s connected up/down/left/right. Do not mutate the grid. */
export function countIslands(grid: number[][]): number {
  return TODO();
}

/**
 * deps: [job, dependsOn] pairs over jobs 0..count-1.
 * Return any valid order that runs dependencies first, or null if there is a cycle.
 * This is how a CI pipeline orders its jobs.
 */
export function courseOrder(count: number, deps: [number, number][]): number[] | null {
  return TODO();
}

/** Fewest coins that add to amount (unlimited supply), or -1. */
export function coinChange(coins: number[], amount: number): number {
  return TODO();
}

/** Least-recently-used cache. get and set are both O(1), and both count as use. */
export class LRUCache<K, V> {
  constructor(capacity: number) {
    TODO();
  }
  get(key: K): V | undefined {
    return TODO();
  }
  set(key: K, value: V): void {
    TODO();
  }
}
