## What the round looks like
? What do you say before you write any code?
= The clarified problem with an example, the brute force with its cost, and the better idea, agreed aloud.
? You already know the problem. What do you do?
+ Tell the interviewer
- Solve it quickly and keep quiet about it
- Pretend to discover the idea step by step
= Pretending is easy to notice.

## Let the input size choose for you
? n is up to 1,000,000. Which cost is affordable?
+ n log n
- n², if the loop is simple
- 2ⁿ with good pruning
= Roughly 10⁸ simple steps take a second. n² would be 10¹².
? n is at most 20. What does this hint at?
= Subsets or a bitmask: 2²⁰ is about a million.

## Complexity you must be able to derive
? T(n) = 2T(n/2) + n. What is it, and why?
= O(n log n): log n levels with n work each.
? How do you calculate the cost of a memoized recursion?
= Number of states × work per state.
? Space of a recursive tree walk?
+ O(h), the depth
- O(1), nothing is stored
- O(n log n), for all of the calls together
= That becomes O(n) for a tree shaped like a list.

## Recursion you can trust
? What are the four steps, and which one must be written first?
= Meaning, base, trust, combine. First one sentence that says what the function returns.

## When you are stuck
? Name three questions that help.
= What did my brain do in a tiny case? What do I compute twice? Would sorting, a map or going backwards help? Can I drop one condition?

## Sentences that keep you in control
? Give a sentence that justifies a data structure.
= "I'm choosing the map because lookups are the repeated work. It costs O(n) memory."

## Test like an SDET
? How do you choose edge cases when there is time for only three?
= Take those that threaten your own code most, and say why.

## In depth: deriving complexity, with the working shown
? `for (let i = 1; i < n; i *= 2)` runs how often for a million?
+ About 20 times
- About 1,000 times
- About 500,000 times
= Doubling means log₂ n.
? Plain recursive Fibonacci: time and stack memory?
= Time at most 2ⁿ, stack only O(n), since one path is open at a time. With a cache the time is O(n).

## In depth: from stuck to solved, as a transcript
? What two things broke the block in the temperature problem?
= A small example by hand, and the question "what am I carrying while I walk?"

## Under fire: follow-ups with spoken answers
? "I think there's a bug in your code." Your order of steps?
= Trace the smallest case, name the cause, repair, trace again. No defending, no random changes.
? Five minutes left, not finished. What do you do?
+ Write the main part and leave one named helper
- Type faster and stop talking so that you can finish it
- Start again with the simpler brute force solution
= A finished skeleton with one clear gap beats half a line of everything.

## How to practice
? What belongs in the error log besides the problem name?
= The reason: wrong pattern, wrong detail, off by one, missed case, too slow. After 20 problems it shows what to train.

## The JavaScript toolbox
? What is wrong with `new Array(3).fill([])` as a grid?
+ All rows are the same array
- The rows are undefined until you write into them
- It creates three columns instead of three rows
= Use `Array.from({ length: r }, () => [])`.
? Why can `[1, 2]` not be used as a Map key for a pair?
= Arrays compare by identity. Use a string `r,c` or `r * cols + c`.
