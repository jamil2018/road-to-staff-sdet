## One template for all
? What does binary search really need?
+ A question whose answer flips once
- An array that is completely sorted
- A target that certainly exists in the array
= Sorted data is only one case of it.
? How do you find the last yes?
= Find the first no and subtract one.

## Rotated array
? What is always true when you cut a rotated sorted array (no duplicates)?
= At least one half is sorted. Test whether the target lies in it, otherwise take the other half.

## Median of two sorted arrays (the famous hard one)
? When is the cut correct?
= leftA ≤ rightB and leftB ≤ rightA, with half of all numbers on the left.

## Sorting: what you must know
? Which one is stable and always n log n?
+ Merge sort
- Heapsort, without extra memory
- Quicksort with a random pivot
= Its price is O(n) memory.
? Why is quickselect O(n) on average?
= It continues on one side only: n + n/2 + n/4 + … = 2n.

## Heaps
? You want the k largest numbers of a stream. Which heap?
+ A min-heap of size k
- A max-heap of size k
- A max-heap of all numbers
= The worst of the best must be on top, since each new number is compared with it.
? How do you keep the median of a stream?
= A max-heap for the lower half and a min-heap for the upper half, with sizes that differ by at most one.
? Is the array of a heap sorted?
= No. A parent is ≤ its children, but brothers have no order.

## Greedy with a heap: task scheduler
? Tasks A A A B B B, pause n = 2. How long does it take?
+ 8
- 6
- 12
= (3 − 1) × (2 + 1) + 2 = 8.

## In depth: binary search on the answer, from the start
? What are the three steps before you write code?
= Can I check a guess? Does the answer flip once? What are the borders?
? Why does `low = mid` hang?
= With two elements, mid equals low, so nothing changes any more.

## In depth: a heap, written by hand
? When sinking in a min-heap, with which child do you swap?
+ The smaller one
- The left one, by convention
- The larger one, to keep balance
= Otherwise the larger child would be above the smaller one.
? Why is building a heap O(n)?
= Half of the nodes are leaves and do not sink, a quarter sinks at most one level, and so on. The sum stays below n.

## In depth: quicksort's worst case
? Which ordinary input is the worst case when the pivot is the first element?
= Already sorted input: O(n²). A random pivot, and three areas for equal values, repair it.

## Under fire: follow-ups with spoken answers
? One search in unsorted data. Should you sort first?
+ No, just look through it
- Yes, binary search is always faster
- Yes, if the array has over 1,000 items
= Sorting costs n log n, looking through costs n.
? Give a practical case in which stability matters.
= Sorting a table by duration, then by status: within one status, the durations should stay in order.

## Ladder: k-th largest
? 10 TB on 1,000 machines: how, without moving the data?
= Search on the value: ask each machine how many are greater than x, add up, halve the range.
