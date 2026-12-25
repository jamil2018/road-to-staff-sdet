# Algorithms 5. Trees and tries

> [!TIP]
> **Remember:** ask two questions. What do I need from my children? What do I tell my parent?

```mermaid
flowchart TD
  Q{"Where does the information flow?"}:::key
  Q -->|"down: path, limits"| D["Pass it as a parameter"]:::good
  Q -->|"up: height, sum, found?"| U["Return it"]:::good
  Q -->|"up, but the answer may lie inside"| B["Return one thing, record another"]:::good
  Q -->|"level by level, nearest"| L["BFS"]:::good
  Q -->|"sorted order in a BST"| I["In-order"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
```

## How to study this chapter

A **tree** is nodes with children, one root and no loops. Almost every tree solution is one recursion: ask the children, combine their answers.

```mermaid
flowchart TD
  R["root 5"]:::key --> L["3"]:::sys
  R --> G["8"]:::sys
  L --> a["1 (leaf)"]:::good
  L --> b["4 (leaf)"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Depth** is steps from the root; **height** is steps down to the farthest leaf.

## Start with a tiny tree

~~~mermaid
flowchart TD
  A["8 · root"]:::sys --> B["4 · left child"]:::sys
  A --> C["11 · right child"]:::sys
  B --> D["6 · leaf"]:::key
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
~~~

A **tree** is a branching structure. The **root** is the starting node, a **child** is one step below a parent, and a **leaf** has no children. A **binary search tree** adds an ordering rule: left descendants are smaller and right descendants are larger, assuming no duplicates.

At node 6, the local parent rule says 6 is allowed to the right of 4. Root 8 still sets an upper bound for the entire left branch. So 6 must be greater than 4 and less than 8. This is why a validator carries lower and upper bounds down the tree instead of checking only each node’s parent.

## Orders

**What it is.** The order in which you visit the nodes.

| Order | Visit | In the tree above | Use |
|---|---|---|---|
| Pre | node, left, right | 5 3 1 4 8 | copy, save |
| In | left, node, right | 1 3 4 5 8 | sorted order in a BST |
| Post | left, right, node | 1 4 3 8 5 | work that needs the children first |
| Level | row by row | 5 3 8 1 4 | shortest depth |

### Step by step

1. Decide whether a node needs its children's results first.
2. Choose pre, in, post or level.
3. Write the recursion or queue.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | In-order of a BST is sorted | Useful check |
| 2 | Post-order computes from leaves up | Heights and sizes |

### In detail

```mermaid
flowchart TD
  A(("4")):::key --> B(("2")):::sys & C(("6")):::sys
  B --> D(("1")):::good & E(("3")):::good
  C --> F(("5")):::good & G(("7")):::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Order | Result | Use |
|---|---|---|
| Pre: node, left, right | 4 2 1 3 6 5 7 | Copy, serialize |
| In: left, node, right | 1 2 3 4 5 6 7 | Sorted, in a BST |
| Post: left, right, node | 1 3 2 5 7 6 4 | Sizes, delete, calculate upward |
| Level | 4 2 6 1 3 5 7 | Nearest, views |

**In-order without recursion**, often asked:

```ts
function* inorder(root?: TreeNode) {
  const stack: TreeNode[] = [];
  let node = root;
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left; }
    node = stack.pop()!;
    yield node.value;
    node = node.right;
  }
}
```

As a generator it is also the "BST iterator" problem: O(h) memory, O(1) amortized per step.

### Say it in an interview

"The answer depends on both children, so post-order."

## Information down: valid BST

**What it is.** A **binary search tree** keeps all smaller values to the left and larger to the right, for the whole subtree.

**How it works.** Pass each child the range it is allowed to be in. Comparing only with the parent is the classic mistake.

### A worked example

```mermaid
flowchart TD
  A["10"]:::sys --> B["5"]:::sys
  A --> C["15"]:::sys
  C --> D["6"]:::bad
  C --> E["20"]:::sys
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

6 is smaller than its parent 15, so a local check passes. But it sits to the right of 10 and must be larger than 10.

### Step by step

1. Call with an open range.
2. Fail if the value is outside.
3. Left child gets a new upper bound, right child a new lower bound.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Checking only parent and child is wrong | Deep violations pass |
| 2 | Ask about duplicates | Define strictness |

### In detail

Wrong: compare a node only with its children. In the tree below, 4 is a legal left child of 8, but it lies in the right half of 5.

```mermaid
flowchart TD
  A(("5")):::sys --> B(("3")):::good & C(("8")):::sys
  C --> D(("4")):::bad & E(("9")):::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Pass the allowed range down: 8 gets (5, ∞), so its left child gets (5, 8). 4 is outside.

