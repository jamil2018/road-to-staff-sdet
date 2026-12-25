# Algorithms 2. Arrays and strings

> [!TIP]
> **Remember:** two indexes that only move forward turn n² into n.

```mermaid
flowchart TD
  Q{"What is asked?"}:::key
  Q -->|"a pair or triple"| P["Sorted: two pointers. Unsorted: map"]:::good
  Q -->|"best contiguous part, growing is monotonic"| W["Sliding window"]:::good
  Q -->|"contiguous sum, negatives allowed"| S["Prefix sum + map"]:::good
  Q -->|"best contiguous sum"| K["Kadane"]:::good
  Q -->|"each position needs its left and right side"| L["Two passes"]:::good
  Q -->|"ranges in time"| I["Sort intervals, or sweep"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
```

## How to study this chapter

An **array** is a row of boxes numbered from 0; a **string** is a row of characters. Reading box `i` is instant; inserting in the middle moves everything after it. Every technique here avoids looking at the same items again and again.

```mermaid
flowchart LR
  A["Two pointers"]:::sys --> B["Sliding window"]:::key --> C["Prefix sums"]:::sys --> D["Running best"]:::sys --> E["Hashing, matrices, strings"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with a line of five values

| What the question asks for | Example on `[2, 4, 1, 7, 3]` |
|---|---|
| A contiguous part | `[4, 1, 7]` uses adjacent positions |
| A subsequence | `[2, 1, 3]` skips positions while preserving order |
| A range sum | Indexes 1 through 3 sum to 12 |
| A pair | `2` and `7` can be far apart |

A **window** is a contiguous range whose ends move. A **prefix sum** records how much you have seen before each position. Here the running totals with a leading zero are `[0, 2, 6, 7, 14, 17]`. For indexes 1 through 3 inclusive, take the total before index 4 and subtract the total before index 1. That is 14 − 2 = 12.

Before choosing a pattern, ask whether positions must touch and whether moving an end changes the answer predictably. Adding a positive value always increases a window sum. Adding a negative can decrease it, so the usual “too large, shrink” rule for positive values can miss answers.

## Two pointers: why may you skip pairs?

**What it is.** Two indexes that move through the array by a rule.

**How it works.** In sorted `[1, 3, 5, 9]` looking for 8: `1 + 9 = 10` is too big, and 9 is too big even with the smallest number, so 9 is finished. That one look removed three pairs.

### A worked example

`[1, 3, 5, 9]`, target 8:

| Left | Right | Sum | Move |
|---|---|---|---|
| 1 | 9 | 10, too big | right, because 9 is too big for every partner |
| 1 | 5 | 6, too small | left, because 1 is too small for what remains |
| 3 | 5 | 8 | found |

### Step by step

1. State what the current pair tells you.
2. Show which pairs can no longer win.
3. Move past them.
4. Continue until the pointers meet.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Discard only with a proof | Otherwise you miss answers |
| 2 | Sorting loses positions | Keep indexes if needed |

### In detail

**maxArea.** Walls at both ends. Water = width × lower wall. Why move the *lower* wall?

Keep the lower wall and move the other: the width shrinks, and the height is still limited by the lower wall. So *every* remaining pair with this wall is worse. You may drop it without looking. This argument is what the interviewer wants to hear.

```text
heights: 1 8 6 2 5 4 8 3 7
L=0(1)           R=8(7)   area 8*1 = 8     move L (lower)
   L=1(8)        R=8(7)   area 7*7 = 49    move R
   L=1(8)     R=7(3)      area 6*3 = 18    move R
   L=1(8)   R=6(8)        area 5*8 = 40    ...   best 49
