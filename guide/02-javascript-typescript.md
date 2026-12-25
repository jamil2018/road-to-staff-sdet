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

## How to study this chapter

Each topic is built in the same order, from nothing to interview level. Do not skip a step: each one uses the one before.

```mermaid
flowchart LR
  A["1. What it is"]:::sys --> B["2. How it works"]:::sys --> C["3. The rules"]:::key --> D["4. Watch it run"]:::sys --> E["5. In testing"]:::good --> F["6. Explain it aloud"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Topic | Read it when | It depends on |
|---|---|---|
| Values and references | first | nothing |
| Scope and closures | second | values |
| `this` and prototypes | third | functions |
| The event loop | fourth | functions |
| Promises and async | fifth | the event loop |
| TypeScript | sixth | values |

The words used everywhere:

| Word | Plain meaning |
|---|---|
| Engine (V8) | The program that executes your JavaScript |
| Runtime (Node, browser) | The engine plus timers, files and network around it |
| Variable | A name that points to a value |
| Function | A named piece of code that you can run later, as often as you like |
| Call | Running a function: `save()` |
| Callback | A function you give to someone else to call later |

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

### What it is

A **value** is a piece of data. A **variable** is a name for it. JavaScript has two families of values, and they behave differently when you copy them.

| Family | Types | The variable holds | Comparing with `===` |
|---|---|---|---|
| Primitive | string, number, bigint, boolean, undefined, null, symbol | the value itself | compares the content |
| Object | objects, arrays, functions, dates, maps | a **reference**, an arrow to the thing | compares whether it is the same thing |

```ts
let a = 1;
let b = a;          // b gets its own copy of the value
b = 2;              // a is still 1

const x = { n: 1 };
const y = x;        // y gets a copy of the arrow, not of the object
y.n = 2;            // x.n is now 2: there is only one object
```

### How it works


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

### Step by step

1. Ask whether the value is a primitive or an object.
2. For assignment and arguments, copy what the variable holds: the value, or the reference.
3. For changes, follow the reference to see who else shares it.
4. For comparison, remember objects compare by identity.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Arguments are always copies | Reassigning a parameter does not affect the caller |
| 2 | Spread is shallow | Nested objects stay shared |
| 3 | `const` protects the name, not the content | Use `readonly` or freeze if needed |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| Sharing one fixture object between tests | Build a fresh one in a function |

### Say it in an interview

"Primitives are copied by value. For objects the copied value is a reference, so a mutation is visible to everyone who holds it, which is why I build test data with factory functions."

## Scope, hoisting, closures

### What it is

**Scope** answers one question: from this line, which names can I see? A block `{ }` or a function makes a new room. Code inside a room can look outwards, but code outside cannot look in.

```ts
const env = 'dev';                  // outer room
function connect() {
  const port = 5432;                // room of connect
  console.log(env, port);           // both visible
}
console.log(port);                  // error: port is not visible here
```

**Hoisting** means that JavaScript notes all names of a room before it runs the first line of that room. A **closure** is what you get when a function takes its room with it after the surrounding function has finished.

### The rules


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

### Step by step

1. The engine enters a function or block and registers its names.
2. Code runs line by line.
3. A name is looked up in the current room, then outwards.
4. A function that is returned keeps its room alive.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Lookup follows where code is written, not where it is called | This is lexical scope |
| 2 | `let` and `const` cannot be used before their line | You get a ReferenceError |
| 3 | A closure sees later changes | It holds the variable, not a snapshot |

### Common mistakes

- `var` in a loop with callbacks, so they all see the last value.
- Keeping a large object alive through a closure that no longer needs it.

### In testing work

A variable shared by tests in one file is this problem: each test sees what the last one left.

### Say it in an interview

"A closure is a function together with the variables around it. I use it for fixtures and private state, and watch for it keeping large objects alive."

## `this` and prototypes

### What it is

`this` is a hidden extra argument of a function. It usually means "the object I was called on". The important part: it is decided **at the moment of the call**, not where the function is written.

```ts
const user = {
  name: 'Ada',
  hello() { return `Hi ${this.name}`; },
};
user.hello();            // 'Hi Ada': user stands before the dot
const hello = user.hello;
hello();                 // TypeError in strict mode: nothing before the dot
```

### The rules

Check from the top. The first line that fits wins.

| # | How it is called | `this` is |
|---|---|---|
| 1 | Arrow function, called in any way | the `this` of the surrounding code |
| 2 | `new F()` | the new object |
| 3 | `f.call(obj)`, `f.apply(obj)`, `f.bind(obj)` | `obj` |
| 4 | `obj.f()` | `obj` |
| 5 | `f()` | `undefined` in strict mode |

### In testing

A page object method that is passed around loses its object:

```ts
const { click } = button;
click();                                  // `this` is lost

