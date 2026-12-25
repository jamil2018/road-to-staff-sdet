# Algorithms 8. Backtracking, greedy, bits, and mixed practice

> [!TIP]
> **Remember:** backtracking = choose, explore, undo. Greedy = choose and never look back, but only with a proof.

## How to study this chapter

Three different ways to make choices.

| Way | Idea | Cost |
|---|---|---|
| Backtracking | try every choice, undo, try the next | exponential |
| Greedy | take the best-looking choice and never look back | cheap, must be proven |
| Bits | store yes/no choices inside one number | very compact |

## Start with three kinds of decisions

| Situation | Method | Reason |
|---|---|---|
| Try device and browser combinations under a constraint | Backtracking | Keep a partial choice, explore it, then undo it |
| Fit the most non-overlapping meetings on one calendar | Greedy | Picking the earliest finish leaves room and can be proved safe |
| Track which of four features are enabled | Bit mask | One bit per feature can represent on or off |

**Backtracking** tries a path, stops if it cannot lead to a solution, and returns to try another choice. For devices `[phone, tablet]` and browsers `[A, B]`, try phone with A, then remove A before trying phone with B. If phone with A is disallowed, discard that branch.

**Greedy** commits to one choice at a time. A plausible local choice needs a proof that it can be part of a best overall answer. For **bits**, read `0101` from the right starting at position zero. Positions 0 and 2 are on. A mask such as `0100` checks position 2 without touching the other positions.

## Backtracking

**What it is.** Exploring a tree of decisions depth first.

```ts
function subsets(items: number[], i = 0, chosen: number[] = [], out: number[][] = []) {
  if (i === items.length) { out.push([...chosen]); return out; }  // copy!
  chosen.push(items[i]); subsets(items, i + 1, chosen, out);      // take it
  chosen.pop();          subsets(items, i + 1, chosen, out);      // skip it
  return out;
}
```

### Step by step

1. Choose.
2. Check.
3. Recurse.
4. Undo.
5. Save copies of complete answers.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Output size bounds the cost | Say it |
| 2 | Prune before recursing | Cheaper |

### In detail

