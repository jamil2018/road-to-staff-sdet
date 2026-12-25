# 6. Framework architecture and flakiness

**After this chapter you can:** design a framework used by many teams, defend each part, and run a program that reduces flakiness.

```mermaid
mindmap
  root((Framework))
    Layers
      Tests
      Flows
      Fixtures
      Clients
    Data
      Unique
      Isolated
      Cleaned
    Flakiness
      Detect
      Quarantine
      Fix
    Adoption
      Pilot
      Templates
```

> [!TIP]
> **Remember:** A framework is a product, and engineers are its users.

## How to study this chapter

First what a test framework is, then its layers, then data, then why tests fail randomly and how to make them fast and understandable.

```mermaid
flowchart LR
  A["Why a framework"]:::sys --> B["Layers"]:::key --> C["Data"]:::sys --> D["Flakiness"]:::bad --> E["Speed and messages"]:::sys --> F["Adoption"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with one maintainable checkout test

| Part | Job | Example |
|---|---|---|
| Fixture | Set up and clean up what the test needs | Create a unique shopper and cart |
| UI helper | Perform a reusable interaction | Submit checkout |
| Test | State the business behavior | The shopper sees an order ID |
| Reporter | Preserve the failure evidence | Attach the trace and request ID |

A **framework** is shared test infrastructure: setup, interactions, execution, and reporting. A **fixture** gives a test the context it needs. New browser contexts can isolate cookies while tests still share a cart on the server.

A **flake** is a failure that comes and goes under comparable conditions. To test whether carts cause the flake, compare the same revision with shared versus unique carts under similar load. Track first attempts as well as retries. The result can justify fixing the default fixture for every team that uses it.

## A framework is a product

**What it is.** A test tool gives you "click" and "expect". A **framework** is the code your company adds on top: how to log in, create data, configure environments and report.

**How it works.** It has users (developers), and they choose whether to use it. So it needs what any product needs: easy start, documentation, versions, support and an owner.

### Picture it

Playwright is a set of kitchen tools. Your framework is the company kitchen: where things are kept and how a dish is made. If cooks find it slower than bringing their own knife, they will bring their own knife.

### A worked example

What a new team should be able to do on day one:

```ts
import { test, expect } from '@company/test';

test('a member can check out', async ({ member, shop }) => {
  await shop.addToCart(member, 'book');
  await expect(shop.total()).toHaveText('$20');
});
```

No setup file of their own, no copied login code. Signing in, data and reporting come with the import.

### Step by step

1. Watch how teams write tests today.
2. Remove the biggest repeated pain first.
3. Publish it as a versioned package with an example.
4. Offer support, and collect feedback and usage.
5. Deprecate with notice and a migration guide.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Users can ignore you | Make the right way the easy way |
| 2 | Breaking changes cost every team | Version semantically |
| 3 | No owner means decay | Name one before building |

### In detail

Its users are engineers. They want to write a correct test quickly, trust the result, and understand failures without asking you. Judge every feature by that.

### Common mistakes

- Building for yourself and announcing it.
- No documentation, versioning or owner.

### Say it in an interview

"I treat the framework as an internal product: it has users, versions, docs and an owner, and I judge it by adoption and by how fast teams get trustworthy feedback."

## Layers

**What it is.** Splitting the code so that each part has one job and one reason to change.

**How it works.** Tests say *what* to check. Below them, domain actions say *how to do business things*. Below that, clients talk to the UI and API. At the bottom is the tool.

```mermaid
flowchart TD
  T["Tests: what behaviour"]:::good --> A["Actions: create order, sign in"]:::key --> C["Page objects and API clients"]:::sys --> P["Playwright, HTTP"]:::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

### Step by step

1. Write the test in business words.
2. Put each business step in an action.
3. Let actions use clients and page objects.
4. Keep configuration and reporting at the edges.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Dependencies point one way | A tool change stays in the lower layers |
| 2 | Add a layer only for a real reason | Each layer costs reading time |
| 3 | No business rules in page objects | Rules live in actions and tests |

### In detail

