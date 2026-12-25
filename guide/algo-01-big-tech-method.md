# Algorithms 1. The big tech coding round, and a method that holds under stress

> [!TIP]
> **Remember:** you are not graded on knowing the answer. You are graded on how you get there.

Read chapter 3 first. It has the pattern map. This track goes deeper, one family at a time.

## How to study this chapter

This chapter is the method that every later algorithm chapter uses: understand the round, estimate, choose, code, test.

```mermaid
flowchart LR
  A["The round"]:::sys --> B["Input size"]:::key --> C["Complexity"]:::key --> D["Recursion"]:::sys --> E["When stuck"]:::sys --> F["Test it"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with a 30-second trace

| Step | What you say for “find a repeated test ID” |
|---|---|
| Clarify | “Should I return the first repeated ID I encounter, or every repeated ID?” |
| Show a simple solution | “On each ID, scan the earlier IDs to see whether it appeared.” |
| Identify repeated work | “Each scan rereads IDs I already examined.” |
| Improve | “Keep seen IDs in a set and look up each new ID.” |
| Test the rule | “With `[A, B, A, B]`, the second A is the first repeat.” |

**Brute force** is the direct method you can explain before optimizing. An **invariant** is a statement that stays true at an agreed point in each step. Before reading the next ID, the set contains exactly the IDs already visited. That is why a lookup gives the right answer. Explain this rule before coding. Then test empty input, all distinct IDs, and a duplicate close to the end.

## What the round looks like

**What it is.** An **algorithm** is a clear list of steps that solves a problem. The round asks you to find one, explain it and code it while someone watches.

**How it works.** One or two problems in about 45 minutes. They score how you understand, plan, code, test and talk.

### Picture it

It is pair programming with a silent partner. They learn how you would be to work with, not only whether you know a trick.

### Step by step

1. Read and restate the problem.
2. Clarify input, output and limits.
3. Agree an approach and its cost.
4. Code while explaining.
5. Test by hand and discuss improvements.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Communication is scored | Silence loses points |
| 2 | Hints are normal | Use them openly |
| 3 | A correct plan comes before code | Rework is expensive |

### In detail

Companies differ and change their format, so ask your recruiter. Typical: 45 to 60 minutes, one or two medium problems or one hard, often in a plain editor without running code. For SDET roles some rounds add "now test it" or a practical task.

```mermaid
flowchart TD
  C["Clarify + example"]:::key --> B["Brute force, with its cost"]:::sys --> I["Better idea, agreed aloud"]:::key --> W["Write clean code"]:::sys --> T["Trace by hand, edge cases"]:::good --> F["Follow-up: bigger, streaming, parallel"]:::key
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Graded | Weak | Strong |
|---|---|---|
| Problem solving | Jumps to a memorized solution | Derives it, compares options |
| Coding | One long function, fixes by guessing | Small steps, correct first time |
| Testing | "Looks fine" | Finds own bug with a chosen case |
| Communication | Silent, or talks without saying anything | You always know what comes next |

**If you know the problem already, say so.** Pretending is easy to notice.

### Say it in an interview

"Let me restate it to be sure, then ask about the input size."

## Let the input size choose for you

**What it is.** The limits in the problem tell you how slow a solution may be.

**How it works.** A computer does very roughly 10⁷ to 10⁸ simple JavaScript steps per second. Put `n` into each cost and see which fits.

| n up to | Affordable |
|---|---|
| 20 | O(2ⁿ) |
| 1,000 | O(n²) |
| 100,000 | O(n log n) |
| 10,000,000 | O(n) |

### A worked example

"Find two numbers with sum k, n up to 100,000." All pairs: about 5 × 10⁹ comparisons, far too slow. So the target is O(n) or O(n log n): a map, or sort and two pointers.

### Step by step

1. Ask for the largest `n`.
2. Look up which cost fits.
3. Think of patterns with that cost.
4. Check memory too.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Small n invites brute force or bitmasks | The limit is a hint |
| 2 | n of 10^5 rules out all pairs | Aim for n log n |

### In detail

| n up to | Affordable | Typical idea |
|---|---|---|
| 12 | n! | Permutations |
| 20-25 | 2ⁿ | Subsets, bitmask |
| 500 | n³ | Interval DP |
| 5,000 | n² | Pairs, 2D DP |
| 1,000,000 | n log n | Sort, heap, binary search |
| 100,000,000 | n | One pass, two pointers |
| Larger | log n or 1 | Binary search, formula |