```mermaid
flowchart TD
  R["[ ]"]:::sys --> A["[1]"]:::sys & B["[2]"]:::sys & C["[3]"]:::sys
  A --> D["[1,2]"]:::sys & E["[1,3]"]:::sys
  B --> F["[2,3]"]:::sys
  D --> G["[1,2,3]"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

*All subsets of 1, 2, 3: each box is a result.*

```ts
function walk(from: number) {
  if (complete()) { out.push([...pick]); return; }  // copy!
  for (let i = from; i < n; i++) {
    if (!allowed(i)) continue;                      // prune
    pick.push(a[i]);                                // choose
    walk(i + 1);                                    // explore
    pick.pop();                                     // undo
  }
}
```

One template, four variants:

| Problem | Change |
|---|---|
| Subsets | Record at each step, not only at the end |
| Combinations with reuse | `walk(i)` instead of `walk(i + 1)` |
| Permutations | Always from 0, with a `used` array |
| Input with duplicates | Sort, then skip: `i > from && a[i] === a[i-1]` |

**Why does this skip work?** On the *same level*, the same value would start the same tree again. Going *deeper*, the same value is allowed.

**Pruning decides the speed.** Sort so that you can stop early. Choose the most restricted place first (Sudoku: the cell with the fewest options). Check conflicts in O(1) with sets.

**Queens:** one per row. Column `c`, falling diagonal `r − c`, rising diagonal `r + c`. Three sets instead of scanning the board.

**Cost:** subsets 2ⁿ × n, permutations n! × n, parentheses: Catalan number, about 4ⁿ / n^1.5. If only the *count* is asked, think of dynamic programming first.

### A worked example

Subsets of `[1, 2]`:

| chosen | Action |
|---|---|
| `[1]` | took 1 |
| `[1, 2]` | took 2, record |
| `[1]` | undo 2, skip it, record |
| `[]` | undo 1 |
| `[2]` | took 2, record |
| `[]` | skip 2, record |

### Common mistakes

- Saving `chosen` itself instead of a copy, so every result ends empty.
- Forgetting to undo.

### In testing work

It generates all combinations of options. With many options that explodes, so test pairs of values instead of every combination (pairwise testing).

### Say it in an interview

"I will draw the first two levels of the decision tree."

Then they usually push:

- **"Can you cut work?"** Stop a branch as soon as it cannot succeed, for example when the sum already passes the target.

## Greedy

**What it is.** At each step take what looks best now.

**How it works.** It is right only if that choice never blocks a better total. Coins 1, 3, 4 making 6: greedy gives 4+1+1, the best is 3+3.

### A worked example

Meetings `[1,4] [2,3] [3,5]`: take the one that *ends* first, `[2,3]`, then `[3,5]`: two meetings. Taking the earliest start would give only `[1,4]`.

### Step by step

1. Propose a rule.
2. Hunt for a counterexample.
3. Argue by exchange.
4. Implement, usually after sorting.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Plausible is not proven | Test small cases |
| 2 | If it fails, consider DP | The usual fallback |

### In detail

| Problem | Safe choice | Why it is safe |
|---|---|---|
| Most meetings without overlap | Ends first | Swapping it in never causes a new overlap |
| Fewest jumps | Reach as far as possible | Same as BFS by levels |
| Gas station circle | Start after the point of the lowest total | A failed start excludes all stations up to the failure |
| Partition labels | End = last occurrence of each letter seen | The part cannot end earlier |
| Candy by rating | Left pass, then right pass | Each side has its own rule; take the maximum |

**Fewest jumps**, `2 3 1 1 4`: from 0 you reach 1-2. From these the farthest is 4. So 2 jumps. `end` closes the current jump, `far` prepares the next one.

In the interview: say the greedy idea, *try to break it* with a small case, then give the exchange argument in one or two sentences. If you find a counterexample, you have saved yourself; say that too.

### In code

```ts
function mostMeetings(m: [number, number][]): number {
  let count = 0, free = -Infinity;
  for (const [start, end] of [...m].sort((a, b) => a[1] - b[1]))
    if (start >= free) { count++; free = end; }
  return count;
}
```

### Common mistakes

- Sorting by start or by length without testing the rule.
- Not asking whether meetings that touch count as overlapping.

### In testing work

The touching case (`[1,2]` and `[2,3]`) is a boundary test. A brute force over all subsets of a small list is a good judge of any greedy rule.

### Say it in an interview

"For meeting selection, taking the earliest end leaves the most room."

## Bits

**What it is.** A number is stored as a row of 0s and 1s. You can read and set each position.

| Operation | Code | Example |
|---|---|---|
| is bit `i` on? | `(x >> i) & 1` | 5 is `101`, bit 2 is 1 |
| turn it on | `x \| (1 << i)` | |
| remove lowest 1 | `x & (x - 1)` | `110` becomes `100` |
| same pairs cancel | `a ^ a === 0` | find the single number |

### Step by step

1. Number the positions.
2. Build a mask with shift.
3. Test, set or clear.
4. Iterate subsets from 0 to 2^n − 1.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | 32-bit limit | `1 << 31` is negative |
| 2 | Parenthesise | Bit operators bind weakly |

### In detail

| Operation | Effect |
|---|---|
| `x & 1` | Odd? |
| `x & (x - 1)` | Removes the lowest set bit |
| `x & -x` | Only the lowest set bit |
| `x ^ x` | 0: pairs vanish |
| `1 << k` | Mask for item k |
| `mask & (1 << k)` | Is k in the set? |

- **One number without a partner:** XOR all.
- **Two of them:** XOR gives a ^ b. Take one set bit: here they differ. Split all numbers by this bit and XOR each group.
- **Power of two:** `x > 0 && (x & (x - 1)) === 0`.
- **All subsets:** count from 0 to 2ⁿ − 1.

In JavaScript, bit operations use **signed 32-bit** numbers: `1 << 31` is negative. Use `>>> 0` for unsigned, or `BigInt`.

### A worked example

Permissions read = 1, write = 2, run = 4. A user with 5 (`101`) can read and run. `5 & 2` is 0, so no write. `5 | 2` gives 7.

### Common mistakes

- `x & mask == 0` compares first, because `==` binds tighter. Write `(x & mask) === 0`.
- Using bit tricks where a `Set` is clearer and fast enough.

### In testing work

Feature flags and permissions packed into one number need tests for each bit alone, all off, all on, and that changing one leaves the others.

### Say it in an interview

"A mask of n bits can represent which of n items are used."

## Mathematics that comes up

**What it is.** Small tools: remainder, greatest common divisor, primes, counting choices.

### A worked example

`gcd(48, 18)` → `gcd(18, 12)` → `gcd(12, 6)` → `gcd(6, 0)` = 6.

### Step by step

1. Recognise the tool.
2. State the formula.
3. Watch overflow and negatives.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | `%` keeps the sign in JavaScript | Add the modulus |
| 2 | Check divisors only up to the square root | Primality |

### In detail

```ts
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
```

- **Fast power:** square and halve: O(log n).
- **Primes up to n:** sieve; cross out multiples from p². O(n log log n).
- **Modulo with negatives:** in JavaScript `-1 % 5` is −1. Use `((x % m) + m) % m`.
- **Shuffle fairly (Fisher-Yates):** for i from the end, swap with a random j in 0..i. Sorting by random numbers in the comparison is *not* fair.
- **Random line of an endless stream (reservoir):** replace the kept one with the i-th with probability 1/i. In the end each has 1/n.
- **Overflow:** JavaScript has none for small integers, but loses exactness above 2⁵³. In Java or C++, `(low + high) / 2` can overflow. Mention it.

### Common mistakes

- Multiplying large numbers before taking the remainder and losing exactness.
- A negative remainder: `-1 % 5` is `-1` in JavaScript.

### In testing work

Money in floating point is the classic bug: `0.1 + 0.2 !== 0.3`. Store cents as whole numbers, and test rounding at half a cent.

### Say it in an interview

"gcd(a, b) equals gcd(b, a mod b) until b is zero."

## In depth: combination sum, with every call visible

| Choice so far | Remaining total | Next decision |
|---|---|---|
| Empty | 5 | Try 2, then 3, then 5 |
| 2 | 3 | An additional 3 completes the sum |
| 3 | 2 | Restrict later choices to 3 or larger so you skip reversing `[2, 3]` |
| 5 | 0 | Record a copy of the current choices |

**Backtracking** edits a temporary list, explores that choice, and undoes it afterward. Reusing the same index allows repeats. Keeping indexes from decreasing gives each combination a canonical order. The early “too large” stop assumes sorted positive numbers; state that input rule before using it.

*Numbers 2, 3, 5. All combinations that give 5. Numbers may be repeated.*

```ts
function combinationSum(nums: number[], target: number): number[][] {
  const sorted = [...nums].sort((a, b) => a - b);
  const out: number[][] = [];
  const pick: number[] = [];
  const walk = (from: number, rest: number) => {
    if (rest === 0) { out.push([...pick]); return; }
    for (let i = from; i < sorted.length && sorted[i] <= rest; i++) {   // sorted: stop early
      pick.push(sorted[i]);
      walk(i, rest - sorted[i]);          // i, not i + 1: the same number again is allowed
      pick.pop();
    }
  };
  walk(0, target);
  return out;
}
```

```text
rest 5  []
├─ 2 → rest 3  [2]
│      ├─ 2 → rest 1  [2,2]    2 > 1: stop
│      └─ 3 → rest 0  [2,3]    FOUND
├─ 3 → rest 2  [3]             3 > 2: stop   (2 is not tried again: from = 1)
└─ 5 → rest 0  [5]             FOUND
```

**Why does `from` prevent duplicates?** It enforces an order: after a 3, no 2 may follow. So `[2,3]` occurs, `[3,2]` does not.

**Why must you copy?** `pick` is *one* array that is changed all the time. Without `[...pick]`, `out` contains the same array several times, and in the end it is empty. The most common mistake of the whole chapter.

**A condition for this code:** all numbers must be positive. With 0 it would never stop. Ask about it.

## In depth: how to prove greedy, and how to break it

**Try a swap.** In any optimal schedule, replace its first meeting with the feasible meeting that ends earliest. The remaining meetings can still start when planned.

An **exchange argument** shows that one greedy choice can be part of an optimal answer. After the swap, apply the same reasoning to the remaining free time. State the objective and assumptions: maximize the number of non-overlapping meetings of equal value on one calendar. If meetings carry different values, preserving the number of meetings no longer proves the result you want.

*Most meetings in one room.* Three ideas that all sound sensible:

| Idea | Counterexample | |
|---|---|---|
| Take the shortest first | `[1,5] [4,7] [6,10]`: the shortest blocks both others. 1 instead of 2 | wrong |
| Take the one that starts first | `[1,10] [2,3] [4,5]`: the long one blocks two. 1 instead of 2 | wrong |
| Take the one that **ends** first | No counterexample found, so prove it | right |

**The proof in four sentences:** "Take any best plan. Its first meeting ends at some time, and my greedy choice ends no later. So I can swap the first one for mine, without a new overlap. The number stays the same, and for the remaining time the same argument applies."

**In the interview:** try three nasty cases first (one long one, two overlapping, equal ends). Only then say "I believe that greedy works, because…". Somebody who destroys their own idea makes a better impression than somebody who is lucky.

## In depth: bits, with real digits

| Operation on flags `011` | Result |
|---|---|
| Check bit `010` with AND | `010`, so the flag is on |
| Turn on `100` with OR | `111` |
| Turn off `010` using an inverted mask and AND | `001` |

A **bit mask** selects a set of bit positions. AND keeps positions present in both operands, and OR turns on positions present in either. Line up fixed-width binary digits before translating to JavaScript. Number-based bitwise operations use 32-bit integer representations, so explicitly choose wider data when your flags exceed that range.

```text
x         = 12  = 1100
x - 1     = 11  = 1011      the lowest 1 becomes 0, everything behind it 1
x & (x-1) =  8  = 1000      the lowest 1 is gone

