# Algorithms 6. Graphs

> [!TIP]
> **Remember:** most graph problems do not mention a graph. Ask: what is a node, and what is one step?

```mermaid
flowchart LR
  Q{"What is asked?"}:::key
  Q -->|"reachable? how many groups?"| D["DFS, BFS or union-find"]:::good
  Q -->|"fewest steps"| B["BFS"]:::good
  Q -->|"distance to the nearest of many"| M["BFS from all sources at once"]:::good
  Q -->|"cheapest, costs not negative"| J["Dijkstra"]:::good
  Q -->|"cheapest, negative costs or limited steps"| F["Bellman-Ford"]:::good
  Q -->|"order with dependencies"| T["Topological sort"]:::good
  Q -->|"connect everything cheaply"| K["Minimum spanning tree"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
```

## How to study this chapter

A **graph** is things and the connections between them: builds and dependencies, pages and links, rooms and doors.

```mermaid
flowchart LR
  A["Model it"]:::key --> B["Walk it: BFS, DFS"]:::sys --> C["Cycles, order"]:::sys --> D["Weights: Dijkstra"]:::sys --> E["Groups: union-find"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start by drawing one build’s dependencies

~~~mermaid
flowchart LR
  A["Build the app"]:::sys --> B["Run API tests"]:::sys
  A --> C["Run UI tests"]:::sys
  B --> D["Publish combined report"]:::good
  C --> D
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
~~~

A **graph** has nodes and edges. Here each node is a job and an arrow `A → B` means A must finish before B. This is a **directed** graph because reversing an arrow changes the relationship. A **cycle** would be a path that returns to its start. If publishing were also a prerequisite for building, no job on that cycle could go first.

An **in-degree** counts arrows pointing into a node. Start with Build at zero. Removing it makes API and UI available. Report starts at two and becomes available only after both test jobs finish. This produces a **topological order**, an execution order that respects every dependency.

## Finding the graph

**What it is.** Many problems hide a graph. Name the **nodes** and the **edges** first.

```ts
const graph = new Map<string, string[]>([['build', ['test']], ['test', ['deploy']], ['deploy', []]]);
```

### A worked example

"Turn `hit` into `cog` changing one letter at a time." Nodes are words; an edge joins words differing in one letter; "fewest changes" means BFS.

### Step by step

1. What is a state or thing?
2. What leads to what?
3. Directed, weighted?
4. Build the adjacency list.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Grids are graphs | No need to build a list |
| 2 | Sparse graphs use lists | A matrix wastes memory |

### In detail

| Problem | Node | Edge |
|---|---|---|
| Grid with walls | Cell | Neighboring cell |
| Word ladder | Word | One letter changed |
| Lock with 4 wheels | Code such as `0123` | One wheel, one step |
| Course order | Course | "Needs" |
| Water jugs | (a, b) liters | Fill, empty, pour |
| Path with keys | (cell, *keys so far*) | Step |

The last line is the most important trick in hard problems: **put into the state everything that changes what you may do next.** The same cell with a new key is a new node.

### Common mistakes

- Choosing the node too small. If a key or a remaining budget changes what you may do, it belongs in the node.
- Adding an edge in one direction only when the relation goes both ways.
- Forgetting nodes that have no edges.

### In testing work

Test dependencies, service calls and page navigation are all graphs. Drawing one shows which tests a change can affect.

### Say it in an interview

"Each word is a node and a one-letter change is an edge."

Then they usually push:

- **"How big is this graph?"** Count the nodes and edges aloud; the cost follows from them.

## BFS, correct

**What it is.** Breadth-first search visits all nodes one step away, then two steps, and so on.

**How it works.** A queue holds what to visit next, a set holds what is already claimed.

<!-- sim: bfs -->

### Step by step

1. Queue the start and mark it.
2. Take the next.
3. Add unseen neighbours and mark them.
4. Track levels if distance is needed.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | First arrival is shortest | Unweighted only |
| 2 | Several starts can be queued at once | Multi-source BFS |

### In detail

```ts
const seen = new Set([start]);
let level = [start];
for (let steps = 0; level.length; steps++) {
  const next = [];
  for (const node of level) {
    if (node === goal) return steps;
    for (const n of neighbors(node)) if (!seen.has(n)) { seen.add(n); next.push(n); }
  }
  level = next;
}
return -1;
```

Mark nodes **when adding** them. If you mark them when taking them out, the same node can wait in the queue many times.

**From many sources:** put *all* into the first level. "Distance of each cell to the nearest exit" is then one BFS, not one per cell. The classic is `spreadTime`:

```text
minute 0    minute 1    minute 2    minute 4
2 1 1       2 2 1       2 2 2       2 2 2
1 1 0       2 1 0       2 2 0       2 2 0
0 1 1       0 1 1       0 1 1       0 2 2
```

**From both ends:** when start and goal are known, search from both and meet in the middle. With branching b and depth d: b^(d/2) twice instead of b^d.

### Common mistakes

- Marking nodes when they are taken out, so one node is queued many times.
- Using BFS when edges have different costs.
- Using DFS for "fewest steps".

### In testing work

A crawler that explores an application breadth first finds the shortest route to each page, which makes the shortest reproduction steps. It needs the visited set, or it loops between two pages.

### Say it in an interview

"I mark on enqueue so no node is queued twice."

## Cycles

**What it is.** A path that returns to where it started.

**How it works.** In a directed graph, DFS with three states: not seen, in the current path, finished. Reaching a node that is in the current path means a cycle.

### A worked example

Build `A → B → C → A` can never start: each waits for another. DFS from A marks A, B, C as "in path"; C points to A, which is in the path, so there is a cycle.

### Step by step

1. Mark "in path" on entry.
2. Visit neighbours.
3. A neighbour in the path means a cycle.
4. Mark "done" on exit.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A visited flag alone is not enough when directed | Two paths are not a cycle |
| 2 | Undirected: ignore the edge you came from | Or use union-find |

### In detail

- **Undirected:** a visited neighbor that is not where you came from. Or: union-find connects two that already belong together.
- **Directed:** three colors. White: new. Gray: on the current path. Black: finished. **An edge to gray is a cycle.** An edge to black is not: two paths may lead to the same place.

```ts
function hasCycle(graph: number[][]): boolean {
  const color = graph.map(() => 0);
  const visit = (n: number): boolean => {
    color[n] = 1;
    for (const m of graph[n]) if (color[m] === 1 || (color[m] === 0 && visit(m))) return true;
    color[n] = 2;
    return false;
  };
  return graph.some((_, n) => color[n] === 0 && visit(n));
}
```

### Common mistakes

- One visited flag in a directed graph, which calls a diamond (two paths to the same node) a cycle.
- Starting from one node only and missing a cycle in another part.

### In testing work

Circular dependencies between test fixtures or packages show up as hangs or strange undefined imports. A check in CI can reject them and print the loop.

### Say it in an interview

"Three colours separate "on the current path" from "finished"."

Then they usually push:

- **"Print the cycle."** Keep the current path in a list; when you meet a node on it, cut the list from that node.

## Topological sort

**What it is.** An order in which every task comes after the tasks it needs.

**How it works.** Repeatedly take a task with no unmet needs and remove it. If tasks are left over, there is a cycle.

### Picture it

Getting dressed: socks before shoes. Any order that never breaks a "before" rule is valid.

### A worked example

`lint → build`, `test → deploy`, `build → deploy`. Start with `lint` and `test`, which need nothing; then `build`; then `deploy`.

### Step by step

1. Count incoming edges.
2. Queue those with none.
3. Remove one and lower its neighbours' counts.
4. Compare the output size with the node count.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Only for directed graphs without cycles | Leftovers prove a cycle |
| 2 | The order may not be unique | Say so |

### In detail

Take away what has no open dependency, and repeat. If something is left: a cycle. O(V + E).

**Alien alphabet:** the difficulty is to *find the edges*. Compare neighbors in the list; only the **first** different letter tells you something. And `abc` before `ab` is impossible.

**How long with unlimited machines?** The longest path: `finish[job] = duration + max(finish[dependencies])`. That is the critical path of a CI pipeline: a nice link to your work.

### In code

```ts
function order(n: number, edges: [number, number][]): number[] | null {
  const next: number[][] = Array.from({ length: n }, () => []);
  const need = new Array(n).fill(0);
  for (const [a, b] of edges) { next[a].push(b); need[b]++; }   // a before b
  const ready = need.flatMap((c, i) => (c === 0 ? [i] : []));
  for (let head = 0; head < ready.length; head++)
    for (const m of next[ready[head]]) if (--need[m] === 0) ready.push(m);
  return ready.length === n ? ready : null;                     // null means a cycle
}
```

### Common mistakes

- Reading the edge direction backwards. Say "a must come before b" aloud.
- Asserting one exact order in a test when several are valid. Check that every edge is respected.

### In testing work

This is how a pipeline orders jobs: everything with no open need can run in parallel.

### Say it in an interview

"Kahn's algorithm gives the order and detects cycles together."

## Dijkstra

**What it is.** The cheapest path when edges have different costs.

**How it works.** Always continue from the cheapest reached node, using a heap, and improve its neighbours' costs.

### A worked example

A to B costs 4, A to C costs 1, C to B costs 2. Finish A (0), then C (1); through C, B improves from 4 to 3; finish B (3).

### Step by step

1. Start cost zero.
2. Pop the cheapest.
3. Skip stale entries.
4. Relax neighbours and push.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Negative edges break it | Use Bellman-Ford |
| 2 | Cost O((V+E) log V) | With a binary heap |

### In detail

Always settle the nearest open node. Why may you? Every other way to it leads over a node that is already farther away, and costs are not negative.

| Step | Settled | Heap |
|---|---|---|
| 0 | | A:0 |
| 1 | A:0 | C:1, B:10 |
| 2 | C:1 | B:2, B:10 |
| 3 | B:2 | B:10 (old, skip) |

- **Negative cost:** the argument breaks. **Bellman-Ford:** relax all edges V − 1 times, O(VE). If something still improves in one more round, there is a negative cycle.
- **At most k stops:** Bellman-Ford with k + 1 rounds, each based on a *copy* of the previous one. Simple Dijkstra is wrong here, since a more expensive way with fewer stops can be the one you need.
- **Costs 0 or 1:** a double-ended queue; 0 to the front, 1 to the back. O(V + E).
- **Minimize the largest step** (path with least effort): Dijkstra with `max` instead of `+`.
- **A\*:** Dijkstra plus an estimate of the rest. Correct if the estimate is never too high.
- **All pairs:** Floyd-Warshall, three loops, O(V³). The middle node must be the *outer* loop.

### Common mistakes

- Marking a node final when it is pushed, not when it is popped.
- Not skipping old heap entries.
- Using it with negative costs.

### In testing work

Good cases: unreachable target, start equals target, two routes of equal cost, and a cheap long route against an expensive short one.

### Say it in an interview

"Once popped with the smallest cost, a node cannot be improved."

## Union-find

**What it is.** A structure that answers "are these two in the same group?" while groups are being joined.

**How it works.** Each item points to a parent; the top one names the group. Path compression keeps the chains short.

### Picture it

Clubs that merge: each member knows who they report to, and the chair at the top names the club.

### Step by step

1. Each item is its own parent.
2. Find follows parents.
3. Union links the two roots.
4. Compress paths.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Same root means same group | The only question it answers |
| 2 | It does not split groups | Removal needs another method |

### In detail

```mermaid
flowchart BT
  B(("b")):::sys --> A(("a")):::good
  C(("c")):::sys --> A
  E(("e")):::sys --> D(("d")):::good
  D -.->|"union(c, e)"| A
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Each group has a representative. `find` walks up and shortens the way. Best when connections are *added* over time, and you only ask "together?". It cannot remove connections; a trick is to process the events backwards.

