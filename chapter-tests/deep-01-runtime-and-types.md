## How code becomes fast, and slow again
? A reporter builds millions of objects, some as `{name, ms}`, others as `{ms, name}`. Why can this matter?
+ The engine sees two shapes and optimizes less well
- The second order needs more memory for each property
- The garbage collector cannot free the second kind
- The properties are sorted again at each access
= Same properties in the same order share a hidden class. For ordinary tests it rarely matters.
? A `Map` caches each page object, and memory grows. Why does the garbage collector not help?
+ The map can still reach all of them
- Page objects are stored outside the heap
- The collector runs only at the end
- A map must be emptied with `delete` first
= Reachable means alive, whether you need it or not. Limit the cache or remove entries.

## Node's event loop in detail
? In a CommonJS script: `setTimeout(() => log('A')); Promise.resolve().then(() => log('B')); process.nextTick(() => log('C')); log('D');` What is the output?
+ D C B A
- D B C A
- D A C B
- C D B A
= First the synchronous code, then nextTick, then promises, then timers.
? `async function f() { log(1); await null; log(2); } log(0); f(); log(3);` What is the output?
+ 0 1 3 2
- 0 1 2 3
- 0 3 1 2
- 1 2 0 3
= `f` runs synchronously up to the `await`. The rest is a microtask.
? A test server becomes unresponsive while it parses a 300 MB JSON file. What helps?
+ Doing it in a worker thread
- Putting `await` before `JSON.parse`
- Wrapping it in `Promise.resolve().then`
- Calling it with `setTimeout(…, 0)`
= The other three move the work in time, but it still blocks the only thread.

## Async patterns that fail in production
? One failure in this mutex blocks all who come later: `this.tail = this.tail.then(fn)`. What is the repair?
+ Store a version of the promise that catches its error
- Start `fn` before the previous one has finished
- Set the tail to `null` after each of the calls
- Add a timeout to each function that is called
= A rejected tail skips every later `then`. The caller still receives the original error.
? You stop waiting for a `fetch` after 5 s with `Promise.race`. Then the next test finds strange data. Why?
+ The request was still running and wrote its data
- The next test got the result of the race
- The timer of the race was still active
- `fetch` repeats a request without an answer
= Pass an `AbortSignal`, so that the work itself stops. The server may still have completed it.
? A log is read faster than it can be uploaded, and memory grows. What is the right tool?
+ `stream.pipeline`
- `Promise.all`
- A larger heap
- `setImmediate`
= It slows the source down (backpressure), and handles errors and cleanup.

## The type system, deeper
? A reporter expects a callback `(r: FailedResult) => void`. You have one of the type `(r: Result) => void`. `FailedResult` extends `Result`. May you pass it?
+ Yes, since it can handle each result, failed ones too
- No, since the types of the parameters are not the same
- No, since a callback must accept the narrower type exactly
- Yes, but only if you convert it with `as`
= Inputs are contravariant: a function that accepts more can stand in for one that accepts less.
? `getOrder(user.id)` compiles, although it is the wrong kind of ID. How do you make this a compile error?
+ Branded types for the two kinds of ID
- Two type aliases, `UserId = string` and `OrderId = string`
- `readonly` for each of the ID fields
- `strict: true` in the configuration
= Aliases of `string` are interchangeable. A brand makes them different for the compiler.
? What is `Unwrap<Promise<Promise<number>>>` with the recursive type from the chapter?
+ `number`
- `Promise<number>`
- `never`
- `unknown`
= `infer U` takes the inner type, and the recursion continues until it is no promise.
? Which line can throw a type error at runtime, although it compiles in strict mode?
+ `list[5].name`
- `list.at(5)?.name`
- `list.map((x) => x.name)`
- `if (list[5]) list[5].name`
= Without `noUncheckedIndexedAccess`, the compiler assumes that the item exists.

## Ladders
? Tests on a busy CI machine time out, though the pages are fast. Which measurement confirms your suspicion?
+ The delay of the event loop
- The number of open files
- The size of the traces
- The version of the browser
= If the delay is high, timers and callbacks are late because the CPU is missing, not because the page is slow.
? A runner is killed for its memory every night. What is a good order?
+ Restart workers after n tests today, then find the cause with evidence
- Find the cause first, and leave the nightly run broken until then
- Restart workers after n tests, and close the ticket as solved
- Double the memory, and look at it again if it happens once more
= Restore service first, but say clearly that the restart is a bandage.

## In depth: finding a leak, with numbers
? After forced collection: 300 MB, 500 MB, 700 MB after 100, 200 and 300 tests. 4 GB are free. After how many more tests is it over, roughly?
+ 2,000
- 800
- 4,000
- 20,000
= 2 MB per test, so 4,000 ÷ 2.
? A heap snapshot shows 100 `Response` objects too many. What do you look at next?
+ The retainer path: who holds them
- The time at which each one was created
- The size of each response body
- The number of requests per test
= The holder is the cause, for example a listener in a fixture that lives as long as the worker.

## Under fire: follow-ups with spoken answers
? A clever type in the shared framework gives a 40-line error for a typing mistake. What is the staff answer?
+ Simplify it, because the message is part of the interface
- Keep it, because the compiler finds the mistake correctly
- Replace it with `any`, so that there is no more message
- Write a page in the wiki that explains the message
= Complex types are fine inside, if the usage gets simpler and the errors remain readable.
