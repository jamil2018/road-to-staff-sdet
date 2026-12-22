## Big-O
? `for (const a of users) if (blocked.includes(a.id)) skip();` What does it cost?
+ O(n × m)
- O(n)
- O(log n)
= `includes` hides a second loop over `blocked`. With a Set it is O(n + m).
? Why is `push` O(1) amortized, although the array sometimes must be copied?
= The space doubles when full, so all copies together cost less than 2n for n pushes: about two extra steps each.
? n is 1,000,000. Which cost is still fine?
+ O(n log n)
- O(n²)
- O(2ⁿ)
= About 20 million steps. n² would be a trillion.

## Structures
? When does a linked list really beat an array?
= When you already hold the node and insert or remove there, as in an LRU cache. Otherwise finding the place costs O(n), and arrays are faster in memory.
? You need "the next larger key". Hash map or ordered tree?
+ Ordered tree
- Hash map
= A map has no order. Ranges and neighbors need a sorted structure, which is why most database indexes are trees.

## How to run the 45 minutes
? What must you have said before you write code?
= Clarifying questions, an example, the brute force with its cost, and the better idea, agreed with the interviewer.

## Pattern 1: hash map
? What is the signal for a hash map, and what do you look up in twoSum?
= Pairs, counts, duplicates, "seen before?". For each number, look for `target - number` among those already seen.

## Pattern 2: two pointers
? What usually makes two pointers possible for pairs?
+ The input is sorted
- The input is short
- All values are different
= Sorted order tells you which pointer to move. Without it, use a map.

## Pattern 3: sliding window
? Which word in the task points to a sliding window?
+ Contiguous
- Subsequence
- Permutation
= Longest or shortest contiguous part that satisfies a rule.

## Pattern 4: stack
? What do you push and when do you pop?
= Push what is waiting for its counterpart (an open bracket, a day waiting for a warmer one). Pop when it arrives.

## Pattern 5: binary search
? Does binary search need a sorted array?
+ No, only a yes/no question that flips once
- Yes, it always needs sorted numbers or strings
= `git bisect` and "smallest speed that is enough" have no sorted array, but the answer flips exactly once.

## Pattern 6: intervals
? What is the first step for merging intervals, and what must you clarify?
= Sort by start, then compare with the last merged one. Clarify whether touching intervals count as overlapping.

## Pattern 7: linked lists
? How do you detect a cycle with O(1) memory?
= Slow and fast pointers. If they meet, there is a cycle; if fast reaches the end, there is none.

## Trees and graphs
? Why does BFS find the shortest path and DFS not?
= BFS visits all nodes at distance d before any at d + 1, so the first arrival is the shortest. DFS may arrive by a detour first. It holds only if every edge costs the same.
? When do you mark a node as seen in BFS?
+ When adding it to the queue
- When taking it out of the queue
= Otherwise the same node can be queued many times.

## Pattern 8: heap
? For the k largest items, which heap?
+ A min-heap of size k
- A max-heap of all items
= The smallest of the current best must be reachable at once, because it is the one that gets replaced. O(n log k).

## Pattern 9: dynamic programming
? Name the four steps.
= State in one sentence, recurrence, base case, order of calculation.

## Pattern 10: backtracking
? Why `out.push([...pick])` and not `out.push(pick)`?
= `pick` is one array that keeps changing. Without a copy, all results point to the same array, which is empty at the end.

## Choosing a pattern
? "Order with dependencies" points to which pattern?
+ Topological sort
- Sliding window
- Two pointers
= Take what has no open dependency, remove it, repeat. Leftovers mean a cycle.

## In depth: a complete interview, as a transcript
? In the machine problem, why must ends come before starts at the same time?
= A machine that becomes free at 10 can be used by a run that starts at 10. With starts first you would count one machine too many.

## Under fire: follow-ups with spoken answers
? "Are you sure this is correct?" What do you do?
+ Trace a small, nasty case, then say why it holds
- Say yes with confidence, and move on to the next part
- Start to rewrite the part that looks most complicated
= It may be a hint or a test. Evidence is the right answer to both.
? "How would you test this function?" What is stronger than a list of examples?
= Properties (order of input does not matter, adding a run never lowers the result) and a comparison with brute force on random small inputs.

## JavaScript traps
? What is wrong with `new Array(3).fill([])`?
= All three slots hold the same array. Use `Array.from({ length: 3 }, () => [])`.

## Practice method
? After solving a problem, what do you write down?
= One sentence: "The signal was X, so I used Y." Then repeat from blank after 3 and 10 days.
