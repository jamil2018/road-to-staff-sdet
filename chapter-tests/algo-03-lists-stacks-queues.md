## Linked lists: draw before you code
? Remove the k-th node from the end in one pass. How?
+ Two pointers with a distance of k
- Slow and fast pointer, starting together
- Reverse the list, remove, reverse it again
- A stack that contains the values
= When the front pointer reaches the end, the other one is in the right place. A dummy helps if the head is removed.
? Slow moves one step, fast moves two. Fast reaches the end. Where is slow?
+ In the middle
- At the start of a cycle
- One before the end
- At the k-th node from the end
= If fast reaches an end at all, there is no cycle.

## Why Floyd's cycle trick works
? An array has n + 1 numbers from 1 to n. You may not change it and have O(1) memory. How do you find the duplicate?
+ Treat each value as the next index and look for the cycle
- Sort it, then compare the neighbors with each other
- Put all of the values into a set, and look for a hit
- Subtract the sum of 1 to n from the sum of the array
= Two indexes lead to the same value, so the path has a cycle whose start is the duplicate. The sum fails if a number appears three times.

## Stacks
? Which problem is NOT a natural case for a stack?
+ The shortest path in an unweighted graph
- Checking whether brackets are balanced
- Expanding `3[a2[b]]`
- The next warmer day for each day
= Shortest path needs the oldest item first: a queue.
? Heights `2 4 4 3`. What is the largest rectangle?
+ 9
- 8
- 12
- 13
= Height 3 over the last three bars. Both 4s together give 8, height 2 over all gives 8.
? You look for the next larger item with a stack. Which items are waiting in it, from bottom to top?
+ Values that do not rise
- Values that rise
- Values in the order of the input, all of them
- Only the largest value so far
= A larger one would already have answered and removed the smaller ones below it.
? You calculate `8 - 6 / 2` with a stack of terms. What is on the stack before the final addition?
+ `8, −3`
- `8, −6, 2`
- `2, 2`
- `8, 3`
= `/` changes the last term at once: −6 / 2. Then add up: 5.

## Queues
? Window maximum, numbers `5 3 4`, k = 3. Which values are in the queue after the 4?
+ `5 4`
- `5 3 4`
- `4`
- `5`
= The 4 removes the 3, which is older and smaller. The 5 is still larger.
? A queue made of two stacks: `out` still contains items, and you push a new one. Where does it go?
+ On `in`, and nothing else happens
- On `out`, since that one is not empty
- On `in`, and then all is poured over
- On `out`, after emptying it first
= Pour only when `out` is empty, otherwise the order breaks.
? You need the last 1,000 log lines for the failure report, with constant memory. What do you use?
+ A ring buffer
- A linked list with all lines
- A stack with a minimum
- A heap ordered by time
= Fixed array, start index and count. New lines overwrite the oldest.

## Design problems in this family
? A structure with insert, delete and random access in O(1): how do you delete from the middle of the array?
+ Swap with the last item, then remove the last
- Move all later items one place to the front
- Leave an empty place and skip it when reading
- Copy the array without the deleted item
= Also update the index of the moved item in the map. Empty places would make the random choice unfair or slow.

## Basics you must be able to explain
? In `reverse`, somebody writes `cur.next = prev; const next = cur.next;`. What happens?
+ The rest of the list is lost
- The list is reversed correctly
- The loop never comes to an end
- Only the last node is reversed
= `next` is now `prev`. Save it before turning the arrow.
? What is faster in a linked list than in an array?
+ Inserting after a node that you already hold
- Reading the item with the index 500
- Finding a value in unsorted data
- Reading all items from the start to the end
= Two pointers change, nothing moves. Finding the place costs O(n), though.

## In depth: LRU cache, fully explained
? Capacity 2: put A, put B, put A again with a new value, put C. Who is removed?
+ B
- A
- C
- Nobody
= Writing A makes it the newest, so B is the oldest.
? Why does each node of the list store its key as well?
+ To delete it from the map when it is removed
- To find the node in the list by walking
- To compare two nodes with the same value
- To keep the list sorted by the key
= At removal you hold the oldest node and need its key. Forgetting this is the classic mistake.

## Under fire: follow-ups with spoken answers
? You reverse a list of 200,000 nodes recursively in JavaScript. What is the risk?
+ The call stack overflows
- The time becomes O(n²)
- The last node is lost
- The values are copied twice
= Recursion needs O(n) stack. The loop needs O(1).

## Ladder: monotonic stack
? The values change between the queries for "next larger". What do you use?
+ A segment tree with maxima
- The same stack, built once
- A sorted array with binary search
- A queue of the changed values
= The stack is for fixed data. The tree does update and search in O(log n).
