## Two pointers: why may you skip pairs?
? Heights `3 1 2 4`. What is the largest area between two walls?
+ 9
- 12
- 6
- 4
= The outer walls: width 3 × lower wall 3 = 9.
? A sorted list, target 20. The left and the right number add up to 23. What do you move?
+ The right pointer, to the left
- The left pointer, to the right
- Both pointers, by one each
- The pointer with the smaller number
= The right number is too large even with the smallest partner, so it can be dropped for good.

## Trapping rain water, three levels
? Heights `4 2 0 3 2 5`. How much water stays?
+ 9
- 7
- 10
- 12
= Every inner bar has the limit min(4, 5) = 4: 2 + 4 + 1 + 2.

## Sliding window: one template
? "The longest part with at most two different letters." Where do you record the result?
+ After shrinking, when the window is valid
- Before shrinking, when the window is too big
- Only at the end, after both of the loops
- Each time the left border has moved
= For "longest", shrink while invalid, then record. For "shortest", record inside the loop while valid.
? "The number of parts whose sum is exactly k, numbers may be negative." Which technique?
+ Prefix sums with a map
- Sliding window
- Two pointers after sorting
- Kadane
= With negatives, growing does not mean more. Sorting would destroy the order of the parts.

## Prefix sums
? Numbers `3 −3 3`, k = 3. How many contiguous parts have the sum 3?
+ 3
- 2
- 1
- 4
= The first 3, the last 3, and the whole array. The empty prefix {0: 1} is needed for two of them.
? Prefix sums of `2 5 1 4` are `0 2 7 8 12`. What is the sum of the items at index 1 to 3?
+ 10
- 12
- 6
- 5
= prefix[4] − prefix[1] = 12 − 2.
? 100,000 times "add v to all items from l to r", then read the array once. What is cheapest?
+ A difference array and one running sum
- A loop from l to r for each change
- Prefix sums, rebuilt after each change
- A heap with all the changes, sorted by l
= Two writes per change, then one pass: O(changes + n).

## Kadane
? Numbers `2 −5 3 −1 4`. What is the largest sum of a contiguous part?
+ 6
- 9
- 7
- 4
= 3 − 1 + 4. The start 2 − 5 is negative, so begin again at 3. The value 9 would skip numbers.

## Matrices
? You transpose a matrix and then reverse each column instead of each row. What do you get?
+ A rotation of 90° counter-clockwise
- A rotation of 90° clockwise, as before
- A rotation of 180°
- The original matrix
= Reversing the rows gives clockwise.
? Which cells of a matrix share the same value of r + c?
+ Those on a diagonal from bottom left to top right
- Those on a diagonal from top left to bottom right
- Those in the same row or in the same column
- Those with the same distance from the center
= One step up and one to the right leaves the sum the same. r − c is constant in the other direction.

## Next permutation
? What comes after `2 4 3 1`?
+ `3 1 2 4`
- `3 4 2 1`
- `3 2 4 1`
- `2 4 1 3`
= The drop is at 2. Swap it with the smallest larger one, 3: `3 4 2 1`. Then reverse the tail.

## Strings
? A loop over n positions calls `text.slice(i, i + m)` and compares it. Cost?
+ O(n × m)
- O(n)
- O(n + m)
- O(m)
= Cutting and comparing cost m each. KMP and rolling hashes avoid this.

## Basics you must be able to explain
? "The longest increasing *subsequence*." Why is a window wrong here?
+ Gaps are allowed, so the items need not be neighbors
- The items must be sorted before a window can be used
- A window can only find the shortest part, not the longest
- The numbers might be larger than the window
= A window is for contiguous parts. A subsequence points to dynamic programming.

## In depth: minWindow, complete
? `need` is `ABC`, and the window contains `AAB`. What are `missing.get('A')` and `open`?
+ −1 and 1
- 0 and 1
- −1 and 0
- 1 and 2
= One A is spare, so −1. Only C is still missing.

## In depth: why "exactly k" becomes two windows
? There are 20 parts with at most 3 different values, 12 with at most 2, and 5 with at most 1. How many have exactly 2?
+ 7
- 12
- 8
- 15
= atMost(2) − atMost(1) = 12 − 5.

## Under fire: follow-ups with spoken answers
? The list has a billion numbers in a file. Which task can you still solve in one pass with little memory?
+ The largest sum of a contiguous part
- All pairs whose sum is k
- The exact median of the numbers
- The number of different values
= Kadane needs two variables. The others must remember many values.
