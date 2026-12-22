## Two pointers: why may you skip pairs?
? In maxArea, why do you move the lower wall?
= With this wall every other pair is narrower and not higher, so its best area has already been seen.
? What is the difficult part of threeSum?
+ Skipping duplicates
- Sorting without extra memory
- Handling negative numbers in the input
= Skip equal values for the first number, and after a hit for the second.

## Trapping rain water, three levels
? How much water stands above bar i?
= min(highest to the left, highest to the right) − its height.

## Sliding window: one template
? For the *shortest* valid part, when do you shrink?
+ While the window is valid
- While the window is invalid
- Once for each step to the right
= And you record inside that loop. For the longest, shrink while invalid.
? Which input breaks a window for "sum at least k"?
= Negative numbers: growing no longer means more.

## Prefix sums
? Why does the map start with `{0: 1}`?
= For parts that begin at index 0. Forgetting it is the most common bug.
? 1,000 range additions, then read the array once. Which technique?
+ Difference array
- Prefix sums, updated after each addition
- Sliding window over all of the ranges
= Two changes per update, then one running sum.

## Kadane
? Input `[-3, -1, -2]`, and `best` starts at 0. Result?
+ 0, which is wrong
- −1, which is right
- −6, which is wrong
= Start with the first number. The right answer is −1.

## Hashing with an invariant
? Why is longestConsecutive O(n) despite the inner loop?
= Counting starts only at numbers without a predecessor, so each number is walked once in total.

## Matrices
? How do you rotate a matrix 90° clockwise in place?
= Transpose, then reverse each row.
? Where is the trap in a spiral?
= A single remaining row or column. Check again after the top row and right column.

## Next permutation
? What comes after `1 3 5 4 2`?
+ 1 4 2 3 5
- 1 4 5 3 2
- 1 5 2 3 4
= Swap 3 with the smallest larger one in the tail (4), then reverse the tail.

## Strings
? What cost is easy to forget with strings?
= Comparing and slicing cost O(length).

## Basics you must be able to explain
? `[1, 3]` from `[1, 2, 3]` is a…
+ subsequence, not a subarray
- subarray, not a subsequence
- both a subarray and a subsequence
= Order is kept, but there is a gap. Subarrays suggest windows or prefix sums, subsequences suggest dynamic programming.
? Why is reading `a[500]` one step?
= The address is calculated: start + 500 × size.

## In depth: minWindow, complete
? What does a negative count in `missing` mean?
+ There are spare copies of this letter
- The letter does not occur in `need`
- The window has become too short
= Only when the count rises above zero is a needed letter lost.

## In depth: why "exactly k" becomes two windows
? How do you count parts with exactly k different numbers?
= atMost(k) − atMost(k − 1). "Exactly" does not flip once, "at most" does.
? How many new valid parts end at `right`?
= right − left + 1, one for each start.

## Under fire: follow-ups with spoken answers
? "Two loops inside each other. How is this O(n)?"
= Count the movements: each pointer only moves forward, at most n steps in the whole run, so 2n.
? The array does not fit in memory. Which method still works as a stream?
+ Kadane
- Two pointers from both ends
- Sorting it in place first
= One pass with constant memory.

## Ladder: subarray questions
? For the largest subarray sum over many machines, what does each part report?
= Total, best prefix, best suffix, best inside. Two summaries merge in O(1).
