# 2. JavaScript and TypeScript

**After this chapter you can:** predict tricky output, explain the event loop, write safe async code, and use the type system well in a test framework.

```mermaid
mindmap
  root((JS and TS))
    Values
      Copy or reference
      Falsy
    Functions
      Closure
      this
    Async
      Event loop
      Promises
      Races
    Types
      unknown
      Unions
      Generics
```

> [!TIP]
> **Remember:** Sync first, then all microtasks, then one timer.

Cover each answer and predict it first. Being fluent is different from being able to explain.

## Start with a test that moves too quickly

| Step | Code or event | What it means |
|---|---|---|
| 1 | `const pending = seedAccount()` | Setup has started and returns a promise |
| 2 | `await pending` | The surrounding async function pauses |
| 3 | The account is created | The promise fulfills with the account, or rejects if setup fails |
| 4 | The test opens the account page | The test can use the account ID setup returned |

A **promise** represents a future result. Think of a tracking number and the delivered package. TypeScript can tell you that `seedAccount()` returns `Promise<Account>`, so using the promise itself as an account is a type error. If an HTTP response claims to be an `Account`, check its contents at runtime. The server can send a different shape.

Without the dependency between setup and navigation, a browser can report “account missing” before setup finishes. A failed assertion on the page then points away from the real problem. In your explanation, name which work stops at `await` and which work can keep going.

## Values and references

```mermaid
flowchart LR
  subgraph shallow["Shallow copy: { ...a }"]
    a1["a"]:::sys --> n1["nested object"]:::bad
    b1["b"]:::sys --> n1
  end
  subgraph deep["Deep copy: structuredClone(a)"]
    a2["a"]:::sys --> n2["nested object"]:::good
    b2["b"]:::sys --> n3["its own nested object"]:::good
  end
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Primitives (string, number, bigint, boolean, undefined, null, symbol) are compared by value. Objects, arrays and functions are compared by identity.

```ts
[1] === [1]                  // false: two different arrays
const a = { n: { x: 1 } };
const b = { ...a };          // shallow copy
b.n.x = 2;
a.n.x                        // 2: the nested object is shared
structuredClone(a)           // deep copy; throws on functions
```

This matters in tests: a shared fixture object mutated by one test breaks another.

**Equality.** `===` does not convert types. `==` does. The one common use of `==` is `x == null`, which matches null and undefined. `NaN !== NaN`; use `Number.isNaN`. `Object.is` treats NaN as equal to itself.

**Falsy values:** `false, 0, -0, 0n, "", null, undefined, NaN`. Everything else is truthy, including `[]` and `{}`.

```ts
const timeout = options.timeout || 5000;  // bug: 0 becomes 5000
const timeout2 = options.timeout ?? 5000; // only null or undefined use the default
```

**Numbers** are 64-bit floats: `0.1 + 0.2 !== 0.3`. Store money in integer cents.

### Values, one level deeper

**Is JavaScript pass by reference?** No, and this is a favorite trap. Arguments are always copied. For an object, the copied value is *the reference*.

```ts
function change(o: { n: number }) {
  o.n = 2;          // follows the reference: the caller sees this
  o = { n: 99 };    // changes only the local copy of the reference
}
const a = { n: 1 };
change(a);
a.n;                // 2, not 99
```

**Why is `0.1 + 0.2` not `0.3`?** Computers store fractions in base 2. 0.1 has no exact form there, as 1/3 has none in decimal. Each value is slightly wrong, and the errors add up to 0.30000000000000004. In tests use `toBeCloseTo`, and for money use integer cents. Integers are exact up to 2⁵³ − 1. A 64-bit database ID above this is *silently changed* by `JSON.parse`: send such IDs as strings.

**What does `==` really do?** It converts to a common type by rules nobody remembers: `'' == 0` is true, `'0' == false` is true, `null == 0` is false. The good answer in an interview is not the full table, but: "I use `===`, except `x == null`, and lint enforces it."

**Copying.** `JSON.parse(JSON.stringify(x))` drops `undefined` and functions, turns dates into strings, and fails on cycles. `structuredClone` keeps dates, maps and cycles, but throws on functions and loses class prototypes.

## Scope, hoisting, closures

- `var` is function-scoped, hoisted, and starts as undefined.
- `let` and `const` are block-scoped. Using them before the declaration throws (the *temporal dead zone*).
- Function declarations are fully hoisted.
- `const` prevents reassignment, not mutation.

A **closure** is a function plus the variables it can still reach.

```ts
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 0 1 2
```

`var` shares one variable; `let` makes a new one per iteration.

Closures give private state:

```ts
function once<T>(fn: () => T): () => T {
  let done = false;
  let value: T;
  return () => {
    if (!done) { value = fn(); done = true; }
    return value;
  };
}
```

### Closures, one level deeper

**A closure keeps the variable, not its value.**

```ts
let env = 'dev';
const show = () => env;
env = 'prod';
show();            // 'prod'
```

This explains the `var` loop: three functions share *one* variable `i`, and when the timers run, it is already 3. With `let`, each round gets its own variable.

**How closures leak memory.** While the function is reachable, everything it uses is kept:

```ts
page.on('response', (r) => allBodies.push(r));   // the listener lives as long as the page
```

In a worker that runs 500 tests with one shared page, this grows until the process is killed. Remove listeners, or let the page close after each test.

**Hoisting, precisely.** Before running a block, the engine registers all its declarations. `var x` is registered *and set to undefined*. `let x` is registered *but not usable* until its line runs. That is why the second line throws rather than finding the outer `x`:

```ts
const x = 1;
{ console.log(x); const x = 2; }   // ReferenceError: the inner x already exists here
```

## `this` and prototypes

`this` depends on how a function is **called**:

1. `new F()`: the new object
2. `f.call(obj)`, `f.apply(obj)`, `f.bind(obj)`: obj
3. `obj.f()`: obj
4. `f()`: undefined in strict mode
5. Arrow function: no own `this`; it uses the surrounding one

```ts
const { click } = button;
click();   // `this` is lost. Fix with an arrow property, bind, or button.click()
```

Objects look up missing properties on their **prototype** chain. `class` is syntax over that mechanism.

## The event loop

| Event | Where it waits | Tiny example |
|---|---|---|
| A function call | Current call stack | `console.log('start')` runs now |
| A settled promise handler | Microtask queue | `Promise.resolve().then(...)` runs after current synchronous code |
| A timer callback | Timer scheduling | `setTimeout(..., 0)` asks to run later |

The **call stack** tracks synchronous functions that are still running. A **callback** is a function handed to another piece of code to run later. Try scheduling a promise handler and a zero-delay timer, then logging “end” synchronously in the same turn. “End” comes before both callbacks, and the promise handler comes before that timer. A zero-delay timer is still a request to run later. Long synchronous work in the test process can delay timers, including timeouts you rely on for diagnosis.

```mermaid
flowchart TD
  S["1. Run synchronous code until the stack is empty"]:::sys --> M["2. Run ALL microtasks<br/>promises, code after await"]:::key
  M --> T["3. Run ONE macrotask<br/>timer, I/O, UI event"]:::good
  T --> M
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

