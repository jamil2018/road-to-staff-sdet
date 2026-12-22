import { MinHeap } from './04-advanced.ts';

export type TreeNode = { value: number; left?: TreeNode; right?: TreeNode };

/** Pass the allowed range down. Checking only the direct children is the classic mistake. O(n). */
export function isValidBST(root: TreeNode | undefined, low = -Infinity, high = Infinity): boolean {
  if (!root) return true;
  if (root.value <= low || root.value >= high) return false;
  return isValidBST(root.left, low, root.value) && isValidBST(root.right, root.value, high);
}

/** If the two are found on different sides, this node is the answer. O(n). Both must exist. */
export function lowestCommonAncestor(root: TreeNode | undefined, a: TreeNode, b: TreeNode): TreeNode | undefined {
  if (!root || root === a || root === b) return root;
  const left = lowestCommonAncestor(root.left, a, b);
  const right = lowestCommonAncestor(root.right, a, b);
  return left && right ? root : left ?? right;
}

/** Pre-order with markers for missing children is enough to rebuild the tree. O(n). */
export function serialize(root: TreeNode | undefined): string {
  return root ? `${root.value},${serialize(root.left)},${serialize(root.right)}` : '#';
}
export function deserialize(text: string): TreeNode | undefined {
  const tokens = text.split(',');
  let i = 0;
  const build = (): TreeNode | undefined => {
    const token = tokens[i++];
    if (token === '#') return undefined;
    const node: TreeNode = { value: Number(token) };
    const left = build();
    const right = build();
    if (left) node.left = left;
    if (right) node.right = right;
    return node;
  };
  return build();
}

/** Return the best path going DOWN; record the best path that BENDS here. O(n). */
export function maxPathSum(root: TreeNode): number {
  let best = -Infinity;
  const down = (node: TreeNode | undefined): number => {
    if (!node) return 0;
    const left = Math.max(0, down(node.left)); // a negative branch is dropped
    const right = Math.max(0, down(node.right));
    best = Math.max(best, node.value + left + right);
    return node.value + Math.max(left, right);
  };
  down(root);
  return best;
}

/** Pre-order gives the root, in-order gives the size of its left side. O(n) with a map. Values are unique. */
export function buildTree(preorder: number[], inorder: number[]): TreeNode | undefined {
  const at = new Map(inorder.map((v, i) => [v, i]));
  let next = 0;
  const build = (low: number, high: number): TreeNode | undefined => {
    if (low > high) return undefined;
    const node: TreeNode = { value: preorder[next++] };
    const mid = at.get(node.value)!;
    const left = build(low, mid - 1); // left first: that is the pre-order
    const right = build(mid + 1, high);
    if (left) node.left = left;
    if (right) node.right = right;
    return node;
  };
  return build(0, inorder.length - 1);
}

type TrieNode = { next: Map<string, TrieNode>; end: boolean };
/** Every operation is O(length of the word), independent of how many words are stored. */
export class Trie {
  #root: TrieNode = { next: new Map(), end: false };
  add(word: string): void {
    let node = this.#root;
    for (const c of word) {
      let child = node.next.get(c);
      if (!child) node.next.set(c, (child = { next: new Map(), end: false }));
      node = child;
    }
    node.end = true;
  }
  #find(text: string): TrieNode | undefined {
    let node: TrieNode | undefined = this.#root;
    for (const c of text) node = node?.next.get(c);
    return node;
  }
  has(word: string): boolean {
    return this.#find(word)?.end ?? false;
  }
  hasPrefix(prefix: string): boolean {
    return this.#find(prefix) !== undefined;
  }
}

/** Backtracking: mark, explore, unmark. O(cells * 3^length). */
export function wordSearch(grid: string[][], word: string): boolean {
  const seen = grid.map((row) => row.map(() => false));
  const walk = (r: number, c: number, i: number): boolean => {
    if (i === word.length) return true;
    if (grid[r]?.[c] !== word[i] || seen[r][c]) return false;
    seen[r][c] = true;
    const found = walk(r + 1, c, i + 1) || walk(r - 1, c, i + 1) || walk(r, c + 1, i + 1) || walk(r, c - 1, i + 1);
    seen[r][c] = false;
    return found;
  };
  return grid.some((row, r) => row.some((_, c) => walk(r, c, 0)));
}