```mermaid
flowchart TD
  T["Tests: business language, one behavior each"]:::good --> P["Flows and pages: user-level actions"]:::sys --> F["Fixtures: users, sessions, data, cleanup"]:::sys --> C["Clients: API, database, queue, email"]:::sys --> K["Core: config, logging, polling, reporting"]:::key
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Dependencies point down only. Tests never contain selectors or URLs. Core never knows about a product feature.

```
packages/
  test-core/          config, reporter, polling        (platform team)
  test-clients/       generated from OpenAPI           (generated)
  test-fixtures/      users, tenants, sessions         (platform team)
apps/checkout/tests/  owned by the checkout team
apps/search/tests/    owned by the search team
```

Keep tests beside the product code, so that one pull request changes both. Share only what several teams need.

### What each layer does, on one example

The behavior: *a customer applies a coupon*.

| Layer | Its part | Must not know |
|---|---|---|
| Test | "Given a cart of $60, applying SAVE10 shows $54" | Selectors, URLs, tokens |
| Page or flow | `cart.applyCoupon('SAVE10')`: finds the field, types, submits | Which result is correct |
| Fixture | Creates the customer and cart, deletes them afterwards | What the test checks |
| Client | `POST /carts` with types and a trace ID | Why the cart is needed |
| Core | Reads the base URL, writes logs, polls | That carts exist |

**How to test your layering:** ask what changes when something else changes. The button gets a new label: only the page object. The API moves to `/v2`: only the client. The discount rule changes: only the test. If one product change touches three layers, the boundaries are in the wrong place.

**Library or framework?** You call a library; a framework calls you. Playwright Test is a framework: it decides when your test and fixtures run. Your shared package should mostly be a *library* of fixtures and clients on top. Building your own runner is rarely justified.

**One repository or many?** Tests beside the product: one pull request changes both, and the test version always fits the product version. A separate test repository looks tidy, but the product merges first, the tests break afterwards, and somebody else has to repair them. Separate makes sense for journeys across many products that nobody owns alone.

### Common mistakes

- Test files calling raw selectors and raw HTTP everywhere.
- So many layers that a failure cannot be followed.

### Say it in an interview

"Tests say what, actions say how in business terms, clients and pages talk to the system. A change in the UI then touches one layer."

## Design decisions to defend

**What it is.** Choices with a cost on both sides, such as "wrap the tool or use it directly".

**How it works.** For each, say the option, what you gain, what you pay and what would make you change your mind.

### A worked example

**Should we wrap Playwright's `click` in our own `safeClick`?**

| Option | Gain | Cost |
|---|---|---|
| Wrap | One place to add logging | Everyone learns a second API; auto-waiting gets duplicated; new features lag |
| Use directly | Official docs apply | Cross-cutting changes need another hook |

A common answer: use it directly, and wrap *business actions* (`signIn`, `placeOrder`), not tool commands.

### Step by step

1. State the problem.
2. Name at least two options.
3. Say what each gains and costs.
4. Choose, and name the signal that would change your mind.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Every abstraction has a price | Say it before the interviewer does |
| 2 | Reversibility matters | Prefer choices that are cheap to undo |
| 3 | Decide with a small trial | Evidence beats taste |

### In detail

| Decision | Default | Change when |
|---|---|---|
| Wrapper around Playwright | None or thin | Never wrap every method; you lose docs, types and upgrades |
| Configuration | Typed, validated at start, from the environment | - |
| Test data | Created by API per test | Large read-only sets can be shared |
| Assertions | In tests | Reusable domain matchers are fine |
| Retries | 1 in CI, always reported | 0 when the suite is trusted |
| Reporting | Standard formats plus one place for history | - |
| Tags | Owner, priority, area | Few, documented, checked by lint |

**Fail fast on configuration.** A missing variable should stop the run with a clear message, not fail test 300.

### Common mistakes

- Presenting a choice with no cost.
- Wrapping a library with no reason.

### Say it in an interview

"I chose this because of this constraint; the cost is this, and I would revisit it if we saw that."

## Test data

**What it is.** Everything that must exist before the test can act: users, products, orders.

**How it works.** The test creates what it needs through an API, gives it a unique name, uses it and removes it.

```ts
const email = `test-${crypto.randomUUID()}@example.test`; // no collision between parallel tests
const user = await api.createUser({ email });
```

### Picture it

Two people sharing one shopping cart will confuse each other. Give each test its own cart.

### A worked example

```ts
export const test = base.extend<{ user: User }>({
  user: async ({ api }, use) => {
    const user = await api.createUser({ email: `t-${crypto.randomUUID()}@example.test` });
    await use(user);               // the test runs here
    await api.deleteUser(user.id); // runs even when the test failed
  },
});
```

### Step by step

1. Decide what state the test needs.
2. Create it through an API or a factory, not the UI.
3. Make every value that must be unique unique per run and worker.
4. Return ids to the test.
5. Delete afterwards, and also sweep old records on a schedule.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Each test owns its data | Any order and parallel runs work |
| 2 | Cleanup can fail or be skipped | Tag records with a run id and sweep |
| 3 | Seed reference data once, read only | Shared mutable data causes flakes |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| One `qa@company.test` user for all tests | A user per test or per worker |

### In detail

| Strategy | Good | Bad |
|---|---|---|
| Unique data per test through the API | Isolated, parallel | Slower, needs APIs |
| Seeded database snapshot | Fast, realistic | Goes stale, shared |
| Transaction rollback | Very fast | Only in-process tests |
| Masked production copy | Realistic | Privacy risk, large |
| Tenant per worker | Strong isolation | Product must support tenants |

Use unique names (`user-${crypto.randomUUID()}`). Delete afterwards, and also run a scheduled cleaner, because crashed runs skip teardown. Never assert on global counts in a shared environment.

### Say it in an interview

"Tests create their own data through APIs with unique names, and a scheduled sweeper removes what cleanup missed."

## Flaky tests

**What it is.** A test that both passes and fails on the **same code**.

**How it works.** Something that differs between runs decides the result.

| Hidden difference | Example | Cure |
|---|---|---|
| Timing | click before the page is ready | wait for the condition |
| Order | relies on data from an earlier test | own data per test |
| Sharing | two workers use one account | one account per worker |
| Environment | a slow or down dependency | control or check it |
| Time | fails at midnight | control the clock |

### Step by step

1. Detect: same commit, different result.
2. Collect evidence: trace, logs, timing, worker, data.
3. Form one hypothesis about the hidden difference.
4. Force it to happen, then fix it.
5. Prove the fix with many repeated runs, and watch the rate.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A retry is a measurement tool, not a fix | Keep first-attempt results |
| 2 | Quarantine needs an owner and a date | Otherwise it is deletion |
| 3 | A flake can be a real product race | Do not blame the test first |

### In detail

```mermaid
flowchart LR
  F["Test failed, same code passed before"]:::bad --> Q1{"Many tests failed together?"}:::key
  Q1 -->|yes| I["Environment or external service"]:::sys
  Q1 -->|no| Q2{"Fails only in parallel?"}:::key
  Q2 -->|yes| S["Shared state: isolate data"]:::sys
  Q2 -->|no| Q3{"Fails under slow CPU or network?"}:::key
  Q3 -->|yes| Q4{"Could a user hit it?"}:::key
  Q4 -->|yes| B["PRODUCT BUG: fix the app"]:::bad
  Q4 -->|no| W["Test timing: wait for a condition"]:::good
  Q3 -->|no| O["Check clock, order, random seed"]:::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

