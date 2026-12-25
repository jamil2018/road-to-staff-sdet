# Algorithms 4. Binary search, sorting and heaps

> [!TIP]
> **Remember:** binary search does not need a sorted array. It needs a question whose answer flips once.

## How to study this chapter

**Searching** finds something, **sorting** puts things in order so searching becomes cheap, and a **heap** keeps just enough order to hand you the next most important item.

```mermaid
flowchart LR
  A["Binary search"]:::key --> B["Sorting"]:::sys --> C["Heaps"]:::sys --> D["Greedy with a heap"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with one search and one ranking question

| Need | Structure | What stays true |
|---|---|---|
| Find 7 in sorted `[2, 4, 7, 9, 12]` | Binary search | If 7 exists, it stays inside the remaining range |
| Keep the two largest durations seen so far | Min-heap of size two | The root is the smaller of the two kept durations |

**Binary search** compares against the middle and discards a region that cannot contain the answer. A **heap** can cheaply expose the smallest or largest item according to its rule. It does not keep all items in sorted order.

Trace the heap with `4, 9, 2, 8`. Keep 4 and 9. Discard 2 because it is smaller than the current minimum 4. When 8 arrives, replace 4 with 8. The two kept durations are 8 and 9, and the root is 8. You only need to compare new arrivals with that root.

## One template for all

**What it is.** Binary search written as "find the first position where the answer becomes yes".

**How it works.** Keep a half-open range `[low, high)`. If `mid` says yes, the first yes is at `mid` or before. Otherwise it is after.

<!-- sim: binary-search -->

### Going further

```mermaid
flowchart LR
  F1["no"]:::bad --- F2["no"]:::bad --- F3["no"]:::bad --- T1["YES: first"]:::good --- T2["yes"]:::good --- T3["yes"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
```

```ts
let low = first, high = last;          // the answer is in [low, high]
while (low < high) {
  const mid = low + Math.floor((high - low) / 2);
  if (isYes(mid)) high = mid;          // mid may be the first yes
  else low = mid + 1;                  // mid is certainly not
}
return low;
```

Only `isYes` changes:

| Problem | isYes(x) |
|---|---|
| First element ≥ target | `a[x] >= target` |
| First after the target | `a[x] > target` |
| First bad version | `isBad(x)` |
| Smallest speed | `hoursNeeded(x) <= hours` |
| Smallest limit per machine | `machinesNeeded(x) <= m` |
| Minimum of a rotated array | `a[x] <= a[last]` |

If "no yes at all" is possible, set `high` one beyond the end.

**Looking for the last yes?** Find the first *no* and subtract one. That is safer than a second template.

## Rotated array

**What it is.** A sorted list cut and swapped, such as `[5, 7, 9, 1, 3]`.

**How it works.** At any middle, at least one half is still sorted. Check whether the target lies inside that half.

### Going further

`7 9 11 1 3 5`: cut it anywhere, and **at least one half is sorted**. Check whether the target lies inside the sorted half (a simple range test). If not, take the other.

With duplicates, `a[low] === a[mid] === a[high]` tells you nothing. Move both ends by one; worst case O(n). It is a common follow-up.

## Median of two sorted arrays (the famous hard one)

**What it is.** The middle value of two sorted lists together, without merging them.

**How it works.** Choose a cut in each list so that the left parts hold half of all items and every left item is at most every right item. Binary search the cut.

### Going further

Idea: choose a cut in the shorter array. The cut in the other follows, because the left side must hold half of all numbers. Correct when `leftA ≤ rightB` and `leftB ≤ rightA`. If `leftA > rightB`, move the cut left. O(log(min(m, n))). Use −∞ and +∞ at the edges. Understand the picture; derive the code from it.

## Sorting: what you must know

**What it is.** Putting items in order.

| Algorithm | Idea | Time | Extra memory | Keeps equal order |
|---|---|---|---|---|
| Merge sort | split, sort, merge | O(n log n) | O(n) | yes |
| Quicksort | split around a pivot | O(n log n), worst O(n²) | O(log n) | no |
| Counting sort | count each value | O(n + k) | O(k) | yes |

**Rules.** JavaScript's `sort` compares as text unless you pass a function, and changes the array.

### Going further

| | Average | Worst | Memory | Stable |
|---|---|---|---|---|
| Merge sort | n log n | n log n | n | yes |
| Quicksort | n log n | n² | log n | no |
| Heapsort | n log n | n log n | 1 | no |
| Counting sort | n + k | n + k | n + k | yes |

- **Stable:** equal items keep their order. This lets you sort by two criteria in two steps. JavaScript's `sort` is stable by specification.
- **Lower limit:** sorting by comparison needs at least about n log n. Counting and radix sort avoid comparisons.

```ts
function mergeSort(a: number[]): number[] {
  if (a.length < 2) return a;
  const mid = a.length >> 1;
  const [l, r] = [mergeSort(a.slice(0, mid)), mergeSort(a.slice(mid))];
  const out: number[] = [];
  let i = 0, j = 0;
  while (i < l.length && j < r.length) out.push(l[i] <= r[j] ? l[i++] : r[j++]); // <= keeps it stable
  return out.concat(l.slice(i), r.slice(j));
}
```

**Merge as a tool:** counting inversions (pairs in the wrong order). When you take from the right side, all that remain on the left are larger: add their number.

**Quickselect:** partition around a random pivot, go on only in the side with the k-th. n + n/2 + n/4 + … = 2n on average, so O(n).

**Custom order:** arrange numbers to form the largest one: compare `b + a` with `a + b` as strings. **Three colors** (0, 1, 2 in one pass): three pointers, and after swapping with the right side do *not* move forward, because the new value is unchecked.

## Heaps

**What it is.** A tree stored in an array where each parent is smaller than its children.

**How it works.** Children of `i` are at `2i+1` and `2i+2`. Add at the end and swap up. Remove the top, move the last item there and swap down.

**Rules.** JavaScript has no built-in heap, so be ready to write it.

### Going further

```mermaid
flowchart TD
  A(("1<br/>i=0")):::good --> B(("3<br/>i=1")):::sys & C(("2<br/>i=2")):::sys
  B --> D(("7<br/>i=3")):::sys & E(("5<br/>i=4")):::sys
  C --> F(("4<br/>i=5")):::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Array `[1, 3, 2, 7, 5, 4]`. Parent `(i−1)>>1`, children `2i+1`, `2i+2`. A parent is ≤ its children; brothers have no order. So a heap is *not* sorted.

- **Push:** at the end, move up. **Pop:** last item to the top, move down.
- **Build from n items:** O(n), moving down from the middle.

**When?**

| Signal | Use |
|---|---|
| k largest | *Min*-heap of size k: the smallest of the best waits at the door |
| Merge k sorted streams | Heap of the k heads |
| Median of a stream | Max-heap for the lower half + min-heap for the upper |
| Next event, shortest job | Heap by time |
| Cheapest path | Dijkstra |

**Median, traced:** add 5, 2, 8, 1

| Add | Low (max on top) | High (min on top) | Median |
|---|---|---|---|
| 5 | 5 | | 5 |
| 2 | 2 | 5 | 3.5 |
| 8 | 5 2 | 8 | 5 |
| 1 | 2 1 | 5 8 | 3.5 |

**Lazy deletion:** heaps cannot remove from the middle. Mark items as deleted, and skip them when they reach the top. Needed for "median of a sliding window".

## Greedy with a heap: task scheduler

**What it is.** Repeatedly take the most urgent item, where "most urgent" changes as you go.

**How it works.** A heap gives that item in O(log n) each time.

### Going further

*Tasks with letters; the same letter needs a pause of n.* Always run the most frequent available one. Or use the formula: with maximum count f, and m letters that have it: `max(total, (f − 1) × (n + 1) + m)`. Explain the picture: f − 1 full blocks plus a last row.

## In depth: binary search on the answer, from the start

| Guess, cases per hour | Sum of rounded-up hours | Feasible in 8 hours? |
|---|---|---|
| 3 | 1 + 2 + 3 + 4 = 10 | No |
| 4 | 1 + 2 + 2 + 3 = 8 | Yes |
| 5 | 1 + 2 + 2 + 3 = 8 | Yes |

**Feasible** means a candidate meets the stated rule. Rounding up models a new file starting at a full hour. Bigger speeds cannot increase any file's required hours, so the answers switch once from no to yes. Binary search finds the first yes. Include an input where all candidates up to your guessed upper bound fail so you verify the bound or handle an impossible case.

*Files with 3, 6, 7 and 11 test cases. A machine processes one file at a time, at v cases per hour, and starts each file at a full hour. All must be done in 8 hours. What is the smallest v?*

**Step 1: can I check a guess?** For v = 4: ⌈3/4⌉ + ⌈6/4⌉ + ⌈7/4⌉ + ⌈11/4⌉ = 1 + 2 + 2 + 3 = 8 hours. Yes.

**Step 2: does the answer flip once?** If 4 is enough, 5 is too. So: no, no, no, YES, YES, …

**Step 3: borders.** Lowest 1. Highest 11: faster than the largest file does not help.

| low | high | mid | Hours | Enough? | Next |
|---|---|---|---|---|---|
| 1 | 11 | 6 | 1+1+2+2 = 6 | yes | high = 6 |
| 1 | 6 | 3 | 1+2+3+4 = 10 | no | low = 4 |
| 4 | 6 | 5 | 1+2+2+3 = 8 | yes | high = 5 |
| 4 | 5 | 4 | 8 | yes | high = 4 |

`low === high === 4`. Cost: O(n × log(max)).

**Why does the template never run forever?** `mid` is rounded down, so it is always *smaller than* `high`. `high = mid` therefore really shrinks the range, and `low = mid + 1` does too. If you write `low = mid`, it hangs with two elements: low = 4, high = 5, mid = 4, low = 4, … That is the most common endless loop.

## In depth: a heap, written by hand

| Operation | Array view of a min-heap |
|---|---|
| Start | `[2, 6, 4]` |
| Append 1 | `[2, 6, 4, 1]` |
| Swap with its parent 6 | `[2, 1, 4, 6]` |
| Swap with its parent 2 | `[1, 2, 4, 6]` |

In a **min-heap**, every parent is at most as large as each child. Only the path from a new leaf to the root can violate the rule after an append. Moving the last item to the root on removal causes the opposite problem. Move it down by comparing with the smaller child so the other child still obeys the rule.

```ts
class MinHeap<T> {
  #a: T[] = [];
  #less: (x: T, y: T) => boolean;
  constructor(less: (x: T, y: T) => boolean) { this.#less = less; }
  get size() { return this.#a.length; }
  peek(): T | undefined { return this.#a[0]; }
  push(x: T): void {
    const a = this.#a;
    a.push(x);
    for (let i = a.length - 1; i > 0;) {
      const p = (i - 1) >> 1;
      if (!this.#less(a[i], a[p])) break;             // the parent is not larger: finished
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop(): T | undefined {
    const a = this.#a;
    if (a.length < 2) return a.pop();
    const top = a[0];
    a[0] = a.pop()!;                                  // last one to the top, then sink
    for (let i = 0; ;) {
      let m = i;
      for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && this.#less(a[c], a[m])) m = c;
      if (m === i) return top;
      [a[i], a[m]] = [a[m], a[i]];
      i = m;
    }
  }
}
```

Pop on `[1, 3, 2, 7, 5, 4]`:

```text
take 1, move 4 to the top    [4 3 2 7 5]
children 3 and 2: smaller is 2, swap    [2 3 4 7 5]
index 2 has no children: finished
```

**Why the *smaller* child?** If you move 3 up, 3 would be above 2, and the rule is broken.

**Why is building O(n), not O(n log n)?** Half of the nodes are leaves and do not sink at all. A quarter sinks at most one level, an eighth two. The sum n/4 × 1 + n/8 × 2 + … stays below n. Practice writing this class until you can do it in about eight minutes.

## In depth: quicksort's worst case

| Pivot selection on `[1, 2, 3, 4, 5]` | Sizes after first split |
|---|---|
| First item, 1 | 0 and 4 |
| Middle value, 3 | 2 and 2 |

A **pivot** partitions items into groups. With repeated one-sided splits, a run takes about 5 + 4 + 3 + 2 visits here, and the recursion can get as deep as the list. Balanced splits produce fewer levels of work. Trace an all-equal list too. A three-way partition can take the whole equal block out of the remaining work.

If the pivot is always the first element, and the input is *already sorted*, each step separates only one element: n + (n−1) + … = O(n²). Sorted input is not rare, it is the normal case in practice. A **random pivot** makes it unlikely for every input. **Many equal values** are the second trap: use three areas (smaller, equal, larger).

What do real libraries do? JavaScript's V8 and Python use *Timsort*: merge sort that finds parts that are already sorted. Sorted input costs O(n) there.

## Under fire: follow-ups with spoken answers

**"When is binary search a bad idea?"**
"For a single search in unsorted data. Sorting costs n log n, just looking through costs n. It pays off with many searches. And with a linked list there's no quick access to the middle."

**"Why a *min*-heap for the *largest* k?"**
"Because the question I ask for each new number is: is it better than the *worst* of my best k? The worst must be reachable at once, so it has to be on top. With a max-heap I'd have the best one on top, and nobody asks for that."

**"Heap or quickselect for the k-th largest?"**
"Quickselect if all data is in memory, I may change the order, and I need it once: O(n) on average. The heap for a stream, or if k is small: O(n log k), and always correct at any moment. If somebody could choose bad inputs on purpose, quickselect needs a random pivot."

**"Does stability matter in practice?"**
"Yes. If I sort a results table by duration and then by status, users expect that within 'failed' the durations are still in order. That only works with a stable sort."

**"`(low + high) / 2`: what's wrong with it?"**
"In Java or C++, the sum can overflow for large arrays. In JavaScript not at these sizes, but I still have to round down, or the index is a fraction."

## Ladder: k-th largest

- **L1.** Sort: O(n log n).
- **L2.** Min-heap of size k: O(n log k), works on streams.
- **L3.** Quickselect: average O(n), needs all data in memory, changes order.
- **L4. 10 TB on 1,000 machines?** Do not move the data. Search on the *value*: ask each machine "how many are greater than x?", add up, and halve the range. About 64 rounds for 64-bit numbers. Or use histograms, if approximate is good enough. For p99 latency, it is.

## Practice

**Here** (`practice/exercises/06-linear.ts`, and MinHeap in `04-advanced.ts`): searchRotated, minSpeed, kthLargest, mergeKSorted, MedianFinder.

**More:** Find First and Last Position · Search a 2D Matrix · Find Peak Element · Capacity to Ship Packages · Split Array Largest Sum · Median of Two Sorted Arrays · Sort Colors · Largest Number · Count of Smaller Numbers After Self · Task Scheduler · K Closest Points · Reorganize String · IPO