**Accounts that share an email address, failures that share a cause, islands that appear one by one:** the same idea.

**Minimum spanning tree (Kruskal):** sort edges by cost; take each one that connects two different groups. Union-find does the check. O(E log E).

### In code

```ts
const parent = Array.from({ length: n }, (_, i) => i);
const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
const union = (a: number, b: number) => { parent[find(a)] = find(b); };
```

### Common mistakes

- Joining the items instead of their roots.
- Comparing `parent[a] === parent[b]` instead of `find(a) === find(b)`.

### In testing work

Grouping failures: if test A shares an error with B, and B with C, all three belong to one investigation.

### Say it in an interview

"With compression and union by size, operations are almost constant."

## Clone, bipartite, bridges

**What it is.** Three classic uses of a walk: copy a graph, split it into two sides, find edges whose removal disconnects it.

### A worked example

Bipartite check: colour A red, neighbours blue, their neighbours red. In a triangle the third edge joins two blues, so two sides are impossible.

### Step by step

1. Clone: map old to new while walking.
2. Bipartite: colour neighbours opposite.
3. Bridges: track the earliest node reachable.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Create the copy before recursing | Handles cycles |
| 2 | An odd cycle means not bipartite | The test |

### In detail

- **Clone a graph:** map from old to new. Put the copy into the map *before* visiting neighbors, or cycles never end.
- **Bipartite** (two groups, no edge inside a group): color in turns with BFS. Two neighbors with the same color: impossible. Do not forget separate parts.
- **Bridges** (connections whose loss splits the network): DFS with entry times and "lowest reachable time" (Tarjan). Rare; know that it exists and is O(V + E).