A flaky test passes and fails on the **same code**. The cost is trust: people start re-running and ignoring red builds, and real bugs pass through.

The arithmetic is worth knowing. If each of 500 tests fails randomly 0.1% of the time, a clean run has probability 0.999^500 ≈ 61%. So 39% of builds fail for no reason.

### Causes

| Cause | Sign | Fix |
|---|---|---|
| Timing | Fails under CPU load | Wait for a condition |
| Shared state | Fails only in parallel or in some orders | Unique data, isolation |
| Order dependence | Fails alone or when shuffled | Independent setup |
| Time and timezone | Fails at midnight or month end | Control the clock |
| Randomness | Rare, unrepeatable | Log and fix the seed |
| External service | Fails in groups | Stub it, monitor separately |
| Environment | Many tests fail together | Health check, better capacity |
| Resource leak | Later tests fail | Close handles, restart workers |
| **Real product race** | Users could hit it too | Fix the product |

Never dismiss a flake before ruling out the last row.

### Program for an organization

```mermaid
flowchart LR
  D["Detect"]:::sys --> S["Show by impact"]:::sys --> Q["Quarantine<br/>with deadline"]:::key --> F["Fix or delete"]:::good --> P["Prevent"]:::good --> D
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

1. **Detect.** Store every result with commit, attempt, duration and machine. Flaky means mixed results on one commit. Run a nightly repeat on the main branch.
2. **Show.** Rank by *impact*: failures × people blocked. The top 10 usually cause most of the pain.
3. **Quarantine.** Above a threshold, move the test out of the blocking set automatically, open a ticket for the owner, and set a deadline. It still runs.
4. **Fix or delete.** After the deadline, delete it. Say which risk is now uncovered.
5. **Prevent.** Run new tests 20-50 times before merge. Lint against sleeps and missing awaits.
6. **Agree on a budget.** For example 99% of main builds free of false failures. Below it, test health work comes first.

**Retries:** useful to keep people moving, harmful when silent. Record each pass-on-retry as a flake.

### Reproducing one flake

1. Read the trace of the failure and compare it with a pass. Find the first difference.
2. Form a hypothesis: timing, state or environment.
3. Make it worse: throttle the CPU, delay a response through `route`, shuffle the order, run in parallel.
4. Repeat 100 times. Fix. Repeat 100 times again.
   With a true failure rate of 5%, 100 clean runs happen by luck only 0.6% of the time, which is good evidence.

### Common mistakes

- Adding retries or sleeps and closing the ticket.
- Quarantine with no owner or end date.

### Say it in an interview

"I treat flakiness as a defect with a root cause. I measure the rate, reproduce it, fix the hidden difference and verify statistically. Quarantine is only a short, owned exception."

Then they usually push:

- **"Management wants a green build today."** I quarantine the worst with owners and expiry dates, so the signal returns, and I report what we are temporarily not covering.

## Making a suite faster

**What it is.** Getting the same confidence in less time.

**How it works.** Measure first. Then remove waste (fixed sleeps, UI logins), move checks to lower layers, and only then add parallel workers.

### A worked example

Profile of one test that takes 42 s:

| Part | Seconds | Fix |
|---|---|---|
| Log in through the UI | 12 | Reuse a signed-in state |
| Create data by clicking | 18 | Create it through the API |
| `waitForTimeout(5000)` | 5 | Wait for the condition |
| The behaviour under test | 7 | Keep |

After the fixes it takes about 9 s, before buying any machine.

### Step by step

1. Measure where the time goes.
2. Remove sleeps and repeated logins.
3. Move checks down a layer.
4. Make tests independent.
5. Shard by measured duration.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Measure before optimising | The slowest part is often a surprise |
| 2 | Workers beyond the machine's capacity add flakes | Watch CPU and memory |
| 3 | Total time is the slowest shard | Balance, and split the longest files |

### In detail

```mermaid
xychart-beta
  title "60 min suite, 5 min fixed setup: minutes by shard count"
  x-axis "shards" [1, 2, 4, 10, 20, 50]
  y-axis "minutes" 0 --> 60
  bar [60, 32.5, 18.75, 10.5, 7.75, 6.1]