count the ones: repeat this until 0. For 12: 1100 → 1000 → 0000, so 2 rounds
```

**Permissions as bits,** a practical use: read = 1, write = 2, delete = 4. A role `0b011` may read and write. Check: `(role & WRITE) !== 0`. Add: `role | DELETE`. Remove: `role & ~WRITE`. This is exactly what `chmod 750` does.

**Why does XOR find the single one?** Order does not matter, and equal values cancel: 4 ^ 1 ^ 2 ^ 1 ^ 2 = 4 ^ (1^1) ^ (2^2) = 4 ^ 0 ^ 0 = 4.

## Under fire: follow-ups with spoken answers

**"Your backtracking is exponential. Can this be better?"**
"If I have to *list* all solutions, no: there can be exponentially many, and writing them down already costs that. If you only need the number or the best one, then dynamic programming may work. Which one is it?"

**"How much does pruning really save?"**
"In the worst case nothing, in practice very much. For eight queens, one per row gives 8⁸, about 16.8 million arrangements. With checks for columns and diagonals, only some thousand positions are visited. But I'd still name the worst case as the complexity."

**"How do you know that greedy is right?"**
"I first tried to break it. Then the exchange argument: any best solution can be changed step by step into mine, without getting worse. If I couldn't show this, I'd use dynamic programming and be safe."

**"What does this function return for an empty input?"**
"For subsets: one result, the empty subset, not zero results. For combinations with target 0: also the empty one. That sounds like a detail, but it's the base case of the recursion, and if it's wrong, everything is."

**"Write a fair shuffle and prove that it's fair."**
"From the end: for position i, choose a random j from 0 to i, inclusive, and swap. The last position gets each card with 1/n. The one before gets each of the rest with 1/(n−1), and so on: n! equally likely orders. If I chose j from *all* n positions each time, there would be nⁿ paths for n! orders, and this doesn't divide evenly for n > 2. So some orders would be more likely. I'd test it with 60,000 shuffles of three cards: each of the 6 orders should occur about 10,000 times."

## Concurrency questions for JavaScript

**What it is.** Problems about many asynchronous jobs: limit how many run, retry, order results.

**How it works.** Re-read the event loop section in chapter 2 first; these are its rules applied.

### A worked example

```ts
async function mapLimit<T, R>(items: T[], k: number, fn: (x: T) => Promise<R>) {
  const out: R[] = [];
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;            // no await between check and take
      out[i] = await fn(items[i]); // result keeps its place
    }
  }
  await Promise.all(Array.from({ length: k }, worker));
  return out;
}
```

### Step by step

1. Define the limit and the result order.
2. Start up to the limit.
3. When one finishes, start the next.
4. Decide what a failure does.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Keep results by index | Order preserved |
| 2 | Release the slot in `finally` | Or it leaks |

### In detail

Some companies replace a problem with one of these. You have practiced most of them:

`promiseAll`, `mapLimit`, `retry`, `debounce`, `EventBus`, `TokenBucket`, `Mutex`. Others: throttle, memoize with expiry, async queue with priorities, flatten a nested array, `Promise.any`, a virtual DOM difference.

### Common mistakes

- `await` inside a loop, which runs one at a time.
- `items.map(fn)` with no limit, which starts everything at once.
- One failure rejecting early while other work carries on unnoticed.

### In testing work

This is how you create test data fast without flooding the server. Test that no more than `k` run at once, that order is kept, and what happens on a failure.

### Say it in an interview

"I will run k workers that each take the next index until none are left."

## Mixed practice: name the pattern

Cover the right column. This trains recognition, which is the actual bottleneck.

| Problem in one line | Pattern |
|---|---|
| Fewest servers so that no job waits | Sweep line, or heap of end times |
| Longest part with at most 2 kinds of fruit | Sliding window |
| Smallest ship that delivers in d days | Binary search on the answer |
| Which commit introduced the failure | Binary search |
| Can all services start, given dependencies | Topological sort |
| Number of parts with sum divisible by k | Prefix sum modulo k + map |
| Suggest words while typing | Trie |
| Cheapest route with at most k stops | Bellman-Ford by rounds |
| Next larger element | Monotonic stack |
| Ways to make change | DP, knapsack |
| Merge accounts of the same person | Union-find |
| Minimum brackets to remove | Stack, or counting |
| All valid IP addresses from digits | Backtracking |
| Two words: fewest edits | DP on two strings |
| Median of the last k values | Two heaps with lazy deletion |
| Do two rectangles overlap | Condition on each axis |
| Knight's fewest moves | BFS |
| Biggest square of 1s | Grid DP: 1 + min of three neighbors |
| Duplicate in 1..n without extra memory | Floyd's cycle |
| Balance tests over machines | Greedy with a heap |

## Final test: the simulation

Ask an agent for **mock F** in `exams/mock-interviews.md`: two unseen problems in 45 minutes, plain editor, speaking all the time. Do several, on different days. Do the last ones in a document without syntax highlighting, and without running the code.

## Practice

**Here** (`practice/exercises/08-choices.ts`): singleNumber, permutations, generateParens, combinationSum, minJumps, countQueens.

**More:** Subsets II · Permutations II · Palindrome Partitioning · Sudoku Solver · Restore IP Addresses · Gas Station · Partition Labels · Candy · Non-overlapping Intervals · Counting Bits · Single Number III · Pow(x, n) · Random Pick with Weight · Minimum Remove to Make Valid Parentheses