### In code

```ts
function clone(n: GraphNode, made = new Map<GraphNode, GraphNode>()): GraphNode {
  if (made.has(n)) return made.get(n)!;
  const copy: GraphNode = { value: n.value, next: [] };
  made.set(n, copy);                                   // before visiting neighbours
  copy.next = n.next.map(m => clone(m, made));
  return copy;
}
```

### Common mistakes

- Returning the original node inside the copy, so the two graphs stay linked.
- Checking bipartiteness from one start when the graph has several parts.

### In testing work

Test a copy by changing it and asserting the original did not change. Equality alone passes for a shared reference. A bridge is a single point of failure, which is where a resilience test belongs.

### Say it in an interview

"The map doubles as the visited set."

## Basics you must be able to explain

**What it is.** The definitions behind everything above.

### A worked example

| Question | Tool |
|---|---|
| fewest steps | BFS |
| explore all, find cycles | DFS |
| order with prerequisites | topological sort |
| cheapest with weights | Dijkstra |
| same group | union-find |

### Step by step

1. Define.
2. Cost.
3. When.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | BFS uses a queue, DFS a stack | Core fact |

### In detail

**A graph is things and connections.** *Directed:* "A needs B" is not "B needs A". *Weighted:* connections have a cost. A tree is a graph that is connected and has no cycle.

