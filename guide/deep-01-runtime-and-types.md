# Deep dive 1. The JavaScript runtime and the type system

> [!TIP]
> **Remember:** the engine runs your code, the host schedules it, and types vanish before either one starts.

## How to study this chapter

Read chapter 2 first, above all its event loop section. This deep dive goes one floor down: how the engine runs code, how Node orders work, and what types really are.

## Start with a test runner that gets slower

| Evidence | What it suggests | Check next |
|---|---|---|
| CPU is busy and timers fire late | Synchronous work occupies the JavaScript thread | Profile the slow test or reporter |
| Old test objects keep accumulating | Something still references them | Compare heap snapshots after repeated runs |
| Each request is slow while CPU is quiet | Time may be spent waiting on I/O | Compare network and service timings |

A **runtime** is the program that executes your JavaScript. The **call stack** tracks functions currently running. The **heap** holds objects. A **reference** is a link to an object. If a reporter stores every test result forever, those results stay reachable as long as the reporter lives. Clear or bound that collection and measure again. Look for a stable baseline after batches of work rather than expecting memory to fall after every test.

## How code becomes fast, and slow again

**What it is.** The engine does not run your source text. It first turns it into simpler instructions, and speeds up the parts that run often.

**How it works.** Parse, produce bytecode, run it, watch which functions are hot and what kinds of values they receive, compile those into machine code that assumes the same kinds keep coming. When the assumption breaks, throw that code away.

### Step by step

1. Parse to a tree.
2. Interpret bytecode.
3. Collect type feedback.
4. Optimise hot functions.
5. Deoptimise when assumptions fail.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Consistent shapes are faster | Create fields in one order |
| 2 | Measure before tuning | Most test code is waiting, not computing |

### In detail

```mermaid
flowchart TD
  S["Source"]:::sys --> B["Bytecode, runs at once"]:::sys --> H{"Called often with the same shapes?"}:::key
  H -->|yes| O["Optimized machine code"]:::good
  O -->|"a new shape appears"| D["Deoptimize"]:::bad --> B
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

V8 gives objects with the same properties, added in the same order, a shared **hidden class**. Code that always sees one shape is quick. `delete obj.x`, or adding properties in a different order, creates new shapes. For tests this rarely matters. For a reporter that handles millions of events, it does.

**Garbage collection** is generational. New objects are collected often and cheaply; survivors move to an old area, which is collected less often. An object lives while something *reachable* refers to it. Typical leaks: a growing `Map` cache, listeners never removed, timers, and closures that hold a large object.

### Picture it

A barista who sees "flat white" fifty times in a row starts preparing it before you finish speaking. The first different order makes them stop and think again. The engine's shortcut is that habit, and dropping it is deoptimisation.

### Common mistakes

- Timing a function once. The first runs are interpreted, so warm up and measure many runs.
- Micro-tuning test code that spends its time waiting for a browser.
- Calling every growing memory figure a leak. Take several heap snapshots after garbage collection and see what keeps growing.

### In testing work

A long-running worker that slows down over hundreds of tests usually holds on to something: listeners, a result array, page objects. Restarting workers hides it; a heap snapshot names it.

### Say it in an interview

"V8 starts quickly by interpreting and speeds up hot code using assumptions it can abandon."

Then they usually push:

- **"How would you prove it is a leak?"** Repeat the same action many times, force collection, and show that the retained objects rise with the count.

## Node's event loop in detail

**Start here.** Chapter 2 explains what the loop is, its pieces and its rules, with three step-through simulations. In short: one thread runs your code, ready callbacks wait in queues, the loop visits the queues in phases, and microtasks run after every callback.

<!-- sim: event-loop-phases -->

### Going further

```mermaid
flowchart TD
  T["timers<br/>setTimeout"]:::sys --> P["poll<br/>I/O callbacks"]:::sys --> C["check<br/>setImmediate"]:::sys --> X["close callbacks"]:::sys --> T
  M["After EVERY callback:<br/>nextTick queue, then promise microtasks"]:::key -.-> T
  M -.-> P
  M -.-> C
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