Roughly 10⁸ simple steps take about a second. So ask "how large can n be?" It is a hint you are allowed to request.

### Say it in an interview

"With n up to 100,000, a quadratic solution is about 10 billion steps, so I need n log n or better."

## Complexity you must be able to derive

**What it is.** Time and memory cost, worked out from the code instead of remembered.

**How it works.** Ask how often each line runs. A loop that halves runs log n times. A recursion costs the number of calls times the work in each.

### A worked example

```ts
for (let i = 1; i < n; i *= 2)     // runs log n times
  for (let j = 0; j < n; j++) {}   // n times each
```

Total O(n log n). The outer loop doubles, so it is not n times.

### Step by step

1. Count loops and recursion calls.
2. Multiply by work inside, including built-ins.
3. For recursion, count nodes in the call tree.
4. State time and extra space.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Recursion uses stack space | Depth counts as memory |
| 2 | `slice` and spread copy | O(n) each time |

### In detail

- **Nested loops that do not reset** (sliding window, monotonic stack): count how often each *element* is touched, not how the loops look. Usually O(n).
- **Halving:** O(log n).
- **Divide in two, linear merge:** T(n) = 2T(n/2) + n = O(n log n). There are log n levels with n work each.
- **Divide in two, constant merge:** O(n). Example: visiting a tree.
- **Backtracking:** number of leaves × work per leaf.
- **Memoized recursion:** number of states × work per state.
- **Space** includes the recursion depth: O(h) for a tree. That is O(n) for a tree shaped like a list.

### Say it in an interview

"There are 2^n subsets and copying each costs n, so O(n·2^n)."

## Recursion you can trust

**What it is.** A function that solves a problem by calling itself on a smaller one.

**How it works.** Three parts: a **base case** that stops, a step that makes the problem smaller, and a way to combine the answer.

```ts
function sum(list: number[], i = 0): number {
  if (i === list.length) return 0;       // base case
  return list[i] + sum(list, i + 1);     // smaller problem, then combine
}
```

<!-- sim: recursion-stack -->

### Step by step

1. Say what the function returns for any input.
2. Write the base case.
3. Assume the smaller call is correct.
4. Combine.
5. Check that the input really shrinks.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | No base case, no end | Stack overflow |
| 2 | Do not trace every level in your head | Trust the definition |

### In detail

Do not trace every call. Think like this:

1. **Meaning:** "`depth(node)` returns the depth of this subtree."
2. **Base:** an empty tree has depth 0.
3. **Trust:** assume it works for the children.
4. **Combine:** 1 + the larger of both.

If you cannot write sentence 1, the code will not work.

### Say it in an interview

"`height(node)` returns the height of this subtree: zero if empty, otherwise one plus the taller child."

## When you are stuck

**What it is.** A fixed list of moves for when no idea comes.

**How it works.** Solve a tiny case by hand, write the simple solution, find the repeated work, and ask which structure removes it.

### A worked example

"Longest stretch with sum k." Stuck? By hand on `[1, -1, 5]` with k = 5 you notice you keep adding the same numbers again. Repeated sums suggest prefix sums, and "have I seen this sum?" suggests a map.

### Step by step

1. Solve a tiny case by hand.
2. Write the brute force.
3. Find repeated work.
4. Try: sort, map, two pointers, stack, heap, DP.
5. Say what you are trying.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Think aloud | A hint can only follow your thought |
| 2 | A partial solution is worth points | Keep going |

### In detail

```mermaid
flowchart TD
  S["Stuck"]:::bad --> A["Solve a tiny case by hand. What did your brain do?"]:::key
  A --> B["What do I compute twice?"]:::key
  B --> C["Would sorting help? A map? Going backwards?"]:::key
  C --> D["Drop one condition, solve the easier problem"]:::key
  D --> E["Say what you have, ask a precise question"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
```

A precise question: "I have O(n²), and the repeated work is finding the maximum of the window. I'm looking for a structure that keeps it. Am I on the right track?"

### Say it in an interview

"I am stuck on doing this without the inner loop. What I am recomputing is the sum, so maybe prefix sums."

## Sentences that keep you in control