```

Measure first. Then, in usual order of value:

1. Delete tests that duplicate others.
2. Move checks down a layer.
3. Replace UI setup with API setup.
4. Remove fixed sleeps.
5. Run in parallel, then shard by recorded duration.
6. Run affected tests on pull requests, everything on main.
7. Cache dependencies, browsers and builds.

**Amdahl's law:** the serial part limits you. If 5 minutes of a 60-minute job are setup, infinite shards still take 5 minutes.

Example: 60 minutes = 5 setup + 55 tests. With 10 shards: 5 + 5.5 = 10.5 minutes, about 105 machine-minutes. Faster, but 75% more compute. State both numbers.

### Common mistakes

- Adding machines before profiling.
- Parallel runs over shared data.

### Say it in an interview

"I profile first. Usually setup and fixed waits dominate, so I fix those before buying more machines."

## Failure messages

**What it is.** The first thing a tired person reads when a build is red.

**How it works.** Say what was expected, what happened, with which data, and where the evidence is.

```ts
expect(res.status(), `create order for ${user.id}: ${await res.text()}`).toBe(201);
```

### A worked example

```text
Bad:   expected true, received false

Good:  Order was not confirmed within 15 s
       user: t-9f2c@example.test   orderId: 5531
       last status from GET /orders/5531: "payment_pending"
       trace: traces/checkout-member.zip