JavaScript runs your code on one thread. Slow work (network, timers) happens elsewhere, and callbacks are queued.

1. Run the current synchronous code until the stack is empty.
2. Run **all** microtasks: promise callbacks, code after `await`, `queueMicrotask`.
3. Run **one** macrotask: a timer, I/O callback or UI event. Then go to step 2.

```ts
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
(async () => { console.log(4); await null; console.log(5); })();
console.log(6);
// 1 4 6 3 5 2
```

Why: an async function runs synchronously until its first `await`. Then 3 and 5 are microtasks in queue order. The timer is last.

In Node, `process.nextTick` callbacks run before promise microtasks in CommonJS code. Long synchronous work blocks everything; move CPU-heavy work to worker threads.

## Promises and async

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Fulfilled: resolve(value)
  Pending --> Rejected: reject(error)
  Fulfilled --> [*]: settled once, never changes
  Rejected --> [*]: settled once, never changes
```

A promise is pending, then fulfilled or rejected, once.

| Combinator | Resolves when | Rejects when |
|---|---|---|
| `Promise.all` | all fulfil | the first rejects (others keep running) |
| `Promise.allSettled` | all finish | never |
| `Promise.race` | the first settles, if fulfilled | the first settles, if rejected |
| `Promise.any` | the first fulfils | all reject |

Bugs interviewers like:

```ts
items.forEach(async (i) => { await save(i); });    // forEach ignores the promises
for (const i of items) await save(i);              // sequential
await Promise.all(items.map((i) => save(i)));      // concurrent, no limit

try { return fetchIt(); } catch { /* never runs for a rejection */ }
try { return await fetchIt(); } catch { /* works */ }

