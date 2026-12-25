## One template for all
? Test runs per commit: `ok ok ok bad bad bad`. How many checks do you need for 1,000 commits?
+ About 10
- About 32
- About 500
- About 100
= log₂ 1,000 ≈ 10. This is what `git bisect` does.
? `isYes(x)` is `a[x] > 5` on `2 5 5 5 8`. Which index does the template return?
+ 4
- 1
- 3
- 2
= The first item after all fives. Minus the first position with `>= 5`, you get their number: 4 − 1 = 3.
? The target may be larger than all items. What do you change?
+ Set `high` to the length of the array
- Set `low` to −1 at the start
- Use `while (low <= high)` instead
- Return −1 when the loop ends
= Then "beyond the end" is a possible answer.

## Rotated array
? `9 11 1 3 5 7`, target 11, mid is the 1. Which half do you take?
+ The left, because 11 is not between 1 and 7
- The right, because 11 is larger than 1
- The left, because it is the sorted one
- The right, because it is longer than the left
= The right half `1 3 5 7` is sorted, and a simple range test excludes it.
? With duplicates, why can the search take O(n)?
+ Equal ends and middle do not tell which half is sorted
- Duplicates have to be removed before the search starts
- The array is no longer rotated at exactly one place
- Binary search always returns the first of the duplicates
= Then you can only move both ends by one.

## Sorting: what you must know
? Which sort needs only O(1) extra memory and is n log n even in the worst case?
+ Heapsort
- Merge sort
- Quicksort
- Counting sort
= In exchange, it is not stable.
? You sort a million test results by their status, which has five values. What is the best cost?
+ O(n), with counting
- O(n log n), that is the lower limit
- O(n²), because there are many equal values
- O(log n), because five is a small number
= The lower limit applies only to sorting by comparison.
? `[3, 1, 2]`: how many pairs are in the wrong order (inversions)?
+ 2
- 1
- 3
- 0
= (3,1) and (3,2). Merge sort counts them on the way.
? In the merge step, somebody writes `l[i] < r[j]` instead of `<=`. What breaks?
+ Stability
- Correct order of the values
- The running time
- The end of the loop
= With equal values the right one comes first. The numbers are still sorted.

## Heaps
? Min-heap `[2, 5, 3, 9]`. You push 1. What is the array afterwards?
+ `[1, 2, 3, 9, 5]`
- `[1, 2, 5, 3, 9]`
- `[2, 5, 3, 9, 1]`
- `[1, 5, 3, 9, 2]`
= 1 starts at index 4, swaps with 5 (index 1), then with 2 (index 0).
? 50 machines each send a log that is sorted by time. You want one sorted log. Cost for n lines in total?
+ O(n log 50), with a heap of 50 lines
- O(n log n), since all must be sorted again
- O(50 n), and no method can do better
- O(n), since all the logs are already sorted
= The heap holds the next line of each machine.
? You want the 10 slowest of 50 million tests. Which heap, and how large?
+ Min-heap with 10 items
- Max-heap with 10 items
- Min-heap with 50 million items
- Max-heap with 25 million items
= The least slow of the current ten is on top, ready to be replaced.
? Numbers 4, 9, 1 arrive. You keep the median with two heaps. What is on top of the lower half?
+ 4
- 1
- 9
- 5
= Low has 1 and 4 with the maximum on top, high has 9. The median is 4.

## Greedy with a heap: task scheduler
? Tasks A A A B, pause n = 2. How long does it take?
+ 7
- 4
- 9
- 6
= (3 − 1) × (2 + 1) + 1 = 7: A B _ A _ _ A.

## In depth: binary search on the answer, from the start
? Files with 4 and 9 cases, one machine, one file per started hour, 4 hours. Smallest speed?
+ 4
- 3
- 5
- 9
= Speed 3: 2 + 3 = 5 hours. Speed 4: 1 + 3 = 4 hours.
? "Split the tests into 5 groups so that the longest group is as short as possible, order fixed." How?
+ Binary search on the limit, and count the groups each needs
- Sort by duration, then give each group the same number
- A sliding window with a size of n divided by 5
- A heap with the 5 longest tests at the top
= If a limit is enough, each larger one is too: the answer flips once.

## In depth: quicksort's worst case
? A million values, only three different ones. Which improvement does quicksort need?
+ Three areas: smaller, equal, larger
- A random pivot, that alone is enough
- The first element as the pivot
- A second array for the result
= With two areas, all equal values can end up on the same side.

## Under fire: follow-ups with spoken answers
? The k-th largest of a stream is requested at any moment. Why not quickselect?
+ It needs all data again for each request
- It finds only the smallest values
- It works only with whole numbers
- It is slower than sorting on average data
= A min-heap of size k has the answer on top at any time.
