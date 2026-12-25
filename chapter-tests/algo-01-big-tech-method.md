## What the round looks like
? You solved the problem in ten silent minutes. The feedback is "weak". What is the most likely reason?
+ Nobody could follow how you got there
- The solution should have taken longer
- You should have used another language
- You did not learn the solution by heart
= The way to the solution is graded: questions, comparison, tests, communication.
? In which order do you work?
+ Clarify, brute force, better idea, code, trace
- Clarify, code, brute force, trace, better idea
- Brute force, code, clarify, better idea, trace
- Code, trace, better idea, clarify, brute force
= Agree on the idea before you write. Correcting an idea is cheap, rewriting code is not.

## Let the input size choose for you
? n is up to 5,000. Which is the slowest approach that is still fine?
+ O(n²)
- O(n³)
- O(n log n)
- O(2ⁿ)
= 25 million steps are fine. n³ would be 125 billion.
? n is up to 100,000, and your idea compares all pairs. What do you do?
+ Name it as brute force and look for n log n or n
- Write it, since 100,000 is not a large number
- Write it in a faster language to make it fit
- Ask the interviewer to reduce n to 1,000
= 10¹⁰ steps take minutes. The size tells you that a better idea is expected.
? n is at most 10, and all orders of the items must be compared. What is reasonable?
+ Trying all permutations
- Sorting by one property
- Binary search on the answer
- A sliding window over the items
= 10! is about 3.6 million. For small n, the simple solution is the right one.

## Complexity you must be able to derive
? A loop over n contains a `while` that moves `left` forward, and `left` never goes back. Total cost?
+ O(n)
- O(n²)
- O(n log n)
- O(log n)
= `left` moves at most n times over the whole run. Count movements, not loops.
? T(n) = 2T(n/2) + O(1). What is the result?
+ O(n)
- O(n log n)
- O(log n)
- O(n²)
= Constant work per node of the call tree, and there are about 2n nodes. With n work per level it would be n log n.
? A memoized function has the parameters i (up to n) and j (up to m), and loops over m inside. Cost?
+ O(n × m²)
- O(n × m)
- O(n + m²)
- O(2ⁿ × m)
= n × m states, each with m work.

## Recursion you can trust
? What do you write first for a recursive function?
+ One sentence that says what it returns
- The base case, by trying some inputs
- The recursive call, with the smaller input
- A trace of all calls for a large input
= If you cannot say what the function means, you cannot trust it for the children.

## When you are stuck
? You have been silent and stuck for two minutes. What is best?
+ Solve a tiny case by hand, aloud
- Write code that may lead somewhere
- Ask the interviewer for the solution
- Apologize and ask for another problem
= Watch what your brain carries along while solving it: this is often the data structure.
? Which question gets you the best help?
+ "The repeated work is finding the maximum. Is a structure for this the right way?"
- "I don't get any further at this point. Could you please give me a hint now?"
- "Is this a dynamic programming problem or can it be solved in another way?"
- "Would you solve it like this, or would you do something completely different?"
= It shows what you have, and names the exact gap.

## Test like an SDET
? Your code finds the maximum with `let best = 0`. Which test threatens it?
+ Only negative numbers
- All numbers equal to 5
- A sorted list of numbers
- A list with one million numbers
= Choose tests that attack your own code. Start with the first element or −∞.

## In depth: deriving complexity, with the working shown
? `for i in 0..n { for (j = 1; j < n; j *= 2) work() }`. Cost?
+ O(n log n)
- O(n²)
- O(n)
- O(log n)
= The inner loop doubles, so log n steps, and it runs n times.
? One function receives lists of length a and b, and compares each item with each. What do you say?
+ O(a × b)
- O(n²)
- O(a + b)
- O(n)
= Two inputs, two letters. n² is right only if both have the same length.

## Under fire: follow-ups with spoken answers
? "I think your code fails for one element." You believe that it is right. What do you do?
+ Trace this case aloud
- Explain why it is right
- Change the loop condition
- Add a special case for it
= The trace decides, not the opinion. Guessing at a repair often breaks something else.

## The JavaScript toolbox
? Your BFS is correct but very slow with large inputs. Which line do you suspect?
+ `queue.shift()`
- `queue.push(x)`
- `seen.has(x)`
- `queue.length > 0`
= `shift` may move all remaining items. Use an index for the front.
? `grid = new Array(3).fill(new Array(3).fill(0)); grid[0][0] = 1`. What do you see?
+ The first cell of each row is 1
- Only the cell in the first row is 1
- All nine of the cells are 1
- An error, since the rows are fixed
= `fill` puts the same row into all places. Use `Array.from` with a function.
