# Algorithms 3. Linked lists, stacks and queues

> [!TIP]
> **Remember:** a stack holds promises. Something is waiting there until its answer arrives.

## How to study this chapter

All three structures are about **order**: who comes next, and who leaves first.

| Structure | Add | Remove | Picture |
|---|---|---|---|
| Linked list | anywhere, if you hold the node | same | a treasure hunt of clues |
| Stack | on top | from the top | a pile of plates |
| Queue | at the back | from the front | a line at a shop |

## Start with the order of three test jobs

| Operation | Queue, oldest first | Stack, newest first |
|---|---|---|
| Add A, then B, then C | A, B, C | A, B, C |
| Remove one | A | C |
| Remove another | B | B |

A **queue** is first in, first out. A **stack** is last in, first out, like a pile of plates. A **linked list** stores items in nodes. Each node holds a value and a reference to the next node. To choose a structure, write down the order the problem requires before using a name.

For list changes, draw the arrows first. In `A → B → C`, removing B means making A point to C. In a reversal, save the link from B to C before pointing B backward. Otherwise you can lose the only path to C.

## Linked lists: draw before you code

**What it is.** Nodes, each holding a value and an arrow to the next node.

```ts
type Node = { value: number; next: Node | null };
```

**How it works.** To reverse, walk the list and turn each arrow around. Keep three names: previous, current, next.

<!-- sim: reverse-list -->

### Step by step

1. Draw the nodes.
2. Mark your pointers.
3. Apply one step on paper.
4. Code that step.
5. Test empty, one and two nodes.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Never lose the only reference | Save first |
| 2 | Return the right head | It often changes |

### In detail

