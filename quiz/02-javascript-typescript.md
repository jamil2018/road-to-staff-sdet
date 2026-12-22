## Values and references
? `const b = { ...a }; b.n.x = 2;` What happens to `a.n.x`?
+ It becomes 2
- It keeps its old value
- It throws an error
= Spread copies only the first level. `n` is the same object in both.
? Is JavaScript pass by reference? Explain with an object argument.
= No. Arguments are copied. For an object, the copied value is the reference: changing a property is visible outside, assigning a new object to the parameter is not.
? `options.timeout || 5000` has a bug. Which input shows it?
+ 0
- undefined
- null
= 0 is falsy, so it becomes 5000. `??` replaces only null and undefined.

## Scope, hoisting, closures
? What does the `var` version of the loop with `setTimeout` print, and why?
= 3 3 3. All three callbacks share one variable, and the loop has finished before they run. `let` creates a new variable per round.
? What does a closure keep?
+ The variable itself, including later changes
- A copy of the value at creation time
- Only constants
= That is why changing the variable later changes what the function returns, and why a closure can keep large objects alive.

## `this` and prototypes
? `const { click } = button; click();` Why does it fail?
+ `this` depends on the call, and here nothing stands before the dot
- Destructuring copies the function, but leaves its body in the object
- Methods cannot be stored in variables unless they are arrow functions
= `this` is set by how a function is called. Fix it with bind, an arrow property, or `button.click()`.

## The event loop
? Put in order: a timer callback, promise callbacks, the current synchronous code.
= Synchronous code first until the stack is empty, then all microtasks (promises, code after await), then one macrotask such as a timer.
? What happens if a microtask always queues another microtask?
+ Timers and I/O never get a turn
- The engine moves it to the next round
- It becomes a macrotask after 1,000 rounds
= All microtasks must be drained before the next macrotask, so the program hangs while being busy.

## Promises and async
? One promise in `Promise.all` rejects. What happens to the others?
+ They keep running
- They are cancelled
- They are rejected too
= `Promise.all` only stops waiting. For cancellation, the work must accept an abort signal.
? Why does `return await` matter inside `try`?
= Without `await`, the function leaves the try block with a pending promise, so its rejection is not caught there.
? How can two calls oversell stock on a single thread?
= Both check `stock > 0`, then wait at an `await`. Other code runs in between, so the check is no longer true when they continue.

## Arrays, maps, iteration
? What does `[10, 9, 1].sort()` return?
+ [1, 10, 9]
- [1, 9, 10]
- [10, 9, 1]
= Without a comparison function, sort compares as strings: "1" < "10" < "9". It also changes the original array.

## Modules and errors
? Why write `new Error('Seeding failed', { cause: err })`?
= It adds context at your level and keeps the original error, so that the report shows both what you tried and why it failed.

## TypeScript
? What does `(await res.json()) as User` check at runtime?
+ Nothing
- That all fields exist
- The types, but not the values
= Types are erased. Take `unknown` and validate with a schema at the edge.
? What is the difference between `any` and `unknown`?
= Both accept everything. With `any` you may do anything afterwards, unchecked, and it spreads. With `unknown` you must narrow first.
? What is the `never` assignment in the default branch of a switch good for?
+ A compile error when somebody adds a new case and forgets it here
- Faster code, because the engine can skip the default branch
- An error at runtime when the server sends an unknown value
= It is an exhaustiveness check at compile time.

## Node facts for SDETs
? Why `npm ci` and not `npm install` in CI?
= It installs exactly what the lock file says, and fails if lock file and package.json do not match. So runs are reproducible.

## In depth: an async bug from start to end
? Why did user b stay behind in the seeding example?
= `Promise.all` rejected when c failed, cleanup ran immediately, and b was created and recorded only afterwards. Waiting with `allSettled` before cleaning up fixes it.

## In depth: types at the edge of the system
? Why is a wrong type guard as dangerous as `as`?
= The compiler believes both without proof. A schema library derives the check and the type from one source.

## Under fire: follow-ups with spoken answers
? Why is a missing `await` on an assertion worse than a flaky test?
+ The test can pass without checking anything
- It makes the whole suite much slower
- It fails in CI, but never on your machine
= It is green, so nobody looks. Make `no-floating-promises` an error in CI.
? What runs in parallel, if JavaScript has one thread?
= The waiting: network and file work happen outside in the operating system or a thread pool. The callbacks come back one after another. A heavy calculation blocks them all.

## Interview questions
? Debounce or throttle for a search box, and why?
+ Debounce: it waits until the typing stops
- Throttle: it sends a request at fixed intervals
- Neither: send every key
= Throttle fits scrolling, where you want regular updates during the action.
