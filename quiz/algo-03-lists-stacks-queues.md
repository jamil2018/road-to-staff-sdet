## Linked lists: draw before you code
? Name the four tools for list problems.
= Dummy head, slow and fast, a gap of k, reversing a part.
? You check for a palindrome by reversing the second half. What must you mention?
= Restoring it. Changing the caller's data is a side effect.

## Why Floyd's cycle trick works
? The pointers have met. How do you find the start of the cycle?
= Put one pointer at the head, leave the other at the meeting point, move both one step at a time. They meet at the start.

## Stacks
? "For each item, the next larger one." Which structure?
+ Monotonic stack
- Heap of the largest items
- Two stacks working as a queue
= Items wait on the stack until a larger one answers them.
? In the largest rectangle, how wide is a popped bar?
+ From after the new top to before i
- i minus the index of the popped bar
- The number of bars still on the stack
= Higher bars to its left were popped before, so it reaches further left than its own index.

## Queues
? Window maximum: why may a new larger value remove smaller ones before it?
= They are older and smaller, so they can never be the maximum again.

## Design problems in this family
? Insert, delete and random element, all O(1). Which combination?
= Array plus a map to the index. To delete, swap with the last item and pop.

## Basics you must be able to explain
? Why does `reverse` return `prev`?
+ `cur` is null and `head` is now the last node
- `prev` is still the original first node
- Returning `head` would cost O(n) more
= `prev` is the new first node.
? What does a dummy node save you?
= The special case for the first node, which has no predecessor.

## In depth: LRU cache, fully explained
? Why must the list be doubly linked?
= To take a node out of the middle you must change its predecessor. Finding it with single links is O(n).
? Capacity 2: put A, put B, get A, put C. Who is gone?
+ B
- A
- C
= A was used more recently. This test separates LRU from first in, first out.

## Under fire: follow-ups with spoken answers
? Explain "amortized O(1)" for a queue made of two stacks.
= One pop can be slow, but each item is moved over only once in its life, so n operations cost O(n).
? Ten requests miss the cache at once and load the same item. Repair?
+ Store the promise in the cache
- Use a larger cache capacity
- Make `get` and `put` synchronous
= The others then wait for the first load.

## Ladder: monotonic stack
? How do you handle a circular array?
= Go through it twice with index modulo n, and push only in the first round.
