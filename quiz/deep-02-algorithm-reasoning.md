## From brute force to better
? The repeated work is "finding the maximum again". What do you try?
+ A heap or a monotonic stack
- A Map from value to index
- Sorting once at the end
= Searching again suggests a map, recounting a range suggests a window or prefix sums.

## Proving that code is right
? What is a loop invariant, and what do you show with it?
= A statement that is true before every iteration. It holds at the start, each step keeps it, the loop ends, and at the end it gives the answer.

## Prefix sums
? For each day i, what do you count in the map?
+ Earlier prefixes equal to prefix[i] − k
- Earlier prefixes equal to k
- Later prefixes larger than prefix[i]
= A run from j to i has the sum prefix[i] − prefix[j].

## Monotonic stack
? Why is it O(n) although there is a `while` inside a `for`?
= Each day is pushed once and popped at most once.

## Binary search on the answer
? Which words in a problem point to it?
= "Minimize the maximum", or "the smallest value such that…".
? What is the lowest sensible limit per machine?
+ The longest single test
- 1 millisecond, to be safe
- The total time divided by the machines, rounded down
= No test can be split.

## Greedy: when may you trust it?
? Is longest-first sharding optimal?
+ No, but within about 4/3 of the best
- Yes, by the exchange argument
- No, and it can be arbitrarily bad in some cases
= The exact problem is NP-hard, and durations vary anyway.

## Dynamic programming, step by step
? In edit distance, what is `d[i][j]`?
= The cost to turn the first i letters of A into the first j letters of B.

## Shortest path with costs: Dijkstra
? Why is an entry skipped if its node is already done?
= It is an older, more expensive way to a node that is already finished.

## Union-find
? What does path compression do?
+ It points visited nodes directly at the root
- It removes groups that are no longer used
- It stores each path as a short string
= Later searches are then practically constant.

## Testing your own algorithm
? How do you test a fast solution strongly and cheaply?
= Compare it with a simple slow one on many random small inputs, and print the input on failure.

## Ladders
? When is LRU a bad choice?
+ When one scan touches many items once
- When a few items are read all the time
- When items have different keys
= The scan pushes out the popular items.
? Hash map: what is the worst case of a lookup, and why?
= O(n), when many keys collide in one bucket.

## In depth: one problem, four levels of answer
? Why does a map from error text to failures not suffice?
= It finds only direct matches. Failures 1 and 3 may belong together only through 2.
? One machine ran everything. What happens to the groups?
= Everything becomes one group. Ignore properties that connect too much.

## In depth: checking an invariant step by step
? In the lower-bound search, what is known about the items from `high` on?
= They are all at least the target. Those left of `low` are all smaller.

## Under fire: follow-ups with spoken answers
? "Prove that your algorithm ends."
= Name a number that gets smaller with each step and cannot go below zero, such as high − low.
? Fast solution and brute force agree. What could still be wrong?
+ I misunderstood the task
- The fast solution has an off-by-one error
- The random inputs were too small
= Keep a few examples calculated by hand or taken from the task.