- `setTimeout(f, 0)` against `setImmediate(f)` from the main script: the order is **not guaranteed**. Inside an I/O callback, `setImmediate` always comes first.
- Microtasks that keep adding microtasks **starve** the loop: timers and I/O never run.
- File system, DNS lookup and some crypto work use a thread pool of 4 by default. Network sockets do not. So many parallel file reads can queue behind each other while network calls are fine.

**Predict this:**

```js
async function a() {
  console.log(1);
  await b();
  console.log(2);
}
async function b() { console.log(3); }
a();
Promise.resolve().then(() => console.log(4)).then(() => console.log(5));
console.log(6);
```

Trace:

| Step | Runs | Microtask queue afterwards |
|---|---|---|
| Sync | 1, 3 | [continue a] |
| Sync | - | [continue a, log 4] |
| Sync | 6 | [continue a, log 4] |
| Microtask | 2 | [log 4] |
| Microtask | 4 | [log 5] |
| Microtask | 5 | [] |

Output: `1 3 6 2 4 5`.

### Common mistakes

- Treating `await` as if it blocked the thread. It only pauses that function.
- Expecting `forEach` to wait for async callbacks.

### In testing work

Many parallel file reads in a reporter can queue behind the small thread pool while the CPU looks idle. Limit concurrency and measure before raising the pool size.

## Async patterns that fail in production

**What it is.** Code that works in a demo and fails under errors, load or time.

**How it works.** Each pattern below breaks one of these rules: every promise has someone waiting for it, work that may be abandoned can be cancelled, shared state is protected across an `await`, and a fast producer is slowed to the speed of the consumer.

### Picture it

A waiter who takes orders and never checks the kitchen: most days fine, until one dish burns and nobody notices.

### Step by step

1. Find every promise.
2. Check who awaits it.
3. Check its deadline and cancellation.
4. Check the concurrency bound.
5. Check shared state across awaits.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Unhandled rejections stop Node | Attach handlers early |
| 2 | Retries need limits and idempotency | Or they make it worse |

### In detail

**Errors in started-but-not-awaited promises**

```ts
const a = loadA();   // rejects quickly
const b = await loadB();   // still waiting: a's rejection has no handler yet
await a;
```

Node can report an unhandled rejection and stop the process before reaching `await a`. Start together with `Promise.all([loadA(), loadB()])`.

**Cancellation that works**

```ts
async function withTimeout<T>(ms: number, work: (signal: AbortSignal) => Promise<T>): Promise<T> {
  return work(AbortSignal.timeout(ms));
}
await withTimeout(5000, (signal) => fetch(url, { signal }));
```

The work must accept the signal and react to it. No one can stop a promise from outside.

**A lock for one process**

```ts
class Mutex {
  #tail: Promise<unknown> = Promise.resolve();
  run<T>(fn: () => Promise<T>): Promise<T> {
    const result = this.#tail.then(fn);
    this.#tail = result.catch(() => {}); // one failure must not block those behind it
    return result;
  }
}
```

It does not protect against other processes. For that, use the database.

**Backpressure:** if a producer is faster than a consumer, memory grows. `stream.pipeline` slows the source and handles errors and cleanup.

### Common mistakes

- A timeout that stops waiting but leaves the work running, so it still writes data later.
- Retrying an action that is not safe to repeat.
- A mutex in one process used to protect data that several processes change.

### In testing work

Force the bad paths: make one of two parallel calls fail first, abort half way, and send the same request twice. Then assert that nothing is left running or half written.

### Say it in an interview

"My review questions for async code are: who waits, for how long, how many at once, and what if it fails halfway."

Then they usually push:

- **"`all` or `allSettled`?"** `all` fails at the first rejection while the rest carry on. `allSettled` waits for every result, which is what cleanup needs.

## The type system, deeper

**What it is.** Think of a type as a **set of allowed values**. `boolean` has two, `'a' | 'b'` has two, `never` has none.

**How it works.** A value fits a type if it belongs to the set. `A | B` is values in either. `A & B` is values in both. A **generic** is a type with a blank that is filled in at use.