expect(page.getByText('Hi')).toBeVisible();        // missing await: the test may pass wrongly
```

Turn on the lint rule `@typescript-eslint/no-floating-promises`. It prevents a large class of false passes and flakes.

**Timeout and cancellation:**

```ts
const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
```

`Promise.race` with a timer stops *waiting*, but does not stop the *work*. An abort signal can.

**Races still happen on one thread**, because other code can run at every `await`:

```ts
if (stock > 0) { await pay(); stock--; } // two callers can both pass the check
```

## Arrays, maps, iteration

- `map` transforms, `filter` selects, `reduce` folds, `some`/`every` test, `find` returns the first match.
- `sort` mutates and compares as **strings** by default: `[10, 9].sort()` gives `[10, 9]`. Pass `(a, b) => a - b`, or use `toSorted` for a copy.
- `Map` allows any key type, keeps insertion order and has `size`. Prefer it over an object for dynamic keys.
- `Set` for uniqueness and O(1) average lookups.
- `WeakMap` keys do not prevent garbage collection.
- Generators (`function*`) produce values lazily. `for await` consumes async streams.

## Modules and errors

- **ESM** (`import`): static structure, live bindings, top-level `await`, strict mode.
- **CommonJS** (`require`): synchronous, `module.exports`.
- Throw `Error` objects, not strings. Keep the reason: `new Error('Seeding failed', { cause: err })`.
- An unhandled promise rejection ends a Node process by default.

## TypeScript

Types are checked at compile time and erased at runtime. **A type does not validate an API response.** `as User` is a promise to the compiler, not a check.

**Structural typing:** compatibility depends on shape, not name.

**any, unknown, never**

- `any`: turns checking off.
- `unknown`: could be anything; you must narrow before use. Best for external data.
- `never`: no possible value. Useful for exhaustiveness.

**Narrowing and discriminated unions**

```ts
type Result =
  | { status: 'passed'; ms: number }
  | { status: 'failed'; error: string };

function describe(r: Result): string {
  switch (r.status) {
    case 'passed': return `${r.ms}ms`;
    case 'failed': return r.error;
    default: {
      const unreachable: never = r; // compile error if a new status is added
      return unreachable;
    }
  }
}
```

**Generics** link input and output types:

```ts
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((i) => i[key]);
}
```

**Utility types:** `Partial`, `Required`, `Pick`, `Omit`, `Record`, `Readonly`, `ReturnType`, `Awaited`.

**Typed test data builder**, a common practical task:

```ts
type User = { id: string; role: 'admin' | 'member'; active: boolean };
const buildUser = (overrides: Partial<User> = {}): User => ({
  id: crypto.randomUUID(), role: 'member', active: true, ...overrides,
});
```

**satisfies** checks a value while keeping its precise type:

```ts
const envs = { dev: { url: 'http://localhost' }, prod: { url: 'https://x.test' } } satisfies Record<string, { url: string }>;
envs.dev;   // still known to have exactly dev and prod
```

**interface or type?** Interfaces can be extended and merged; type aliases can express unions and mapped types. Either is fine for objects. Be consistent.

**Settings worth defending:** `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` (stricter, sometimes painful).

**Runtime validation:** parse external data with a schema library such as Zod, and infer the type from the schema so there is one source of truth.

## Node facts for SDETs

- Streams process large files without loading them fully into memory.
- `child_process.spawn` streams output; `exec` buffers it. Pass arguments as an array to avoid shell injection.
- `package-lock.json` pins the tree. Use `npm ci` in CI: it installs exactly the lock file and fails on mismatch.
- `dependencies` are needed at runtime, `devDependencies` for development, `peerDependencies` must be provided by the consumer. A shared test framework often declares Playwright as a peer.

## In depth: an async bug from start to end

| Event | What the cleanup code knows |
|---|---|
| A finishes | Its ID is in the list |
| B rejects | The combined promise rejects and cleanup starts |
| C finishes later | Its ID arrives after cleanup chose what to delete |

**Fail fast** here means the outer promise rejects on the first failure. The other operations can continue. Wait for every creation attempt to settle before taking the inventory for cleanup. A lost HTTP reply adds another problem: creation may have succeeded without returning an ID. Tag created records with a run ID so a later cleanup can find them.

A test helper creates users and cleans up. It "sometimes" leaves users behind:

```ts
const created: string[] = [];
async function seed(names: string[]) {
  await Promise.all(names.map(async (n) => {
    const user = await api.create(n);
    created.push(user.id);
  }));
}
try { await seed(['a', 'b', 'c']); }
finally { await Promise.all(created.map((id) => api.remove(id))); }
```

| Time | a | b | c | `created` |
|---|---|---|---|---|
| 0 ms | starts | starts | starts | empty |
| 50 ms | done | | **fails** | `[a]` |
| 50 ms | `Promise.all` rejects, `finally` deletes a | still running | | `[a]` |
| 90 ms | | | done, pushed too late | c stays forever |

`Promise.all` rejects at the first failure but **does not stop the others**. The fix is to wait for all of them before cleaning up:

```ts
const results = await Promise.allSettled(names.map(createOne));
const failed = results.filter((r) => r.status === 'rejected');
if (failed.length) throw new AggregateError(failed.map((f) => f.reason), 'Seeding failed');
```

The lesson for the interview: "`Promise.all` tells me early, it doesn't clean up early."

## In depth: types at the edge of the system

| Raw JSON | Check only `id` | Can safely read `address.city`? |
|---|---|---|
| `{"id":"7"}` | Passes | No, address is missing |
| `{"id":"7","address":{"city":42}}` | Passes | No, city has the wrong type if you need a string |
| `{"id":"7","address":{"city":"Lima"}}` | Passes | Yes, for these required fields |

A **type assertion** tells TypeScript to trust a claim. A **type guard** should inspect the value and establish that claim. The table shows why a guard that checks only the ID cannot establish the full type. The corrected guard below starts with `unknown`, inspects the object and its nested fields, and fails at the response boundary. Avoid printing sensitive response data in test logs.

```ts
type ApiUser = { id: string; address: { city: string } };