class LoginPage {
  constructor(private page: Page) {}
  submit = () => this.page.getByRole('button').click(); // arrow property keeps `this`
}
```

Fix it with an arrow property, `bind`, or by calling `button.click()`.

### Prototypes

Objects can share behaviour. Each object has a hidden link to another object, its **prototype**. If a property is not found on the object, JavaScript looks at the prototype, then at its prototype, until the chain ends.

```mermaid
flowchart LR
  L["loginPage<br/>own: page"]:::sys --> P["LoginPage.prototype<br/>open()"]:::sys --> B["BasePage.prototype<br/>waitReady()"]:::sys --> O["Object.prototype<br/>toString()"]:::sys --> N["null"]:::key
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

`class` and `extends` are a friendlier way to write this chain. Methods live once on the prototype and are shared by all instances.

### Step by step

1. Look at the call, not at the definition.
2. Apply the first matching rule from the table.
3. For property lookup, check the object, then its prototype chain.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | `this` is chosen at call time | Passing a method alone loses it |
| 2 | Arrows take `this` from around them | Good for callbacks, wrong for prototype methods |
| 3 | Methods on the prototype are shared | Instance fields are per object |

### Common mistakes

- Passing `obj.method` as a callback and losing `this`.
- Using an arrow function as a method that needs its object.

### In testing work

Page object methods passed to a helper fail with "cannot read properties of undefined" for this reason.

### Say it in an interview

"`this` depends on how the function is called. Arrow functions are the exception and take it from their surroundings."

## The event loop

### What it is

JavaScript runs your code on **one thread**. A thread is one worker that does one thing at a time. So there is never a moment where two of your functions run together.

Yet a Node program can wait for 100 HTTP requests at once. It can do that because **waiting is not work**. Node hands the waiting to the operating system and goes on. When a result is ready, a function of yours is put in a line. The **event loop** is the part of Node that picks the next function from those lines, whenever your thread is free.

Think of a restaurant with one waiter. The waiter takes an order, gives it to the kitchen and serves the next table. The waiter never stands at the stove waiting. The kitchen is the operating system, the waiter is your thread, and the ready plates are callbacks in a queue.

### The pieces

```mermaid
flowchart LR
  subgraph thread["Your one JavaScript thread"]
    S["Call stack<br/>what runs now"]:::key
  end
  subgraph node["Node and the operating system"]
    W["Waiting work<br/>timers, network, files"]:::sys
  end
  subgraph queues["Lines of callbacks that are ready"]
    M["Microtasks<br/>nextTick, then promises"]:::good
    T["Tasks<br/>timers, I/O, setImmediate"]:::sys
  end
  S -->|"starts an async operation"| W
  W -->|"result is ready"| T
  S -->|"a promise settles"| M
  M -->|"first"| S
  T -->|"one at a time"| S
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Piece | What it holds | Example |
|---|---|---|
| Call stack | The functions that are running right now, the newest on top | `main` calls `save`, which calls `log` |
| Waiting work | Things that are not ready yet. They use no JavaScript time | A request that has no reply yet |
| Microtask queues | Small follow-ups that run as soon as the stack is empty | Code after `await`, `.then` callbacks, `process.nextTick` |
| Task queues | Everything else that is ready | A timer whose time has passed, data from a socket |

### How it works, step by step

1. Node runs your main file from the first line to the last. This is **synchronous** code: each line finishes before the next starts.
2. While it runs, calls such as `setTimeout` or `fetch` only *register* work and return at once.
3. When the file is done, the call stack is empty.
4. Node empties the `nextTick` queue, then the promise queue.
5. The event loop takes the next ready callback and runs it to the end.
6. After that callback, step 4 happens again. Then back to step 5.
7. When nothing is waiting and nothing is queued, the process exits.

### The phases

In Node, the task queue is really several queues. The loop visits them in a fixed order, again and again. Each visit is a **phase**.

```mermaid
flowchart LR
  T["timers<br/>setTimeout, setInterval"]:::sys --> P["poll<br/>files, network"]:::key --> C["check<br/>setImmediate"]:::sys --> X["close<br/>socket closed"]:::sys --> T
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