### Say it in an interview

"Each node inherits limits from all its ancestors."

## Information up, answer inside

**What it is.** Each call returns one thing to its parent and also updates a best answer on the side.

**How it works.** Diameter: return the height, record `left height + right height`.

### A worked example

```ts
let best = 0;
function height(n: Node | null): number {
  if (!n) return 0;
  const l = height(n.left), r = height(n.right);
  best = Math.max(best, l + r);      // path through n
  return 1 + Math.max(l, r);         // what the parent can use
}
```

### Step by step

1. Define the returned value.
2. Get both children.
3. Update the global best.
4. Return the single-path value.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Return and record are different things | The key insight |
| 2 | Clamp negative gains to zero in path sums | A bad branch is skipped |

### In detail

**Longest path (diameter), largest path sum, balanced tree** are one problem.

- *To the parent* you can only give a path that goes **down one side**.
- *The best answer* may **bend** at this node: left + node + right. Record it outside.

```text
        -10            node 20: down = 20 + max(15, 7) = 35    bend = 15 + 20 + 7 = 42  ← best
        /  \           node -10: down = -10 + 35 = 25          bend = 9 - 10 + 35 = 34
       9    20
           /  \
         15    7
```

Drop negative branches with `Math.max(0, …)`. Start "best" at −∞, for trees with only negative values.

### Say it in an interview

"The parent can only extend one side, but the best path may use both here."

## Lowest common ancestor

**What it is.** The deepest node that has both targets below it.

**How it works.** Search both sides. If each side finds one target, this node is the answer.

### Picture it

A family tree: the closest shared grandparent of two cousins is where the two branches meet.

### Step by step

1. Return the node if it is a target or empty.
2. Search left and right.
3. If both found, return this node, else the one found.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Assumes both exist | Verify if not guaranteed |
| 2 | In a BST, walk by value | O(height) |

### In detail

Return what you find: a, b, or nothing. If *both* sides report something, this node is the answer; otherwise pass on what was found.

- **BST:** simply walk: both smaller, go left; both larger, go right; else here. O(h).
- **With parent pointers:** the same as "where do two lists meet".
- **Many queries:** store the 2^k-th ancestor of each node (binary lifting): O(log n) per query.
- **What if one is missing?** The simple version then lies. Count the hits. Ask about it first.

### Say it in an interview

"The split point of the two targets is the answer."

## Build and serialize

**What it is.** Turning a tree into text and back.

**How it works.** Write pre-order with a mark for every missing child, so the shape is not lost.

### A worked example

The tree `2` with children `1` and `3` writes as `2,1,#,#,3,#,#`. Reading left to right rebuilds it exactly.

### Step by step

1. Write value or a null mark, pre-order.
2. Read in the same order.
3. Build left, then right.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Without null marks the shape is ambiguous | Two traversals are needed |

### In detail

Pre-order says *what the root is*; in-order says *what is left of it*. A map from value to in-order index avoids searching: O(n) instead of O(n²).

One order alone is not unique, unless you also write down the empty places. This is why `1,2,#,#,3,#,#` is enough. *SDET follow-up:* test it with the property `deserialize(serialize(t))` equals `t`, on random trees, including one-sided ones, negative values and depth 10,000 (recursion!).

### Say it in an interview

"The marks let one traversal rebuild the tree exactly."

## BST operations

**What it is.** Find, add and delete in a binary search tree.

### A worked example

Insert 1, 2, 3, 4 in order and every node goes right: the "tree" is a list and search takes 4 steps, not 3. Balanced trees rotate to avoid this.

### Step by step

1. Compare.
2. Go left or right.
3. Insert at the empty spot.
4. For delete with two children, replace with the next larger value.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Cost follows height | Balance matters |

### In detail

- **Delete a node with two children:** replace its value with the smallest one of the right subtree, then delete that one there.
- **k-th smallest:** in-order, stop at k. For many queries, store subtree sizes: O(h).
- **Balanced?** A plain BST from sorted input becomes a list: O(n). AVL and red-black trees rotate to stay at O(log n). B-trees have many keys per node, because disks read pages. Know *why*; nobody asks you to write rotations.

### Say it in an interview

"Balanced trees rotate to keep the height logarithmic."

## Tries

**What it is.** A tree of letters where words with the same beginning share a path.

