## From brute force to better
? Your brute force adds up the same ranges again and again. The array does not change. What removes this work?
+ Prefix sums
- A heap
- A monotonic stack
- Union-find
= Each range sum becomes one subtraction.
? Your brute force asks "have I seen this value before?" in an inner loop. What removes it?
+ A set
- Sorting before each question
- A queue
- Binary search on the answer
= Remember instead of searching again. The price is memory.

## Proving that code is right
? Lower-bound search: which statement holds before each step?
+ All left of `low` are smaller than the target
- The target is between `low` and `high`
- `mid` is always the position of the target
- `low` and `high` have the same distance to `mid`
= And from `high` on, all are at least the target. The target itself may not be in the list at all.

## Prefix sums
? Failures per day: `1 0 1`. How many contiguous runs of days have exactly 1 failure?
+ 4
- 2
- 3
- 5
= [1], [1 0], [0 1], [1].
? In `countRuns`, you store the new prefix *before* you look up `sum − k`. For which k is the result wrong?
+ k = 0
- k = 1
- All negative k
- No k at all
= Then the current prefix finds itself, and an empty run is counted.

## Monotonic stack
? Temperatures `70 68 75`. What is the result of "days until warmer"?
+ `2 1 0`
- `1 1 0`
- `2 1 1`
- `0 1 2`
= Day 2 answers for day 1 and day 0. Nothing comes after day 2.

## Binary search on the answer
? Durations `4 2 3 5`, two machines, order fixed. What is the smallest possible limit?
+ 8
- 7
- 9
- 14
= [4 2] and [3 5]. With 7, a third machine would be needed.
? You start the search with `low = 0` instead of the longest test. What can go wrong in `fits`?
+ A test longer than the limit is still counted as fitting
- The search needs twice as many steps to come to an end
- The first machine never receives a test
- The sum of all of the tests becomes negative
= The code opens a new machine and puts the test there, whatever its length. With enough machines, the result is too small.

## Greedy: when may you trust it?
? Longest-first gives a finish time of 12 minutes. How good could the best plan be, at most?
+ About 9 minutes
- About 6 minutes
- About 11.5 minutes
- About 4 minutes
= The greedy result is at most about 4/3 of the best: 12 ÷ 4/3 = 9.

## Dynamic programming, step by step
? In the edit distance table, the last letters are equal. Which cell do you take?
+ The diagonal one, at no cost
- The diagonal one, plus 1
- The smallest of all three, plus 1
- The one above, at no cost
= Nothing needs to change for these two letters.

## Shortest path with costs: Dijkstra
? You mark a node as done when you *put it on* the heap. What goes wrong?
+ A cheaper way found later is ignored
- The heap contains the same node several times
- The search stops at the first neighbor
- Nodes without neighbors are never reached
= In BFS marking when adding is right, since all steps cost the same. Here a node is final only when it is taken out.

## Union-find
? Failure 1 shares a machine with 2, and 2 shares an error with 3. What does `find(1) === find(3)` return?
+ true, since they are connected through 2
- false, since they share nothing directly
- true, but only after path compression
- false, until `union(1, 3)` is called
= "Through others" is the signal for union-find.

## Testing your own algorithm
? Why do you use *small* random inputs when comparing with brute force?
+ They hit edge cases often and are easy to read
- Large inputs are never wrong if small ones are right
- The fast solution works only for small inputs
- Random numbers are more equally spread in small lists
= Arrays with 0 to 6 items contain empty, equal and sorted cases all the time. Test speed separately.

## Ladders
? The 100 most frequent errors of an endless stream over 1,000 machines. What do you suggest?
+ Approximate counts per machine, merged, with an agreed error
- Exact counts in one database, since only exact is right
- A sort of all events on the largest machine every hour
- The first 100 different errors that each machine has seen
= Ask who uses the number and which error is acceptable.
? One big report reads every item once and makes the LRU cache useless. What resists this better?
+ A cache that considers how often items are used
- A cache with a shorter time until expiry
- A cache that removes the largest items first
- A cache that removes the newest items first
= LFU or a segmented LRU. The scan touches each item only once.

## In depth: one problem, four levels of answer
? Your grouping works, but nearly all failures are in one group: they share the browser version. What do you do?
+ Ignore properties that occur in too many failures
- Report one single cause for all of the failures
- Replace union-find by a search in the graph
- Compare each failure with each other one instead
= The algorithm was right, and the result would still be useless.

## Under fire: follow-ups with spoken answers
? 18 tests must be split over 3 machines as well as possible, and an exact plan is wanted. NP-hard. What do you say?
+ "With 18 items an exact search with pruning may still work"
- "NP-hard means that it can't be solved exactly at all"
- "Longest-first is always exact for so few items"
- "We need a much larger machine for the calculation"
= Check the size first. Then ask whether exact is useful at all if durations vary by 20%.
