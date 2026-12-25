## Big-O
? `for (const u of users) if (blocked.includes(u.id)) skip();` with n users and m blocked IDs. Cost, and the best repair?
+ O(n × m); turn `blocked` into a Set
- O(n); no repair is needed
- O(n + m); sort `blocked` first
- O(n × m); use `indexOf` instead
= `includes` hides a second loop, and `indexOf` hides the same one. With a Set the total is O(n + m).
? n can be up to 1,000,000. Which approach is realistic?
+ Sort once, then one pass
- Compare each pair, but stop early
- Try all subsets with pruning
- Two nested loops in fast code
= n log n is about 20 million steps. n² is a trillion, and fast code does not repair that.

## Structures
? `push` on an array sometimes copies everything. Why is it still called O(1) amortized?
+ The space doubles, so copies cost about two steps per push in total
- The copying happens in the background on another thread
- The copy is made only once in the life of an array
- Constants are ignored, and copying is a constant cost
= 1 + 2 + 4 + … stays below 2n. A single push can still be slow.
? You need all test runs between two timestamps, again and again, while new ones arrive. Which structure fits?
+ A balanced tree ordered by time
- A hash map from timestamp to run
- A min-heap of timestamps
- A stack of runs in order of arrival
= Ranges need order. A hash map finds only exact keys, and a heap knows only its smallest item.
? You replace the queue in a BFS with a stack. What do you get?
+ A DFS
- The same order, but with less memory
- A topological sort
- An endless loop in graphs with cycles
= The structure decides which node is next. The visited set still protects you from cycles.

## How to run the 45 minutes
? You see a brute force at once, but no better idea yet. What do you do?
+ Say it with its cost, then look for repeated work
- Keep it to yourself, because it looks weak
- Code it at once and optimize if time remains
- Ask the interviewer for the best solution
= Now you have a fallback, and the repeated work leads to the pattern.

## Pattern 3: sliding window
? "Longest part of a string with at most two different letters." Why is the window O(n) despite a loop inside a loop?
+ Each edge moves forward at most n times in total
- The inner loop runs at most twice for each letter
- The alphabet is small, so the inner loop is constant
- The window is never longer than two letters
= Count movements, not loops.

## Pattern 5: binary search
? 1,000 commits, and somewhere between good and bad a test broke. How many checks, and why does it work?
+ About 10, because the answer flips exactly once
- About 500, because half of the commits must be tried
- About 32, because that is the square root of 1,000
- About 10, but only if commits are sorted by author
= It needs a yes/no question that flips once, not sorted numbers. A flaky test breaks this condition.

## Pattern 6: intervals
? Bookings `[1,3]` and `[3,5]`: do they overlap?
+ It depends on whether touching counts, so ask
- Yes, because both contain the number 3
- No, because the first has already ended
- Only if there is a third booking between them
= It decides between `<=` and `<`. Asking earns points, guessing loses them.

## Trees and graphs
? A build tool must run each package after its dependencies and report impossible setups. Which algorithm?
+ Topological sort; packages left over mean a cycle
- BFS from the first package; unreachable ones are a cycle
- Binary search over the packages, sorted by their name
- Union-find; packages in one group can never be built
= Start with packages without dependencies, remove them, repeat.
? Why does a DFS not give you the fewest clicks between two pages?
+ It may reach the goal by a long detour first
- It cannot handle graphs that contain cycles
- It visits each page more than once
- It needs edges with different costs
= BFS visits all pages at distance 1, then 2, so its first hit is the shortest.

## Pattern 8: heap
? The 100 slowest of 50 million tests from a stream. What do you keep in memory?
+ A min-heap with 100 items
- A max-heap with all of the items
- A sorted array with all of the items
- A map from test to duration
= The fastest of your 100 waits at the top; each new test is compared only with that one. O(n log 100).

## Pattern 9: dynamic programming
? "best[a] is the fewest coins for amount a." What is the recurrence?
+ best[a] = min over coins c of best[a − c] + 1
- best[a] = best[a − 1] + the largest coin
- best[a] = a divided by the largest coin, rounded up
- best[a] = max over coins c of best[a − c] + 1
= Try each coin as the last one. Always taking the largest is greedy and fails for [1, 3, 4] and 6.

## Pattern 10: backtracking
? A subset generator returns eight empty arrays. Which line is wrong?
+ `out.push(pick)`
- `out.push([...pick])`
- `pick.pop()`
- `walk(i + 1)`
= All results are the same array, and at the end everything was popped. Store a copy.

## In depth: a complete interview, as a transcript
? Runs `[1,4]` and `[4,6]` may share a machine. You sort +1 and −1 events by time. What must happen at time 4?
+ The −1 comes before the +1
- The +1 comes before the −1
- Both are removed from the list
- The order makes no difference
= Otherwise you count two machines at time 4 although one is enough.

## Under fire: follow-ups with spoken answers
? "Are you sure this is correct?" What is the strongest reaction?
+ Trace a small, nasty case, then say what is always true
- Say yes firmly, because doubt looks weak
- Rewrite the part that you are least sure of
- Ask whether the interviewer has seen a mistake
= It may be a hint or a test. A trace answers both.