### Step by step

1. Model the data as sets.
2. Use unions for alternatives.
3. Narrow before use.
4. Derive types instead of repeating them.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Simple types first | Clever types cost readers |
| 2 | Generate types from a schema where possible | One source of truth |

### In detail

**Types are sets.** `string | number` is a union of sets. `never` is the empty set. `unknown` is everything. `A extends B` asks: is A a subset of B?

**Conditional types and infer**

```ts
type Unwrap<T> = T extends Promise<infer U> ? Unwrap<U> : T;
type A = Unwrap<Promise<Promise<string>>>;     // string
```

With a bare type parameter they **distribute** over unions: `T extends any ? T[] : never` for `string | number` gives `string[] | number[]`, not `(string | number)[]`. Write `[T] extends [any]` to prevent it.

**Mapped and template literal types**

```ts
type Handlers<E> = { [K in keyof E & string as `on${Capitalize<K>}`]: (payload: E[K]) => void };
type H = Handlers<{ passed: number; failed: Error }>;
// { onPassed: (payload: number) => void; onFailed: (payload: Error) => void }
```

**Variance.** If Dog is a subtype of Animal, then:

- a `() => Dog` can be used as `() => Animal` (output: covariant)
- a `(a: Animal) => void` can be used as `(d: Dog) => void` (input: contravariant)
- `Dog[]` is accepted as `Animal[]`, although writing a Cat into it is unsafe. TypeScript chooses convenience here.

**Branded types** prevent mixing values of the same basic type:

```ts
type UserId = string & { readonly __brand: 'UserId' };
type OrderId = string & { readonly __brand: 'OrderId' };
declare function getUser(id: UserId): Promise<unknown>;
// getUser(orderId) is now a compile error
```

**Where TypeScript is unsound on purpose:** `any`, `as`, array index access without `noUncheckedIndexedAccess`, method bivariance, and wrong declaration files. Know these: "Can typed code still throw a type error at runtime?" Yes.

### Picture it

A type is a gate with a guest list. `unknown` lets everyone in but lets nobody do anything until checked. `never` has an empty list.

### Common mistakes

- `as SomeType` on data from outside. It checks nothing at run time.
- A type so clever that nobody can read its error message.
- One object with many optional fields where a discriminated union would rule out bad combinations.

### In testing work

Types cannot test what an API really sends. Validate replies with a run-time schema and derive the TypeScript type from it, so the two cannot drift.

### Say it in an interview

"A discriminated union makes the invalid states impossible to write."

Then they usually push:

- **"`type` or `interface`?"** Both describe object shapes. Unions need `type`; interfaces can be reopened and extended. Pick one convention.

## Ladders

### Ladder: event loop

- **L1. What is it?** The mechanism that runs queued callbacks when the call stack is empty.
- **L2. Why do promises run before timers?** Microtasks are fully drained after each callback; timers are separate, later tasks.
- **L3. When does this break something?** Endless microtasks starve I/O. Heavy synchronous work delays timers, so a 1-second timeout can fire after 3 seconds. That explains test timeouts on busy CI machines.
- **L4. How would you find and prevent it across teams?** Measure event-loop delay (`monitorEventLoopDelay`), take a CPU profile, move heavy work to workers or a separate process, set an alert on delay, and keep browser processes per CPU within a tested limit.

### Ladder: types at a boundary

- **L1. What does `as User` do?** Tells the compiler to believe you. No runtime effect.
- **L2. Why is it dangerous for API data?** The server can change; the error then appears far from the cause.
- **L3. What would you do instead?** Take `unknown`, parse with a schema, infer the type from it. Decide about unknown fields: usually ignore in clients, but report in contract tests.
- **L4. 20 teams, 300 endpoints?** Generate types and clients from the API specification, verify that the provider matches the specification in its own build, detect breaking changes in pull requests. Trade-off: generated code is less pretty, but there is one source of truth.

### Ladder: memory leak in a test runner

