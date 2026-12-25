# Algorithms 7. Dynamic programming

> [!TIP]
> **Remember:** dynamic programming is brute force that takes notes.

## How to study this chapter

Dynamic programming is recursion that remembers. If the same small question is asked many times, answer it once and store it.

```mermaid
flowchart LR
  A["Recursion"]:::sys --> B["Add memory"]:::key --> C["Turn into a table"]:::sys --> D["Save space"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with four ways-to-reach values

| Target step | Last jump came from | Ways |
|---|---|---|
| 0 | Already there | 1 |
| 1 | 0 | 1 |
| 2 | 1 or 0 | 1 + 1 = 2 |
| 3 | 2 or 1 | 2 + 1 = 3 |

Suppose each jump is 1 or 2 stairs. Every route to step 3 ends with one of those jumps. The route before that jump goes to step 2 or step 1. The sets of routes are disjoint because their last jumps differ. You can add their counts.

**Dynamic programming** stores answers to smaller repeated questions. A **state** is the specific question an entry answers. Here `ways[i]` counts routes to step `i`. A **transition** combines smaller answers. A **base case** needs no smaller answer. There is one route to step 0 because taking no jumps is a valid route. Explain these meanings before writing the loop.

## From recursion to a table

**What it is.** Two ways to reuse answers. **Memoization** starts from the big question and stores results. **Tabulation** starts from the smallest and fills upwards.

```ts
const memo = new Map<number, number>();
function ways(n: number): number {          // ways to climb n steps, 1 or 2 at a time
  if (n <= 1) return 1;
  if (!memo.has(n)) memo.set(n, ways(n - 1) + ways(n - 2));
  return memo.get(n)!;
}
```

Without the memo this is exponential. With it, each `n` is computed once: O(n).

<!-- sim: coin-change -->

### Step by step

1. Write the recursion.
2. Add a memo keyed by the arguments.
3. List states in dependency order.
4. Fill a table.
5. Keep only what is still needed.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The memo key is the whole state | Or answers are wrong |
| 2 | Tables avoid stack overflow | Memo visits only reachable states |

### In detail

*Robber: no two neighboring houses.* At each house: take it (and skip the next), or skip it.

```ts
// 1. Brute force: say what the function MEANS. "Most money from house i to the end."
const best = (i: number): number => i >= n ? 0 : Math.max(best(i + 1), money[i] + best(i + 2));
```

```mermaid
flowchart TD
  A["best(0)"]:::key --> B["best(1)"]:::sys & C["best(2)"]:::bad
  B --> D["best(2) again"]:::bad & E["best(3)"]:::sys
  C --> F["best(3) again"]:::sys & G["best(4)"]:::sys
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

2. **Notes:** only n different calls exist. Store them: O(2ⁿ) becomes O(n).
3. **Table:** fill from the end to the start, no recursion.
4. **Less memory:** only the last two values are needed: O(1).

In an interview, stopping at step 2 is acceptable if you name steps 3 and 4. Correct first, then small.

### A worked example

Without a memo, `ways(5)` computes `ways(3)` twice and `ways(2)` three times. With it:

| Call | Stored | Value |
|---|---|---|
| ways(1), ways(0) | base | 1 |
| ways(2) | yes | 2 |
| ways(3) | yes | 3 |
| ways(4) | yes | 5 |
| ways(5) | yes | 8 |

### Common mistakes

- A key that leaves out part of the state.
- Testing `if (memo[n])`, which treats a stored 0 as missing. Use `has`.
- A memo shared between two different inputs.

### In testing work

The last two are ordinary caching bugs. Test a cache with a result of zero or empty, and with two different inputs one after the other.

### Say it in an interview

"I will start with memoised recursion because it follows the definition."

## The five questions

**What it is.** A checklist that builds any DP: what does a state mean, how does it follow from others, what are the base cases, in which order, where is the answer.

### A worked example