```

The second one tells the reader to look at payments, without running anything.

### Step by step

1. Say which business step failed.
2. Show expected and actual.
3. Include ids that lead to server logs.
4. Attach trace and screenshot.
5. Group equal failures.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A failure should be diagnosable without rerunning | Capture evidence at failure time |
| 2 | Never log secrets | Mask tokens and personal data |

### In detail

A good failure answers: what behavior broke, what was expected, what happened, where the evidence is, who owns it. Test names state behavior: `rejects a coupon that was already used`, not `test coupon 2`.

### Common mistakes

- "Expected true to be false".
- Printing secrets or whole responses into logs.

### Say it in an interview

"My goal is that someone can tell from the report whether it is the product, the test or the environment."

## Adoption

**What it is.** Getting other teams to use what you built, by choice.

**How it works.** Start with one willing team, solve their real pain, measure it, write down the path, then invite the next.

### A worked example

| Week | Action | Evidence collected |
|---|---|---|
| 1-2 | Sit with one team, list their pains | Setup takes 40 minutes; 1 build in 4 is flaky |
| 3-6 | Migrate their 20 most painful tests | Time and flake rate before and after |
| 7 | They present it, not you | Their numbers |
| 8+ | Second team, using the written guide | How long it takes without your help |

### Step by step

1. Find a team with a painful problem.
2. Solve it together.
3. Record before and after numbers.
4. Write the short path for the next team.
5. Support migration and retire the old way.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Pull beats push | A visible win recruits others |
| 2 | Meet teams where they are | Allow gradual migration |
| 3 | Listen to the refusals | They show what is missing |

### In detail

- Solve one team's painful problem first. Use their success as the proof.
- Make the right way the easy way: a template, a generator, good defaults.
- Version the shared packages, write migration notes, provide codemods, avoid surprise breakage.
- Measure use: active teams, time to first test, support questions.
- Set support hours and a contribution path so you are not the bottleneck.

### Common mistakes

- Forcing a migration.
- Measuring how many teams installed it instead of whether their problem went away.

### Say it in an interview

"I start with one willing team, show a measured improvement, make joining cheap and only then talk about standards."

## Questions with model answers

**Design a framework for 20 teams.** Clarify products, languages, pain and release rhythm. Propose thin shared packages on top of a standard tool, tests owned by product teams, data through APIs, shared CI templates, one results store. Roll out with two pilot teams, then wider. Measure time to first test, flake rate, p95 feedback time and escaped defects. Main trade-off: central consistency against team freedom; I standardize results, ownership and CI interfaces, and leave the rest open.

**Your suite takes three hours.** See the list above, starting with data on where the time goes and which tests have ever caught a real bug.

**Do you abstract the tool so you can swap it later?** Usually no. The abstraction costs every day, and swaps are rare. Keep business flows separate from tool code; that already limits a future migration.

**When do you delete a test?** When its risk is covered elsewhere, the feature is gone, or its noise costs more than the information it gives.

## In depth: the same test, badly and well built

| Hidden assumption in the original | Replacement that makes it testable |
|---|---|
| The first row is my order | Create an order and use its ID |
| Two seconds is enough | Wait until the expected status appears |
| A shared user owns every run's data | Give the test its own data |

Read the improved test as arrange, act, assert. **Arrange** creates the precise order. **Act** cancels it. **Assert** verifies only the intended order reached the expected state. Run one test twice in parallel against isolated data. This small check helps prove the refactor removed the original dependence on row ordering and shared state.

```ts
// Before
test('test order 3', async ({ page }) => {
  await page.goto('https://staging.shop.example/login');
  await page.fill('#email', 'qa@shop.example');
  await page.fill('#pw', 'Secret1!');
  await page.click('.btn-primary');
  await page.waitForTimeout(3000);
  await page.goto('https://staging.shop.example/orders');
  await page.click('tr:nth-child(1) .cancel');
  await page.waitForTimeout(2000);
  expect(await page.textContent('.status')).toBe('Cancelled');
});
```

Count the ways in which this can fail while the product is fine:

| Line | Problem | What happens |
|---|---|---|
| Fixed URL | Cannot run against a preview environment | No feedback before merge |
| `qa@shop.example` | Shared by all tests and people | Fails in parallel |
| Password in code | A leaked secret | Security finding |
| Login through the UI | 5 slow steps not related to the behavior | Every login bug fails all tests |
| `waitForTimeout` | A guess | Slow *and* flaky |
| First table row | Depends on what others created | Cancels somebody else's order |
| Test name | Says nothing | You must open the code to understand a failure |

```ts
// After
test('a customer can cancel an order that has not shipped', async ({ customer, ordersPage }) => {
  const order = await customer.placeOrder({ status: 'paid' });      // API, unique to this test
  await ordersPage.open();
  await ordersPage.order(order.id).cancel();
  await expect(ordersPage.order(order.id).status).toHaveText('Cancelled');
});
```

The login, URL, cleanup and waiting did not disappear. They moved to **one place that is owned and tested**. That is the whole purpose of a framework.

## In depth: the core pieces, in code

**Follow a new worker.** Read configuration → validate it before launching a browser → create a fixture → run the test → clean up and attach evidence.

A **fixture** owns the lifetime of a resource. For an order fixture, remember the ID immediately after creation. Put cleanup on the failure path too. Also test a bad configuration such as a missing base URL. A clear setup error tells a colleague exactly where to fix the problem without opening a browser trace.

**Typed configuration that fails fast**

```ts
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Copy .env.example to .env, or see docs/setup.md`);
  return value;
}
export const config = {
  baseUrl: new URL(required('BASE_URL')),            // throws if it is not a URL
  apiToken: required('API_TOKEN'),
  isProduction: process.env.TARGET === 'production',
} as const;
```

