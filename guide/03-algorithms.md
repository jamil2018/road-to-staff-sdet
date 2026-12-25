# 3. Algorithms and data structures

**After this chapter you can:** recognize the common patterns, state complexity, and run a coding interview in a calm order.

```mermaid
mindmap
  root((Algorithms))
    Arrays
      Hash map
      Window
      Pointers
    Order
      Binary search
      Intervals
      Heap
    Graphs
      BFS
      DFS
      Topological
    Choices
      Dynamic programming
      Backtracking
```

> [!TIP]
> **Remember:** Find the signal word first. It points to the pattern.

SDET rounds usually use easy to medium problems. Reliable execution on common patterns beats rare tricks.

## How to study this chapter

Learn the measuring tool first (Big-O), then the containers (structures), then the patterns that use them. A pattern is only a smart way to use a container.

```mermaid
flowchart LR
  A["Big-O<br/>how to measure"]:::key --> B["Structures<br/>where to keep data"]:::sys --> C["Interview method"]:::sys --> D["Patterns<br/>how to solve"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start by counting comparisons

| Number of items | Check every pair | Look up one complement per item |
|---|---|---|
| 4 | 6 checks | 4 lookups |
| 10 | 45 checks | 10 lookups |
| 100 | 4,950 checks | 100 lookups |

Suppose two test durations must add up to exactly 9 seconds. With `[2, 5, 7, 8]`, you could try every pair. Or you could remember durations as you read them. When you get to 7, ask “Have I seen 9 − 7?” The answer is yes.

The **complement** is the value needed to reach the target. A **map** lets you store each earlier duration and look up where it appeared. Look up the complement before saving the current duration, so a single item of length 4 cannot pair with itself for a target of 8. **Big-O** describes how the amount of work grows. The map approach uses extra memory and avoids checking every pair.

## Big-O

**What it is.** Big-O says how the work grows when the input grows. It is not seconds. It answers: if I have 10 times more data, how much more work is there?

**How it works.** Count the basic steps as a function of the input size `n`, keep the fastest growing part and drop constants.

```ts
for (const a of items) use(a);                          // n steps: O(n)
for (const a of items) for (const b of items) use(a,b); // n × n steps: O(n²)
```

| Big-O | Name | 1,000 items | 1,000,000 items |
|---|---|---|---|
| O(1) | constant | 1 | 1 |
| O(log n) | halving | 10 | 20 |
| O(n) | linear | 1,000 | 1,000,000 |
| O(n log n) | sorting | 10,000 | 20,000,000 |
| O(n²) | every pair | 1,000,000 | 1,000,000,000,000 |

### Picture it

Finding a name in a pile of papers means looking at each one: twice the pile, twice the work. In a sorted phone book you open the middle and drop half: twice the book, one more step. Big-O names that difference in growth.

### A worked example

```ts
function hasDuplicate(nums: number[]) {
  for (let i = 0; i < nums.length; i++)          // n times
    for (let j = i + 1; j < nums.length; j++)    // up to n times each
      if (nums[i] === nums[j]) return true;
  return false;
}                                                 // O(n²) time, O(1) memory

function hasDuplicateFast(nums: number[]) {
  return new Set(nums).size !== nums.length;     // O(n) time, O(n) memory
}
```

With 100,000 items the first does about 5 billion comparisons. The second does about 100,000 insertions. You paid memory to save time.

### Step by step

1. Name the input size.
2. Count how often the innermost work runs.
3. Add sequential parts, multiply nested ones.
4. Keep the fastest growing term.
5. Do the same for extra memory.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Constants are dropped | O(2n) is O(n) |
| 2 | Worst case unless stated | Say average when you mean it |
| 3 | Built-in calls have costs | `includes` and `indexOf` are loops |

### In detail

```mermaid
xychart-beta
  title "Growth of work as input grows (n = 1 to 8)"
  x-axis "n" [1, 2, 3, 4, 5, 6, 7, 8]
  y-axis "steps" 0 --> 64
  line [0, 1, 1.6, 2, 2.3, 2.6, 2.8, 3]
  line [1, 2, 3, 4, 5, 6, 7, 8]
  line [0, 2, 4.8, 8, 11.6, 15.5, 19.7, 24]
  line [1, 4, 9, 16, 25, 36, 49, 64]