**What it is.** Ready phrases that keep the interviewer informed while you think.

### A worked example

| Moment | Say |
|---|---|
| Thinking | "Give me half a minute to try a small case." |
| Unsure | "I'm assuming values fit in a normal number. Is that right?" |
| Bug found | "I see it: the last item is skipped. Fixing the bound." |

### Step by step

1. Announce the step you are on.
2. Check agreement before coding.
3. Name an assumption when you make it.
4. Summarise at the end.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Short, honest sentences | Not a running monologue |

### In detail

- "Let me restate it, to be sure that I have it right."
- "The simple way is O(n²). I'll look for something better before I write code."
- "I'm choosing the map because lookups are the repeated work. It costs O(n) memory."
- "Before I say it's finished, I'd like to trace this input."
- "I see a bug: with an empty input, this line fails. I'll fix it."

### Say it in an interview

"I will write the simple version first and then remove the repeated scan."

## Test like an SDET

**What it is.** Checking your own code by hand before you say "done".

**How it works.** Trace a normal case, then empty, one item, duplicates, and the edges of the input.

### A worked example

```ts
const max = (a: number[]) => a.reduce((m, x) => Math.max(m, x), 0);
max([3, 1]);    // 3
max([]);        // 0, but is that right?
max([-5, -2]);  // 0: wrong, the start value should not be 0
```

The third case is the one that finds the bug.

### Step by step

1. Trace the normal example line by line.
2. Try empty and single-item input.
3. Try duplicates, negatives and extremes.
4. Fix, then recheck the earlier cases.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Trace the code, not your intention | Read what it does |
| 2 | Name the cases even if time is short | Shows the habit |

### In detail

Always try: empty, one element, two elements, all equal, sorted, reversed, negative, zero, maximum size, answer at the first and at the last position, no answer. Choose the three that threaten *your* code, and say why.

### Say it in an interview

"Let me check empty input, one element and all-equal values."

## In depth: deriving complexity, with the working shown

| Input size | Doubling-loop visits | Pair checks |
|---|---|---|
| 4 | 1, 2 | 6 |
| 8 | 1, 2, 4 | 28 |
| 16 | 1, 2, 4, 8 | 120 |

Doubling the input adds one visit to the first loop. It roughly quadruples the work for all pairs as input grows. **Complexity** describes that growth. State what one unit of work is, then count those units. A call inside a loop may itself scan a list, so include its cost.

**Example 1: a loop that doubles.**

```ts
for (let i = 1; i < n; i *= 2) work();
```

i takes the values 1, 2, 4, 8, … How many before n? 2ᵏ = n, so k = log₂ n. For a million: 20. **Multiplying or halving means log.**

**Example 2: a triangle.**

```ts
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) work();
```

(n−1) + (n−2) + … + 1 = n(n−1)/2. For n = 1,000 that is 499,500, half of n². The half is a constant, so O(n²).

**Example 3: two recursive calls.**

```ts
const fib = (n: number): number => (n < 2 ? n : fib(n - 1) + fib(n - 2));
```

Each call makes two more, n levels deep: at most 2ⁿ calls. `fib(50)` would run for minutes or longer. But only n *different* inputs exist, so with a cache it is O(n). Memory: only one path is open at a time, so the stack is O(n) and not O(2ⁿ).

**Example 4: why merge sort is n log n.**

```text
level 0:  8                    8 work
level 1:  4 4                  8 work
level 2:  2 2 2 2              8 work
level 3:  1 1 1 1 1 1 1 1      8 work     log₂ 8 = 3 merging levels × 8
```

**Example 5: two inputs.** For lists of length a and b, say O(a + b) or O(a × b), not O(n). Interviewers notice.

## In depth: from stuck to solved, as a transcript

| New day | Days waiting after processing | Answers just found |
|---|---|---|
| Day 0, 70° | 0 | None |
| Day 1, 68° | 0, 1 | None |
| Day 2, 75° | 2 | Day 1 waits one day, day 0 waits two |

The **stack** holds indexes for days that still need an answer. At 75°, both waiting days can leave because this is their first warmer day. The total work is linear because each index goes onto the stack once and comes off at most once. Use indices to compute distance and a strict comparison if equal temperature does not count.

*Problem: for each day, how many days until a warmer temperature?*

