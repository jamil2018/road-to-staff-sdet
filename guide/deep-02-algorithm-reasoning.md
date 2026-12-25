# Deep dive 2. Algorithm reasoning

> [!TIP]
> **Remember:** do not memorize solutions. Find the repeated work, then choose the structure that removes it.

## How to study this chapter

The algorithm chapters show *what* to do. This one shows *why it is correct*. An **invariant** is the key idea: a sentence that is true before and after every round of a loop.

## Start with a proof on four log entries

| Index | Duration | Running total after reading it |
|---|---|---|
| Before index 0 | No entries yet | 0 |
| 0 | 4 ms | 4 ms |
| 1 | 7 ms | 11 ms |
| 2 | 2 ms | 13 ms |
| 3 | 5 ms | 18 ms |

The sum of indexes 1 and 2 is 13 − 4 = 9 ms. A **prefix sum** holds a running total. To prove the method, state what each entry represents. Before any values, the total is 0. Adding the next value keeps the definition true. Subtracting two totals removes their shared part. This is an **invariant**, a property the algorithm maintains at each step.

Use the same method for a more complex algorithm. Write its maintained rule, check that the initial state satisfies it, show why one step preserves it, and show why it implies the correct result at the end.

## From brute force to better

**What it is.** **Brute force** tries everything. It is slow but obviously right, and it shows where work is repeated.

**How it works.** Write it, find what is computed again and again, and keep that in a structure.

### A worked example

Sums of ranges, asked a thousand times over a list of a million: adding each time is 10⁹ steps. Running totals cost 10⁶ once, then one subtraction per question.

### Step by step

1. Write brute force.
2. Count the repeated work.
3. Choose what to remember.
4. Compare results on random input.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The slow version is your oracle | Keep it |

### In detail