House robber on `[2, 7, 9]`: state `best[i]` = most money from the first i houses; transition `max(best[i-1], best[i-2] + value)`; base 0 and 2; order left to right; answer the last: 11.

### Step by step

1. State.
2. Transition.
3. Base.
4. Order.
5. Answer.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Write them before code | Most bugs disappear |
| 2 | The answer may not be the last cell | Check |

### In detail

| Question | Stair example |
|---|---|
| What does an entry mean? | `ways[i]` is the number of routes to step `i` |
| Which entries can I combine? | `ways[i - 1]` and `ways[i - 2]` |
| What can I fill directly? | `ways[0] = 1` and `ways[1] = 1` |
| In what order can I fill the rest? | From low to high so both previous values exist |
| Which entry do I return? | `ways[n]` |

If you cannot say what one entry means, pause before coding a table. Different states, such as “ways to reach step i” and “ways to finish starting at step i,” lead to different base cases and traversal orders. Write the meaning in one sentence, then use it to check your recurrence on a tiny input.

```mermaid
flowchart TD
  S["1. State: what must I know to decide the rest?"]:::key --> C["2. Choices at this state"]:::sys --> R["3. Recurrence"]:::sys --> B["4. Base case"]:::sys --> O["5. Order, and where the answer is"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Cost = number of states × choices per state.** Say this formula; it proves your complexity in one sentence.

If the recurrence does not work, the state is missing something. Add it: a day, a remaining amount, "am I holding a stock?".

### In code

```ts
function rob(a: number[]): number {
  let skip = 0, take = 0;                 // best two houses back, best one house back
  for (const value of a) [skip, take] = [take, Math.max(take, skip + value)];
  return take;
}
```

### Common mistakes

- A state that is vague, such as "dp is the answer so far".
- Base cases found by trial and error instead of from the meaning of the state.

### In testing work

Each question gives test cases: the base cases are your empty and one-item tests, and a small table worked by hand is your expected result.

### Say it in an interview

"Let me define the state in words first."

## The families

**What it is.** Most DP problems have one of a few shapes: a line, a grid, two strings, a bag with a limit, an interval.

**How it works.** Recognize the shape and you know what the state looks like.

### A worked example

| Family | State | Example |
|---|---|---|
| line | `dp[i]` | house robber |
| grid | `dp[r][c]` | paths through a grid |
| two strings | `dp[i][j]` | edit distance |
| knapsack | `dp[capacity]` | coin change |
| interval | `dp[l][r]` | burst balloons |

### Step by step

1. Look at the input shape.
2. Match a family.
3. Adapt its state.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Families are starting points | Verify the transition |

### In detail

| Family | State | Examples |
|---|---|---|
| Line | best up to i | Robber, climbing stairs, decode ways |
| Line, look at all before | best ending at i | Longest rising subsequence, word break |
| Grid | best at (r, c) | Paths, smallest sum |
| Two strings | first i of A, first j of B | Edit distance, common subsequence |
| Knapsack | items so far, capacity | Coins, partition |
| Interval | part i..j | Palindromes, burst balloons |
| With a mode | day, holding or not | Stock trading |
| Subset | bitmask of used ones | Traveling salesman, n ≤ 20 |
| Tree | node, taken or not | Robber on a tree |

### Common mistakes

- Forcing a problem into a family because of one word in the statement.
- Choosing a table of two dimensions when one is enough, or the reverse.

### In testing work

The two-string family is behind text diffs, which you read in every failed snapshot assertion.

### Say it in an interview

"Two strings suggests a table over both prefixes."

Then they usually push:

- **"How did you recognise it?"** Name the shape of the input and what one cell means.

## Two strings: longest common subsequence

**What it is.** The longest sequence of letters that appears in both, in order, with gaps allowed.

**How it works.** `dp[i][j]` is the answer for the first `i` and `j` letters. Equal letters add one to the diagonal; otherwise take the better of dropping one letter.

### A worked example

"ab" against "acb":

| | "" | a | c | b |
|---|---|---|---|---|
| "" | 0 | 0 | 0 | 0 |
| a | 0 | 1 | 1 | 1 |
| b | 0 | 1 | 1 | 2 |

The answer is 2: `ab`.

### Step by step

1. Make a table with an extra empty row and column.
2. Fill row by row.
3. On equal letters take diagonal plus one, else the larger neighbour.
4. Walk back to recover the letters.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | O(m·n) time | Memory can be one row if only the length is needed |
| 2 | Subsequence is not substring | Gaps allowed |

### In detail

`d[i][j]`: the answer for the first i letters of A and the first j of B.

- Equal letters: take both: `d[i-1][j-1] + 1`.
- Otherwise leave one out: `max(d[i-1][j], d[i][j-1])`.

| | "" | a | c | e |
|---|---|---|---|---|
| **""** | 0 | 0 | 0 | 0 |
| **a** | 0 | **1** | 1 | 1 |
| **b** | 0 | 1 | 1 | 1 |
| **c** | 0 | 1 | **2** | 2 |
| **d** | 0 | 1 | 2 | 2 |
| **e** | 0 | 1 | 2 | **3** |

To get the *text*, walk back from the corner: where letters were equal, you took one. `git diff` is this idea on lines, with a faster algorithm.

Draw this table in the interview. Two minutes of drawing save ten of debugging.

### In code

```ts
function lcs(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}
```

### Common mistakes

- Mixing table index `i` with string index `i − 1`.
- Creating the rows with `fill([])`, which shares one row.

### In testing work

Cases: either string empty, identical strings, nothing in common, and one inside the other. The answer can never exceed the shorter length, which is a property you can check on random input.

### Say it in an interview

"The empty row is the base case."

## Knapsack: the direction of the loop

**What it is.** Choose items with a weight limit.

### A worked example

One coin of value 2, target 4. Looping upwards, `can[2]` becomes true and then `can[4]` uses it again: the coin was used twice. Looping downwards, `can[4]` is checked before `can[2]` changes.

### Step by step

1. Loop items.
2. Loop capacity.
3. Take the better of skipping or using.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Downwards: each item once | The old value is still unused |
| 2 | Upwards: reuse allowed | The new value is read again |

### In detail

"Can some numbers sum to S?" One row `reachable[s]`.

- **Each item once:** go *downward*, so `reachable[s − n]` is still from before this item.
- **Items reusable** (coins): go *upward*, so the item can count again.

```text
item 3, S = 6, reachable {0}
downward: 6? 3 no.  3? 0 yes → {0, 3}
upward:   3? 0 yes → {0, 3}.  6? 3 yes → {0, 3, 6}     3 was used twice
```

**Count combinations or orders?** Coins outside, amounts inside: 1+2 and 2+1 count once. Amounts outside, coins inside: both count. A popular trap.

**"Pseudo-polynomial":** O(n × S) depends on the *value* of S, not on its length. With S = 10¹² it is useless. For few items, split them in halves (meet in the middle): 2^(n/2).

### In code

```ts
function canReach(items: number[], target: number): boolean {
  const can = [true, ...new Array(target).fill(false)];
  for (const v of items)
    for (let s = target; s >= v; s--) can[s] ||= can[s - v];   // downwards: each item once
  return can[target];
}
```

### Common mistakes

- The wrong direction, which passes many tests. `items = [2]`, `target = 4` catches it.
- Ignoring negative values, which this table cannot index.

### In testing work

Choosing which tests fit into a ten-minute gate, to cover the most risk, is this problem. A simple greedy pick by value per minute is often good enough, and worth saying.

### Say it in an interview

"Loop direction encodes whether an item may repeat."

## Longest rising subsequence in O(n log n)

**What it is.** The longest chain of increasing values, keeping order.

**How it works.** Keep for each length the smallest possible last value, and binary search where the next value goes.

### A worked example

For `[3, 5, 1, 2, 6]` the tails go: `[3]`, `[3,5]`, `[1,5]`, `[1,2]`, `[1,2,6]`. Length 3.

### Step by step

1. For each value, find the first tail not smaller than it.
2. Replace it, or append.
3. The length of tails is the answer.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Tails is not the subsequence itself | Common confusion |
| 2 | Use "greater than" for non-decreasing | Ask which |

### In detail

`tails[k]`: the smallest possible last value of a rising subsequence of length k + 1. A small end is easier to continue.

`10 9 2 5 3 7 101 18`:

```text
10        [10]
9         [9]            replace: smaller end
2         [2]
5         [2 5]
3         [2 3]          replace 5
7         [2 3 7]
101       [2 3 7 101]
18        [2 3 7 18]     length 4
```

`tails` is always sorted, so binary search finds the place. Attention: `tails` is **not** the subsequence itself, only its length is right. Start with the O(n²) version and offer this one.

**Nested envelopes:** sort by width rising, and for equal width by height *falling*, then do this on the heights.

### In code

```ts
function rising(a: number[]): number {
  const tails: number[] = [];
  for (const x of a) {
    let low = 0, high = tails.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (tails[mid] >= x) high = mid; else low = mid + 1;
    }
    tails[low] = x;
  }
  return tails.length;
}
```

### Common mistakes

- Returning `tails` as the subsequence.
- `>` instead of `>=`, which allows equal values.

### In testing work

Compare with the simple O(n²) version on short random arrays with many repeated values, where the two comparisons differ.

### Say it in an interview

"A smaller tail leaves more room for later values."

## Interval DP: burst balloons

**What it is.** The state is a stretch `[left, right]` of the input.

**How it works.** Choose which item is handled **last** inside it, so the two sides become independent.

### Picture it

Ask what happens last. Before the last balloon bursts, the left and right groups cannot touch each other, so they are two separate smaller problems.

### Step by step

1. Pad the ends.
2. Go by increasing length.
3. Try each item as last.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Choosing last makes sides independent | Choosing first does not |
| 2 | About O(n³) | Only for small n |

### In detail

The natural question "which one first?" leaves pieces that depend on each other. Ask instead: **which is the *last* in this part?** Then both sides are independent.

`best[l][r] = max over last k: best[l][k] + best[k][r] + v[l]·v[k]·v[r]`, with borders that stay. O(n³). Fill by growing length.

"Turn the question around: what happened last?" helps in many hard problems.

### A worked example

Balloons `[3, 1, 5]`, padded to `1 3 1 5 1`. If 5 is popped last, its neighbours at that moment are the padding: `1 × 5 × 1 = 5`, plus the best for `3 1` on its left, worked out separately.

### Common mistakes

- Looping by left index instead of by length, so smaller stretches are not ready.
- Forgetting the padding.

### In testing work

It is rare in interviews for test roles. The useful habit is the question "what happens last?", which also helps to design teardown: what must still exist when the final step runs.

### Say it in an interview

"I ask which balloon bursts last in this stretch."

## DP as a state machine: stocks with a pause

**What it is.** Each day you are in one of a few states, such as holding, sold, resting.

**How it works.** Draw the allowed moves between states; each arrow is one line of the update.

### A worked example

```mermaid
stateDiagram-v2
  Free --> Holding: buy
  Holding --> Sold: sell
  Sold --> Free: wait one day
  Holding --> Holding: keep
  Free --> Free: skip
