## From recursion to a table
? Houses with `2 7 9 3 1`, no two neighbors. What is the most money?
+ 12
- 11
- 10
- 16
= 2 + 9 + 1. The two values 7 + 3 give 10, and 7 + 9 are neighbors.
? You have a correct memoized solution, and 15 minutes are left. What is best?
+ Test it, then name the table and the smaller memory as next steps
- Delete it and write the version with a table, since it is better
- Say that you are finished, and wait for the next question
- Rewrite it with fewer lines, so that it looks more elegant
= Correct first, then small. Offer the improvement and let the interviewer choose.

## The five questions
? The state is (day, holding a stock?). There are n days and two choices each. Cost?
+ O(n)
- O(n²)
- O(2ⁿ)
- O(n log n)
= 2n states with constant work.
? "Largest total value with at most W kilograms." Which state is enough?
+ Items looked at so far, and remaining weight
- Items looked at so far
- The list of the chosen items
- Remaining weight, and value of the items so far
= The future depends on what is left to look at and how much still fits. The value is the result, not the state.

## Two strings: longest common subsequence
? How long is the longest common subsequence of `abcd` and `acbd`?
+ 3
- 2
- 4
- 1
= For example `abd` or `acd`. b and c stand in a different order, so only one of them counts.
? The letters at the current place are equal. What does the cell get?
+ Diagonal value + 1
- Value above + 1
- The larger of above and left
- Value on the left + 1
= Both letters are used. Above + 1 could use the same letter twice.

## Knapsack: the direction of the loop
? Each item may be used once, but your loop goes upward. Item 3, target 6. What goes wrong?
+ 6 is wrongly reported as reachable
- 3 is wrongly reported as not reachable
- The loop never comes to an end
- The result is right, only slower
= At 6 the program sees that 3 is reachable, but this already used the item.
? Coins 1 and 2, amount 4. How many combinations are there, if the order does not count?
+ 3
- 5
- 4
- 2
= 1111, 112, 22. If the order counted, there would be 5. Coins in the outer loop gives combinations.
? 40 numbers up to 10¹². Can some of them sum up to S? Which approach?
+ Split them in halves, and combine the 2²⁰ sums of each
- A table with one entry per possible sum up to S
- Try all of the 2⁴⁰ subsets one after the other
- Take the largest number that still fits, repeatedly
= A table depends on the value of S. Two lists of about a million sums are no problem.

## Longest rising subsequence in O(n log n)
? You process `3 1 4 2`. What does `tails` contain afterwards?
+ `1 2`
- `3 4`
- `1 4`
- `1 2 4`
= [3], [1], [1 4], [1 2]. The length 2 is right.

## Interval DP: burst balloons
? Why do you ask which balloon bursts last, and not first?
+ Then the left and right parts do not affect each other
- Then the balloon with the highest value comes first
- Then you need only one row of the table
- Then the number of parts is smaller
= After a first burst, both sides become neighbors and depend on each other.

## DP as a state machine: stocks with a pause
? You add a fee for each sale. What changes?
+ One term: price − fee when selling
- A new state for the paid fees
- A second table for the fees
- The number of days in the state
= The states stay the same, only the cost of one arrow changes.

## In depth: the entire way, on coin change
? Coins 1, 5, 6, amount 10. How many coins does greedy need, and how many are best?
+ Greedy 5, best 2
- Greedy 2, best 2
- Greedy 5, best 3
- Greedy 3, best 2
= Greedy: 6 + 1 + 1 + 1 + 1. Best: 5 + 5.
? The table is right. Now they also want to know which coins were used. What do you do?
+ Store the last coin per amount, and walk back
- Run the function again for each of the coins
- Take the largest coin that fits, repeatedly
- Store the list of all combinations per amount
= Store the decision, walk backward: this answers the most frequent follow-up in DP.

## In depth: edit distance with the way back
? `log` becomes `login`. What is the edit distance?
+ 2
- 1
- 3
- 5
= Insert i and n.

## Under fire: follow-ups with spoken answers
? The interviewer says: "Prove that your recurrence is right." What do you show?
+ The best solution has a last step, and its rest must be best too
- The function gives the right result for each of the examples
- The table is filled in completely, with no empty cells left over
- The complexity is as low as the size of the input requires
= Otherwise you could improve the whole by improving the rest. And you try all possible last steps.

## Is it really dynamic programming?
? "Split the tests over 5 machines in fixed order, longest machine as short as possible, n = 1,000,000." What is best?
+ Binary search on the limit
- A DP table with n × 5 states and all cuts
- Backtracking over all of the cuts
- A greedy choice of the shortest test
= DP with all cuts would be n² per machine. Checking one limit takes O(n), and the answer flips once.