The error says what to do. Someone new solves it without asking you, and with 20 teams that is many hours a month.

**A builder for test data**

```ts
export const anOrder = (over: Partial<Order> = {}): NewOrder => ({
  currency: 'USD',
  items: [{ sku: 'BOOK-1', quantity: 1, cents: 1500 }],
  ...over,
});

await customer.placeOrder(anOrder({ currency: 'EUR' }));   // the test shows ONLY what matters
```

The reader sees that currency is the point. With 15 fields written out, the important one is hidden. And when a new required field arrives, you change one file, not 300 tests.

**Cleanup that survives crashes**

```mermaid
flowchart TD
  T["Test creates data, tagged with run id + time"]:::sys --> D["Fixture teardown deletes it"]:::good
  T --> C["Process killed: teardown never runs"]:::bad --> J["Scheduled job deletes tagged data older than 24 h"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

The tag must make it impossible to delete real data: a fixed prefix, a separate tenant, and a job that refuses to run when the target is production.

## In depth: the wrapper question, with real costs

| Repeated code | What the shared function would mean |
|---|---|
| `click(selector)` | Another name for a tool operation |
| `checkoutWithCard(order)` | A product workflow many tests intend to use |

A **wrapper** calls another interface on your behalf. Before adding one, sketch old and new call sites. A business-level helper centralizes a product decision or workflow. A tool-level wrapper creates a second API colleagues must learn. If you need logging, check whether the framework's reporter or trace already provides it, then compare the maintenance cost.

Many teams write `BasePage.click(selector)` around the tool. The arguments are "one place for logging" and "we can change the tool later".

| Cost | Example |
|---|---|
| You lose features | Your `click` takes a string. Now nobody can use `getByRole`, `filter` or `{ position }` |
| You lose documentation | New people cannot search the web for `BasePage.smartClick` |
| You hide behavior | A `try/catch` with a retry inside makes real bugs disappear |
| The swap does not work anyway | Cypress has a command queue, Playwright has promises. No shared interface covers both |

Logging does not need a wrapper: a reporter or `test.step` already receives every action. **Wrap the domain** (`cart.addItem`), **not the tool** (`click`).

A thin layer is right when it adds a *policy*: an API client that always sends a trace ID, or a `test` export that fails a test when the page logs an uncaught error.

## In depth: a results store

| Run | Test | Attempt | Status |
|---|---|---|---|
| 42 | checkout | 1 | fail |
| 42 | checkout | 2 | pass |
| 43 | checkout | 1 | pass |

A **result row** records one attempt. On these rows, a report might show one failure in three executions, one pass-on-retry run in two runs, or zero terminal failures in two runs. All three fractions answer different questions. Define your denominator, capture environment and runner details, and use a stable test ID to keep history when a display name changes.

You cannot manage flakiness, speed or ownership without history. One table is enough to begin:

```sql
CREATE TABLE test_results (
  run_id text, commit_sha text, branch text, test_id text, attempt int,
  status text, duration_ms int, error_fingerprint text, owner text, started_at timestamptz
);

