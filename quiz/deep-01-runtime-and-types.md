## How code becomes fast, and slow again
? What makes the engine throw away optimized code?
+ An object with a new shape appears
- The function has been called too often
- The garbage collector moves the function
= For example `delete obj.x`, or properties added in another order.
? Name three typical memory leaks.
= A growing Map cache, listeners that are never removed, timers, closures that hold a large object.

## Node's event loop in detail
? Inside an I/O callback, you call `setTimeout(f, 0)` and `setImmediate(g)`. Which runs first?
+ `g`
- `f`
- The order is not guaranteed
= From the main script the order is not guaranteed, but inside an I/O callback `setImmediate` always comes first.
? How can promises stop your timers from ever running?
= Microtasks that keep adding microtasks are drained completely before the loop goes on.
? Many parallel file reads are slow, network calls are fine. Why?
= File system work shares a thread pool of 4 by default. Network sockets do not use it.

## Async patterns that fail in production
? `const a = loadA(); const b = await loadB(); await a;` What can go wrong?
+ `a` rejects before anyone handles it
- `loadB` starts before `loadA` has started
- `a` is executed twice
= Node can stop the process with an unhandled rejection. Use `Promise.all`.
? Can you stop a promise from outside?
= No. The work must accept an abort signal and react to it.

## The type system, deeper
? What does `T extends any ? T[] : never` give for `string | number`?
+ `string[] | number[]`
- `(string | number)[]`
- `never`
= Conditional types distribute over unions when the parameter is bare.
? What problem do branded types solve?
= Mixing values of the same basic type, such as a user ID and an order ID.

## Ladders
? A 1-second timeout fires after 3 seconds. What do you suspect?
= Synchronous work blocks the thread, or the process gets no CPU. The timer promises only "not before".
? What does `as User` do at runtime?
+ Nothing
- It checks that the required fields exist
- It removes the fields that User does not know
= For data from outside, take `unknown` and parse it with a schema.

## The basics behind this chapter
? A finished page object sits in a global array. Is it collected?
+ No, it is still reachable
- Yes, because nobody uses it any more
- Yes, but only when memory gets low
= The collector knows what can be reached, not what you need.

## In depth: finding a leak, with numbers
? How do you separate a leak from normal garbage?
= Force a collection and compare the baseline after each batch. A leak still rises.
? Why is "2.2 MB per test" more useful than "it leaks"?
= It predicts when the machine runs out, and proves the repair afterwards.

## Under fire: follow-ups with spoken answers
? What is the problem with `Promise.race` as a timeout?
= You stop waiting, but the work continues and can influence the next test. Pass an abort signal.