```mermaid
flowchart TD
  B["Write the brute force"]:::sys --> Q{"What is repeated?"}:::key
  Q -->|"searching again"| H["Remember: Map, Set"]:::good
  Q -->|"recounting a range"| W["Slide a window, or prefix sums"]:::good
  Q -->|"finding the min or max again"| P["Heap, or monotonic stack"]:::good
  Q -->|"same subproblem"| D["Cache: dynamic programming"]:::good
  Q -->|"checking impossible options"| S["Sort, then skip; or prune"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

### Common mistakes

- Skipping the brute force and then having nothing to compare with.
- Improving a part that is not the slow part.

### In testing work

The slow, obvious version is a **test oracle**: something that says what the right answer is. The same idea checks a new pricing service against the old one.

### Say it in an interview

"I recompute each range sum, so I will keep running totals."

## Proving that code is right

**What it is.** An argument that covers every input, which a few tests cannot.

**How it works.** Show the invariant is true at the start, stays true in each round, and gives the answer at the end. Also show the loop ends.

### A worked example

```ts
let best = a[0];
for (let i = 1; i < a.length; i++) if (a[i] > best) best = a[i];
```

Invariant: `best` is the largest of `a[0..i-1]`. True at the start, kept each round, and at the end it covers the whole list.

### Step by step

1. State the invariant.
2. Show it at the start.
3. Show one round keeps it.
4. Conclude at the end.
5. Show progress.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | An invariant you cannot state is a warning | Rethink |

### In detail

**Loop invariant:** a statement that is true before every iteration. For lower-bound search: *everything left of `low` is smaller than the target; everything from `high` on is at least the target.*

1. True at the start: both regions are empty.
2. Each step keeps it true.
3. Each step makes the range smaller, so the loop ends.
4. At the end `low === high`, so that position is the answer.

Saying this for 20 seconds removes doubt about off-by-one errors.

### Picture it

Dominoes: show the first falls and that each one knocks over the next, and you know about all of them without watching each.

### Common mistakes

- An invariant that is true but useless, such as "`i` is a number".
- Forgetting to show the loop ends.

### In testing work

An invariant can be an assertion. "The balance equals the sum of all entries" can be checked after every step of a random sequence of operations.

### Say it in an interview

"Before each round, everything left of low is too small."

Then they usually push:

- **"Tests pass. Why prove it?"** Tests show the cases you thought of. The invariant covers the ones you did not.

## Prefix sums

**What it is.** Running totals, so that any stretch is a subtraction: `sum(i..j) = total[j+1] - total[i]`.

### A worked example

`[4, 1, 3]` gives `[0, 4, 5, 8]`. Items 1 to 2 sum to `8 − 4 = 4`.

### Step by step

1. Build totals.
2. Subtract for ranges.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Proof: shared items cancel | The whole argument |

### In detail

Question: how many contiguous runs of days have exactly `k` failures?

Let `prefix[i]` be the total up to day i. A run from j to i has sum `prefix[i] - prefix[j]`. So for each i, count earlier prefixes equal to `prefix[i] - k`.

```ts
function countRuns(failures: number[], k: number): number {
  const seen = new Map([[0, 1]]); // the empty prefix
  let sum = 0;
  let count = 0;
  for (const f of failures) {
    sum += f;
    count += seen.get(sum - k) ?? 0;
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}
```

Why not a sliding window? A window needs "growing makes the sum larger". Negative numbers break that; prefix sums still work. That is a favorite follow-up.

### Common mistakes

- Leaving out the starting `0`, which loses runs that begin on day one.
- Using a sliding window when values can be negative.

### In testing work

Check the count against a two-loop version on random arrays that include zeros and negatives.

### Say it in an interview

"The two totals differ exactly by the items in the range."

## Monotonic stack

**What it is.** A stack that only ever holds values in rising (or falling) order.

**How it works.** A new larger value pops the smaller ones, and for each popped one it is the "next greater".

### A worked example

`[5, 3, 4]`: push 5, push 3; 4 is larger than 3, so 3's next greater is 4; push 4. 5 and 4 never found one.

### Step by step

1. While the top is smaller, pop and answer it.
2. Push the current index.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The stack stays ordered | Invariant |
| 2 | Linear: each index popped once | Cost argument |

### In detail

Question: for each day, how many days until a warmer one? Keep a stack of days still waiting, with falling temperatures.

```ts
function daysUntilWarmer(t: number[]): number[] {
  const out = new Array(t.length).fill(0);
  const waiting: number[] = [];
  for (let i = 0; i < t.length; i++) {
    while (waiting.length && t[i] > t[waiting.at(-1)!]) {
      const day = waiting.pop()!;
      out[day] = i - day;
    }
    waiting.push(i);
  }
  return out;
}
```

| Day | Temp | Stack before | Popped | Stack after |
|---|---|---|---|---|
| 0 | 70 | [] | - | [0] |
| 1 | 68 | [0] | - | [0, 1] |
| 2 | 75 | [0, 1] | 1, 0 | [2] |

It is O(n) although there is a `while` inside a `for`: each day is pushed once and popped at most once. This is **amortized** analysis.

### Common mistakes

- Storing temperatures when you need indexes to compute distances.
- Forgetting what stays on the stack at the end: those have no answer.

### In testing work

"How long until the service recovered after each spike?" has this shape: each spike waits for the first later value below its level.

### Say it in an interview

"Anything smaller than the newcomer has found its answer."

## Binary search on the answer

**What it is.** Searching the range of possible answers instead of the data.

**How it works.** It works when "is `x` enough?" goes from no to yes exactly once.

### A worked example

"Smallest number of runners that finishes in 10 minutes?" 1 is too few, 100 is enough, and more never hurts, so search between them.

### Step by step

1. Bound the answer.
2. Write the feasibility check.
3. Search for the first feasible value.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Feasibility must be monotonic | Prove it |
| 2 | Cost is log(range) times the check | State both |

### In detail

Question: 5 machines, tests with durations, order fixed. What is the smallest possible time limit per machine?

You cannot search the list, but you can search the **answer**: if limit 60 works, 61 works too. The yes/no flips once.

```ts
function smallestLimit(ms: number[], machines: number): number {
  const fits = (limit: number) => {
    let used = 1;
    let load = 0;
    for (const t of ms) {
      if (load + t > limit) { used++; load = 0; }
      load += t;
    }
    return used <= machines;
  };
  let low = Math.max(...ms);                    // no test can be split
  let high = ms.reduce((a, b) => a + b, 0);     // one machine does all
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (fits(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}
```

O(n log S), where S is the total time. Signal words: "minimize the maximum" or "smallest value such that...".

### A second example

Durations `[4, 3, 5, 2]`, two machines. Try a limit of 9: `4+3` then `5+2`, two machines, so it fits. Try 7: `4+3` then `5+2`, fits. Try 6: `4`, `3`, `5`, `2` need four. The answer is 7.

### Common mistakes

- A lower bound smaller than the largest single item.
- A check that is not monotonic.

### In testing work

The same search finds the highest load a service holds within its latency target, as long as "too slow" does not flip back and forth. Repeat each step, because measurements are noisy.

### Say it in an interview

"If capacity x works, any larger capacity works too."

## Greedy: when may you trust it?

**What it is.** Taking the best local choice. It needs a proof.

**How it works.** **Exchange argument:** take any best solution and show you can swap in the greedy choice without making it worse.

### A worked example

Coins 1, 3, 4 and amount 6 break greedy (three coins instead of two). One such case is enough to reject a rule.

### Step by step

1. State the choice.
2. Take an optimal solution that differs.
3. Swap.
4. Show it is no worse.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | One counterexample kills it | Look first |

### In detail

A greedy algorithm takes the best local step and never goes back. Prove it with an **exchange argument**: take any best solution; swap in the greedy choice; show that it does not get worse.

- *Most non-overlapping meetings:* always take the one that ends first. Swapping it for the first meeting of an optimal plan never causes a new overlap. **Correct.**
- *Coins [1, 3, 4] for 6:* greedy gives 4+1+1, best is 3+3. **Wrong.**
- *Longest-first sharding:* **not optimal**, but close: the finish time is at most about 4/3 of the best. The exact problem is NP-hard. Saying this in an interview, and that 4/3 is good enough because durations vary anyway, shows both depth and judgment.

### Common mistakes

- "It worked on the example" as a proof.
- Claiming an approximate method is optimal.

### In testing work

Longest-first sharding is a greedy rule you may really ship. Say it is near enough, and measure the gap between the slowest and fastest shard.

### Say it in an interview

"I can replace their first choice with mine without losing anything."

## Dynamic programming, step by step

**What it is.** Recursion with stored answers. Chapter *Dynamic programming* has a step-through of coin change.

<!-- sim: coin-change -->

### Picture it

Filling a form top to bottom, where every box only needs boxes above it.

### Step by step

1. State, transition, base, order, answer.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Proof is induction on the order | Earlier cells are correct |

### In detail

Problem: edit distance. The fewest inserts, deletes and replacements to turn "cat" into "cut". (This is how test tools show similar locator names.)

1. **State:** `d[i][j]` = cost to turn the first i letters of A into the first j letters of B.
2. **Choices for the last letters:** equal: `d[i-1][j-1]`. Otherwise 1 + the smallest of replace `d[i-1][j-1]`, delete `d[i-1][j]`, insert `d[i][j-1]`.
3. **Base:** `d[i][0] = i`, `d[0][j] = j`.
4. **Order:** row by row.

| | "" | c | u | t |
|---|---|---|---|---|
| **""** | 0 | 1 | 2 | 3 |
| **c** | 1 | 0 | 1 | 2 |
| **a** | 2 | 1 | 1 | 2 |
| **t** | 3 | 2 | 2 | **1** |

O(mn) time. Only the previous row is needed, so memory can be O(min(m, n)).

### Common mistakes

- Wrong base row or column.
- Saying the table is O(mn) memory when only one row is needed for the cost alone.

### In testing work

Edit distance suggests the nearest match when a locator or a command is mistyped. Test empty strings and identical strings first.

### Say it in an interview

"Every cell uses only cells already filled."

## Shortest path with costs: Dijkstra

**What it is.** The cheapest route when steps have different, non-negative costs.

**How it works.** The unfinished node with the smallest cost can never get cheaper, so it is safe to finish it.

### A worked example

Start 0; neighbours B 5 and C 2. C is cheapest and final. From C, B costs 2 + 1 = 3, better than 5.

### Step by step

1. Keep tentative costs.
2. Finish the cheapest.
3. Relax its edges.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The proof needs non-negative edges | Any other route costs at least as much |

### In detail

BFS counts steps. When edges have different costs, always expand the cheapest known node, using a heap.

```ts
function cheapest(graph: Map<string, [string, number][]>, from: string, to: string): number {
  const heap = new MinHeap<[number, string]>((a, b) => a[0] - b[0]);
  const done = new Set<string>();
  heap.push([0, from]);
  while (heap.size) {
    const [cost, node] = heap.pop()!;
    if (node === to) return cost;
    if (done.has(node)) continue; // an older, more expensive entry
    done.add(node);
    for (const [next, w] of graph.get(node) ?? []) heap.push([cost + w, next]);
  }
  return -1;
}
```

It needs non-negative costs: a finished node must never get cheaper later. O(E log E) in this form.

### Common mistakes

- Using it with negative costs.
- Forgetting to skip stale heap entries.

### In testing work

Give it a graph where the direct edge is more expensive than a detour. An implementation that is really BFS fails that test.

### Say it in an interview

"A cheaper route would have to pass through an unfinished, more expensive node."

## Union-find

**What it is.** Groups that can be merged, with fast "same group?" questions.

### A worked example

Join 1-2 and 3-4: two groups. Join 2-3: the roots are linked and all four answer "same group".

### Step by step

1. Find roots.
2. Link.
3. Compress.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Invariant: same root exactly when connected by the edges seen | Correctness |

### In detail

For "are these connected?" while links are being added. Example: group failures that share an error or a machine.

```ts
class UnionFind {
  #parent = new Map<string, string>();
  find(x: string): string {
    const p = this.#parent.get(x) ?? x;
    if (p === x) return x;
    const root = this.find(p);
    this.#parent.set(x, root); // path compression
    return root;
  }
  union(a: string, b: string) { this.#parent.set(this.find(a), this.find(b)); }
}
```

With path compression plus union by size, operations are practically constant.

### Common mistakes

- Comparing parents instead of roots.
- Using it when links are also removed.

### In testing work

It groups hundreds of red tests into a few investigations when any shared signal links them. Be careful: one very common error can merge everything into one group.

### Say it in an interview

"Each union merges two groups and nothing else."

## Testing your own algorithm

**What it is.** Finding your own bug before the interviewer does: edge cases, a hand trace, and comparison with brute force on random inputs.

### A worked example

```ts
for (let run = 0; run < 1000; run++) {
  const a = randomArray(8);
  assert.deepEqual(fast(a), bruteForce(a), JSON.stringify(a));
}
```

### Step by step

1. Edge cases by hand.
2. Random small inputs against brute force.
3. Properties that must hold.
4. Large input for speed.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Small random cases find most bugs | And are easy to read |

### In detail

Compare a fast solution with a simple slow one on random small inputs:

```ts
for (let i = 0; i < 1000; i++) {
  const input = randomSmallArray();
  assert.deepEqual(fast(input), bruteForce(input), JSON.stringify(input));
}
```

Proposing this in the interview is a strong SDET signal. Small inputs matter: they find edge cases and are easy to read.

### Common mistakes

- Random inputs so large that the failure cannot be read.
- No seed printed, so the failing case cannot be repeated.
- An oracle that shares code, and bugs, with the fast version.

### In testing work

This is property-based testing. Libraries such as fast-check also **shrink** a failing input to the smallest one that still fails.

### Say it in an interview

"I would fuzz it against the simple version."

## Ladders

### Ladder: top k

- **L1.** Count, sort, take k: O(n log n).
- **L2. Better?** A min-heap of size k: O(n log k). Remove the smallest when it is too large.
- **L3. Average O(n)?** Quickselect: partition around a random pivot and continue on one side. Worst case O(n²), and no fixed order in the result.
- **L4. Endless stream, a thousand machines?** Exact counts need memory for each distinct item. Use an approximate structure (count-min sketch plus heap), merge per machine, and agree on the acceptable error with whoever uses the number.

### Ladder: LRU cache

- **L1.** Remove the least recently used item when full.
- **L2. Why two structures?** The map gives O(1) lookup; the linked list gives O(1) reorder.
- **L3. When is LRU bad?** One scan of many items pushes out the popular ones. LFU or a segmented LRU resists this.
- **L4. As a shared service?** Discuss expiry, stampedes, memory limits, consistency after writes, and what happens when the cache is down. It must be a speed-up, not a dependency that takes everything with it.

### Ladder: hash map

- **L1.** Average O(1) lookup.
- **L2. How?** Hash the key, choose a bucket, compare the keys in it.
- **L3. Worst case?** Many collisions: O(n). Resizing is O(n) once in a while, amortized O(1).
- **L4. Security?** An attacker can send colliding keys to slow the service. Engines use random seeds; also limit the input size.

## In depth: one problem, four levels of answer

| Failure | Error | Machine |
|---|---|---|
| A | timeout | runner-1 |
| B | timeout | runner-2 |
| C | setup | runner-2 |

A links to B through the error, and B links to C through the machine. If the problem asks for **connected components**, A, B, and C are one group even though A and C never directly match. Ask whether that grouping is intended. In a real triage service, shared machines and broad error categories can link otherwise unrelated failures.

*Group test failures that belong together. Two belong together if they share an error text or a machine.*

| Level | Idea | Cost | Problem |
|---|---|---|---|
| 1 | Compare each with each | n² | 100,000 failures: 10 billion comparisons |
| 2 | Map from error text to failures | n | Finds only direct matches |
| 3 | Graph: failures and properties as nodes, then search for connected parts | n | Everything must be known in advance |
| 4 | Union-find: connect each failure with its text and its machine | about n | Handles new failures at any time |

**Why is level 2 not enough?** Failure 1 has text A on machine X. Failure 2 has text B on machine X. Failure 3 has text B on machine Y. 1 and 3 share nothing, but both belong to 2. This "through others" is the signal for union-find.

**And is the result useful?** Here a staff engineer asks further. If *one* machine runs everything, *everything* is one group. A property that connects too much is worthless. So ignore values that occur in more than, say, 20% of the failures. **The algorithm was right, and the result would still be useless.** Saying this shows that you think beyond the task.

## In depth: checking an invariant step by step

**Draw the unknown interval.** Confirmed smaller values sit before `low`; unknown values lie in `[low, high)`; confirmed greater-or-equal values begin at `high`.

A **lower bound** is the first position whose value is at least the target, or the array length if all are smaller. If the middle value equals the target, set `high = mid` because an earlier match can still exist. When the unknown interval is empty, the two confirmed regions meet at the answer. Try an empty array and a target above its last value to check the sentinel.

Lower bound of 5 in `[1, 3, 5, 5, 8]`:

| low | high | mid | Value | Left of low: all < 5 | From high: all ≥ 5 |
|---|---|---|---|---|---|
| 0 | 5 | 2 | 5 | (empty) ✓ | (empty) ✓ |
| 0 | 2 | 1 | 3 | (empty) ✓ | 5 5 8 ✓ |
| 2 | 2 | - | | 1 3 ✓ | 5 5 8 ✓ |

At the end both areas touch: position 2 is the first number that is not smaller. This is not a memorized template any more, it is a proof.

## Under fire: follow-ups with spoken answers

**"Prove that your algorithm ends."**
"I need something that gets smaller with each step and can't go below zero. In binary search it's `high − low`. In a sliding window it's the number of steps that both pointers have left. In a recursion it's the size of the rest. If I can't name such a number, I might have an endless loop."

**"Your random test compares with brute force. What if both are wrong?"**
"Possible, if I misunderstood the task: then both make the same mistake. That's why I also keep two or three examples that I calculated by hand, or that come from the task itself. Random tests find coding errors, not misunderstandings."

**"NP-hard, so what do you do?"**
"First I check whether the inputs are small: with 20 items, an exact solution can still work. Otherwise an approximation whose error I know, like longest-first with 4/3. And I ask whether better is even useful. If test durations vary by 20%, a perfect plan is an illusion."

**"Which data structure would you choose if you had only one?"**
"The hash map. It turns 'search again' into 'remember', and that's the most frequent improvement in practice. The price is memory, and that the order gets lost."

## Prove it to yourself

1. Solve `maxConcurrent`, then explain why ends come before starts in the sort.
2. Give a counterexample for a greedy idea of your own.
3. Fill the edit distance table for "lock" and "clock" by hand (answer: 1).