-- Flaky = passed AND failed on the same commit
SELECT test_id, owner, COUNT(DISTINCT commit_sha) AS flaky_commits
FROM (
  SELECT test_id, owner, commit_sha
  FROM test_results
  WHERE started_at > now() - interval '14 days' AND status IN ('passed', 'failed')
  GROUP BY test_id, owner, commit_sha
  HAVING COUNT(DISTINCT status) = 2
) t
GROUP BY test_id, owner ORDER BY flaky_commits DESC LIMIT 10;
```

`test_id` needs care. If it contains the title, a rename loses the history. If it contains the line number, every edit does. File path plus title is a normal compromise; accept that renames start again.

## Under fire: follow-ups with spoken answers

**"Twenty teams, and three refuse to use your framework. What now?"**
"I'd go and find out why, because refusal is information. Usually one of three things: it doesn't fit their stack, moving costs them more than they gain, or they were burned before. I separate what must be common from what can be free. Common: results in one format, an owner for each test, the same CI interface. Free: the tool and the structure. If they send results in the standard format, I'm happy. If the framework is good, the maintenance they save will convince them better than a mandate."

**"Isn't a shared framework a bottleneck?"**
"It becomes one if every change needs my team. So: product teams own their tests and page components, the shared part stays small, and contributions are welcome with a review time we publish. I'd watch two numbers: how long an outside pull request waits, and how many questions we get per team."

**"You release a version that breaks 12 teams on a Monday. What went wrong?"**
"Several things in the process. They should not receive a breaking change automatically, so versions are pinned and upgrades arrive as pull requests that run their own tests. We should have tried the new version on a few real team suites before release. And a breaking change should come with a codemod and an overlap period. On that Monday: I republish the old behavior as a patch first, then talk about the lesson."

**"Why should I pay for a platform team instead of two more feature engineers?"**
"Let me put numbers on it. 150 engineers, each loses 20 minutes a day to slow or false builds. That's 50 hours a day, more than six people. If we cut it by half, a team of three pays for itself. I'd want to measure the 20 minutes rather than assume it. If it turns out to be 3 minutes, then you're right, and we shouldn't do it."

**"Retries: yes or no?"**
"One retry on pull requests, so that a developer isn't blocked by a problem they didn't cause. But every pass on retry is recorded as a flake with an owner. A silent retry is the worst choice, because it also hides rare product bugs. In the nightly run I use none, to see the true rate."

**"What was wrong with the last framework you built?"**
Answer with a true story from your own work. A good shape: the decision, why it was reasonable then, the cost that appeared later, how you noticed, and what you do now instead. Saying "nothing" ends the discussion badly.

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| Describe your framework | "Page objects, utils, reporting, Allure" | "It lets a new engineer write a correct test in 30 minutes. These three decisions make that possible." |
| How do you reduce flakiness? | "I fix tests when they fail" | "Detect by commit, rank by people blocked, quarantine with a deadline, and prevent new ones at merge." |
| How do you know it is good? | "It has 2,000 tests" | "Time to first test, false failure rate, and teams that chose it without being told." |

## Check yourself

1. 1,000 tests, each 99.95% reliable. What share of builds is clean? (0.9995^1000 ≈ 61%)
2. Why should a quarantined test keep running?
3. Name three things you would refuse to put into a shared framework.
