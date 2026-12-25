## Values and references
? `function f(o) { o.n = 2; o = { n: 99 }; }` You call it with `a = { n: 1 }`. What is `a.n` afterwards?
+ 2
- 1
- 99
- undefined
= The reference is copied. The first line follows it to the shared object; the second only changes the local copy of the reference.
? A user sets `retries: 0`, but the runner uses 3. Which line is the likely cause?
+ `const retries = options.retries || 3`
- `const retries = options.retries ?? 3`
- `const { retries = 3 } = options`
- `const retries = 'retries' in options ? options.retries : 3`
= `||` replaces every falsy value, so 0 is lost. `??` and destructuring defaults react only to missing values.
? The API returns the ID 9007199254740993 as a JSON number, and your test compares the wrong value. Best repair?
+ Have the API send the ID as a string
- Convert it with `BigInt(data.id)` after parsing
- Compare the two values with `toBeCloseTo`
- Parse it with `parseInt(data.id, 10)`
= Above 2⁵³ − 1 the value is changed inside `JSON.parse`, so every conversion afterwards is too late.
? A test state object holds a `Date`, a `Map` and a circular reference. How do you copy it deeply?
+ `structuredClone(state)`
- `JSON.parse(JSON.stringify(state))`
- `{ ...state }`
- `Object.assign({}, state)`
= JSON fails on cycles and turns dates into strings. The last two copy only the first level.

## Scope, hoisting, closures
? `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));` What is printed, and why?
+ 3 3 3, because all three functions share one variable
- 0 1 2, because each function keeps the value of its round
- 2 2 2, because the last round overwrites the others
- undefined three times, because `i` is out of scope by then
= A closure keeps the variable, not its value. `let` creates a new variable for each round.
? A worker with one shared page slows down and is killed after some hundred tests. Each test runs `page.on('response', r => bodies.push(r))`. Why?
+ The listeners stay alive with the page and keep everything they collected
- The event loop is blocked, because too many responses arrive at once
- `const` arrays cannot be collected by the garbage collector
- Each listener opens a new connection that is never closed
= While the function is reachable, so is what it uses. Remove the listener or close the page after each test.

## `this` and prototypes
? `const { click } = button; click();` fails because `this` is undefined. Which change does NOT help?
+ `const click = button['click']; click();`
- `const click = button.click.bind(button); click();`
- `const click = () => button.click(); click();`
- `button.click();`
= The brackets read the same method, but the call still has no object in front of it.

## The event loop
? `setTimeout(() => log('A')); Promise.resolve().then(() => log('B')); (async () => { log('C'); await null; log('D'); })(); log('E');` Order?
+ C E B D A
- A B C D E
- C D E B A
- E C B D A
= Sync first: C (up to the first await), then E. Microtasks in queue order: B, D. The timer is last.
? 100 requests are open, then one handler calculates for two seconds. What happens to the responses?
+ They arrive, but their callbacks wait until the calculation ends
- They are handled in parallel by Node's thread pool
- They are lost, and the requests must be sent again
- They interrupt the calculation, because I/O has priority
= Waiting happens outside your thread, callbacks run on it. Move heavy work to a worker thread or another process.

## Promises and async
? `try { return save(); } catch (e) { log(e); }` The log stays empty although `save` rejects. Why?
+ Without `await`, the function has left the `try` before the rejection
- `catch` only handles errors of the type `Error`
- A rejected promise can be caught only with `.catch()`
- `return` inside `try` skips the `catch` block in every case
= `return await save()` keeps the function inside `try` until the promise settles.
? You start 500 uploads with `Promise.all(files.map(upload))`, and the server fails under the load. What do you change?
+ Use a pool that keeps only a few uploads running at once
- Use `Promise.allSettled`, because it starts them more slowly
- Use `files.forEach(async (f) => { await upload(f); })`
- Use `Promise.race`, so that the first result ends the work
= `map` starts everything at once, whatever the combinator. `forEach` ignores the promises and also starts all of them.

## TypeScript
? `const user = (await res.json()) as User;` The API drops a field. When do you notice?
+ Later, where the missing field is used
- At compile time, since the type no longer fits
- On this line, since `as` checks the shape
- Never, since TypeScript fills in the missing field
= `as` is a promise to the compiler. Take `unknown`, validate at the edge, and trust it inside.
? You add the status `skipped` to a union of `passed` and `failed`. How does the compiler find each `switch` that forgot it?
+ Assign the value to a `never` variable in the default branch
- Declare the status as `string` and check it with a test
- Mark the function's return type as `any`
- Use `as const` on every object that has a status
= If a case is missing, the value is not `never` there, so the assignment does not compile.
? You want a config object checked against a type, but still known to have exactly the keys `dev` and `prod`. What do you use?
+ `{ ... } satisfies Record<string, Env>`
- `{ ... } as Record<string, Env>`
- `const envs: Record<string, Env> = { ... }`
- `const envs: Partial<Record<string, Env>> = { ... }`
= `satisfies` checks without widening. An annotation forgets the exact keys, and `as` checks less.

## In depth: an async bug from start to end
? Three users are created with `Promise.all`. One fails, `finally` deletes the created ones, and a user is left over. Why?
+ `Promise.all` rejects early while another creation is still running
- `finally` does not run when `Promise.all` rejects
- `Promise.all` cancels the others before they return their ID
- The deletion runs in a different order from the creation
= It tells you early, but does not clean up early. Wait with `allSettled`, then delete, then throw.

## Under fire: follow-ups with spoken answers
? Two calls both run `if (stock > 0) { await pay(); stock--; }` on one Node server. Can they oversell?
+ Yes, because both can pass the check before either continues
- No, because JavaScript runs only one thing at a time
- No, because `await` locks the function until it is finished
- Yes, but only if the server has more than one CPU core
= At each `await` other code can run. Several servers need the database to decide.
