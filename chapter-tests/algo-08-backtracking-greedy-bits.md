## Backtracking
? You need all permutations. How does the template change?
+ Always start at 0, with a `used` array
- Start at `i + 1`, and record at each step
- Start at `i`, and skip equal neighbors
- Start at 0, without any other change
= The order counts, so earlier items may follow. `used` prevents taking one twice.
? You remove the `pop()` after the recursive call. What happens?
+ Later results contain items from earlier branches
- The recursion never comes to an end
- Each of the results appears exactly twice
- Only the first branch is explored
= Choose, explore, undo. Without undo, the shared array keeps growing.
? All subsets of 20 items. How many are there?
+ About a million
- 400
- About a thousand
- About 2 × 10¹⁸
= 2²⁰. With 20! you would have about 2 × 10¹⁸ orders.
? Queens on (row 1, column 3) and (row 3, column 1). Do they attack each other?
+ Yes, r + c is equal
- Yes, r − c is equal
- No, row and column differ
- No, they are not neighbors
= Both sums are 4: the rising diagonal. A queen reaches any distance.

## Greedy
? Reach values `3 1 1 1 1`. How many jumps are needed to the last position?
+ 2
- 1
- 3
- 4
= From 0 you reach index 3, from there index 4.
? You found no counterexample for your greedy idea. What do you still need?
+ An argument why swapping in your choice never hurts
- A second greedy idea that gives the same result
- A larger example with random numbers
- Nothing, since no counterexample exists
= The exchange argument. If you can't find it, dynamic programming is the safe choice.
? A gas station circle: you start at A and run out of gas between D and E. Which start do you try next?
+ E
- B
- D
- A, with more gas
= You reached B, C and D with something ≥ 0 in the tank, so starting there would be no better.

## Bits
? What is `20 & 19`?
+ 16
- 4
- 1
- 0
= 10100 & 10011 = 10000: the lowest set bit is gone.
? The numbers are `5 3 5 7 3`. What does the XOR of all give?
+ 7
- 0
- 23
- 5
= The pairs vanish.
? How do you check that `x` is a power of two?
+ `x > 0 && (x & (x - 1)) === 0`
- `x % 2 === 0`
- `(x & 1) === 0`
- `x > 0 && (x & -x) === 1`
= Exactly one bit is set. 6 is even, but not a power of two.

## Mathematics that comes up
? You pick one line at random from a stream of unknown length. With which probability does the 100th line replace the kept one?
+ 1/100
- 1/2
- 99/100
- 1/99
= Then each of the 100 lines has the same chance of 1/100.
? `list.sort(() => Math.random() - 0.5)` as a shuffle. What is wrong?
+ Some orders are more likely than others
- Some items can be lost in the process
- It works only for lists with numbers
- The first item always stays in its place
= Use Fisher-Yates. A comparison function must also be consistent.

## In depth: combination sum, with every call visible
? Numbers 2 and 3, repeats allowed, target 6. How many combinations?
+ 2
- 3
- 1
- 4
= 2+2+2 and 3+3.
? You call `walk(0, ...)` instead of `walk(i, ...)`. What does the output contain?
+ The same combination in different orders
- Combinations with a wrong sum
- Only combinations with equal numbers
- Fewer combinations than before
= `[2,3]` and `[3,2]` both appear. `from` enforces an order.

## In depth: how to prove greedy, and how to break it
? Meetings `[1,10] [2,3] [4,5] [5,7]`. A meeting may start when another ends. How many fit in one room?
+ 3
- 2
- 1
- 4
= Always take the one that ends first: [2,3], [4,5], [5,7].

## In depth: bits, with real digits
? read = 1, write = 2, delete = 4. A role has the value 5. What may it do?
+ Read and delete
- Read and write
- Write and delete
- Only delete
= 5 = 101 in binary: 4 + 1.

## Under fire: follow-ups with spoken answers
? The interviewer needs only the *number* of solutions, not the list. What do you say?
+ "Then dynamic programming may be much faster"
- "Then backtracking is the only way to do it"
- "Then a sort at the start is enough"
- "Then the cost is the same as before"
= Listing all of them costs at least as much as there are solutions. Counting does not have to.

## Mixed practice: name the pattern
? "The number of contiguous parts whose sum is divisible by k." Which pattern?
+ Prefix sum modulo k, with a map
- Sliding window with a sum
- Two pointers after sorting
- Backtracking over all parts
= Two equal remainders mean that the part between them is divisible by k.
? "The fewest servers so that no job has to wait", start and end times are given. Which pattern?
+ Sweep line, or a heap of end times
- Binary search on the start times
- Topological sort of the jobs
- Union-find of overlapping jobs
= The answer is the largest number of jobs at the same moment.