**How it works.** Each node maps a letter to a child and marks where a word ends. Finding a prefix costs its length, however many words there are.

### A worked example

```mermaid
flowchart TD
  R["root"]:::key --> C["c"]:::sys --> A["a"]:::sys
  A --> T["t ✓ cat"]:::good
  A --> R2["r ✓ car"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

`ca` is shared. Asking for words starting with `ca` walks two steps.

### Step by step

1. Start at the root.
2. Follow or create a child per letter.
3. Mark the end of a word.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A prefix is not a word | Check the mark |
| 2 | Memory can be large | Many nodes |

### In detail

```mermaid
flowchart TD
  R(("root")):::sys --> L(("l")):::sys --> O(("o")):::sys --> G(("g ✓")):::good --> I(("i")):::sys --> N(("n ✓")):::good
  O --> A(("a")):::sys --> D(("d ✓")):::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Words `log`, `login`, `load`. Searching costs the word's length, however many words there are. The end mark matters: without it, `logi` would count as a word.

- **Autocomplete:** store the top 5 at each node: fast reading, slower writing.
- **Wildcard `.`:** try all children at this place.
- **Many words in a letter grid:** walk the grid and the trie *together*, and stop as soon as no word begins this way. Remove found words, so that branches die. That is "Word Search II".

### Say it in an interview

"Lookup depends on the word length, not the dictionary size."

## Range questions: segment tree and Fenwick tree

**What it is.** Structures for "sum or minimum of a range" when the values keep changing.

**How it works.** They store totals of blocks, so both update and question cost O(log n).

### Picture it

Shop totals per shelf, per aisle and per floor. When one item changes, you update three totals, not every item.

### Step by step

1. Store block totals.
2. On update, fix the blocks containing the index.
3. On query, add the blocks that cover the range.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Static data needs only prefix sums | Do not over-build |
| 2 | Fenwick is shorter, segment tree more general | Choose by need |

### In detail

"Sum of l..r, while values change." A prefix sum needs O(n) per update. These trees need O(log n) for both.

```ts
class Fenwick {
  #tree: number[];
  constructor(n: number) { this.#tree = new Array(n + 1).fill(0); }
  add(i: number, delta: number) { for (i++; i < this.#tree.length; i += i & -i) this.#tree[i] += delta; }
  sum(count: number) { let s = 0; for (let i = count; i > 0; i -= i & -i) s += this.#tree[i]; return s; } // first `count` items
}
```

`i & -i` is the lowest set bit: the length of the piece that this place is responsible for. It is rare in SDET rounds. Knowing *when* it fits is usually enough.

### Say it in an interview

"Updates and queries mixed: both O(log n)."

## Basics you must be able to explain

**What it is.** The definitions and costs an interviewer expects at once.

### A worked example

A balanced tree with a million nodes is about 20 levels deep, so a search touches about 20 nodes.

### Step by step

1. Define.
2. Give cost.
3. Give use.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Height decides most costs | Say it |

### In detail

| Word | Meaning |
|---|---|
| Root, leaf | The node without a parent; a node without children |
| Depth of a node | Steps from the root down to it |
| Height of a tree | Steps from the root to the deepest leaf. Some count nodes instead of steps: *ask* |
| Balanced | Left and right heights differ by at most one, at *every* node |
| Complete | All levels full, the last filled from the left: a heap |
| BST | *Everything* left is smaller, *everything* right is larger |

**Why log n?** A full tree with height 1 has 3 nodes, height 2 has 7, height 19 has about a million. In a balanced BST, each comparison removes half of the rest: 20 comparisons for a million. If you insert 1, 2, 3, 4 in order into a plain BST, it becomes a list, and it is n.

**How do you trust a recursion?** Using height as an example:

```ts
type TreeNode = { value: number; left?: TreeNode; right?: TreeNode };
const levels = (node?: TreeNode): number => (node ? 1 + Math.max(levels(node.left), levels(node.right)) : 0);
```

1. *Meaning:* "`levels(x)` returns the number of levels under and including x."
2. *Smallest case:* no node, 0 levels.
3. *Assume it works for both children.* Do not follow the calls in your head.
4. *Combine:* one more than the higher side.

If step 1 is a clear sentence, the rest is nearly automatic. If you cannot say it, no code will help.

### Say it in an interview

"A tree with n nodes has n minus 1 edges."

## In depth: maxPathSum, from idea to code

| Tree with root 5 and children 4 and 3 | Value |
|---|---|
| Best path that ends at root and can continue through a parent | 5 + 4 = 9 |
| Best complete path through root | 4 + 5 + 3 = 12 |

