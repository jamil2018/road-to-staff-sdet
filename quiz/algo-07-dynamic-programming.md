## From recursion to a table
? Name the four steps from brute force to small memory.
= Recursion with a clear meaning, notes (cache), table, only the values that are still needed.

## The five questions
? What are the five questions?
= State, choices, recurrence, base case, order (and where the answer is).
? Your recurrence does not work. What is the usual reason?
+ The state is missing something
- The base case should be larger
- The problem has too many choices
= Add it: a day, a remaining amount, "am I holding a stock?".

## The families
? "Can these numbers be split into two equal halves?" Which family?
+ Knapsack
- Interval
- Two strings
= State: items so far and the sum reached.

## Two strings: longest common subsequence
? What do you do if the two letters differ?
= Leave one out: max(d[i-1][j], d[i][j-1]).

## Knapsack: the direction of the loop
? Each item may be used once. Which direction over the sums?
+ Downward
- Upward
= So the smaller sums are still from before this item. Upward would use it again.
? How do you count combinations and not orders?
= Coins outside, amounts inside.

## Longest rising subsequence in O(n log n)
? Is `tails` the subsequence itself?
+ No, only its length is right
- Yes, because it is always sorted
- Yes, but it is in reverse order
= Later values replace earlier ones that belonged to a real subsequence.

## Interval DP: burst balloons
? Which question makes both sides independent?
= Which one is the last in this part?

## DP as a state machine: stocks with a pause
? How do you get from the drawing to the code?
= Each state becomes a variable, each arrow becomes one term in a max.

## Basics you must be able to explain
? Which two conditions does DP need?
= Overlapping subproblems and optimal substructure.
? What is a risk of memoization that a table does not have?
+ The call stack gets too deep
- States are calculated in the wrong order
- States that are not needed are calculated too
= The other two belong to tables.

## In depth: the entire way, on coin change
? "Now give me the coins themselves." What do you do?
= Store the last coin for each amount and walk backward.
? Why is `Infinity` a good marker for "not possible"?
+ Adding 1 keeps it impossible
- It uses less memory than a number
- It makes the loop stop early
= And a minimum never picks it over a real value. −1 or 0 would win wrongly.

## In depth: edit distance with the way back
? What do you lose with only two rows?
= The way back, so the list of changes. The number is still right.

## Under fire: follow-ups with spoken answers
? "How did you know that this is DP?"
= Minimum over choices, each choice leaves a smaller version of the same question, and the same questions come up again.
? How do you check your loop order?
= When a cell is calculated, all cells that it needs must be finished.

## Is it really dynamic programming?
? States can go in circles. What do you use?
+ Graph search
- DP with a larger table
- DP filled from both ends
= DP needs an order without cycles.

## Ladder: coin change
? Give the example that breaks greedy.
= Coins 1, 3, 4 for 6: greedy gives 4+1+1, the best is 3+3.
