/** tails[i] = smallest possible end of a rising subsequence of length i + 1. O(n log n). */
export function longestIncreasing(nums: number[]): number {
  const tails: number[] = [];
  for (const n of nums) {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (tails[mid] < n) low = mid + 1;
      else high = mid;
    }
    tails[low] = n;
  }
  return tails.length;
}

/** d[i][j] from three neighbors; only the previous row is kept. O(mn) time, O(n) space. */
export function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = a[i - 1] === b[j - 1] ? previous[j - 1] : 1 + Math.min(previous[j - 1], previous[j], row[j - 1]);
    }
    previous = row;
  }
  return previous[b.length];
}

/** can[i] = the first i letters can be split. O(n * longest word), plus slicing. */
export function wordBreak(text: string, words: string[]): boolean {
  const set = new Set(words);
  const longest = Math.max(0, ...words.map((w) => w.length));
  const can = new Array<boolean>(text.length + 1).fill(false);
  can[0] = true;
  for (let end = 1; end <= text.length; end++) {
    for (let start = Math.max(0, end - longest); start < end && !can[end]; start++) {
      can[end] = can[start] && set.has(text.slice(start, end));
    }
  }
  return can[text.length];
}

/** Longest common subsequence as text. Fill the table, then walk back. O(mn). */
export function longestCommon(a: string, b: string): string {
  const d = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
    }
  }
  const out: string[] = [];
  for (let i = a.length, j = b.length; i > 0 && j > 0;) {
    if (a[i - 1] === b[j - 1]) {
      out.push(a[i - 1]);
      i--;
      j--;
    } else if (d[i - 1][j] >= d[i][j - 1]) i--;
    else j--;
  }
  return out.reverse().join('');
}

/** 0/1 knapsack: which sums are reachable? Go downward so each number is used once. O(n * sum). */
export function canPartition(nums: number[]): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2) return false;
  const reachable = new Array<boolean>(total / 2 + 1).fill(false);
  reachable[0] = true;
  for (const n of nums) {
    for (let s = total / 2; s >= n; s--) reachable[s] ||= reachable[s - n];
  }
  return reachable[total / 2];
}

/** Two states are enough: best with and without the previous house. O(n), O(1). */
export function robHouses(money: number[]): number {
  let took = 0;
  let skipped = 0;
  for (const m of money) [took, skipped] = [skipped + m, Math.max(took, skipped)];
  return Math.max(took, skipped);
}

/** ways = from above + from the left; walls give 0. O(rows * cols), one row of memory. */
export function uniquePaths(grid: number[][]): number {
  const ways = new Array<number>(grid[0].length).fill(0);
  ways[0] = 1;
  for (const row of grid) {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === 1) ways[c] = 0;
      else if (c > 0) ways[c] += ways[c - 1];
    }
  }
  return ways.at(-1)!;
}

/** Grow from each of the 2n - 1 centers. O(n^2), O(1) space. */
export function longestPalindrome(text: string): string {
  let best = '';
  for (let center = 0; center < text.length; center++) {
    for (const width of [0, 1]) { // odd and even length
      let l = center;
      let r = center + width;
      while (l >= 0 && r < text.length && text[l] === text[r]) {
        l--;
        r++;
      }
      if (r - l - 1 > best.length) best = text.slice(l + 1, r);
    }
  }
  return best;
}

/** Choose, explore, undo. O(n * n!). */
export function permutations(nums: number[]): number[][] {
  const out: number[][] = [];
  const pick: number[] = [];
  const used = nums.map(() => false);
  const walk = () => {
    if (pick.length === nums.length) {
      out.push([...pick]);
      return;
    }
    nums.forEach((n, i) => {
      if (used[i]) return;
      used[i] = true;
      pick.push(n);
      walk();
      pick.pop();
      used[i] = false;
    });
  };
  walk();
  return out;
}

/** Never go back to earlier numbers, so each combination appears once. Sorted, so we can stop early. */
export function combinationSum(nums: number[], target: number): number[][] {
  const sorted = [...nums].sort((a, b) => a - b);
  const out: number[][] = [];
  const pick: number[] = [];
  const walk = (from: number, left: number) => {
    if (left === 0) {
      out.push([...pick]);
      return;
    }
    for (let i = from; i < sorted.length && sorted[i] <= left; i++) {
      pick.push(sorted[i]);
      walk(i, left - sorted[i]); // i, not i + 1: numbers may repeat
      pick.pop();
    }
  };
  walk(0, target);
  return out;
}

/** One queen per row. Columns and both diagonals are remembered in sets. */
export function countQueens(n: number): number {
  const columns = new Set<number>();
  const down = new Set<number>(); // row - column is constant
  const up = new Set<number>(); // row + column is constant
  const place = (row: number): number => {
    if (row === n) return 1;
    let count = 0;
    for (let c = 0; c < n; c++) {
      if (columns.has(c) || down.has(row - c) || up.has(row + c)) continue;
      columns.add(c);
      down.add(row - c);
      up.add(row + c);
      count += place(row + 1);
      columns.delete(c);
      down.delete(row - c);
      up.delete(row + c);
    }
    return count;
  };
  return place(0);
}

/** Add "(" while some are left, ")" only when it closes something. */
export function generateParens(n: number): string[] {
  const out: string[] = [];
  const walk = (text: string, open: number, close: number) => {
    if (close === n) {
      out.push(text);
      return;
    }
    if (open < n) walk(text + '(', open + 1, close);
    if (close < open) walk(text + ')', open, close + 1);
  };
  walk('', 0, 0);
  return out;
}

/** Greedy as BFS: `end` is the edge of the current jump, `far` that of the next. O(n). End is reachable. */
export function minJumps(nums: number[]): number {
  let jumps = 0;
  let end = 0;
  let far = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    far = Math.max(far, i + nums[i]);
    if (i === end) {
      jumps++;
      end = far;
    }
  }
  return jumps;
}

/** x ^ x = 0 and x ^ 0 = x, so pairs vanish. O(n), O(1). */
export function singleNumber(nums: number[]): number {
  return nums.reduce((a, b) => a ^ b, 0);
}
