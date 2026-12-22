import { MinHeap } from './04-advanced.ts';

export type ListNode = { value: number; next: ListNode | null };

/** Floyd. After slow and fast meet, a walk from the head and one from the meeting point meet at the start. O(1) space. */
export function cycleStart(head: ListNode | null): ListNode | null {
  let slow = head;
  let fast = head;
  while (fast?.next) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) {
      let walker = head;
      while (walker !== slow) {
        walker = walker!.next;
        slow = slow!.next;
      }
      return walker;
    }
  }
  return null;
}

/** Heap of the current head of each list. O(N log k). */
export function mergeKSorted(lists: number[][]): number[] {
  const heap = new MinHeap<{ value: number; list: number; index: number }>((a, b) => a.value - b.value);
  lists.forEach((l, list) => { if (l.length) heap.push({ value: l[0], list, index: 0 }); });
  const out: number[] = [];
  while (heap.size) {
    const { value, list, index } = heap.pop()!;
    out.push(value);
    if (index + 1 < lists[list].length) heap.push({ value: lists[list][index + 1], list, index: index + 1 });
  }
  return out;
}

/** Reverse k nodes at a time, link each group to the one before. O(n), O(1) space. */
export function reverseKGroup(head: ListNode | null, k: number): ListNode | null {
  const dummy: ListNode = { value: 0, next: head };
  let before = dummy;
  while (true) {
    let end: ListNode | null = before;
    for (let i = 0; i < k && end; i++) end = end.next;
    if (!end) return dummy.next; // fewer than k left: keep as is
    const after: ListNode | null = end.next;
    const first = before.next!;
    let previous = after;
    let current: ListNode | null = first;
    while (current !== after) {
      const next: ListNode | null = current!.next;
      current!.next = previous;
      previous = current;
      current = next;
    }
    before.next = end;
    before = first; // the old first is now the last of its group
  }
}

/** Stack of rising bars. A lower bar ends all higher ones; then their width is known. O(n). */
export function largestRectangle(heights: number[]): number {
  const stack: number[] = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = heights[i] ?? 0; // a final 0 flushes the stack
    while (stack.length && heights[stack.at(-1)!] >= h) {
      const height = heights[stack.pop()!];
      const left = stack.length ? stack.at(-1)! + 1 : 0;
      best = Math.max(best, height * (i - left));
    }
    stack.push(i);
  }
  return best;
}

/** Keep finished terms on a stack; * and / act on the last one at once. O(n). */
export function calculate(expression: string): number {
  let i = 0;
  const parse = (): number => {
    const terms: number[] = [];
    let op = '+';
    while (i < expression.length) {
      const c = expression[i++];
      let value: number | undefined;
      if (c >= '0' && c <= '9') {
        value = Number(c);
        while (i < expression.length && expression[i] >= '0' && expression[i] <= '9') value = value * 10 + Number(expression[i++]);
      } else if (c === '(') value = parse();
      else if (c === ')') break;
      else if (c !== ' ') op = c;
      if (value === undefined) continue;
      if (op === '+') terms.push(value);
      else if (op === '-') terms.push(-value);
      else if (op === '*') terms.push(terms.pop()! * value);
      else terms.push(Math.trunc(terms.pop()! / value));
    }
    return terms.reduce((a, b) => a + b, 0);
  };
  return parse();
}

/** Push the text so far and the count at '[', combine at ']'. O(output). */
export function decodeString(text: string): string {
  const stack: { before: string; times: number }[] = [];
  let current = '';
  let times = 0;
  for (const c of text) {
    if (c >= '0' && c <= '9') times = times * 10 + Number(c);
    else if (c === '[') {
      stack.push({ before: current, times });
      current = '';
      times = 0;
    } else if (c === ']') {
      const top = stack.pop()!;
      current = top.before + current.repeat(top.times);
    } else current += c;
  }
  return current;
}

/** Store with each item the minimum at that moment. All O(1). */
export class MinStack {
  #items: { value: number; min: number }[] = [];
  push(value: number): void {
    this.#items.push({ value, min: Math.min(value, this.#items.at(-1)?.min ?? Infinity) });
  }
  pop(): number | undefined {
    return this.#items.pop()?.value;
  }
  min(): number | undefined {
    return this.#items.at(-1)?.min;
  }
}

/** Queue of indexes with falling values: the front is the maximum. Each index enters and leaves once. O(n). */
export function slidingWindowMax(nums: number[], k: number): number[] {
  const queue: number[] = [];
  let front = 0; // index instead of shift(), which is O(n)
  const out: number[] = [];
  for (let i = 0; i < nums.length; i++) {
    while (queue.length > front && nums[queue.at(-1)!] <= nums[i]) queue.pop();
    queue.push(i);
    if (queue[front] <= i - k) front++;
    if (i >= k - 1) out.push(nums[queue[front]]);
  }
  return out;
}

/** Lower half in a max-heap, upper half in a min-heap. add O(log n), median O(1)-ish. */
export class MedianFinder {
  #low = new MinHeap<number>((a, b) => b - a);
  #high = new MinHeap<number>((a, b) => a - b);
  add(value: number): void {
    this.#low.push(value);
    this.#high.push(this.#low.pop()!); // keeps every low <= every high
    if (this.#high.size > this.#low.size) this.#low.push(this.#high.pop()!);
  }
  median(): number {
    const low = this.#low.pop()!; // our heap has no peek, so take it and put it back
    this.#low.push(low);
    if (this.#low.size > this.#high.size) return low;
    const high = this.#high.pop()!;
    this.#high.push(high);
    return (low + high) / 2;
  }
}

/** Quickselect with three-way partition. Average O(n), worst O(n^2), made unlikely by a random pivot. */
export function kthLargest(nums: number[], k: number): number {
  let pool = nums;
  while (true) {
    const pivot = pool[Math.floor(Math.random() * pool.length)];
    const larger = pool.filter((n) => n > pivot);
    const equal = pool.filter((n) => n === pivot).length;
    if (k <= larger.length) pool = larger;
    else if (k <= larger.length + equal) return pivot;
    else {
      k -= larger.length + equal;
      pool = pool.filter((n) => n < pivot);
    }
  }
}

/** One half is always sorted. Check whether the target lies in it. O(log n). */
export function searchRotated(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (nums[mid] === target) return mid;
    if (nums[low] <= nums[mid]) {
      if (nums[low] <= target && target < nums[mid]) high = mid - 1;
      else low = mid + 1;
    } else if (nums[mid] < target && target <= nums[high]) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}

/** Binary search on the answer: if speed s is enough, s + 1 is too. O(n log max). */
export function minSpeed(piles: number[], hours: number): number {
  let low = 1;
  let high = Math.max(...piles);
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (piles.reduce((h, p) => h + Math.ceil(p / mid), 0) <= hours) high = mid;
    else low = mid + 1;
  }
  return low;
}