**You:** "Brute force: from each day, look forward until it's warmer. O(n²) in the worst case, when the temperatures fall all the time."
*(silence, 20 seconds)*
**You:** "Let me do a small one by hand: 70, 68, 75. When I get to 75, I can answer for 68 *and* 70 at once. So while I walk, I'm carrying days that are *still waiting*."
**You:** "Which one does a new temperature answer first? The most recent one, because it's the coldest of those waiting. If a waiting day were colder than a later one, the later one would already have answered it. So the waiting ones fall in temperature, and I need the last one first: that's a stack."
**Interviewer:** "What does it cost?"
**You:** "Each day goes on once and comes off at most once. So O(n), although there's a loop inside the loop."

Look at what broke the block: a *small example by hand* and the question "what am I carrying?" Not memory. This is a skill that you can train, by saying these sentences each time you practice.

## Under fire: follow-ups with spoken answers

**"I think there's a bug in your code."**
"Where would it show? Let me trace the smallest case… With one element, `right` starts at 0, the loop doesn't run, and I return 0. That should be 1. You're right: the update of `best` has to be inside." Do not defend, do not change things at random. *Trace, name the cause, repair, trace again.*

**"Can you do it without extra memory?"**
"Then I lose the map, so I need order from somewhere else. Sorting in place gives me that: O(n log n) time and no map. The price is slower, and the input is changed. Is the caller fine with that?"

**"Have you seen this problem before?"**
"Yes, a similar one. I'm happy to do another one. Or I explain why the approach works, and we go to the harder variant."

**"You have five minutes left and it isn't finished."**
"I'll write the main part and leave `isValid` as a function with a clear signature. I'll say what it does and what it costs. If time remains, I fill it in." A finished skeleton with one named gap beats half a line of everything.

**"Why this variable name / this style?"**
Harmless. Answer in one sentence and continue. "It's the index of the last valid one, `lastValid` is better. I'll change it."

## How to practice

```mermaid
flowchart LR
  N["New problem, 30-40 min alone"]:::sys --> R{"Solved?"}:::key
  R -->|yes| X["Compare with the solution, write one line: signal → idea"]:::good
  R -->|no| H["Read one hint, continue"]:::key --> X
  X --> Z["Repeat from blank: after 3, 10 and 30 days"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Keep an **error log** with the *reason*: wrong pattern, right pattern but wrong detail, off by one, missed case, too slow. After 20 problems the log tells you what to train.

**You are ready when** you solve most unseen mediums in 25 minutes while speaking, name the pattern of 9 in 10 before coding, and your first version is usually right.

## The JavaScript toolbox

**What it is.** The few built-in tools you use all the time: `Map`, `Set`, `sort((a, b) => a - b)`, `push`, `pop`, spread and destructuring.

### A worked example

```ts
const count = new Map<string, number>();
for (const c of text) count.set(c, (count.get(c) ?? 0) + 1);
const top = [...count].sort((a, b) => b[1] - a[1])[0];
```

### Step by step

1. Use `Map` and `Set` for lookup.
2. Pass a comparator to `sort`.
3. Use an index instead of `shift`.
4. Write a heap when needed.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | `[10,2].sort()` gives `[10,2]` | Text comparison |
| 2 | `new Array(n).fill([])` shares one array | Use `Array.from` |
| 3 | Numbers are exact only up to 2^53 | Use `BigInt` beyond |

### In detail

| Need | Use | Careful |
|---|---|---|
| Queue | Array + front index | `shift()` can be O(n) |
| Heap | Write it, about 30 lines | Ask: "May I assume a heap class?" |
| Sorted map | Does not exist | Sort once, or explain a balanced tree |
| Character counts | `Map`, or array of 26 | `Map` for Unicode |
| Grid of values | `Array.from({ length: r }, () => new Array(c).fill(0))` | Not `fill([])` |
| Integer division | `Math.floor`, `Math.trunc` | Different for negatives |
| Large integers | `BigInt` | Exact numbers only up to 2⁵³ − 1 |
| Key of a pair | `` `${r},${c}` `` or `r * cols + c` | Arrays as Map keys compare by identity |

Languages: use the one you think in. TypeScript is generally accepted, but check. If you often need heaps and sorted structures, Python has a shorter toolbox.

### Say it in an interview

"I will use `Array.from` so each row is its own array."
