/** Remember each number's index; look for the complement. O(n) time, O(n) space. */
export function twoSum(nums: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return [j, i]; // `if (j)` would be a bug: index 0 is falsy
    seen.set(nums[i], i);
  }
  return null;
}

/** Stack of the closers we still expect. O(n) time and space. */
export function isBalanced(text: string): boolean {
  const closerFor: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
  const expected: string[] = [];
  for (const ch of text) {
    if (closerFor[ch]) expected.push(closerFor[ch]);
    else if (')]}'.includes(ch) && expected.pop() !== ch) return false;
  }
  return expected.length === 0;
}

/** Sliding window. Move the left edge past the previous copy of the character. O(n). */
export function longestUnique(text: string): number {
  const lastIndex = new Map<string, number>();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    const previous = lastIndex.get(text[right]);
    // The previous copy only matters if it is still inside the window.
    if (previous !== undefined && previous >= left) left = previous + 1;
    lastIndex.set(text[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}

/** Sorted letters are the shared key. O(n * L log L) for n words of length L. */
export function groupAnagrams(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const key = [...word].sort().join('');
    const group = groups.get(key);
    if (group) group.push(word);
    else groups.set(key, [word]);
  }
  return [...groups.values()];
}

/** Count then sort. O(n + u log u) for u unique values. A size-k heap gives O(n + u log k). */
export function topK(values: string[], k: number): string[] {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  // Map keeps insertion order and sort is stable, so ties stay first-seen.
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, k).map(([v]) => v);
}

/** Sort by start, then extend or append. O(n log n). */
export function mergeIntervals(intervals: [number, number][]): [number, number][] {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [start, end] of sorted) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]); // new tuple, so the input is never mutated
  }
  return merged;
}

/** Lower bound. The answer is always in [low, high]. O(log n). */
export function binarySearch(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (nums[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;
}