You need three of them well:

- **timers:** runs callbacks whose delay has passed.
- **poll:** runs I/O callbacks. If nothing else is waiting, Node sleeps here until something arrives.
- **check:** runs `setImmediate` callbacks, right after poll.

There are two more small internal phases (pending callbacks, and idle/prepare) that you will almost never meet.

### The key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A running function is never interrupted | No other code of yours changes data in the middle of a synchronous block |
| 2 | All synchronous code runs before any callback | `setTimeout(f, 0)` never runs `f` immediately |
| 3 | After each callback, **all** microtasks run | A promise follow-up beats a timer that is already due |
| 4 | `process.nextTick` runs before promise callbacks | True in CommonJS main code and inside callbacks. See the note below |
| 5 | A timer delay is a *minimum*, never a promise | A busy thread makes a 100 ms timer fire late |
| 6 | Inside an I/O callback, `setImmediate` runs before `setTimeout(f, 0)` | Check comes right after poll, timers come one lap later |
| 7 | In the main file, the order of `setTimeout(f, 0)` and `setImmediate` is not guaranteed | Never write a test that depends on it |
| 8 | Microtasks that keep adding microtasks block everything else | The process is busy and timers never fire |

> Note on rule 4: at the top level of an ES module (`.mjs`, or `"type": "module"`), the file itself is already running as a promise job. So a promise callback scheduled there runs **before** a `nextTick` callback. Inside later callbacks, `nextTick` is first again.

### Watch it run

Step through these three. Say the next step aloud **before** you press the button.

<!-- sim: event-loop-basics -->

<!-- sim: event-loop-await -->

<!-- sim: event-loop-phases -->

### When the loop is blocked

The loop can only move when your code gives the thread back. This code does not:

```ts
setTimeout(() => console.log('wanted after 100 ms'), 100);

const end = Date.now() + 3000;
while (Date.now() < end) {
  // busy: nothing else can run for 3 seconds
}
```

The message appears after about 3 seconds, not 100 ms. Typical real causes in a test framework:

- Parsing or comparing a very large JSON file or report.
- Synchronous calls such as `fs.readFileSync` or `execSync` in a loop.
- A regular expression that backtracks badly on a long input.

The fix is to do less at once, use the asynchronous call, or move heavy calculation to a worker thread.

### What this means for your tests

| You see | What is really happening | What to do |
|---|---|---|
| A test passes, but the assertion never ran | The assertion returned a promise and nobody awaited it | Lint rule `no-floating-promises` |
| "Wait 2 seconds" is flaky on CI | The delay is a minimum, and a loaded machine is slower | Wait for the *condition*: `await expect(locator).toBeVisible()` |
| A timeout fires much later than its value | Something blocked the thread, or the machine had no CPU | Look for synchronous work, check CPU limits |
| Fake timers make a test hang | The code waits for a timer that only your test can advance | Advance the clock while the promise is pending |

### In the browser

The idea is the same with fewer queues: run one task, run all microtasks, then possibly draw the page. There is no `nextTick` and no phases. This is why a page can freeze: a long task stops both your clicks and the drawing.