```mermaid
flowchart LR
  subgraph Before
    a1["prev"]:::sys --> b1["cur"]:::key --> c1["next"]:::sys
  end
  subgraph After
    b2["cur"]:::key --> a2["prev"]:::sys
    c2["next: saved first!"]:::good
  end
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Four tools solve nearly all list problems:

1. **Dummy head:** no special case for the first node.
2. **Slow and fast:** middle, cycle.
3. **Gap of k:** for "k-th from the end", start one pointer k steps earlier.
4. **Reverse a part:** remember the node before it, and its first node, which becomes its last.

**Combined:** *Is the list a palindrome, with O(1) memory?* Find the middle, reverse the second half, compare, and restore it. Mention the restoring: changing the caller's data is a side effect.

### A worked example

Remove the value 2 from `1 → 2 → 3`, with a dummy in front:

| Step | List | What happens |
|---|---|---|
| start | `D → 1 → 2 → 3` | `prev` is D |
| 1 | `prev` moves to 1 | the next value is 2 |
| 2 | `D → 1 → 3` | `prev.next = prev.next.next` |

Return `dummy.next`. The same code removes the first node with no special case.

### Common mistakes

- Overwriting `next` before saving it.
- Returning the old head after it moved or was removed.
- Comparing values where identity is meant: two nodes can both hold 5.
- Not testing a list of one node.

### In testing work

Test data for lists should include: empty, one, two, the target first, the target last, and a loop if the code claims to handle one. A test that walks the result needs a step limit, or a bug that creates a loop hangs the run instead of failing it.

### Say it in an interview

"Let me draw three nodes and move the pointers once."

Then they usually push:

- **"Array or linked list here?"** An array unless you must insert or remove next to a node you already hold. Arrays are faster to read in practice.

## Why Floyd's cycle trick works

**What it is.** Detecting a loop with two walkers, one moving one step and one moving two.

**How it works.** Once both are inside the loop, the gap between them shrinks by one each turn, so they must meet. It uses O(1) memory.

### Step by step

1. Move slow one and fast two.
2. If fast reaches the end, there is no cycle.
3. If they meet, restart one at the head.
4. Step both by one; they meet at the cycle's start.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The gap shrinks by one per turn | So they cannot jump past for ever |
| 2 | A visited set is simpler | It costs O(n) memory |

### In detail

Distance head → cycle start: a. Start → meeting point: b. Rest of the cycle: c.

- Slow walked a + b. Fast walked a + b + some full rounds.
- Fast is twice as fast: 2(a + b) = a + b + n(b + c), so a = (n − 1)(b + c) + c.
- So walking **a** steps from the head, or from the meeting point, ends at the same node: the cycle start.

The same trick finds a duplicate in an array of n + 1 numbers from 1 to n, with `i → nums[i]` as the "next" pointer.

### A worked example

`1 → 2 → 3 → 4 → 5 → 3` (5 points back to 3):

| Turn | Slow | Fast |
|---|---|---|
| start | 1 | 1 |
| 1 | 2 | 3 |
| 2 | 3 | 5 |
| 3 | 4 | 4 |

They meet at 4. Now one walker from the head and one from 4, one step each: 1 and 4, then 2 and 5, then 3 and 3. The loop starts at 3.

### In code

```ts
function cycleStart(head: ListNode | null): ListNode | null {
  let slow = head, fast = head;
  while (fast?.next) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) {
      let p = head;
      while (p !== slow) { p = p!.next; slow = slow!.next; }
      return p;
    }
  }
  return null;
}
```

### Common mistakes

- Comparing before moving, so both walkers are equal at the start.
- Checking `fast` but not `fast.next`, which crashes on a list without a loop.

### In testing work

The same problem is a circular dependency: a fixture that needs a fixture that needs the first one, or redirects that lead back to each other. Detect it and fail with the path, instead of timing out.

### Say it in an interview

"Inside the loop the faster one closes the gap by one each step, so they meet."

## Stacks

**What it is.** Last in, first out.

**How it works.** `push` adds, `pop` takes the newest. Function calls work this way, which is why recursion can be rewritten with a stack.

### A worked example

Next warmer day for `[30, 28, 29, 35]`: push index 0, push 1. Day 29 is warmer than 28, so pop 1: it waited 1 day. Push 2. Day 35 pops 2, then 0. Each day is pushed once and popped once.

### Step by step

1. Decide what waits on the stack.
2. Push.
3. Pop when the current item resolves it.
4. Deal with leftovers.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Amortised O(n) | Each item enters and leaves once |
| 2 | Store indexes for widths | As in histogram problems |

### In detail

```mermaid
flowchart TD
  Q{"Signal?"}:::key
  Q -->|"brackets, nesting"| A["Push what must close"]:::good
  Q -->|"evaluate, undo, nested repeat"| B["Push the state before going deeper"]:::good
  Q -->|"next larger or smaller, spans"| C["Monotonic stack"]:::good
  Q -->|"recursion too deep"| D["Your own stack instead"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
```

### Monotonic stack: largest rectangle

For each bar: how far can it extend left and right before a *lower* bar? Keep a stack of rising bars. A lower bar arrives: everything higher ends here.

Heights `2 1 5 6 2 3`:

| i | h | Popped: height × width | Stack (heights) |
|---|---|---|---|
| 0 | 2 | | 2 |
| 1 | 1 | 2×1 = 2 | 1 |
| 2 | 5 | | 1 5 |
| 3 | 6 | | 1 5 6 |
| 4 | 2 | 6×1 = 6, **5×2 = 10** | 1 2 |
| 5 | 3 | | 1 2 3 |
| end | 0 | 3×1 = 3, 2×4 = 8, 1×6 = 6 | |

**Width:** from after the new top of the stack to before i. It is not `i − popped index`. That is the classic bug: `2` at index 4 spans 4 bars, because 5 and 6 to its left were higher.

*Follow-up:* the largest rectangle of 1s in a grid. Each row becomes a histogram: O(rows × cols).

### Calculators

Two ideas are enough. (1) Keep finished terms on a stack; `*` and `/` change the last term at once; at the end, add up. (2) "(" starts the same procedure again: recursion. Watch for numbers with several digits, spaces, and division toward zero.

*What an SDET adds:* compare against a trusted evaluator with random valid expressions.

### In code

```ts
function warmer(t: number[]): number[] {
  const wait = new Array(t.length).fill(0);
  const stack: number[] = [];                    // days still waiting, temperatures falling
  for (let i = 0; i < t.length; i++) {
    while (stack.length && t[stack.at(-1)!] < t[i]) {
      const day = stack.pop()!;
      wait[day] = i - day;
    }
    stack.push(i);
  }
  return wait;
}
```

### Common mistakes

- Popping or peeking an empty stack. In bracket matching, `")("` is the case that finds it.
- Returning true while openers are still on the stack.
- `<=` instead of `<`, which treats an equal day as warmer.

### In testing work

Stack traces are this structure: the top line is where it failed, the lines below are who called. Checking that every "open" has a matching "close", in reverse order, is how you validate nested logs or setup and teardown order.

### Say it in an interview

"A monotonic stack keeps only candidates that can still matter."

Then they usually push:

- **"Why is it O(n) with a loop inside?"** Each index is pushed once and popped at most once.

## Queues

**What it is.** First in, first out.

### Step by step

1. Push at the back.
2. Read at the head index.
3. Advance the head.
4. For window maximum, drop weaker items from the back and old ones from the front.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | `shift` is O(n) | Use an index |
| 2 | Two stacks can make a queue | A classic question |

### In detail

**Monotonic queue: maximum of each window.** Keep indexes whose values *fall*. A new larger value makes all smaller ones before it useless for good: they are older *and* smaller. The front is the maximum; drop it when it leaves the window.

```text
nums 1 3 -1 -3 5, k = 3        (values in the queue)
1           [1]
3           [3]            1 is useless now
-1          [3 -1]         max 3
-3          [3 -1 -3]      max 3
5           [5]            max 5
```

**Queue from two stacks:** push into `in`. To pop, use `out`; when it is empty, pour everything over. Each item moves once, so O(1) amortized. A favorite for testing whether you understand *amortized*.

**Ring buffer:** fixed array, start index and count. O(1) and no growing memory. Used for logs and "last n events".

### A worked example

A rate limit of 3 requests per 10 seconds, with requests at 1, 2, 3, 4 and 12:

| Time | Queue after dropping old entries | Allowed? |
|---|---|---|
| 1, 2, 3 | 1 2 3 | yes, yes, yes |
| 4 | 1 2 3 | no, already full |
| 12 | 3 | yes: 1 and 2 are older than 10 s |

### Common mistakes

- `shift()` on a long queue inside a loop.
- In a sliding maximum, storing values instead of indexes, so you cannot tell when one leaves.
- Forgetting that a real job queue can deliver the same job twice.

### In testing work

Work queues are everywhere in test infrastructure. Test order, an empty queue, a job that fails and returns, two consumers at once, and what happens when the queue grows faster than it drains.

### Say it in an interview

"A deque of indexes in falling value order gives the window maximum in O(n)."

Then they usually push:

- **"Make it safe with several workers."** In one process, take the item with no `await` between the check and the removal. Across machines, you need a broker that hides a taken message until it is acknowledged.

## Design problems in this family

**What it is.** Building a structure that must do several operations quickly.

**How it works.** List the operations and their required cost, then combine structures until each is met.

### Step by step

1. List operations and required costs.
2. Choose structures for each.
3. Define what keeps them in step.
4. Implement and test a sequence.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Every operation updates all structures | Or they disagree |
| 2 | State the invariant | Debugging gets easy |

### In detail

| Problem | Combination |
|---|---|
| LRU cache | Map + doubly linked list |
| LFU cache | Map + one list per frequency + smallest frequency |
| Min stack | Stack of (value, minimum so far) |
| Random element, insert and delete in O(1) | Array + map to index; swap with the last to delete |
| Hit counter for the last 5 minutes | Ring of 300 buckets with timestamps |

Idea behind all: *each structure repairs the weakness of the other.*

### A worked example

LRU cache of size 2, newest first:

| Operation | Order | Result |
|---|---|---|
| put a, put b | b, a | |
| get a | a, b | hit, a becomes newest |
| put c | c, a | b is evicted |
| get b | c, a | miss |

In JavaScript a `Map` keeps insertion order, so delete and re-insert gives the same behaviour in a few lines:

```ts
get(k) { if (!m.has(k)) return; const v = m.get(k); m.delete(k); m.set(k, v); return v; }
```

(Inside a class, with `m` as its field.) Say that you know this shortcut, and offer the linked list version if they want the structure itself.

### Common mistakes

- Updating one structure and not the other.
- Counting an update of an existing key as a new entry and evicting wrongly.
- Forgetting that reading also counts as use.

### In testing work

Test a cache by sequences, not single calls: fill to capacity, touch the oldest, add one more, check who left. Compare random sequences against a slow model built from a plain array.

### Say it in an interview

"A map gives the node at once, and a doubly linked list moves it to the front in O(1)."

Then they usually push:

- **"Add an expiry time."** Store the time with each entry, treat an expired one as missing on read, and pass the clock in so a test can move it.

## Basics you must be able to explain

**What it is.** The short definitions and costs behind everything above.

### Picture it

A stack is the "undo" button. A queue is the printer. A linked list is a train where you can unhook one carriage without moving the rest.

### Step by step

1. Say the order rule.
2. Say the costs.
3. Say a real use.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Linked list access is O(n) | No jumping |

### In detail

**What is a linked list?** Each node knows its value and where the next node is. There is no index: for the 500th item you walk 500 steps. In exchange, inserting after a node you *already hold* changes two pointers.

```ts
type ListNode = { value: number; next: ListNode | null };

function reverse(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null;
  let cur = head;
  while (cur) {
    const next: ListNode | null = cur.next;   // 1. save, or the rest is lost
    cur.next = prev;                          // 2. turn the arrow
    prev = cur;                               // 3. move both forward
    cur = next;
  }
  return prev;                                // cur is null, prev is the new head
}
```

| Step | prev | cur | List so far |
|---|---|---|---|
| start | null | 1 | 1→2→3 |
| 1 | 1 | 2 | 1→null, 2→3 |
| 2 | 2 | 3 | 2→1→null, 3 |
| 3 | 3 | null | 3→2→1→null |

**Why return `prev` and not `head`?** `head` is still the node 1, now the *last* one. This is a frequent mistake.

**Why a dummy node?** To delete a node you need the one *before* it. The first node has none, so you would need a special case. With a dummy in front, each real node has a predecessor. Return `dummy.next`.

**What is a stack for, really?** For things that must be finished in reverse order. When function A calls B, and B calls C, then C must finish first. That is why recursion uses a stack, and why you can turn each recursion into a loop with your own stack.

### Common mistakes

- Saying a linked list is "faster for insertion" without adding "once you hold the node". Finding it is O(n).
- Mixing up the two orders: a stack is last in, first out; a queue is first in, first out.

### In testing work

Undo features are stacks and notification delivery is a queue. Knowing which one a feature claims to be tells you which order to assert.

### Say it in an interview

"The call stack is a stack; a job runner is a queue."

## In depth: LRU cache, fully explained

| Operation with capacity 2 | Newest → oldest |
|---|---|
| Put A, then B | B → A |
| Get A | A → B |
| Put C | C → A, B evicted |

**LRU** means least recently used. Reading an entry changes its recency just like putting it. The map finds the existing node and the list moves it in constant time by changing neighboring links. When you evict B, remove it from both structures. Test updating an existing key at capacity so you can catch a duplicate node or an unnecessary eviction.

*`get` and `put` in O(1). When it is full, remove the one that was not used for longest.*

A map alone finds items at once, but does not know which is oldest. A list alone knows the order, but searching takes O(n). Together: the map points **directly at the list node**.

```mermaid
flowchart LR
  M["Map: key → node"]:::key -.-> B
  H["head: newest"]:::good <--> A["C"]:::sys <--> B["A"]:::sys <--> D["B"]:::sys <--> T["tail: oldest, goes first"]:::bad
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Why a *doubly* linked list?** To take a node out of the middle, you must change its *predecessor*. With single links you would have to search for it: O(n).

**Why does the node store its key?** When the oldest node is removed, you must also delete it from the map. You have the node and need its key. Forgetting this is the classic mistake.

In JavaScript, a `Map` remembers insertion order, so there is a short version:

```ts
class LRU<K, V> {
  #map = new Map<K, V>();
  #capacity: number;
  constructor(capacity: number) { this.#capacity = capacity; }
  get(key: K): V | undefined {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key)!;
    this.#map.delete(key);                    // remove and insert again = newest
    this.#map.set(key, value);
    return value;
  }
  put(key: K, value: V): void {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.#capacity) this.#map.delete(this.#map.keys().next().value!);
  }
}
```

Say: "JavaScript's Map keeps the order, so this is enough. Would you like to see the version with my own list?" Some interviewers want exactly that.

**How you test it:** capacity 2; put A, put B, *get A*, put C. Now B must be gone, not A. This single test separates LRU from "first in, first out". Then: `put` on an existing key must not remove anyone.

## Under fire: follow-ups with spoken answers

**"Why does Floyd's method always meet?"**
"Once both are in the cycle, the distance between them gets smaller by one with each step, because fast gains one. So it has to become zero, it can't jump over. That's also why fast makes *two* steps: with three, the gap would shrink by two, and it could jump over it."

**"What is the memory of your recursive list reversal?"**
"O(n), because of the call stack, even though I don't create anything. With 100,000 nodes it could overflow in JavaScript. The loop needs O(1)."

**"What does amortized mean for the queue made of two stacks?"**
"A single `pop` can be expensive, if it has to move all the items. But each item is moved only once in its life. So over n operations, the total work is O(n), and per operation O(1). If one slow operation is a problem, for example in a real-time system, amortized isn't good enough."

**"Is your LRU cache thread-safe?"**
"In JavaScript, one call runs without interruption, so the structure stays intact. But `get`, then load, then `put` is not atomic: ten requests can miss and load the same thing. I'd store the *promise* in the cache, so the others wait for the first."

**"How would you use a monotonic stack in your job?"**
"Rarely by hand, honestly. The idea of dropping what can no longer matter is useful, though: for example, for the maximum memory use in a moving window of metrics."

## Ladder: monotonic stack

- **L1. Next warmer day?** Stack of waiting days. O(n).
- **L2. Why O(n), with a loop in a loop?** Each index is pushed once and popped at most once.
- **L3. Circular array?** Go through it twice, using index modulo n, and push only in the first round.
- **L4. Values change while there are queries?** The stack is for fixed data. Use a segment tree with maxima: O(log n) for an update, and O(log n) to find the next larger one.

## Practice

**Here** (`practice/exercises/06-linear.ts`): MinStack, decodeString, cycleStart, slidingWindowMax, reverseKGroup, calculate, largestRectangle.

**More:** Remove Nth Node From End · Reorder List · Add Two Numbers · Copy List with Random Pointer · Palindrome Linked List · Find the Duplicate Number · Daily Temperatures · Asteroid Collision · Remove K Digits · Maximal Rectangle · Insert Delete GetRandom O(1) · LFU Cache