- **L1.** Memory grows until the process is killed.
- **L2. How do you confirm it is a leak, not a peak?** Force collection and compare the *baseline* after each batch. A leak rises steadily.
- **L3. How do you find it?** Two heap snapshots, compare retained objects, follow the retainer path. Common: kept page references, traces in memory, global listeners.
- **L4. What do you do today?** Restart workers after N tests to restore service, open a ticket with the evidence, add a memory check to CI, then fix the cause. Say clearly that the restart is a bandage.

## The basics behind this chapter

| Term | In plain words |
|---|---|
| Engine (V8) | The program that executes JavaScript. It knows nothing about files or network |
| Host (Node, browser) | Gives the engine timers, network and files, and decides which callback is next |
| Call stack | The list of functions that are running now, one on top of the other |
| Heap (memory) | Where objects live. Not related to the heap data structure |
| Bytecode | A compact form of your code that the engine can run at once |
| Reachable | There is a path from a global variable or the stack to this object |

**Why does "reachable" matter so much?** The collector does not know what you *need*, only what you *could still reach*. A finished page object in a global array is useless, but reachable, so it stays. Nearly every leak in JavaScript is "something long-lived refers to something short-lived".

## In depth: finding a leak, with numbers

| Measure | If it rises each batch | Next evidence |
|---|---|---|
| Peak memory | Could be temporary allocations | Compare post-collection baselines |
| Post-collection heap | Objects stay reachable over comparable batches | Compare heap snapshots and retaining paths |
| Process memory while heap stays flat | Could be buffers, browser processes, or native memory | Break down memory by process and category |

A **retaining path** connects an object to a live root such as a global variable. Before calling growth a leak, ask whether those objects are still needed and whether the baseline stabilizes. Run repeated equal-sized batches with and without the suspected retained references. A flatter post-collection baseline strengthens the diagnosis.

A runner uses 300 MB after 100 tests, 520 MB after 200 and 740 MB after 300.

1. **Leak or normal?** After forced collection (`node --expose-gc`, then `global.gc()`), the values are 280, 495, 710. The post-collection baseline rises by about 2.2 MB per test. That suggests retained memory. Use the snapshots to find what is still reachable and whether the process needs it.
2. **What remains?** Take a heap snapshot after test 100 and after test 200, and compare. 100 more objects of the type `Response`, each with a large body.
3. **Who holds them?** The retainer path reads: `Response ← Array ← closure ← EventEmitter listeners ← context`. So: a listener in a worker-scoped fixture collects all responses.
4. **Repair:** store only status and URL, or remove the listener after each test.
5. **Proof:** the same measurement again. After collection 270, 272, 271.

The number "2.2 MB per test" is worth a lot. It tells you when the machine will run out: with 4 GB free, after about 1,800 tests.

## Under fire: follow-ups with spoken answers

**"Why not simply give Node more memory?"**
"That moves the crash from test 1,800 to test 3,600. It can be right for today, if people are blocked. But collection also takes longer with a larger heap, so everything gets slower before it breaks."

**"Your timeout of one second fired after three. Is `setTimeout` broken?"**
"No. It promises *not before* one second. The callback needs a free thread. If something calculates for three seconds, it waits. So I look for the synchronous work, not for the timer. On a CI machine, it can also be that the whole process gets no CPU."

**"`Promise.race` with a timeout: what's the problem?"**
"I stop waiting, but the work continues. The request is still open, and may write data after the test has ended and influence the next one. I pass an abort signal, so that the work itself stops."

**"Is TypeScript's type system sound?"**
"No, on purpose. It accepts some unsafe things so that normal JavaScript remains usable: `any`, `as`, reading outside an array. So I treat it as a very good assistant and not as a proof. The most dangerous places are the edges, where data enters."

**"When is a clever type too clever?"**
"When a colleague needs ten minutes to understand the error message. In a shared framework, the message is part of the user interface. I accept complex types inside the library, if the usage gets simpler and the errors stay readable."

## Prove it to yourself

1. Draw both event loop pictures with the page closed.
2. Write `promiseAll` without help, then explain each line.
3. Explain contravariance with a test-reporter callback as the example.