### Say it in an interview

"JavaScript runs on one thread. Slow work is handed to the runtime, and the callbacks wait in queues. The event loop takes the next one when the stack is empty. All microtasks, which are mainly promise follow-ups, run before the next task such as a timer. In Node the tasks are grouped in phases: timers, poll for I/O, and check for setImmediate. For testing it means that a delay is only a minimum, that a missing await can produce a false pass, and that blocking code delays everything."

Then they usually push:

- **"Why did my zero-delay timer not run first?"** Timers are tasks. All synchronous code and all microtasks come before them.
- **"Is Node really single-threaded?"** Your JavaScript is. Node itself also has a small thread pool (4 by default) for file work, DNS lookup and some cryptography.
- **"How would you detect a blocked loop?"** Measure event loop delay with `monitorEventLoopDelay` from `node:perf_hooks`, then take a CPU profile to find the function.

## Promises and async

### What it is

A **promise** is an object that stands for a result which is not there yet. Think of the ticket you get at a counter: it is not the coffee, but with it you get the coffee later, or you hear that the machine is broken.

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Fulfilled: resolve(value)
  Pending --> Rejected: reject(error)
  Fulfilled --> [*]: settled once, never changes
  Rejected --> [*]: settled once, never changes
```

### How it works

```ts
const promise = fetch('https://shop.test/api/orders'); // the request has started
promise
  .then((response) => response.status)                  // runs when the reply is there
  .catch((error) => console.error(error));              // runs if it failed
```

`async` and `await` are a shorter way to write the same thing:

```ts
async function orderStatus() {
  try {
    const response = await fetch('https://shop.test/api/orders'); // pause here
    return response.status;                                       // continue later
  } catch (error) {
    console.error(error);
    throw error;
  }
}
```

### The rules

1. A promise settles **once**: fulfilled or rejected, then never changes.
2. An `async` function **always returns a promise**, even when you return a plain number.
3. `await` pauses **this function only**. The rest of the program continues.
4. Creating a promise usually **starts the work**. `await` does not start it, it only waits for it.
5. A rejection that nobody handles ends a Node process by default.
6. A promise cannot be cancelled. The *work* can be, if it accepts an abort signal.

### One at a time, or together

Rule 4 explains this difference:

```ts
// one after the other: about 2 seconds for two 1-second calls
const user = await createUser();
const cart = await createCart();

// both started first: about 1 second
const [user2, cart2] = await Promise.all([createUser(), createCart()]);
```

Run things together only when the second does not need the result of the first.

| Combinator | Resolves when | Rejects when |
|---|---|---|
| `Promise.all` | all fulfil | the first rejects (others keep running) |
| `Promise.allSettled` | all finish | never |
| `Promise.race` | the first settles, if fulfilled | the first settles, if rejected |
| `Promise.any` | the first fulfils | all reject |

### Bugs interviewers like

```ts
// 1. forEach ignores the promises, so the code continues before anything is saved
items.forEach(async (i) => { await save(i); });

// 2. correct, one after the other
for (const i of items) await save(i);

// 3. correct, all at once (no limit: 10,000 items means 10,000 requests)
await Promise.all(items.map((i) => save(i)));

// 4. this catch never runs for a rejection
try { return fetchIt(); } catch { /* ... */ }

// 5. this one does
try { return await fetchIt(); } catch { /* ... */ }