**How do you store it?**

| | Adjacency list | Matrix |
|---|---|---|
| Looks like | `{ a: [b, c], b: [c] }` | A table n × n with 0 and 1 |
| Memory | V + E | V² |
| "Is a connected to b?" | Look through the list of a | At once |
| "All neighbors of a" | Directly | Look through the whole row |
| 100,000 nodes, 5 connections each | 600,000 entries | 10 billion entries |

Real graphs mostly have few connections, so the list is the default.

```ts
function buildGraph(n: number, edges: [number, number][], directed: boolean): number[][] {
  const graph: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    if (!directed) graph[b].push(a);      // forgetting this line is a classic mistake
  }
  return graph;
}
```

**Why O(V + E) and not O(V × E)?** Each node is processed once, and each connection is looked at once (twice if undirected). You *add*, because the inner loop runs over the neighbors of this node, not over all edges.

**Why does BFS find the shortest path?** It visits everything at distance 1, then everything at distance 2, and so on. When it reaches the goal for the first time, all shorter distances have already been checked. DFS may reach the goal by a long detour first.

### Common mistakes

- Saying DFS finds the shortest path.
- Quoting O(n²) for a walk over an adjacency list, which is O(V + E).

### In testing work

When someone asks "what else can this change break?", they are asking for everything reachable in the reversed dependency graph.

### Say it in an interview

"A tree is a connected graph without cycles."

## In depth: course order, complete

| State | Ready tasks |
|---|---|
| `1` requires `0`; `2` requires `0` | 0 |
| Finish 0; both dependent counts become zero | 1 and 2 |
| Finish both | Empty, and all three tasks were emitted |

A **prerequisite count** is how many dependencies are still unfinished. Decrement each dependent count once when a prerequisite finishes. If the ready queue empties while some tasks remain, at least one cycle prevents a complete order. Include a disconnected task in your test because a valid ordering must include tasks with no edges too.

*Tasks 0 to n−1. `[a, b]` means: a needs b. Give a valid order, or say that there is none.*

```ts
function order(n: number, needs: [number, number][]): number[] {
  const next: number[][] = Array.from({ length: n }, () => []);
  const open = new Array(n).fill(0);                 // how many requirements are still open
  for (const [a, b] of needs) { next[b].push(a); open[a]++; }
  const ready: number[] = [];
  for (let i = 0; i < n; i++) if (open[i] === 0) ready.push(i);
  for (const task of ready) {                        // `ready` grows while we walk through it
    for (const t of next[task]) if (--open[t] === 0) ready.push(t);
  }
  return ready.length === n ? ready : [];            // something left: a cycle
}
```

Traced for `deploy(3)` needs `test(2)` and `scan(1)`, and both need `build(0)`:

| Step | Taken | open[1] | open[2] | open[3] | ready |
|---|---|---|---|---|---|
| start | | 1 | 1 | 2 | 0 |
| 1 | 0 | 0 | 0 | 2 | 0 1 2 |
| 2 | 1 | 0 | 0 | 1 | 0 1 2 |
| 3 | 2 | 0 | 0 | 0 | 0 1 2 3 |

