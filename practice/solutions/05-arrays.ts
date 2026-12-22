/** Sort, fix one number, close in on the other two. O(n^2). */
export function threeSum(nums: number[]): number[][] {
  const a = [...nums].sort((x, y) => x - y);
  const out: number[][] = [];
  for (let i = 0; i < a.length - 2 && a[i] <= 0; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue; // same first number gives the same triples
    let l = i + 1;
    let r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum < 0) l++;
      else if (sum > 0) r--;
      else {
        out.push([a[i], a[l], a[r]]);
        l++;
        while (l < r && a[l] === a[l - 1]) l++; // skip duplicates of the second number
      }
    }
  }
  return out;
}

/** Move the shorter wall: keeping it can never give more water with less width. O(n). */
export function maxArea(heights: number[]): number {
  let l = 0;
  let r = heights.length - 1;
  let best = 0;
  while (l < r) {
    best = Math.max(best, (r - l) * Math.min(heights[l], heights[r]));
    if (heights[l] < heights[r]) l++;
    else r--;
  }
  return best;
}

/** Water above a bar = min(highest left, highest right) - height. The lower side is always decided. O(n), O(1). */
export function trapRain(heights: number[]): number {
  let l = 0;
  let r = heights.length - 1;
  let maxL = 0;
  let maxR = 0;
  let water = 0;
  while (l < r) {
    if (heights[l] < heights[r]) {
      maxL = Math.max(maxL, heights[l]);
      water += maxL - heights[l++];
    } else {
      maxR = Math.max(maxR, heights[r]);
      water += maxR - heights[r--];
    }
  }
  return water;
}

/** Grow until valid, shrink while valid. `missing` counts characters still needed. O(n + m). */
export function minWindow(text: string, need: string): string {
  if (need === '') return '';
  const want = new Map<string, number>();
  for (const c of need) want.set(c, (want.get(c) ?? 0) + 1);
  let missing = need.length;
  let left = 0;
  let best: [number, number] | null = null;
  for (let right = 0; right < text.length; right++) {
    const c = text[right];
    if (want.has(c)) {
      if (want.get(c)! > 0) missing--;
      want.set(c, want.get(c)! - 1); // negative means we hold spare copies
    }
    while (missing === 0) {
      if (!best || right - left < best[1] - best[0]) best = [left, right];
      const d = text[left++];
      if (want.has(d)) {
        want.set(d, want.get(d)! + 1);
        if (want.get(d)! > 0) missing++;
      }
    }
  }
  return best ? text.slice(best[0], best[1] + 1) : '';
}

/** Kadane: extend the previous run, or start again here. O(n). */
export function maxSubarray(nums: number[]): number {
  let endingHere = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    endingHere = Math.max(nums[i], endingHere + nums[i]);
    best = Math.max(best, endingHere);
  }
  return best;
}

/** Product of everything left, then multiply by everything right. No division. O(n). */
export function productExceptSelf(nums: number[]): number[] {
  const out = new Array<number>(nums.length);
  let left = 1;
  for (let i = 0; i < nums.length; i++) {
    out[i] = left;
    left *= nums[i];
  }
  let right = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    out[i] *= right;
    right *= nums[i];
  }
  return out;
}

/** Prefix sums: a run ending here sums to k if an earlier prefix was sum - k. O(n). */
export function subarraySum(nums: number[], k: number): number {
  const seen = new Map([[0, 1]]);
  let sum = 0;
  let count = 0;
  for (const n of nums) {
    sum += n;
    count += seen.get(sum - k) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}

/** Only count upward from the start of a run, so each number is visited at most twice. O(n). */
export function longestConsecutive(nums: number[]): number {
  const set = new Set(nums);
  let best = 0;
  for (const n of set) {
    if (set.has(n - 1)) continue;
    let end = n;
    while (set.has(end + 1)) end++;
    best = Math.max(best, end - n + 1);
  }
  return best;
}

/** In place. Raise the last digit that can be raised by as little as possible, then sort the tail. O(n). */
export function nextPermutation(nums: number[]): void {
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  // The tail is in falling order, so reversing it sorts it.
  for (let l = i + 1, r = nums.length - 1; l < r; l++, r--) [nums[l], nums[r]] = [nums[r], nums[l]];
}

/** Walk four borders and move them inward. O(rows * cols). */
export function spiralOrder(grid: number[][]): number[] {
  const out: number[] = [];
  if (!grid.length) return out;
  let [top, bottom, left, right] = [0, grid.length - 1, 0, grid[0].length - 1];
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(grid[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(grid[r][right]);
    right--;
    if (top <= bottom) for (let c = right; c >= left; c--) out.push(grid[bottom][c]);
    bottom--;
    if (left <= right) for (let r = bottom; r >= top; r--) out.push(grid[r][left]);
    left++;
  }
  return out;
}

/** Rotate a square 90 degrees clockwise in place: transpose, then reverse each row. */
export function rotateMatrix(grid: number[][]): void {
  for (let r = 0; r < grid.length; r++) {
    for (let c = r + 1; c < grid.length; c++) [grid[r][c], grid[c][r]] = [grid[c][r], grid[r][c]];
  }
  for (const row of grid) row.reverse();
}

/** Input is sorted and does not overlap: before, merged, after. O(n). */
export function insertInterval(list: [number, number][], added: [number, number]): [number, number][] {
  let [start, end] = added;
  const before: [number, number][] = [];
  const after: [number, number][] = [];
  for (const [s, e] of list) {
    if (e < start) before.push([s, e]);
    else if (s > end) after.push([s, e]);
    else {
      start = Math.min(start, s);
      end = Math.max(end, e);
    }
  }
  return [...before, [start, end], ...after];
}