// 6. missing await: the test may pass although the text never appears
expect(page.getByText('Hi')).toBeVisible();
```

Turn on the lint rule `@typescript-eslint/no-floating-promises`. It prevents a large class of false passes and flakes.

### Timeout and cancellation

```ts
const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
```

`Promise.race` with a timer stops *waiting*, but does not stop the *work*. An abort signal can.

### Races on one thread

Rule 3 has a consequence. Other code can run at every `await`, so what you checked before it may be false after it:

```ts
if (stock > 0) {   // caller 1 and caller 2 both see 1
  await pay();     // both pause here
  stock--;         // both reduce it: stock is now -1
}
```

| Time | Caller 1 | Caller 2 | `stock` |
|---|---|---|---|
| 1 | checks `stock > 0`: yes | | 1 |
| 2 | waits for payment | checks `stock > 0`: yes | 1 |
| 3 | reduces | | 0 |
| 4 | | reduces | **-1** |

With one server, check and change without an `await` between them (reserve first, then pay). With several servers, the database must decide.

### Step by step

1. A call starts work and returns a pending promise.
2. `await` pauses the current function.
3. Other code runs meanwhile.
4. The promise settles, and the function continues from the microtask queue.
5. A rejection becomes a throw at the `await`.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Always await or return a promise | Otherwise errors are lost |
| 2 | Bound the concurrency | Thousands of parallel calls overload a system |
| 3 | Give every wait a deadline | Hanging tests hide the cause |

### Common mistakes

- A missing `await`, so the test passes before the check runs.
- `forEach` with an async callback.
- Awaiting independent calls one after another.

### Say it in an interview

"A promise is a one-time result. I await everything, run independent work together with a limit, and use abort signals to stop work, not only waiting."

## Arrays, maps, iteration

### What it is

The built-in ways to hold a collection and walk through it. An **array** keeps items in order, a **Map** finds a value by key, a **Set** remembers which values it has seen.

### The pieces

| Piece | Use it for | Example |
|---|---|---|
| `map`, `filter` | a new list from an old one | names of the failed tests |
| `some`, `every`, `find` | a yes/no answer, or the first match | is any test flaky? |
| `reduce` | one result from many items | total duration |
| `Map` | lookup by any key | test name to results |
| `Set` | uniqueness | order ids already seen |

### A worked example

```ts
const results = [
  { name: 'login', ok: true, ms: 900 },
  { name: 'pay', ok: false, ms: 4200 },
  { name: 'cart', ok: true, ms: 1500 },
];
const failed = results.filter(r => !r.ok).map(r => r.name);          // ['pay']
const total = results.reduce((sum, r) => sum + r.ms, 0);             // 6600
const slowest = [...results].sort((a, b) => b.ms - a.ms)[0].name;    // 'pay'
```

`[...results]` copies before sorting, because `sort` changes the array it is called on.

### How it works, step by step

1. `filter` calls your function once per item and keeps those that return true.
2. `map` calls it once per item and collects what it returns.
3. A chain makes a new array at each step, so the original stays as it was.
4. A generator (`function*`) is different: it produces one value only when asked, and `for await` does the same for async streams.

### The key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | `sort` compares as text by default | `[10, 9].sort()` gives `[10, 9]`. Pass `(a, b) => a - b`, or use `toSorted` for a copy |
| 2 | `map` does not wait | `items.map(async ...)` gives promises. Wrap it in `await Promise.all(...)` |
| 3 | `forEach` ignores returned promises | Use `for...of` with `await`, or `Promise.all` |
| 4 | `Map` keeps insertion order and has `size` | Prefer it to an object for keys that come from data |
| 5 | `WeakMap` keys can be collected | Good for notes attached to objects you do not own |

### What this means for your tests

Comparing lists is where tests go wrong: decide whether order matters, and sort a copy when it does not. An `every` over an empty list is `true`, so assert the length too, or a test passes while checking nothing.

### Say it in an interview

"I use a Map for lookups and a Set for uniqueness, both O(1) on average. I copy before sorting, and I never rely on `forEach` to await anything."

## Modules and errors

### What it is

A **module** is one file that chooses what other files may use. An **error** is an object that travels up through the callers until something catches it.

### The pieces

| | ESM | CommonJS |
|---|---|---|
| Syntax | `import` / `export` | `require` / `module.exports` |
| Loaded | analysed before running | when the line runs |
| Imports are | live views of the export | the value you were given |
| Top-level `await` | yes | no |

### A worked example

```ts
async function seed(api: Api) {
  try {
    await api.createUser();
  } catch (err) {
    throw new Error('Seeding failed', { cause: err });   // add context, keep the reason
  }
}
```

The report now says what the test was doing **and** why it failed, for example a refused connection.

### How it works, step by step

1. A `throw` stops the current function.
2. The error moves to the caller, then its caller, until a `catch` is found.
3. In async code it travels as a rejected promise, so it is caught only where the promise is awaited.
4. If nothing catches it, Node ends the process by default.

### The key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Throw `Error` objects, not strings | Strings have no stack |
| 2 | Catch only what you can handle | Otherwise let it through |
| 3 | Keep the `cause` | The first failure is usually the useful one |
| 4 | `try` does not catch a promise you did not await | A missing `await` escapes the block |

### What this means for your tests

An empty `catch` in a helper turns a real failure into a later, confusing one. To test that something fails, use `await expect(fn()).rejects.toThrow('message')`, and check the message so that a different error does not count as success.

### Say it in an interview

"I add context when I rethrow and keep the original as the cause. I only catch where I can recover or add information."

## TypeScript

### What it is

TypeScript is JavaScript with **type labels**. A checker reads the labels before the program runs and reports mismatches. Then the labels are removed, and plain JavaScript runs.

```mermaid
flowchart LR
  A["code with types"]:::sys --> C{"type check"}:::key
  C -->|"mismatch"| E["error in the editor or CI"]:::bad
  C -->|"ok"| R["types removed<br/>JavaScript runs"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

```ts
function total(prices: number[]): number {
  return prices.reduce((sum, p) => sum + p, 0);
}
total([5, 10]);       // fine
total(['5', '10']);   // error before the program ever runs
```

You do not have to label everything. TypeScript **infers** types: `const n = 5` is already a number. Label function parameters and public results, and let it infer the rest.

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

### Step by step

1. Write code with types on the boundaries.
2. The compiler infers the rest and checks it.
3. Fix or narrow where types do not match.
4. Types are removed and JavaScript runs.
5. Data from outside is validated at run time.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Types do not exist at run time | Validate external data |
| 2 | `any` switches checking off | Prefer `unknown` and narrow |
| 3 | Model states with unions | Impossible combinations cannot be written |

### Common mistakes

- `any` or `as` to silence an error instead of fixing the type.
- Believing a type checks what arrives from the network.

### Say it in an interview

"TypeScript gives fast feedback before anything runs, especially on large refactorings. It protects nothing coming from outside, so I validate there."

## Node facts for SDETs

### What it is

The parts of Node that test tooling touches: streams, child processes and packages.

### The pieces

| Piece | Plain meaning |
|---|---|
| Stream | data handled chunk by chunk, so a large file never sits in memory whole |
| `spawn` | runs a program and streams its output |
| `exec` | runs a command through a shell and buffers all output |
| `package-lock.json` | the exact versions of the whole dependency tree |

### A worked example

```ts
import { spawn } from 'node:child_process';
const child = spawn('git', ['log', '--oneline', branch], { stdio: 'inherit' });
child.on('close', code => console.log('exit', code));
```

`branch` is passed as one argument. Built into an `exec` string, a branch name such as `main; rm -rf .` would be run by the shell.

### How it works, step by step

1. `npm ci` removes `node_modules`.
2. It installs exactly what the lock file lists.
3. It fails if the lock file and `package.json` disagree, so CI runs what you tested.

### The key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Use `npm ci` in CI | Repeatable installs |
| 2 | Pass arguments as an array | No shell injection |
| 3 | `dependencies` are for runtime, `devDependencies` for development | Smaller production installs |
| 4 | A shared test framework declares Playwright as a `peerDependency` | The consumer provides one copy, not two |

### What this means for your tests

A reporter that reads a huge result file at once can run out of memory on CI only. Stream it. When you start an application under test, wait until it answers, and stop it when the run ends, or ports stay taken.

### Say it in an interview

"In CI I install with `npm ci`, I stream large files, and I start processes with an argument list rather than a shell string."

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
