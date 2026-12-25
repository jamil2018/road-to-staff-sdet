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

### Going further

Its users are engineers. They want to write a correct test quickly, trust the result, and understand failures without asking you. Judge every feature by that.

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

**Rules.** Arrows point downwards only. A page object never imports a test.

### Going further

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

## Design decisions to defend

**What it is.** Choices with a cost on both sides, such as "wrap the tool or use it directly".

**How it works.** For each, say the option, what you gain, what you pay and what would make you change your mind.

### Going further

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

## Test data

**What it is.** Everything that must exist before the test can act: users, products, orders.

**How it works.** The test creates what it needs through an API, gives it a unique name, uses it and removes it.

```ts
const email = `test-${crypto.randomUUID()}@example.test`; // no collision between parallel tests
const user = await api.createUser({ email });
```

**Rules.** A test must not depend on data that another test made or changed. Never use real customer data.

### Going further

| Strategy | Good | Bad |
|---|---|---|
| Unique data per test through the API | Isolated, parallel | Slower, needs APIs |
| Seeded database snapshot | Fast, realistic | Goes stale, shared |
| Transaction rollback | Very fast | Only in-process tests |
| Masked production copy | Realistic | Privacy risk, large |
| Tenant per worker | Strong isolation | Product must support tenants |

Use unique names (`user-${crypto.randomUUID()}`). Delete afterwards, and also run a scheduled cleaner, because crashed runs skip teardown. Never assert on global counts in a shared environment.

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

**Rules.** A retry hides the symptom. It does not remove the cause. Find the difference.

### Going further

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

## Making a suite faster

**What it is.** Getting the same confidence in less time.

**How it works.** Measure first. Then remove waste (fixed sleeps, UI logins), move checks to lower layers, and only then add parallel workers.

**Rules.** Parallel tests must be independent. **Sharding** means splitting tests over several machines; total time is set by the slowest shard.

### Going further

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

## Failure messages

**What it is.** The first thing a tired person reads when a build is red.

**How it works.** Say what was expected, what happened, with which data, and where the evidence is.

```ts
expect(res.status(), `create order for ${user.id}: ${await res.text()}`).toBe(201);
```

### Going further

A good failure answers: what behavior broke, what was expected, what happened, where the evidence is, who owns it. Test names state behavior: `rejects a coupon that was already used`, not `test coupon 2`.

## Adoption

**What it is.** Getting other teams to use what you built, by choice.

**How it works.** Start with one willing team, solve their real pain, measure it, write down the path, then invite the next.

**Rules.** Running old and new side by side is normal. A forced big switch usually fails.

### Going further

- Solve one team's painful problem first. Use their success as the proof.
- Make the right way the easy way: a template, a generator, good defaults.
- Version the shared packages, write migration notes, provide codemods, avoid surprise breakage.
- Measure use: active teams, time to first test, support questions.
- Set support hours and a contribution path so you are not the bottleneck.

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
