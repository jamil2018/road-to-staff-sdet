## Backtracking
? What are the three words of the pattern?
= Choose, explore, undo.
? Input has duplicates. After sorting, which condition skips repeats correctly?
+ `i > from && a[i] === a[i-1]`
- `i > 0 && a[i] === a[i-1]`
- `a[i] === a[i+1]`
= Skip only on the same level. With `i > 0`, going deeper with the same value would be forbidden too.
? Why should a Sudoku solver start with the cell that has the fewest options?
= The tree gets fewer branches near the top, so wrong paths end early.

## Greedy
? What do you do before you claim that greedy works?
= Try to break it with small cases, then give the exchange argument.

## Bits
? What does `x & (x - 1)` do?
+ Removes the lowest set bit
- Keeps only the lowest set bit
- Tests whether x is an odd number
= `x & -x` keeps only the lowest set bit.
? What is `1 << 31` in JavaScript?
= A negative number: bit operations use signed 32-bit values. `>>> 0` makes it unsigned.

## Mathematics that comes up
? What is `-1 % 5` in JavaScript?
+ −1
- 4
- 1
= Use `((x % m) + m) % m` for a positive result.
? How do you pick one random line of a stream without knowing its length?
= Replace the kept line with the i-th with probability 1/i.

## In depth: combination sum, with every call visible
? `out` contains only empty arrays at the end. Why?
+ `pick` was stored without copying
- `target` was never reached
- `from` was not passed on correctly
= It is one array, and in the end everything has been popped. Store `[...pick]`.
? Why must all numbers be positive?
= With 0, the rest never shrinks and the recursion does not end.

## In depth: how to prove greedy, and how to break it
? Most meetings in one room: which choice is right?
+ The one that ends first
- The shortest one first
- The one that starts first
= The others have counterexamples with three meetings.
? Give the exchange argument.
= My choice ends no later than the first meeting of any best plan. So I can swap it in without an overlap, and the same holds for the rest.

## In depth: bits, with real digits
? How do you remove the write permission from `role`?
+ `role & ~WRITE`
- `role | WRITE`
- `role ^ ~WRITE`
= `|` adds, `& ~` removes.

## Under fire: follow-ups with spoken answers
? "Your backtracking is exponential. Can this be better?"
= Not if all solutions must be listed. If only the number or the best one is needed, perhaps with dynamic programming.
? Why is choosing j from all n positions in a shuffle not fair?
= There are nⁿ paths for n! orders, which does not divide evenly for n > 2.
? How many subsets does the empty input have?
+ One, the empty subset
- None, there is nothing to pick
= It is the base case of the recursion.

## Concurrency questions for JavaScript
? Name five small utilities you should be able to write.
= For example promiseAll, mapLimit, retry, debounce, throttle, EventBus, Mutex, TokenBucket.

## Mixed practice: name the pattern
? "Number of parts with a sum divisible by k."
+ Prefix sum modulo k with a map
- Sliding window that shrinks when the sum is too large
- Dynamic programming over all pairs of start and end
= Two prefixes with the same remainder enclose such a part.
? "Balance tests over machines."
= Greedy with a heap: longest test first, to the machine with the least work.