```

**threeSum** = sort + fix one + two pointers. The difficulty is duplicates: skip equal values for the first number, and after a hit for the second.

### In code

```ts
function pairWithSum(a: number[], target: number): [number, number] | undefined {
  let left = 0, right = a.length - 1;       // a is sorted
  while (left < right) {                    // one item cannot pair with itself
    const sum = a[left] + a[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;               // a[left] is too small for every partner
    else right--;                           // a[right] is too big for every partner
  }
}
```

O(n) time and O(1) extra memory. A `Map` also gives O(n) and works unsorted, at the price of O(n) memory.

### Common mistakes

- Using this on unsorted input. The argument for dropping a side is gone.
- `left <= right`, which pairs an item with itself.
- Sorting numbers without a comparator.

### In testing work

Matching two sorted streams works the same way: expected events and actual events by timestamp, advancing whichever is behind, and reporting what was skipped.

### Say it in an interview

"If even the smallest partner is too big for this value, no pair with it can work, so I drop it."

Then they usually push:

- **"What if you need all pairs?"** After a hit, move both pointers and skip equal values so a pair is reported once.

## Trapping rain water, three levels

**What it is.** Given wall heights, how much water stays between them?

**How it works.** Water above one position is `min(highest wall left, highest wall right) - its own height`. The three versions only differ in how they find those two numbers.

### A worked example

Heights `[3, 0, 2, 0, 4]`. Water over each position is `min(left max, right max) − height`:

| Position | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| height | 3 | 0 | 2 | 0 | 4 |
| left max | 3 | 3 | 3 | 3 | 4 |
| right max | 4 | 4 | 4 | 4 | 4 |
| water | 0 | 3 | 1 | 3 | 0 |

Total 7.

### Step by step

1. Brute force: for each position scan both sides.
2. Precompute the highest wall to the left and right.
3. Two pointers: process the side with the lower maximum.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Same idea, less repeated work | Show the progression |
| 2 | The lower side decides the water level | That justifies the pointer move |

### In detail

Water above bar i = min(highest to the left, highest to the right) − height.

1. **Brute force:** look both ways for each bar. O(n²).
2. **Two passes:** store the left maxima, then the right ones. O(n) memory.
3. **Two pointers:** if `h[L] < h[R]`, then something on the right is at least as high as h[L], so the left maximum alone decides. O(1) memory.

Presenting this development is better than writing version 3 from memory.

### In code

```ts
function trap(h: number[]): number {
  let left = 0, right = h.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (left < right) {
    if (h[left] < h[right]) {              // the left side decides
      leftMax = Math.max(leftMax, h[left]);
      water += leftMax - h[left++];
    } else {
      rightMax = Math.max(rightMax, h[right]);
      water += rightMax - h[right--];
    }
  }
  return water;
}
```

### Common mistakes

- Using the nearest taller wall instead of the highest one on that side.
- Adding a negative amount because the maximum is updated *after* subtracting.
- Forgetting that the two end positions can never hold water.

### In testing work

The cases to name are a flat line, one wall, steadily rising heights and steadily falling heights, all of which hold nothing, then one valley with a known answer. It is a clean example of using inputs whose result you know without running the code.

### Say it in an interview

"I can go from O(n²) to O(n) time and then to O(1) memory."

Then they usually push:

- **"Why is it safe when you do not know the true right maximum?"** On the side you process, the other side is already known to be at least as high, so it cannot be the limit.

## Sliding window: one template

**What it is.** A contiguous part of the array that moves forward and never goes back.


<!-- sim: sliding-window -->

### Step by step

1. Add the right item to the state.
2. While the state is invalid, remove the left item.
3. Update the best.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Define "invalid" first | It is the whole problem |
| 2 | For a minimum window, update inside the shrink loop | While it is still valid |

### In detail

```ts
let left = 0;
for (let right = 0; right < n; right++) {
  add(right);
  while (invalid()) remove(left++);   // for "longest"
  best = Math.max(best, right - left + 1);
}
```

For "**shortest** valid part", turn it around: shrink *while valid* and record inside the loop.

**minWindow**, traced for text `ADOBEC`, need `ABC`:

| right | Char | missing | Action |
|---|---|---|---|
| 0 | A | 2 | |
| 3 | B | 1 | |
| 5 | C | 0 | valid: record `ADOBEC`, drop A → missing 1 |

The trick: allow *negative* counts for spare copies. A letter becomes "missing" again only when its count rises above zero.

**When a window fails:** negative numbers. Growing no longer means more. Use prefix sums.

### A worked example

Longest part without a repeated character in `abcab`:

| Right | Window before fixing | Fix | Length |
|---|---|---|---|
| a, b, c | `abc` | none | 3 |
| a | `abca` | drop `a` | 3 |
| b | `bcab` | drop `b` | 3 |

The window only moves forward, so each character enters once and leaves once.

### Common mistakes

- `if` where `while` is needed: one removal may not be enough.
- Recording the best while the window is still invalid.
- Removing an item from the array but not from the counts.

### In testing work

Rate limits and alerts are windows over time: "more than 5 failures within 60 seconds". Keep the timestamps in a queue, add the new one, drop those older than 60 seconds, check the size. Test exactly 60 seconds, because that edge is where the rule is usually wrong.

### Say it in an interview

"Longest: shrink until valid. Shortest: shrink while valid."

Then they usually push:

- **"Why is it O(n) with a loop inside a loop?"** `left` only increases, so the inner loop runs at most n times in total.

## Prefix sums

**What it is.** A second array where position `i` holds the total of the first `i` items.

**How it works.** For `[2, 4, 1]` the prefix is `[0, 2, 6, 7]`. The sum of any stretch is one subtraction: items 1 to 2 are `7 - 2 = 5`.

### Picture it

Kilometre posts on a road: the distance between two places is one subtraction, no walking.

### Step by step

1. Start with `prefix[0] = 0`.
2. Add each item.
3. Answer a range by subtracting.
4. With a map of earlier prefixes, count ranges with sum k.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The extra zero removes a special case | Ranges from the start work |
| 2 | Updates make it stale | Use a Fenwick tree then |

### In detail

Sum of i..j = prefix[j+1] − prefix[i]. With a map: "how many earlier prefixes equal current − k?" Start with `{0: 1}`, for parts that begin at index 0. Forgetting this is the most common bug.

In 2D: `sum(r1..r2, c1..c2) = P[r2][c2] − P[r1−1][c2] − P[r2][c1−1] + P[r1−1][c1−1]`. The corner was removed twice, so add it back.

**Difference array:** the reverse. To add v to l..r: `d[l] += v`, `d[r+1] -= v`. After all updates, one running sum gives the result.

### A worked example

"How many failures between run 2 and run 4?" with failures per run `[3, 0, 2, 5, 1]`:

| Index | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| prefix | 0 | 3 | 3 | 5 | 10 | 11 |

Runs at positions 1 to 3 (counting from 0) are `prefix[4] − prefix[1] = 10 − 3 = 7`.

### In code

```ts
function countRanges(a: number[], k: number): number {
  const seen = new Map([[0, 1]]);          // the empty prefix
  let sum = 0, count = 0;
  for (const x of a) {
    sum += x;
    count += seen.get(sum - k) ?? 0;       // query first
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}
```

### Common mistakes

- Off by one between `prefix` (length n + 1) and the array (length n).
- Updating the map before querying, which counts an empty stretch when k is 0.

### In testing work

Dashboards answer "errors between 10:00 and 11:00" from running counters: subtract two readings. A counter that resets on restart breaks the subtraction, which is worth a test.

### Say it in an interview

"A range with sum k ends here if an earlier prefix equals the current one minus k."

Then they usually push:

- **"Why not a sliding window?"** With negative numbers, growing the window does not always raise the sum, so the window rule fails.

## Kadane

**What it is.** The largest sum of a contiguous stretch.

**How it works.** At each item decide: extend the stretch before me, or start again here. `best_here = max(x, best_here + x)`. A negative total behind you never helps.

### A worked example

`[2, -5, 4, -1, 3]`:

| Item | 2 | -5 | 4 | -1 | 3 |
|---|---|---|---|---|---|
| best ending here | 2 | -3 | 4 | 3 | 6 |
| best overall | 2 | 2 | 4 | 4 | 6 |

At 4 it starts again, because a total of -3 only hurts.

### Step by step

1. Set current and best to the first item.
2. For each next item, extend or restart.
3. Update best.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | All negative input gives the largest item | Do not start at zero |
| 2 | To return the range, remember where you restarted | Common follow-up |

### In detail

"Best sum *ending here*" is either this number alone, or this number plus the best ending just before.

| x | −2 | 1 | −3 | 4 | −1 | 2 | 1 | −5 | 4 |
|---|---|---|---|---|---|---|---|---|---|
| ending here | −2 | 1 | −2 | 4 | 3 | 5 | **6** | 1 | 5 |

Start with the first number, not with 0, or all-negative input gives a wrong 0. It is dynamic programming with one variable.

### In code

```ts
function maxSubarray(a: number[]): number {
  let here = a[0], best = a[0];            // assumes at least one item
  for (let i = 1; i < a.length; i++) {
    here = Math.max(a[i], here + a[i]);    // start again, or extend
    best = Math.max(best, here);
  }
  return best;
}
```

### Common mistakes

- Starting `best` at 0.
- Resetting `here` to 0 and losing the all-negative case.
- Reading "subarray" as "subsequence". For a subsequence you would just add all positive numbers.

### In testing work

Good cases: one item, all negative, all positive, and a big negative in the middle where the answer should *not* cross it. Comparing with a two-loop brute force on random arrays finds mistakes quickly.

### Say it in an interview

"At each position I only need the best sum ending there."

Then they usually push:

- **"Return the stretch itself."** Remember the start index whenever you restart, and copy start and end whenever `best` improves.

## Hashing with an invariant

**What it is.** A map or set that always holds a stated fact about what you have passed. That stated fact is the **invariant**.

**How it works.** Say the invariant first, for example "the map holds how often each prefix sum appeared so far", then the code follows.

### A worked example

Count stretches with sum 3 in `[1, 2, 1, 2]`. Start with `{0: 1}`. Running sums are 1, 3, 4, 6; at each, look up `sum − 3`: 0 found once (at 3), 1 found once (at 4), 3 found once (at 6). Three stretches.

### Step by step

1. Say what the map means.
2. Query it for the current item.
3. Update it so the sentence stays true.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Query before update | The current item is not yet "passed" |
| 2 | Seed the empty case | For example prefix sum zero seen once |

### In detail

**longestConsecutive:** put all in a set. Start counting only at numbers *without* a predecessor. The inner loop then touches each number once in total: O(n), although it looks nested.

### In code

```ts
function longestConsecutive(a: number[]): number {
  const all = new Set(a);
  let best = 0;
  for (const x of all) {
    if (all.has(x - 1)) continue;          // not the start of a run
    let end = x;
    while (all.has(end + 1)) end++;
    best = Math.max(best, end - x + 1);
  }
  return best;
}
```

### Common mistakes

- Looping over the original array, so duplicated starts repeat the same walk.
- A map entry set before the query, so an item pairs with itself.
- Using arrays or objects as keys. They compare by identity, so build a string key.

### In testing work

The habit of writing the invariant transfers directly to assertions: "every order in the list appears exactly once in the export" is a map of counts and one check.

### Say it in an interview

"The map holds how often each prefix sum has occurred before this index."

Then they usually push:

- **"What is the worst case of a hash map?"** O(n) per lookup if everything collides. In interviews we assume average O(1) and say so.

## Matrices

**What it is.** An array of rows: a grid, read as `grid[row][col]`.

**How it works.** Neighbours are the four moves `[1,0], [-1,0], [0,1], [0,-1]`. Check the bounds before reading.

### A worked example

```ts
const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
for (const [dr, dc] of dirs) {
  const r = row + dr, c = col + dc;
  if (r >= 0 && r < rows && c >= 0 && c < cols) visit(r, c);
}
```

### Step by step

1. Note rows and columns.
2. Define the directions.
3. Check bounds, then visited.
4. Mark when queued.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | `grid[row][col]`, not x, y | Frequent bug |
| 2 | Changing the input saves memory | Ask if allowed |

### In detail

- **Rotate 90° clockwise:** transpose, then reverse each row. Counter-clockwise: transpose, then reverse each column.
- **Spiral:** four borders. After the top row and right column, *check again* that a row and column are left. A single row or column is the trap.
- **Diagonals:** `r − c` is constant in one direction, `r + c` in the other.
- **Mark in place:** use the first row and column as notes, for O(1) memory.

### A worked example

Rotate 90° clockwise, in two moves:

```text
1 2 3    transpose    1 4 7    reverse rows    7 4 1
4 5 6    ───────►     2 5 8    ───────►        8 5 2
7 8 9                 3 6 9                    9 6 3
```

### Common mistakes

- Using the number of rows as the number of columns. Test with a 2 × 3 grid, not only a square one.
- Transposing the whole square twice: the inner loop must start at the diagonal.
- Reading `grid[r][c]` before checking that row `r` exists.

### In testing work

Test matrices are grids too: browsers by operating systems by roles. Walking them, and leaving out combinations that cannot exist, is the same bounds-and-rules code.

### Say it in an interview

"I treat each cell as a node with up to four neighbours."

Then they usually push:

- **"Can you do it without extra memory?"** Say what you would overwrite, and ask whether the caller allows the input to change.

## Next permutation

**What it is.** Given an arrangement, produce the next larger one in dictionary order.

**How it works.** From the right, find the first digit that can grow, swap it with the next larger one behind it, then reverse the tail to make it as small as possible.

### A worked example

`1 3 5 4 2`: from the right, `3` is the first smaller than its neighbour. Swap it with `4`, the smallest larger value behind it: `1 4 5 3 2`. Reverse the tail: `1 4 2 3 5`.

### Step by step

1. Find the first position from the right that is smaller than its neighbour.
2. Swap it with the next larger value in the tail.
3. Reverse the tail.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The tail is in falling order | So reversing sorts it |
| 2 | If no position exists, reverse all | It was the largest |

### In detail

`1 3 5 4 2` → ?

1. From the right, find the first drop: 3 < 5. The tail `5 4 2` is already the largest arrangement.
2. Swap 3 with the *smallest larger* one in the tail: 4. → `1 4 5 3 2`
3. Reverse the tail: `1 4 2 3 5`.

### In code

```ts
function nextPermutation(a: number[]): void {
  let i = a.length - 2;
  while (i >= 0 && a[i] >= a[i + 1]) i--;          // find the first that can grow
  if (i >= 0) {
    let j = a.length - 1;
    while (a[j] <= a[i]) j--;                      // smallest larger one
    [a[i], a[j]] = [a[j], a[i]];
  }
  for (let l = i + 1, r = a.length - 1; l < r; l++, r--) [a[l], a[r]] = [a[r], a[l]];
}
```

### Common mistakes

- `>` instead of `>=`, which breaks on equal values such as `1 5 5`.
- Sorting the tail, which works but costs n log n for something already in falling order.

### In testing work

It generates orderings one at a time without storing them all, which is how you can try every order of a few events to expose an order dependency. Past 8 events the count is too large (8! = 40,320), so sample instead.

### Say it in an interview

"I find the rightmost place that can grow, grow it as little as possible, and make the rest as small as possible."

### Say it in an interview

"I change as little as possible as far to the right as possible."

## Strings

**What it is.** Text as a sequence of characters.

### A worked example

```ts
const isAnagram = (a: string, b: string) => [...a].sort().join('') === [...b].sort().join('');
```

Simple and O(n log n). With counts it is O(n). Say both.

### Step by step

1. Ask about character set and case.
2. Count or index characters.
3. Build output in an array.
4. Join once.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Strings are immutable | Repeated copying costs |
| 2 | `.length` counts UTF-16 units | Emoji count as two |

### In detail

- Comparing or slicing costs O(length). It is easy to forget it in the complexity.
- **Anagram in a window:** fixed-size counts, and one number for "letters that match".
- **Pattern search:** brute force O(nm). KMP is O(n + m): the table stores, for each position, the longest prefix that is also a suffix, so the text pointer never goes back. Rabin-Karp uses a rolling hash and must verify hits. Know the ideas; writing KMP is rarely asked.

### In code

```ts
function sameLetters(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const count = new Map<string, number>();
  for (const c of a) count.set(c, (count.get(c) ?? 0) + 1);
  for (const c of b) {
    const left = count.get(c);
    if (!left) return false;               // missing or used up
    count.set(c, left - 1);
  }
  return true;
}
```

### Common mistakes

- Indexing `s[i]` over emoji, which splits them. `for (const c of s)` reads whole code points.
- Forgetting case, spaces and accents until the interviewer asks.

### In testing work

Text bugs are a rich test area: very long names, emoji, right-to-left text, leading spaces, and two Unicode spellings of the same letter (`normalize('NFC')` makes them equal).

### Say it in an interview

"Are the characters only lowercase letters? Then an array of 26 counts is enough."

Then they usually push:

- **"And if the text is a 10 GB file?"** Count while reading it in chunks. Memory depends on the number of different characters, not on the file size.

## Basics you must be able to explain

**What it is.** The short answers an interviewer expects without thinking time.

### A worked example

| Operation | Cost | Why |
|---|---|---|
| `a[i]` | O(1) | address is calculated |
| `push`, `pop` | O(1) amortised | at the end |
| `unshift`, `splice` in front | O(n) | items move |
| `includes` | O(n) | looks one by one |

### Step by step

1. Give the definition.
2. Give the cost.
3. Give one use.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Answer short first | Then expand if asked |

### In detail

**What is an array in memory?** One block, items side by side. To find item 500, the computer calculates `start + 500 × size`: one step, whatever the length. Inserting at the front means moving all others: O(n). JavaScript arrays are more flexible than that, but this is the model to use in an interview.

**Subarray, subsequence, subset.** For `[1, 2, 3, 4]`: `[2, 3]` is a *subarray* (contiguous). `[1, 3]` is a *subsequence* (order kept, gaps allowed). A *subset* ignores order. There are about n²/2 subarrays, but 2ⁿ subsequences. **One word in the problem changes the pattern:** contiguous suggests a window or prefix sums, a subsequence suggests dynamic programming.

**In place** means O(1) extra memory. The typical technique is a *write pointer*:

```ts
function moveZeroes(a: number[]): void {
  let write = 0;                                  // everything before `write` is finished
  for (let read = 0; read < a.length; read++) {
    if (a[read] !== 0) [a[write++], a[read]] = [a[read], a[write]];
  }
}
```

The comment is the *invariant*. If you can say it, you can prove the code.

### Common mistakes

- Saying "array lookup is O(1)" and then using `find`, which searches and is O(n).
- Mixing up subarray and subsequence.
- Calling an algorithm in place while it builds a copy with `slice` or spread.

### In testing work

"Contiguous or not" also matters when asserting on logs: "these three lines appear in order" allows gaps (a subsequence), while "these three lines appear together" does not.

### Say it in an interview

"Reading by index is O(1); inserting at the front is O(n) because everything moves."

## In depth: minWindow, complete

| Change to the window for target `AAB` | Missing total |
|---|---|
| Add A | 2 |
| Add B | 1 |
| Add A | 0 |
| Remove either of those two A's | 1 |

A **frequency map** counts letters instead of just recording which letters appear. The window `AB` contains both kinds of letter but still needs a second A. Once the missing count is zero, record the window and move its left edge until removing one more character would make it invalid. The right edge then continues to search for the next candidate.

*The shortest part of `text` that contains all letters of `need`, including repeats.*

```ts
function minWindow(text: string, need: string): string {
  if (need === '') return '';
  // Use the same unit for the target and the text: Unicode code points.
  const letters = Array.from(text);
  const target = Array.from(need);
  const missing = new Map<string, number>();       // > 0: still needed, < 0: more than needed
  for (const c of target) missing.set(c, (missing.get(c) ?? 0) + 1);
  let open = target.length;
  let bestStart = 0;
  let bestLength = Infinity;
  let left = 0;
  for (let right = 0; right < letters.length; right++) {
    const c = letters[right];
    if ((missing.get(c) ?? 0) > 0) open--;         // this copy was really needed
    if (missing.has(c)) missing.set(c, missing.get(c)! - 1);
    while (open === 0) {                           // valid: record, then try to shrink
      const length = right - left + 1;
      if (length < bestLength) {
        bestStart = left;
        bestLength = length;
      }
      const out = letters[left++];
      if (missing.has(out)) {
        missing.set(out, missing.get(out)! + 1);
        if (missing.get(out)! > 0) open++;         // we lost one that was needed
      }
    }
  }
  if (bestLength === Infinity) return '';
  return letters.slice(bestStart, bestStart + bestLength).join('');
}
```

Traced for text `AAB`, need `AB`:

| right | Letter | A | B | open | Action |
|---|---|---|---|---|---|
| 0 | A | 0 | 1 | 1 | |
| 1 | A | −1 | 1 | 1 | A second A is spare, so `open` stays |
| 2 | B | −1 | 0 | 0 | Record `AAB`. Drop A: 0, still valid. Record `AB`. Drop A: 1, not valid |

Result `AB`. The code records the best span and copies it only once. Arrays keep indexing consistent for code points such as `😀`. A user-perceived letter can still span multiple code points, such as a base letter plus a combining accent. Clarify the expected unit if the interview question cares about matching those as one.

## In depth: why "exactly k" becomes two windows

| Number of distinct values | Counted by at most 2? | Counted by at most 1? | Survives subtraction? |
|---|---|---|---|
| 1 | Yes | Yes | No |
| 2 | Yes | No | Yes |
| 3 | No | No | No |

For a fixed right edge, once a starting point produces a valid “at most” window, every later start is also valid because it removes values. If both ends are inclusive, the count of valid starts is `right - left + 1`. Count each subarray once by its right edge. Subtracting the two counts leaves exactly two distinct values.

Count the parts of `[1, 2, 1]` with *exactly* 2 different numbers. A window needs a rule that flips once. "At most 2" does: growing can only make it worse. "Exactly 2" does not: 1 is too few, then 2 is right, then 3 too many.

At most 2: `[1] [2] [1] [1,2] [2,1] [1,2,1]` = 6. At most 1: `[1] [2] [1]` = 3. Exactly 2: 6 − 3 = **3**.

How does a window *count*? For each right end, all starts from `left` to `right` are valid: `right − left + 1` of them. Add this up.

## Under fire: follow-ups with spoken answers

**"Two loops inside each other. How is this O(n)?"**
"I count the movements, not the loops. `right` goes from 0 to n once. `left` also only moves forward, so at most n times over the *entire* run, not per step. Together that's at most 2n."

**"Why may you move the lower wall in maxArea?"**
"Because every other pair with this wall is worse. The width gets smaller, and the height can't be more than this wall. So I've already seen its best area. I'm not skipping possibilities, I'm excluding them."

**"Your sliding window works. Now there are negative numbers."**
"Then it's no longer correct. The window relies on this: if the sum is too big, removing from the left makes it smaller. With negatives, removing can make it bigger. I change to prefix sums with a map: how many earlier sums equal the current one minus k?"

**"Is your two-pointer solution for pairs correct with duplicates?"**
"For 'does a pair exist', yes. For 'list all different pairs', I have to skip equal values after a hit, or I report the same pair twice. Which one do you need?"

**"The array has a billion numbers and doesn't fit into memory."**
"One-pass methods still work as a stream: Kadane, counting, minimum so far. Two pointers from both ends need access to both ends of the file, which is possible in blocks. A map of a billion entries is the problem. Then I'd split by hash into files and handle each one."

## Ladder: subarray questions

- **L1. Longest part with at most k different letters?** Window with counts. O(n).
- **L2. *Exactly* k different?** atMost(k) − atMost(k − 1). For counting, not for the longest.
- **L3. Sum at least k, with negatives, shortest?** Prefix sums with a monotonic queue of prefixes: remove from the front when the condition holds, from the back when the new prefix is smaller.
- **L4. As a stream over many machines?** Each part keeps a summary that can be combined. For the largest sum: total, best prefix, best suffix, best inside. Two summaries merge in O(1), like a segment tree.

## Practice

**Here** (`practice/exercises/05-arrays.ts`): maxArea, maxSubarray, productExceptSelf, longestConsecutive, subarraySum, insertInterval, rotateMatrix, spiralOrder, threeSum, nextPermutation, trapRain, minWindow.

**More, by their usual names on judge sites:** Best Time to Buy and Sell Stock · Move Zeroes · Longest Repeating Character Replacement · Permutation in String · Subarrays with K Different Integers · Set Matrix Zeroes · First Missing Positive · Meeting Rooms II · Shortest Subarray with Sum at Least K