```

### Step by step

1. Draw states.
2. Draw moves.
3. Write one update per state.
4. Read the valid end states.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Update from yesterday's values | Keep copies |

### In detail

```mermaid
stateDiagram-v2
  [*] --> Free
  Free --> Holding: buy
  Holding --> Holding: wait
  Holding --> Pause: sell
  Pause --> Free: next day
  Free --> Free: wait
```

Each arrow becomes one term:

- `holding = max(holding, free − price)`
- `pause = holding(yesterday) + price`
- `free = max(free, pause(yesterday))`

Draw the states and the code writes itself. This works for all stock variants: with a fee, with at most k trades.

### In code

```ts
function profit(prices: number[]): number {
  let free = 0, holding = -Infinity, sold = -Infinity;
  for (const p of prices)
    [free, holding, sold] = [Math.max(free, sold), Math.max(holding, free - p), holding + p];
  return Math.max(free, sold);
}
```

The array on the right is built from yesterday's values before any of them changes.

### Common mistakes

- Updating one variable and then using the new value for the next.
- Ending in the holding state.

### In testing work

State machines are directly testable: one test per arrow, plus one for each move that must be impossible, such as buying during the pause.

### Say it in an interview

"Holding, just sold and free are enough to describe any day."

## Basics you must be able to explain

**What it is.** The two conditions for DP: overlapping subproblems, and a best answer built from best answers of parts.

### Picture it

Writing down answers on a notepad so you never work the same sum twice.

### Step by step

1. Overlapping subproblems.
2. Optimal substructure.
3. An example.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Both are needed | Otherwise another method |

### In detail

**Two conditions.** *Overlapping subproblems:* the same question comes up again and again, so notes are worth it. *Optimal substructure:* the best total solution consists of the best partial solutions. The second can fail. The *longest* simple path from A to C through B is not the longest A-B plus the longest B-C, because both might use the same node.

**Top-down or bottom-up?**

| | Memoization (recursion + notes) | Table (loops) |
|---|---|---|
| Finding it | Easier: write the recursion, add a cache | You must know the order |
| Calculates | Only states that are needed | All |
| Risk | Stack too deep | Wrong order of the loops |
| Saving memory | Hardly possible | Keep only the last row |

In the interview: find it top-down, and *offer* bottom-up.

### Common mistakes

- Saying "DP" without being able to name a repeated subproblem.
- Using it where greedy or a plain loop is enough.

### In testing work

Say the state and the transition before code, and check the first three cells by hand. That is your expected value, decided before running anything.

### Say it in an interview

"Without repeated subproblems memory gains nothing."

## In depth: the entire way, on coin change

| Last coin for amount 6 | Remaining amount | Total coins in the best case |
|---|---|---|
| 1 | 5 | 1 + 2 = 3 |
| 3 | 3 | 1 + 1 = 2 |
| 4 | 2 | 1 + 2 = 3 |

A **subproblem** here is the fewest coins for a smaller amount. If the final coin is 3, you only need the best answer for the remaining 3. Reusing these answers avoids recalculating the same remainder. Start with `best[0] = 0`; use infinity for unreachable amounts. Try coins 3 and 4 for amount 2 to check that impossible cases stay unreachable.

*Coins 1, 3, 4. Fewest coins for 6?*

**1. Try it out.** The last coin is 1, 3 or 4. Then 5, 3 or 2 remain. If I knew the best for those, I would be finished: `best(6) = 1 + min(best(5), best(3), best(2))`.

**2. Recursion, straight from this sentence:**

```ts
function fewestSlow(coins: number[], amount: number): number {
  if (amount === 0) return 0;
  let best = Infinity;
  for (const c of coins) if (c <= amount) best = Math.min(best, 1 + fewestSlow(coins, amount - c));
  return best;
}
```

**3. What is repeated?** `best(2)` is needed by `best(6)`, `best(5)` and `best(3)`. Only 7 different questions exist (0 to 6).

**4. Table:**

```ts
function fewest(coins: number[], amount: number): number {
  const best = new Array(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++)
    for (const c of coins) if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
  return best[amount] === Infinity ? -1 : best[amount];
}
```

| a | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| best | 0 | 1 | 2 | 1 | 1 | 2 | **2** |
| last coin | | 1 | 1 | 3 | 4 | 1 | 3 |

**5. Which coins?** Remember the last coin per amount (third row) and walk back: 6 → 3 → 0, so 3 + 3. "Now also give me the solution itself" is the most frequent follow-up in all of DP. The answer is always the same: *store the decision, walk backward.*

**6. Why `Infinity`?** It means "not possible", and 1 + Infinity is still impossible. With −1 or 0 as a marker, the minimum would be wrong.

## In depth: edit distance with the way back

| From target cell for `cat → cut` | Meaning |
|---|---|
| Move diagonally past `t / t` | Keep t |
| Move diagonally past `a / u` | Replace a with u |
| Move diagonally past `c / c` | Keep c |

**Edit distance** counts the fewest insertions, deletions, and replacements. A value in the table answers for two prefixes. To reconstruct one solution, choose a predecessor whose cost plus the stated operation cost equals the current value. The path is discovered backward, so reverse the collected edits. Ties can lead to several equally short scripts.

"cat" → "cut", see the table in `deep-02`. Each cell asks: what happened to the last letters?

| Movement in the table | Meaning |
|---|---|
| Diagonal, letters equal | Keep, costs 0 |
| Diagonal, letters different | Replace, costs 1 |
| From above | Delete a letter of A, costs 1 |
| From the left | Insert a letter of B, costs 1 |

If you walk back from the corner, you get the *list of changes*. This is how a test report can show "expected `Order saved`, received `Order save`" with the difference marked.

**Only one row?** For the number, yes. For the path you need the whole table (or a cleverer method by Hirschberg). So saving memory and showing the way are in conflict. Naming this before they ask is a good moment.

## Under fire: follow-ups with spoken answers

**"How did you know that this is DP?"**
"The question asks for a minimum over choices, and each choice leaves a smaller version of the same question. And when I drew the calls, the same ones came up again. If they hadn't, a normal recursion would do."

**"Can you explain your recurrence without code?"**
"`best[a]` is the fewest coins for exactly the amount a. Whatever the best solution is, it has a last coin. If I take it away, the rest must be the best solution for the smaller amount, otherwise I could improve the whole. I don't know which coin was last, so I try them all."

**"What is the complexity, and why?"**
"Number of states times work per state. There are `amount` states, and I try each coin: amount × coins. Memory is one number per state. Note that this depends on the *value* of the amount: with a trillion it's not usable, even with only three coins."

**"Reduce the memory."**
"Which old values does a new one need? For edit distance only the row above and the value to the left. So two rows are enough. For coins, I have to look back as far as the largest coin, so a ring of that size would do."

**"I'm not sure your loop order is right."**
"Let me check: when I calculate a cell, are all the cells it needs finished? Here it needs above, left, and diagonal. Row by row from the left: yes."

## Is it really dynamic programming?

- **Greedy is enough** when a local choice can be proved safe (jump game, meetings).
- **Graph search** when states can go in circles: DP needs an order without cycles.
- **Binary search on the answer** for "smallest maximum".
- **No overlap** between subproblems: simply divide and conquer.

## Ladder: coin change

- **L1. Fewest coins?** `best[a] = 1 + min(best[a − coin])`. O(amount × coins).
- **L2. Why not greedy?** [1, 3, 4] for 6.
- **L3. Number of ways?** Coins outside. Start with `ways[0] = 1`: there is one way to pay nothing.
- **L4. Limited coins, and millions of requests?** Limited: treat each coin as an item, or in groups of powers of two. Many requests with the same coins: one table up to the largest amount answers all in O(1). Real currencies are designed so that greedy works, so check for it once, and then use greedy.

## Practice

**Here** (`practice/exercises/08-choices.ts`, plus coinChange): robHouses, uniquePaths, wordBreak, longestIncreasing, canPartition, longestPalindrome, editDistance, longestCommon.

**More:** Climbing Stairs · Decode Ways · House Robber II · Minimum Path Sum · Coin Change II · Target Sum · Maximum Product Subarray · Best Time to Buy and Sell Stock with Cooldown · Interleaving String · Russian Doll Envelopes · Burst Balloons · Regular Expression Matching · Partition to K Equal Sum Subsets