**The mistake that nearly everybody makes once:** the direction of the arrow. `[a, b]` = "a needs b", so the arrow goes from b *to a*: when b is finished, a gets closer. Say it aloud before you write it.

This is what a CI system does with `needs:`. What is in `ready` at the same time can run in parallel. Interviewers enjoy this connection to your work.

## In depth: a state with more than a position

| At cell (1, 2) | Future options |
|---|---|
| Reached in 3 steps with 0 breaks left | Can only use open cells |
| Reached in 4 steps with 1 break left | Can cross one more wall and might still reach the goal sooner |

A **state** must contain enough information to decide the next legal moves. Position alone merges histories that have different options. Use a visited key that includes the remaining budget, then apply ordinary breadth-first layering over those states. If you optimize with dominance, prove why an already seen state was reached no later with at least as many breaks left.

*Fewest steps through a grid with walls (1), if you may break through at most k walls.*

A normal BFS marks cells as visited. That is wrong here: reaching a cell with a remaining break gives you more possible next moves, even if you got there later. Keep both states if the earlier one has fewer breaks available. The state is `(row, column, breaks left)`.

```ts
function shortestWithBreaks(grid: number[][], k: number): number {
  const rows = grid.length, cols = grid[0].length;
  const seen = new Set([`0,0,${k}`]);
  let level: [number, number, number][] = [[0, 0, k]];
  for (let steps = 0; level.length; steps++) {
    const next: [number, number, number][] = [];
    for (const [r, c, left] of level) {
      if (r === rows - 1 && c === cols - 1) return steps;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
        const rest = left - grid[nr][nc];
        const key = `${nr},${nc},${rest}`;
        if (rest < 0 || seen.has(key)) continue;
        seen.add(key);
        next.push([nr, nc, rest]);
      }
    }
    level = next;
  }
  return -1;
}
```

Cost: rows × columns × (k + 1) states with four neighbors each. **Test for a state:** "If two situations have the same state, are my future possibilities the same?" If not, something is missing.

## Under fire: follow-ups with spoken answers

**"BFS or DFS here, and why?"**
"For the *fewest* steps, BFS. For 'is it reachable' or 'how many groups', both are right, and I take DFS, because it's shorter to write. If the graph could be very deep, BFS or my own stack, because of the call stack."

**"Why doesn't Dijkstra work with negative costs?"**
"It treats the nearest node as finished, because any detour could only be more expensive. With a negative edge, a detour could be cheaper after all, and I'd never look at the node again. Adding a constant to all edges doesn't help either, because it punishes paths with more edges."

**"Your graph has a million nodes and 10 million edges. How much memory?"**
"As a list with plain numbers: 10 million × 4 bytes, plus the start positions, so roughly 50 MB in typed arrays. With JavaScript objects and strings as keys, easily ten times that. At this size I'd convert names into numbers first."

**"How would you find out which tests are affected by a change?"**
"The packages are nodes, 'imports' are the edges. I turn the edges around, and start a search from the changed packages: everything that I reach is affected. The risk is not the algorithm, but missing edges: configuration files, or something loaded at runtime."

**"What do you do about cycles in it?"**
"For reachability they don't matter, thanks to the visited set. For an order there's no solution. Then I'd report *which* nodes form the cycle, because 'there is a cycle' doesn't help anyone to repair it."

## Ladder: shortest path

- **L1. Fewest steps in a grid?** BFS.
- **L2. Cells have costs?** Dijkstra.
- **L3. You may break through one wall?** State = (cell, wall used?). Two layers of the same grid.
- **L4. A road map with 100 million nodes and thousands of queries per second?** Search is too slow. Prepare: shortcuts between important nodes (contraction hierarchies), or regions with precomputed border distances. Trade-off: traffic changes make the preparation old, so separate the fixed structure from the changing costs.

## Practice

**Here** (`07-trees-graphs.ts`, plus countIslands, courseOrder and affectedPackages in earlier files): spreadTime, groupByShared, networkDelay, wordLadder, alienOrder.

**More:** Clone Graph · Pacific Atlantic Water Flow · Surrounded Regions · Open the Lock · Is Graph Bipartite · Redundant Connection · Cheapest Flights Within K Stops · Path With Minimum Effort · Min Cost to Connect All Points · Shortest Path to Get All Keys · Critical Connections in a Network · Bus Routes