/** BFS from ALL sources at once; each round is one minute. O(cells). */
export function spreadTime(grid: number[][]): number {
  const state = grid.map((row) => [...row]);
  let healthy = 0;
  let wave: [number, number][] = [];
  state.forEach((row, r) => row.forEach((v, c) => {
    if (v === 1) healthy++;
    if (v === 2) wave.push([r, c]);
  }));
  let minutes = 0;
  while (healthy > 0 && wave.length) {
    const next: [number, number][] = [];
    for (const [r, c] of wave) {
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (state[y]?.[x] !== 1) continue;
        state[y][x] = 2;
        healthy--;
        next.push([y, x]);
      }
    }
    wave = next;
    minutes++;
  }
  return healthy === 0 ? minutes : -1;
}

/** Words are nodes; one changed letter is an edge. BFS gives the shortest. O(n * L * 26). */
export function wordLadder(from: string, to: string, words: string[]): number {
  const unused = new Set(words);
  if (!unused.has(to)) return 0;
  let level = [from];
  for (let steps = 1; level.length; steps++) {
    const next: string[] = [];
    for (const word of level) {
      if (word === to) return steps;
      for (let i = 0; i < word.length; i++) {
        for (const c of 'abcdefghijklmnopqrstuvwxyz') {
          const candidate = word.slice(0, i) + c + word.slice(i + 1);
          if (unused.delete(candidate)) next.push(candidate); // delete doubles as "mark visited"
        }
      }
    }
    level = next;
  }
  return 0;
}

/** Dijkstra, then the slowest arrival. O(E log E). */
export function networkDelay(times: [number, number, number][], count: number, start: number): number {
  const graph = new Map<number, [number, number][]>();
  for (const [from, to, ms] of times) graph.set(from, [...(graph.get(from) ?? []), [to, ms]]);
  const arrival = new Map<number, number>();
  const heap = new MinHeap<[number, number]>((a, b) => a[0] - b[0]);
  heap.push([0, start]);
  while (heap.size) {
    const [time, node] = heap.pop()!;
    if (arrival.has(node)) continue;
    arrival.set(node, time);
    for (const [to, ms] of graph.get(node) ?? []) if (!arrival.has(to)) heap.push([time + ms, to]);
  }
  return arrival.size === count ? Math.max(...arrival.values()) : -1;
}

/** The first different letter of neighbors gives an edge; then topological sort. O(total letters). */
export function alienOrder(words: string[]): string | null {
  const after = new Map<string, Set<string>>();
  const unmet = new Map<string, number>();
  for (const c of words.join('')) {
    after.set(c, new Set());
    unmet.set(c, 0);
  }
  for (let i = 1; i < words.length; i++) {
    const [a, b] = [words[i - 1], words[i]];
    let j = 0;
    while (j < a.length && j < b.length && a[j] === b[j]) j++;
    if (j === b.length && a.length > b.length) return null; // "abc" before "ab" is impossible
    if (j < a.length && j < b.length && !after.get(a[j])!.has(b[j])) {
      after.get(a[j])!.add(b[j]);
      unmet.set(b[j], unmet.get(b[j])! + 1);
    }
  }
  const order = [...unmet].filter(([, n]) => n === 0).map(([c]) => c);
  for (const c of order) {
    for (const next of after.get(c)!) {
      unmet.set(next, unmet.get(next)! - 1);
      if (unmet.get(next) === 0) order.push(next);
    }
  }
  return order.length === unmet.size ? order.join('') : null;
}

/** Union-find over items that share a tag. Near O(total tags). */
export function groupByShared(items: string[][]): number[][] {
  const parent = items.map((_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]; // path halving
      x = parent[x];
    }
    return x;
  };
  const owner = new Map<string, number>();
  items.forEach((tags, i) => {
    for (const tag of tags) {
      const first = owner.get(tag);
      if (first === undefined) owner.set(tag, i);
      else parent[find(i)] = find(first);
    }
  });
  const groups = new Map<number, number[]>();
  items.forEach((_, i) => groups.set(find(i), [...(groups.get(find(i)) ?? []), i]));
  return [...groups.values()];
}