// An assertion alone would let malformed data reach user.address.city.
function isApiUser(value: unknown): value is ApiUser {
  if (typeof value !== 'object' || value === null) return false;
  if (!('id' in value) || typeof value.id !== 'string') return false;
  if (!('address' in value)) return false;
  const address = value.address;
  return typeof address === 'object' && address !== null
    && 'city' in address && typeof address.city === 'string';
}

const data: unknown = await res.json();
if (!isApiUser(data)) throw new Error('Expected a user ID and address.city strings');
const city = data.address.city;
```

The compiler believes a type guard without proof, so a wrong guard is as dangerous as `as`. That is why teams use a schema library: the check and the type come from one source. The rule: **validate at the edge, trust inside.** Without it, a changed API shows up as "cannot read properties of undefined" 40 lines later.

## Under fire: follow-ups with spoken answers

**"JavaScript is single-threaded. How can it have race conditions?"**
"Because of `await`. My function gives up the thread there, and other code can run before it continues. So everything I checked before the `await` may no longer be true after it. If two calls both check `stock > 0` and then wait for the payment, both continue. No parallel threads needed, only interleaving. On one server I could put the check and the change together without an `await` between them. With several servers I need the database to decide."

**"Then what does run in parallel?"**
"The waiting. Network and most file work are handled outside my JavaScript thread, by the operating system or a small thread pool in Node. The callbacks come back to my single thread. So 100 requests can be open at once, but a heavy calculation blocks them all. For that I'd use a worker thread or another process."

**"What happens if a microtask keeps adding microtasks?"**
"The loop never reaches the next timer or I/O event, so the program hangs although it's technically busy. All microtasks must be finished before the next macrotask. `setTimeout` or `setImmediate` in between gives others a turn."

**"Why is a missing `await` on an assertion so dangerous?"**
"Because the test can finish before the check does, and it's reported as passed. So it isn't a flaky test, it's a test that checks nothing. People don't notice, because it's green. I don't rely on review for that. I turn on `no-floating-promises` as an error in CI."

**"What does TypeScript give you, if types disappear at runtime?"**
"Feedback before running. When someone renames a field in the API client, I get a list of every test that is affected in seconds. It also documents the helpers for the other teams. What it doesn't give me is any protection from data that comes from outside, so I validate there."

**"`any` or `unknown`?"**
"Both accept everything. The difference is what I may do afterwards: with `any` everything, with `unknown` nothing until I've checked. And `any` spreads: a value taken from it is `any` too, so one of them at the edge can switch off checking in many files."

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| What is a closure? | "A function inside a function" | "A function plus the variables it can still reach. It's how my fixture remembers what to delete, and also how memory leaks happen." |
| What is a promise? | "It's for async code" | "An object for a result that comes later. It settles once. It can't be cancelled, which is why I pass an abort signal." |

## Interview questions

**What is a closure, and where have you used one?** A function that keeps access to variables from where it was defined. Example: a fixture factory that keeps a list of created users and returns a cleanup function that deletes them.

**Debounce or throttle?** Debounce waits until calls stop for N ms (search box). Throttle runs at most once per N ms (scroll).

```ts
function debounce<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args: A) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
}
```

**How do you find a memory leak in Node?** Confirm that memory grows under steady load, take heap snapshots over time, compare what is retained, and look for growing caches, listeners and closures.

**How would you migrate a JavaScript test framework to TypeScript?** Allow mixed files, type shared modules first, turn on strictness in steps, block new `any` by lint, and track the count downward. Do not stop feature work.

## Check yourself

1. Explain the output of the event loop example without looking.
2. Why does `return await` matter inside `try`?
3. How can two async calls oversell stock in a single-threaded language?
4. When would you use `unknown`, and how do you get out of it?

Now do `twoSum`, `isBalanced`, `longestUnique` and `groupAnagrams` in `practice/`.