A simple tree path cannot branch into three arms. The recursive call sends up one usable branch, while the global best can record two branches joined at the current node. If all nodes are negative, the best complete path is the largest single node. Initialize the recorded best so zero cannot silently win when no path has sum zero.

*The largest sum along any path. It may begin and end anywhere.*

**The conflict:** a parent can continue my path only if it goes down on *one* side. But the best path may use *both*. So one number is not enough: **return** one thing, **record** another.

```ts
function maxPathSum(root: TreeNode): number {
  let best = -Infinity;
  const down = (node?: TreeNode): number => {        // best path that starts here and goes DOWN
    if (!node) return 0;
    const left = Math.max(0, down(node.left));       // a negative branch: rather leave it out
    const right = Math.max(0, down(node.right));
    best = Math.max(best, left + node.value + right); // the path may bend here
    return node.value + Math.max(left, right);        // but the parent gets only one side
  };
  down(root);
  return best;
}
```

Three typical mistakes: returning `left + value + right` (that would be a fork, not a path); starting `best` at 0 (wrong for a tree of only negative values); forgetting `Math.max(0, …)`.

The same pattern solves *diameter* (lengths instead of sums), *longest path with equal values*, and *is it balanced* (return the height, record whether a violation was found).

## In depth: iterative, when the recursion is too deep

| Current level | Emit | Build next |
|---|---|---|
| `[A]` | `[A]` | `[B, C]` |
| `[B, C]` | `[B, C]` | `[D]` if only C has a child |
| `[D]` | `[D]` | Empty, then stop |

**Iterative** means a loop manages the remaining work. Breadth-first traversal keeps an entire level in memory. Depth-first traversal with an explicit stack usually holds a path plus pending siblings in a binary tree. Choose based on the output and tree shape. A broad shallow tree stresses the breadth-first queue, while a long chain stresses recursive calls.

```ts
function levelOrder(root?: TreeNode): number[][] {
  const out: number[][] = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level.map((n) => n.value));
    level = level.flatMap((n) => [n.left, n.right].filter((c): c is TreeNode => c !== undefined));
  }
  return out;
}
```

Memory: a full tree has half of its nodes in the last level, so BFS needs O(n) there, while DFS needs only O(log n). For a tree like a list it is the opposite: BFS 1, DFS n. **"Which needs less memory?" depends on the shape.**

## Under fire: follow-ups with spoken answers

**"Your BST check compares with the parent. Is that enough?"**
"No. A node must fit *all* its ancestors, not only the direct one. In 5 with right child 8, the left child of 8 could be 4: smaller than 8, but it's in the right half of 5. So I pass down a range. Alternative: walk in-order, and check that the values rise."

**"What about duplicates in a BST?"**
"There's no universal rule, so I'd ask. Usually: not allowed, or always to the right. With 'always right', my range on this side must include the equal value."

**"Hash map or trie for a dictionary?"**
"For 'does this word exist' the map: simpler and quicker. The trie wins for prefixes: autocomplete, or stopping early in a word search. It can need much memory, because each letter is an object with its own map. If the words are fixed, a sorted array with binary search also finds prefixes, with far less memory."

**"Why does a database use a B-tree and not a binary tree?"**
"Because reading a page from disk is the expensive part, not comparing. A binary tree with a billion keys has 30 levels, so perhaps 30 reads. With some hundred keys per page, it's about four."

**"How would you test a tree function?"**
"Empty, one node, only left, only right, full, and very deep because of the recursion. Then random trees against a simple version. And for `serialize`: reading back must give the same tree."

## Ladder: recursion on trees

- **L1. Depth of a tree?** 1 + max(left, right).
- **L2. Memory?** O(h) for the call stack: log n if balanced, n at worst.
- **L3. A million nodes in one line?** Stack overflow. Use your own stack, or BFS.
- **L4. The tree does not fit on one machine?** Send subtrees to workers and combine summaries: works for everything that flows *up* (size, sum, height). For what flows down, pass the summary of the path from the root as a start value.

## Practice

**Here** (`practice/exercises/07-trees-graphs.ts`): isValidBST, lowestCommonAncestor, Trie, buildTree, wordSearch, serialize, maxPathSum.

**More:** Invert Binary Tree · Same Tree · Diameter of Binary Tree · Balanced Binary Tree · Right Side View · Path Sum III · Kth Smallest in a BST · BST Iterator · Delete Node in a BST · Vertical Order Traversal · Design Add and Search Words · Word Search II · Range Sum Query Mutable