```

Lines from bottom to top at the right edge: O(log n), O(n), O(n log n), O(n²).

Big-O describes how work grows with input size, ignoring constants.

| Class | Example | n = 1,000,000 |
|---|---|---|
| O(1) | Map lookup (average) | 1 |
| O(log n) | Binary search | about 20 |
| O(n) | One loop | 1 million |
| O(n log n) | Sorting | about 20 million |
| O(n²) | Nested loops | 1 trillion: too slow |
| O(2ⁿ) | All subsets | impossible |

Rules: sequential steps add, nested steps multiply, keep the largest term. Count extra memory too, including recursion depth.

Hints from input size: up to 20, exponential may pass; up to a few thousand, O(n²); up to a million, O(n log n) or better.

### Common mistakes

- Counting visible loops and missing the one inside `includes` or `slice`.
- Leaving out memory.

### Say it in an interview

"This is O(n log n) time because of the sort, and O(n) extra memory for the map."

## Structures

**What it is.** A data structure is a way of keeping data that makes some questions cheap and others expensive.

**How it works.** Ask what you do most often, then choose.

| You often ask | Use | Why it is fast |
|---|---|---|
| "Have I seen this?" | Set | jumps to the slot from a hash of the key |
| "What belongs to this key?" | Map | same idea, with a value |
| "Give me item number i" | Array | position is calculated directly |
| "Undo the latest thing first" | Stack | last in, first out |
| "Serve in arrival order" | Queue | first in, first out |
| "Give me the smallest now" | Heap | keeps only a partial order |

### Picture it

A kitchen: a stack of plates, a queue at the door, labelled drawers. Each arrangement makes one action easy and another awkward.

### A worked example

"Process jobs in order, but never run the same job twice":

```ts
const queue: string[] = [];        // keeps the order
const seen = new Set<string>();    // answers "already there?" at once
function add(job: string) {
  if (seen.has(job)) return;
  seen.add(job);
  queue.push(job);
}
```

One structure for order, one for lookup.

### Step by step

1. Write the operations the problem repeats.
2. Pick the structure that makes the most frequent one cheap.
3. Check what the others now cost.
4. Combine two structures if one cannot do both.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | No structure is fast at everything | Choose by operations |
| 2 | Map for lookups, array for order | Together they cover many problems |
| 3 | Object keys become strings | Use `Map` for other key types |

### In detail

| Structure | Good at | Cost to know |
|---|---|---|
| Array | Index access, push/pop | `shift`, `unshift` and `includes` are O(n) |
| Map / Set | Lookup, counting, uniqueness | Extra memory |
| Stack | Most recent first: brackets, undo | Array with push/pop |
| Queue | First in, first out: BFS, jobs | Avoid `shift` on big arrays; use an index |
| Linked list | O(1) insert/remove at a known node | O(n) lookup |
| Heap | Repeated min or max | O(log n) push/pop; not built into JS |
| Tree | Hierarchy, sorted data | Balanced search is O(log n) |
| Graph | Dependencies, networks | Adjacency list: O(V + E) space |
| Trie | Prefix search | Memory |

### Big-O, one level deeper

**How to read code and get the cost:**

```ts
for (const a of users) {              // n times
  if (blocked.includes(a.id)) skip(); // includes looks through m entries
}                                     // together: n × m
```

There is only one visible loop, but the cost is O(n × m), because `includes` hides a second one. With a `Set`, the lookup is O(1) and the total O(n + m): building the set, plus one pass. **Hidden loops are the most common mistake:** `includes`, `indexOf`, `slice`, spread `[...a]`, string comparison, `shift`.

**Why do we ignore constants?** 3n and n grow in the same way: double the input, double the work. n² does not: double the input, *four times* the work. But constants matter in practice. For 20 items, a simple O(n²) loop can beat a clever structure. Saying this shows experience.

**Average, worst, amortized:**

| Word | Meaning | Example |
|---|---|---|
| Worst case | The unluckiest input | Quicksort with bad pivots: n² |
| Average | Typical input | Map lookup: 1 |
| Amortized | The average over many operations in a row, guaranteed | `push`: usually 1, sometimes the array must be copied |

Why is `push` O(1) amortized? The array *doubles* its space when full. For 1,000,000 pushes, the copies cost 1 + 2 + 4 + … < 2,000,000 in total. So about 2 extra steps per push.

### Structures, one level deeper

**How does a hash map find something at once?** It calculates a number from the key (hash), and takes this number modulo the size of the table: that is the slot. Two keys may get the same slot (*collision*). Then a short list is searched there. If the table gets too full, it is enlarged and everything is placed again. Worst case O(n), if all keys collide. This is why servers use random hash seeds: an attacker could otherwise send colliding keys on purpose.

**Array or linked list?** In theory a list inserts in O(1). In practice you must first *find* the place, which is O(n), and its nodes are scattered in memory, while an array lies in one piece that the processor loads quickly. So arrays win nearly always. A list wins when you already hold the node: LRU cache.

**Stack and queue, by example.** *Stack:* browser "back", brackets, function calls. The last one in is the first one out. *Queue:* people at a counter, jobs for workers. The first one in is the first one out. If you replace the queue in a BFS by a stack, you get a DFS. That is the entire difference.

**Heap or sorted array?** Both give the smallest at once. Inserting into a sorted array costs O(n) for shifting, and into a heap O(log n). But a heap cannot tell you "the 5th smallest" without removing four.

**Tree or hash map?** The map is faster for "give me key X". Only an ordered tree can answer "all keys from X to Y" or "the next larger key". That is why databases use trees for most indexes.

### Common mistakes

- Using an array for repeated lookups that need a `Map` or `Set`.
- `shift` on a long queue.

### Say it in an interview

"I need constant-time lookup by id and also the oldest item, so I combine a map with a queue."

## How to run the 45 minutes

**What it is.** A fixed order of work, so that nerves do not decide what you do next.

**How it works.** Clarify, give an example, say the simple solution and its cost, improve it, code it, test it by hand.

### A worked example

| Minutes | You do | You say |
|---|---|---|
| 0-5 | Ask questions, write an example | "Can the list be empty? Negative numbers?" |
| 5-10 | Simple idea and better idea | "All pairs is O(n²). A map gets O(n)." |
| 10-30 | Code | "Here I store each value's index." |
| 30-40 | Trace by hand | "For [2, 7], i is 0, need is 7..." |
| 40-45 | Cost and improvements | "O(n) time and memory." |

### Step by step

1. Restate the problem and ask about limits and edge cases.
2. Work one example by hand.
3. State the simple solution and its cost.
4. Propose the improvement and agree it.
5. Code, then trace a test case and state complexity.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | No silent coding | The interviewer cannot help or score |
| 2 | A working simple solution beats a broken clever one | Deliver something |
| 3 | Test before claiming done | Find your own bugs |

### In detail

```mermaid
flowchart TD
  A["Clarify<br/>3 min"]:::key --> B["Example<br/>2"]:::sys --> C["Brute force<br/>1"]:::sys --> D["Improve<br/>5"]:::key --> E["Code<br/>20"]:::sys --> F["Test<br/>5"]:::good --> G["Close<br/>2"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

1. **Clarify (3 min).** Input size, types, duplicates, empty input, invalid input, expected output on ties.
2. **Example (2 min).** Work one by hand.
3. **Brute force (1 min).** Say it and its cost. You now have a fallback.
4. **Improve (5 min).** Ask: what work is repeated? Would a map, sorting, or a window remove it? Agree before coding.
5. **Code (20 min).** Clear names, small steps, keep talking.
6. **Test (5 min).** Trace a normal case, then empty, one element, duplicates and extremes. As an SDET you are judged harder here.
7. **Close (2 min).** Complexity, trade-offs, what you would change in production.

If stuck: say what you know, try a smaller case, or ask for a hint and use it. A hint used well costs little. Ten silent minutes cost a lot.

### Common mistakes

- Coding before the approach is agreed.
- Leaving no time to test.

### Say it in an interview

"Before I code, here is my plan and its cost. Does that sound right to you?"

## Pattern 1: hash map

**What it is.** Remember what you have seen, so that you never search for it again.

**How it works.** Walk the input once. For each item, first ask the map "is what I need already there?", then store the item.

```ts
// two numbers that add to target
const seen = new Map<number, number>();           // value -> index
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need), i]; // ask first
  seen.set(nums[i], i);                           // then store
}
```

**Recognize it:** "find a pair", "count", "group", "first duplicate". **Cost:** O(n) time, O(n) memory.

### Step by step

1. Decide what you need to find again.
2. Make it the key.
3. For each item, look up first.
4. Then record the item.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Look up before storing | An item cannot pair with itself |
| 2 | Choose the value deliberately | Index, count or list |
| 3 | Memory grows with distinct keys | Mention it |

### In detail

**Signal:** pairs, counts, duplicates, "have I seen this?"

```ts
const counts = new Map<string, number>();
for (const x of items) counts.set(x, (counts.get(x) ?? 0) + 1);
```

twoSum: for each number, look up `target - number` among those already seen. O(n²) becomes O(n).

### Common mistakes

- Storing before looking up, so an item matches itself.
- Using objects as keys and expecting equality by value.

### Say it in an interview

"I trade O(n) memory for a single pass."

## Pattern 2: two pointers

**What it is.** Two positions in the data that move by a rule, instead of trying every pair.

**How it works.** On a sorted list, start at both ends. If the sum is too small, only moving the left pointer can help. If too big, only the right one. Each move throws away many pairs for good.

**Recognize it:** sorted input, pairs, palindromes, merging. **Cost:** O(n) after sorting.

### Step by step

1. Sort if the answer does not depend on positions.
2. Place pointers at the ends, or both at the start.
3. Compare.
4. Move the pointer that cannot be part of a better answer.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Every step moves a pointer | The loop ends in O(n) |
| 2 | Justify each discard | That is the correctness proof |
| 3 | Skip duplicates when results must be unique | A common follow-up |

### In detail

**Signal:** sorted array, pairs, palindromes, in-place editing.

```ts
function isPalindrome(s: string): boolean {
  for (let l = 0, r = s.length - 1; l < r; l++, r--) if (s[l] !== s[r]) return false;
  return true;
}
```

### Common mistakes

- Using it on unsorted data where the rule needs order.
- `<=` where the two pointers must not meet on one item.

### Say it in an interview

"Because the list is sorted, a sum that is too small can only be fixed by moving the left pointer."

## Pattern 3: sliding window

**What it is.** A stretch of neighbouring items that you grow on the right and shrink on the left.

**How it works.** Add the next item. While the window breaks the rule, remove from the left. Record the best valid window.

**Recognize it:** "longest or shortest *contiguous* part with a condition". **Cost:** O(n), because each item enters once and leaves at most once. Chapter *Arrays, strings* has a step-through.

### Step by step

1. Extend the right edge.
2. Update the window's counts.
3. While invalid, remove from the left.
4. Record the answer.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Both edges only move forward | Total work is linear |
| 2 | Track state incrementally | Do not rescan the window |
| 3 | Negative numbers can break it | Use prefix sums for exact sums |

### In detail

```text
Find the longest part of  a b c b d  without a repeat

[a] b  c  b  d     length 1
[a  b] c  b  d     length 2
[a  b  c] b  d     length 3   best so far
[a  b  c  b] d     b repeats: RULE BROKEN
 a  b [c  b] d     move left past the old b
 a  b [c  b  d]    length 3   answer: 3
```

**Signal:** longest or shortest *contiguous* part that satisfies a rule.

Grow the right edge. While the window breaks the rule, move the left edge. Each edge moves at most n times, so it is O(n) despite the nested loop.

### Common mistakes

- `if` instead of `while` when shrinking.
- Using it for sums with negative numbers.

### Say it in an interview

"The window is always valid after the inner loop, so I can update the best there."

## Pattern 4: stack

**What it is.** A pile: you only add and remove at the top.

**How it works.** Push things that are still waiting for a partner. When the partner arrives, it matches the newest waiting one.

```ts
for (const c of text) {
  if (c === '(') open.push(c);
  else if (!open.pop()) return false; // nothing was waiting
}
return open.length === 0;             // nothing is left waiting
```

**Recognize it:** brackets, undo, "next greater element". **Cost:** O(n).

### Step by step

1. Walk the input.
2. Push what waits for a partner or a larger value.
3. When the partner arrives, pop and resolve.
4. Handle what is left at the end.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Check for an empty stack | Unmatched closers |
| 2 | Store indexes when you need distances | Values alone are not enough |
| 3 | Each item is pushed and popped once | O(n) despite the inner loop |

### In detail

**Signal:** nesting, matching, "next greater element", undo. Push what you are waiting for; pop when it arrives.

### Common mistakes

- Reading the top of an empty stack.
- Forgetting what is left on the stack at the end.

### Say it in an interview

"The newest unresolved item is the first to be resolved, which is exactly a stack."

## Pattern 5: binary search

**What it is.** Guess the middle and throw away the half that cannot contain the answer.

**How it works.** It needs a yes/no question that flips only once along the data: no, no, no, yes, yes. You search for the flip.

<!-- sim: binary-search -->

### Step by step

1. Define the yes/no question.
2. Set the range so the answer is inside.
3. Test the middle.
4. Keep the half that can contain the flip.
5. Stop when the range is one point.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The question must be monotonic | Otherwise halving is unsafe |
| 2 | The range must shrink every round | Or it loops for ever |
| 3 | Say whether bounds are inclusive | Most bugs live there |

### In detail

**Signal:** sorted data, or a yes/no question that flips exactly once.

```ts
let low = 0, high = nums.length;        // the answer is in [low, high]
while (low < high) {
  const mid = low + Math.floor((high - low) / 2);
  if (nums[mid] < target) low = mid + 1; // mid is too small, exclude it
  else high = mid;                       // mid might be the answer, keep it
}
return low;
```

`git bisect` is the same idea: commits are ordered and flip once from good to bad. 1,000 commits need about 10 checks.

### Common mistakes

- A range that does not shrink, so the loop never ends.
- Searching data or a condition that is not ordered.

### Say it in an interview

"I search for the first position where the condition becomes true, with a half-open range."

## Pattern 6: intervals

**What it is.** Problems about ranges with a start and an end, such as meetings or test runs.

**How it works.** Sort by start. Then each interval either overlaps the last merged one (extend it) or starts a new one.

### A worked example

Meetings `[1,3] [8,10] [2,6]`:

| Step | Looking at | Merged so far |
|---|---|---|
| sort | | `[1,3] [2,6] [8,10]` are the inputs in order |
| 1 | `[1,3]` | `[1,3]` |
| 2 | `[2,6]` starts before 3 ends | `[1,6]` |
| 3 | `[8,10]` starts after 6 | `[1,6] [8,10]` |

```ts
spans.sort((a, b) => a[0] - b[0]);
const out = [spans[0]];
for (const [start, end] of spans.slice(1)) {
  const last = out[out.length - 1];
  if (start <= last[1]) last[1] = Math.max(last[1], end);
  else out.push([start, end]);
}
```

### Step by step

1. Sort by start.
2. Take the first as current.
3. If the next starts before current ends, extend current.
4. Otherwise save current and replace it.
5. Save the last one.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Extend with the maximum end | One interval can contain another |
| 2 | Define touching | Ask |
| 3 | Counting overlaps needs a sweep or a heap | Merging is not enough for "how many rooms" |

### In detail

**Signal:** meetings, bookings, time ranges. Sort by start. Compare each with the last merged one. Overlap means `start <= lastEnd`. Clarify whether touching counts.

### Common mistakes

- Not sorting first.
- Not asking whether touching intervals overlap.

### Say it in an interview

"After sorting by start, only the last merged interval can overlap the next."

## Pattern 7: linked lists

**What it is.** A chain where each node knows only the next one. You cannot jump to position 5; you walk there.

**How it works.** You change the list by re-aiming arrows. Before you overwrite an arrow, save where it pointed.

### Picture it

A treasure hunt: each clue tells you only where the next one is. To reach clue 5 you must follow four. But inserting a new clue means rewriting just one note.

<!-- sim: reverse-list -->

### Step by step

1. Draw three nodes.
2. Name the pointers.
3. Write one loop step on the drawing.
4. Check empty and one node.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Save before overwriting | Or lose the tail |
| 2 | A dummy head simplifies | Removing the first node is not special |
| 3 | Fast and slow find middle and cycles | O(1) memory |

### In detail

- Reverse: save `next`, repoint, advance.
- Find a cycle: slow and fast pointers. If they meet, there is a cycle.
- A dummy head node removes special cases for the first element.

### Common mistakes

- Losing the rest of the list by overwriting `next`.
- Not testing one and two nodes.

### Say it in an interview

"I will use a dummy node so deletion at the head needs no special case."

## Trees and graphs

**What it is.** A graph is dots (nodes) joined by lines (edges). A tree is a graph with one root and exactly one path to every node.

**How it works.** Visit nodes either level by level (BFS, with a queue) or as deep as possible first (DFS, with recursion or a stack). Keep a visited set in graphs, or a cycle loops for ever.

### A worked example

```mermaid
flowchart TD
  A["A"]:::key --> B["B"]:::sys
  A --> C["C"]:::sys
  B --> D["D"]:::sys
  B --> E["E"]:::sys
  C --> F["F"]:::sys
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

BFS from A visits `A B C D E F`, row by row. DFS visits `A B D E C F`, one branch to the bottom first.

### Step by step

1. Name nodes and edges.
2. Choose BFS or DFS by the question.
3. Keep a visited set.
4. Define what each step returns or records.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Cost is O(nodes + edges) | Each is handled once |
| 2 | BFS gives fewest edges | Only without weights |
| 3 | Deep recursion can overflow | Use an explicit stack |

### In detail

```mermaid
flowchart TD
  subgraph BFS["BFS: level by level"]
    b1(("1")):::key --> b2(("2")):::sys & b3(("3")):::sys
    b2 --> b4(("4")):::good & b5(("5")):::good
    b3 --> b6(("6")):::good
  end
  subgraph DFS["DFS: one branch to the end first"]
    d1(("1")):::key --> d2(("2")):::sys & d5(("5")):::sys
    d2 --> d3(("3")):::good & d4(("4")):::good
    d5 --> d6(("6")):::good
  end
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Depth-first (DFS):** go deep first; recursion or a stack. Good for paths, subtree questions, cycle detection.

**Breadth-first (BFS):** level by level with a queue. Finds the shortest path when every edge costs the same.

```ts
function maxDepth(node?: TreeNode): number {
  return node ? 1 + Math.max(maxDepth(node.left), maxDepth(node.right)) : 0;
}

function shortestPath(graph: Map<string, string[]>, from: string, to: string): number {
  const queue: [string, number][] = [[from, 0]];
  const seen = new Set([from]);              // mark when queued, not when processed
  for (const [node, distance] of queue) {    // the array grows while we iterate
    if (node === to) return distance;
    for (const next of graph.get(node) ?? []) {
      if (!seen.has(next)) { seen.add(next); queue.push([next, distance + 1]); }
    }
  }
  return -1;
}
```

Three orders for binary trees: pre-order (node, left, right), in-order (left, node, right; sorted for a binary search tree), post-order (left, right, node).

**Topological sort:** order jobs so that dependencies come first. Start with jobs that have no dependencies, remove them, and repeat. If jobs remain, there is a cycle. CI pipelines and build tools do this.

A grid is a graph whose neighbors are the adjacent cells.

### Common mistakes

- No visited set on a graph.
- Deep recursion on a very long chain.

### Say it in an interview

"This is a graph: states are nodes and allowed moves are edges, and I need the fewest moves, so BFS."

## Pattern 8: heap

**What it is.** A container that always hands you the smallest (or largest) item cheaply, without sorting the rest.

**How it works.** It is a tree in which every parent is smaller than its children. Add or remove costs O(log n), looking at the top costs O(1).

**Recognize it:** "top k", "next to run", "merge k sorted lists".

### A worked example

Keep the 3 largest of `5, 1, 9, 3, 7` with a min-heap of size 3:

| Read | Heap holds | Note |
|---|---|---|
| 5, 1, 9 | 1 5 9 | full |
| 3 | 3 5 9 | 3 beats the smallest, 1 is thrown out |
| 7 | 5 7 9 | 3 is thrown out |

The smallest of the winners is always on top, ready to be replaced.

### Step by step

1. Decide what "most urgent" means.
2. Push items.
3. Pop the best one.
4. For top k, keep only k in a heap of the opposite kind.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Push and pop are O(log n) | Peek is O(1) |
| 2 | A heap is not sorted | Only the top is known |
| 3 | Top k largest uses a min-heap | The smallest of the best is easy to evict |

### In detail

**Signal:** top k, k-th largest, merging sorted streams, "next job by priority". Keep a min-heap of size k: O(n log k). In JavaScript, ask whether you may assume a heap class or sort instead.

### Common mistakes

- Expecting the whole array to be sorted.
- Using a max-heap to keep the k largest.

### Say it in an interview

"A min-heap of size k gives O(n log k) instead of sorting everything."

## Pattern 9: dynamic programming

**What it is.** Solving a big problem from the answers of smaller ones, and storing each small answer so that you compute it once.

**How it works.** Say in one sentence what `dp[i]` means, say how it follows from earlier entries, set the smallest cases, fill in order.

**Recognize it:** "how many ways", "minimum cost", choices whose subproblems repeat.

### A worked example

Ways to climb 5 steps, taking 1 or 2 at a time. To reach step `n` you came from `n-1` or `n-2`, so `ways[n] = ways[n-1] + ways[n-2]`.

| n | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| ways | 1 | 1 | 2 | 3 | 5 | 8 |

<!-- sim: coin-change -->

### Step by step

1. Define the state in one sentence.
2. Write how it follows from smaller states.
3. Set base cases.
4. Choose the order.
5. Reduce memory if only the last rows are needed.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Subproblems must repeat | Otherwise it is plain divide and conquer |
| 2 | If the state sentence is vague, stop | The code will be wrong |
| 3 | Time is states times work per state | An easy way to derive cost |

### In detail

**Signal:** "how many ways", "minimum cost", choices that share subproblems.

1. Define the state in one sentence: "best[a] is the fewest coins for amount a".
2. Write the recurrence: `best[a] = min(best[a - coin] + 1)`.
3. Set the base case: `best[0] = 0`.
4. Pick an order so that dependencies are ready.

If the recurrence does not come, write the recursion first, then cache results (memoization).

### Common mistakes

- Writing the table before saying what one cell means.
- Wrong base cases.

### Say it in an interview

"`best[i]` is the answer for the first i items; it depends only on the previous two."

## Pattern 10: backtracking

**What it is.** Trying choices one by one, and undoing a choice before trying the next.

**How it works.** Choose, explore deeper, un-choose. It is a walk through a tree of decisions.

**Recognize it:** "all combinations", "all permutations", puzzles. **Cost:** usually exponential, so say how you cut branches early.

### A worked example

All subsets of `[a, b]`:

```mermaid
flowchart TD
  R["start"]:::key -->|take a| A["a"]:::sys
  R -->|skip a| N["nothing"]:::sys
  A -->|take b| AB["a, b"]:::good
  A -->|skip b| A2["a"]:::good
  N -->|take b| B["b"]:::good
  N -->|skip b| E["empty"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

The code walks this tree depth first and collects the leaves.

### Step by step

1. Define what a partial answer is.
2. Loop over the next choices.
3. Add a choice and recurse.
4. Remove it.
5. Save a copy when complete.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Copy the result | The working array keeps changing |
| 2 | Prune early | It changes practical speed greatly |
| 3 | Avoid duplicates by rule | Sort and skip equal neighbours at one level |

### In detail

**Signal:** all combinations or permutations.

```ts
function subsets(nums: number[]): number[][] {
  const out: number[][] = [];
  const pick: number[] = [];
  const walk = (i: number) => {
    if (i === nums.length) { out.push([...pick]); return; } // copy, or all results share one array
    walk(i + 1);
    pick.push(nums[i]); walk(i + 1); pick.pop();
  };
  walk(0);
  return out;
}
```

### Common mistakes

- Saving the working array instead of a copy.
- Forgetting to undo the choice.

### Say it in an interview

"It is a search over a decision tree; I cut a branch as soon as it cannot become valid."

## Choosing a pattern

```mermaid
flowchart LR
  Q{"What does the problem say?"}:::key
  Q -->|"pair, count, duplicate"| H["Hash map"]:::good
  Q -->|"contiguous part"| W["Sliding window"]:::good
  Q -->|"sorted input"| B["Binary search / two pointers"]:::good
  Q -->|"nested, matching"| S["Stack"]:::good
  Q -->|"fewest steps"| F["BFS"]:::good
  Q -->|"dependencies"| T["Topological sort"]:::good
  Q -->|"top k"| P["Heap or sort"]:::good
  Q -->|"min / max / count of choices"| D["Dynamic programming"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| The problem says | Try |
|---|---|
| Pair, count, duplicate | Hash map |
| Longest/shortest contiguous | Sliding window |
| Sorted input | Binary search, two pointers |
| Nested or matching | Stack |
| Shortest path, fewest steps | BFS |
| Order with dependencies | Topological sort |
| Top k | Heap or sort |
| Min/max/count over choices | Dynamic programming |
| Every combination | Backtracking |
| Overlapping times | Sort intervals |

## In depth: a complete interview, as a transcript

| Time | Events at this time | Machines in use after the events |
|---|---|---|
| 1 | A starts | 1 |
| 2 | B starts | 2 |
| 4 | A ends, C starts | 2 |
| 5 | B ends | 1 |
| 6 | C ends | 0 |

A **sweep** walks sorted events in order. Keep a count of runs active just after each event. Process an end before a start at the same time if the machine can be reused immediately. The largest count is a lower bound because that many runs overlap. It is also achievable because you can give each starting run a machine released by an earlier end or add one only when all are busy.

**Interviewer:** Given a list of test runs with start and end, how many machines do we need so that no run waits?

**You (clarify):** "If one ends at 10 and another starts at 10, can they share a machine?" *Yes.* "Can the list be empty?" *Then zero.* "Is it sorted?" *No.* "How many runs?" *Up to a million.*

**You (example):** "`[1,4] [2,5] [4,6]`. At time 2-4, two are running. At 4, the first ends and the third starts. So the answer is 2."

**You (brute force):** "For each run I could count the others that are active at its start. The maximum only changes when something starts, so that's correct. But it's O(n²), a trillion steps for a million runs. Too slow."

**You (improve):** "I don't care *which* machine, only *how many* run at once. So every start is +1 and every end is −1. If I sort these events by time and add them up, the highest value is my answer. At equal times, ends must come before starts, because a machine can be reused. Sorting is O(n log n). Shall I write it?"

```ts
function machinesNeeded(runs: [number, number][]): number {
  const events = runs.flatMap(([start, end]) => [[start, 1], [end, -1]]);
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);   // at equal times, -1 comes first
  let running = 0, most = 0;
  for (const [, change] of events) {
    running += change;
    most = Math.max(most, running);
  }
  return most;
}
```

**You (test):** "I trace my example. Events: 1+, 2+, 4−, 4+, 5−, 6−. Running: 1, 2, 1, 2, 1, 0. Maximum 2, correct. If I had sorted starts first, I'd get 3 at time 4. That's the case I'd keep as a test. Empty list: no events, 0. A run with zero length, `[3,3]`, would give −1 and then +1, so it never counts. Is that a valid input?"

**Interviewer (follow-up):** The runs arrive live. How do you keep track?
**You:** "Then I keep a min-heap of end times. When a run starts, I remove all that have already ended, and add the new end. The size is the current need. O(log n) per run."

What earned the points: the question about equal times, the reason *why* the brute force is correct, the idea in one sentence before the code, a trace that shows the critical case, and a problem you found yourself.

## Under fire: follow-ups with spoken answers

**"Can you do better than O(n log n)?"**
"First I'd ask whether a lower limit exists. If I need the full order through comparisons, no. If I only need a count or a maximum, maybe, with a map or bucket if the values are small numbers. If I can't see it, I'd say: I don't see a faster way, and reading the input alone is O(n), so there's at most a factor of log n to gain."

**"Why a map and not sorting?"**
"The map is O(n) in time but needs O(n) memory. Sorting is slower but can work in place, and it would change the input order. As we need the original positions, sorting would force me to store them anyway. So here the map is simpler *and* faster."

**"Are you sure that this is correct?"**
Do not just say yes, and do not panic. It may be a test or a hint. "Let me check it with a case that could break it," and then trace a small, nasty example. If it is right, say why: "After each step, X is always true."

**"What if the data doesn't fit into memory?"**
"Then I'd think about what I really need to keep. For counting: split by hash of the key into files that fit, and count each one. For the top k: only k items in a heap. For sorting: sort pieces, write them to disk, and merge them."

**"How would you test this function?"**
Here you can win the round. Name *properties*, not only examples: "Adding a run can never lower the result. The order of the input doesn't matter. The result is never larger than the number of runs. And on random small inputs it must equal the brute force."

## JavaScript traps

- `arr.sort()` compares as strings.
- `new Array(3).fill([])` puts the *same* array in every slot. Use `Array.from({ length: 3 }, () => [])`.
- String building in a loop is fine for interviews; mention `join` for clarity.
- Deep recursion can overflow at roughly ten thousand frames.

## Practice method

1. Try for 25 minutes without help.
2. Stuck? Read only the first comment in the solution, then continue.
3. After solving, write one sentence: "The signal was X, so I used Y."
4. Repeat the problem from blank after 3 days and after 10 days.

The 13 algorithm exercises in `practice/` cover the core patterns. Then read `deep-02-algorithm-reasoning.md`. For big tech, continue with the algorithms track: `algo-01` to `algo-08`, with 50 more problems in `practice/`.

## Check yourself

1. State the cost of `includes` inside a loop, and the fix.
2. Why does BFS give the shortest path and DFS does not?
3. Why does greedy fail for coins [1, 3, 4] and amount 6?
