# 4. Testing fundamentals and strategy

**After this chapter you can:** design tests systematically, choose layers with reasons, and answer "how would you test X?" at staff level.

```mermaid
mindmap
  root((Testing))
    Design
      Boundaries
      Decision table
      States
    Layers
      Unit
      Integration
      E2E
    Risk
      Likelihood
      Impact
    CRAFT
      Clarify
      Rank
      Fit
      Track
```

> [!TIP]
> **Remember:** The cheapest layer that can catch the bug.

## How to study this chapter

First the words, then how to choose test cases, then where to run them, then how to decide what matters most.

```mermaid
flowchart LR
  A["Words"]:::sys --> B["Design cases"]:::key --> C["Choose a layer"]:::sys --> D["Rank by risk"]:::key --> E["Measure and report"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with a rule you can test three ways

| What you want to know | Where to check | Evidence |
|---|---|---|
| Is the price rule correct? | Pricing function | Delivery becomes free at exactly 5,000 cents |
| Does the service apply the rule? | Checkout API | The returned order summary uses the expected fee |
| Does the shopper see the result? | Browser | The amount shown at checkout matches the rule |

A **boundary** is where expected behavior changes. Try 4,999, 5,000, and 5,001 cents. The middle case catches a developer using `>` where the rule requires `>=`. An **assertion** compares what happened with what should happen. A **test layer** is the part of the system you exercise to get that evidence.

When asked for a test strategy, name the harm first. Here it is an unexpected fee. Explain why many small price checks and a small number of end-to-end journeys cover more failure modes than making every check drive a browser.

## Vocabulary

**What it is.** A test is an experiment: you set up a situation, do something, and compare what happened with what should happen.

```ts
const cart = new Cart([{ price: 100 }]);  // arrange: the situation
const total = cart.total('SAVE10');       // act: do one thing
expect(total).toBe(90);                   // assert: compare
```

**How it works.** The "should" comes from somewhere: a requirement, a rule, an old version, common sense. That source is called the **oracle**. Without an oracle you cannot fail a test.

### Step by step

1. Set up a known situation (arrange).
2. Do exactly one thing (act).
3. Compare the result with your oracle (assert).
4. If they differ, decide which is wrong: the product, the test or the requirement.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A test needs an expected result | "It did not crash" proves very little |
| 2 | One reason to fail per test | A red test then names the problem |
| 3 | Passing shows only that these cases worked | Say what you did not test |
| 4 | A defect can exist without a failure | "No bug reports" is not evidence of quality |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| Asserting only that a page loaded | Assert the value the user cares about |
| Using "regression", "sanity" and "smoke" loosely | Say what you run and why |

### In detail

- **Error, defect, failure:** a person makes an error, which leaves a defect in code, which causes a failure when run.
- **Verification / validation:** built it right / built the right thing.
- **Severity / priority:** how bad the effect is / how soon to fix it. A typo in the company name on the home page is low severity, high priority.
- **Smoke:** is the build worth testing? **Sanity:** does this specific change look right? **Regression:** did we break what worked?
- **Functional / non-functional:** what it does / how well (speed, security, accessibility).
- **Black, white, gray box:** no, full or partial knowledge of the internals.
- **Shift left:** find problems earlier (design review, static analysis). **Shift right:** learn in production (canaries, monitoring).
- **Oracle:** how you know the right answer. Without one, a test only checks that nothing crashed.

### The vocabulary, one level deeper

**Error → defect → failure, with one story.** A developer believes that months start at 1 (error). She writes `new Date(2026, 12, 1)` (defect: this is January 2027). For eleven months nobody calls that line. In December, invoices get the wrong date (failure). Why the distinction matters: a defect can exist for years without a failure, so "no failures seen" does not mean "no defects". And fixing the failure (correcting the invoices) is not fixing the defect, which is not fixing the error (others share the same belief, so add a lint rule or a helper).

**Verification and validation.** The specification says "export as CSV", and it works perfectly: verified. The users wanted to open it in Excel with accents intact, and the encoding breaks them: not validated. Automated tests mostly verify. Validation needs users, usage data or an exploratory session.

**Severity and priority, all four combinations:**

| | High priority | Low priority |
|---|---|---|
| **High severity** | Checkout is down | Crash in a feature that is removed next week |
| **Low severity** | Company name misspelled on the home page | Misaligned icon on a settings page |

Severity is a technical judgment and rarely changes. Priority is a business decision and changes with the calendar: a tax report bug is low in June and urgent in March.

**Smoke, sanity, regression.** Think of a repaired car. *Smoke:* does it start without smoke coming out? Minutes, broad, shallow; if it fails, stop. *Sanity:* the brakes were repaired, so do the brakes work? Narrow and focused. *Regression:* do the lights, windows and radio still work after the repair? Broad and repeated, therefore automated. Companies use these words differently, so say what you mean by them.

**Functional and non-functional.** "The search returns matching products" is functional. "Within 300 ms for 95% of requests, usable with a keyboard, without leaking other customers' data" is non-functional. Non-functional requirements are often missing. Ask for a number, because "fast" cannot be tested.

**Black, gray and white box.** For a cache: *black box* checks that the same query gives the same answer. *Gray box* uses knowledge of the design: I know there is a cache, so I change the product and check that the old price is not served. *White box* checks the eviction code directly. Most useful SDET work is gray box: knowing the architecture tells you where to attack, while testing through public interfaces keeps the tests stable.

**Oracles, from strong to weak:**

| Oracle | Example | Weakness |
|---|---|---|
| Specification | "Tax is 8%" | May be wrong or incomplete |
| Independent calculation | A simple slow version of the algorithm | May share the same misunderstanding |
| Previous version | Compare old and new output | Old bugs become "correct" |
| Relation | Sorting twice equals sorting once | Finds only some bugs |
| No crash | Fuzzing | Says nothing about correct results |

**Why shift left, really?** A misunderstanding found in a design talk costs a sentence. The same one found in production costs a fix, a release, support, and corrected data. You may hear "100 times more expensive"; the origin of that number is weak, so do not quote it. Argue with the mechanism: later discovery means more work built on top, and more people involved.

### Say it in an interview

"Testing is comparing behaviour with an expectation from some oracle. It can show bugs exist, never that they are absent, so I choose checks by risk and I am open about what is left out."

Then they usually push:

- **"What if there is no specification?"** I find another oracle: the previous version, a relation that must hold, a domain expert, or I write the expectation down and have the owner confirm it.

## Test design techniques

**What it is.** Methods for picking a few inputs that stand for millions.

**How it works.** Take the rule "age 18 to 65 gets cover".

| Technique | Idea | Cases |
|---|---|---|
| Equivalence classes | inputs treated the same need one example | 10, 30, 80 |
| Boundaries | mistakes live at the edges | 17, 18, 65, 66 |
| Decision table | combine conditions | member or not × coupon or not |
| State transitions | test moves between states | paid → refunded, never shipped → cart |
| Pairwise | cover every pair of options, not every combination | browser × OS × language |

### Step by step

1. Read the rule and list every input and state that affects the outcome.
2. Group values that the system should treat alike.
3. Add the edges of every ordered group.
4. Combine conditions in a table where rules interact, and draw states where history matters.
5. Add invalid input and repeats, then add the cases you distrust from experience.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | One case per class is enough only if the class is right | Ask where the code branches |
| 2 | Test both sides of each boundary | `>` written for `>=` is caught |
| 3 | Invalid transitions are tests too | Refusals are where serious bugs hide |
| 4 | No technique gives all cases | State which risk each case covers |

### In detail

```mermaid
flowchart LR
  Q{"What drives the behavior?"}:::key
  Q -->|"a range"| B["Boundary values"]:::good
  Q -->|"groups of similar input"| E["Equivalence classes"]:::good
  Q -->|"combined rules"| D["Decision table"]:::good
  Q -->|"status or history"| S["State transitions"]:::good
  Q -->|"many settings"| P["Pairwise"]:::good
  Q -->|"no known right answer"| M["Metamorphic"]:::good
  Q -->|"unknown risks"| X["Exploratory"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Equivalence partitioning.** Split inputs into groups that should behave alike and test one of each. Age 18-65: below, inside, above, not a number.

**Boundary value analysis.** Bugs gather at edges. For 18-65 test 17, 18, 65, 66.

**Decision table.** List conditions and outcomes when rules combine.

| Member | Total ≥ $50 | Shipping |
|---|---|---|
| yes | yes | free |
| yes | no | free |
| no | yes | free |
| no | no | $5 |

**State transition.** Draw states and moves, then test valid moves, invalid moves and repeats. Order: created → paid → shipped → delivered. Can you cancel after shipping? Pay twice?

**Pairwise.** Most combination bugs involve one or two factors, so cover every *pair* of values rather than every combination. Four browsers × three locales × three plans × two themes is 72 combinations; pairwise needs about 12.

**Exploratory testing.** Learn, design and test at once, with a charter and a time box: "Explore checkout with slow networks for 45 minutes to find duplicate orders."

**Property-based testing.** State a rule and let a tool generate inputs: "decode(encode(x)) equals x".

**Mutation testing.** Change the code on purpose. If no test fails, your tests are weak there. A better signal than coverage, but slow, so use it on critical modules.

**Metamorphic testing.** When there is no oracle, check relations: adding a filter must never increase the number of results. Very useful for search and AI.

### The techniques, worked through

**Equivalence classes: the hard part is finding the classes.** A field "age" has the obvious groups: below 18, 18-65, above 65. Then the ones people forget: empty, text, decimals (17.9), negative, very large, spaces around the number, and digits from other scripts. The assumption is "all values in a class behave alike". If the code handles 18-25 differently, your class was wrong. So ask developers where the code branches.

**Boundaries: two-value or three-value?** Two-value tests both sides of the edge: 17, 18. Three-value adds the next one: 17, 18, 19. The third catches `==` written instead of `>=`, because 18 passes with both. Boundaries are not only numbers: first and last item, empty and full list, start and end of the month, text of exactly the maximum length, the 100th item when a page has 100.

**Decision tables: how to reduce them.** Three yes/no conditions make 2³ = 8 rules. If one condition decides everything, combine: "account blocked → reject" makes the other two irrelevant, so 4 rows become 1. Risk: you assume that the code also ignores them. For critical rules, test all eight, because they are cheap unit tests.

**State transitions: count both kinds.** With 4 states and 5 events there are 20 combinations. Perhaps 6 are valid. The other 14 are tests too: "ship an order that was not paid must be refused". Teams test the 6 and forget the 14, and that is where the serious bugs are. Coverage levels: every state, then every valid transition, then every invalid one, then pairs of transitions in a row (pay → refund → pay again).

**Pairwise, by hand.** Browser (Chrome, Firefox), system (Windows, Mac), language (English, Arabic): 8 combinations, but 4 tests cover every pair:

| Test | Browser | System | Language |
|---|---|---|---|
| 1 | Chrome | Windows | English |
| 2 | Chrome | Mac | Arabic |
| 3 | Firefox | Windows | Arabic |
| 4 | Firefox | Mac | English |

Check one pair: Mac + Arabic is in test 2. A bug that needs *all three* (Firefox + Windows + English) can escape. That is the price. Add known dangerous combinations by hand, and exclude impossible ones such as Safari on Windows.

**Exploratory is not random.** A session has a charter, a time box and notes: what I tried, what I found, what I could not reach, what I would try next. Each bug found then becomes a question: should this be automated, and where?

**Property-based testing, in use:**

```ts
fc.assert(fc.property(fc.array(fc.integer()), (xs) => {
  const sorted = mySort(xs);
  return sorted.length === xs.length && sorted.every((v, i) => i === 0 || sorted[i - 1] <= v);
}));
```

The tool tries hundreds of inputs. When one fails, it **shrinks** it: a failing list of 80 numbers becomes `[1, 0]`. Note the gap in this property: a function that returns `[0, 0, 0]` for any three numbers passes. You also need "contains the same items". Typical shapes to look for: round trip, unchanged total, same result when repeated, and equal to a simple slow version.

### Common mistakes

- Testing many values from one group and none at its edges.
- A decision table with impossible combinations left in and real ones left out.

### Say it in an interview

"I start with equivalence classes so I do not repeat myself, add boundaries because that is where off-by-one mistakes are, use a decision table when rules combine and a state model when history matters. Then I spend remaining time exploring the risky parts."

Then they usually push:

- **"You have 200 combinations and time for 20."** I check which factors interact, use pairwise for the rest and add the known dangerous combinations by hand.

## Layers

**What it is.** The level of the system at which you run a check: one function, a few parts together, or the whole product.

**How it works.** The more parts are involved, the more realistic the test, and the slower and less precise it is.

| Layer | Checks | Speed | When it fails you know |
|---|---|---|---|
| Unit | one function | milliseconds | the exact function |
| Integration | code with a real database or service | seconds | the connection |
| End to end | the product as a user | tens of seconds | only that something is wrong |

### Step by step

1. Write down the bug you want to catch.
2. Ask which parts must be real for that bug to appear.
3. Choose the smallest test that includes those parts.
4. Keep a few end-to-end journeys to prove the parts are connected.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Lowest layer that can catch the bug | Faster feedback and a clearer failure |
| 2 | A mock proves your assumption, not the other system | Pair mocks with contract or integration tests |
| 3 | The pyramid is a result, not a target | The shape follows where your risks are |
| 4 | Do not test the same rule at every layer | Duplicates cost time and fail together |

### In detail

```mermaid
flowchart TD
  E["End to end: few, slow, broad"]:::bad --> I["Integration + contract: some"]:::key --> U["Unit + component: many, fast, precise"]:::good --> S["Static: types and lint, instant"]:::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Layer | Checks | Speed | Typical doubles |
|---|---|---|---|
| Static | Types, lint | Instant | - |
| Unit | One piece of logic | ms | Most dependencies |
| Component | One UI part or service alone | ms to s | Network, neighbors |
| Integration | Real boundary: database, queue | s | Third parties |
| Contract | Two services agree on messages | s | The other side |
| End to end | A user journey through all | s to min | Ideally none |

**Pyramid:** many unit, fewer integration, few end to end. **Trophy:** the weight sits on integration, for UI-heavy apps with thin logic. **Honeycomb:** integration-heavy, for microservices whose risk is in the connections. The **ice cream cone** is mostly manual and UI tests: slow and fragile.

The shape is a result. The principle is: **put each check at the cheapest layer that can catch the bug with confidence.**

Test doubles: a *dummy* fills a parameter, a *stub* returns fixed answers, a *spy* records calls, a *mock* has expectations set in advance, a *fake* is a simple working version such as an in-memory database.

**The doubles on one example,** a service that sends a welcome email:

| Double | In the test | What you check |
|---|---|---|
| Dummy | A logger that is required but never matters | Nothing |
| Stub | `mailer.send` always returns "ok", or always fails | How *my code reacts* |
| Spy | Records the calls | Afterwards: called once, with Ana's address |
| Mock | Told in advance to expect exactly one call | Fails by itself if the expectation is broken |
| Fake | A mailer that keeps messages in a list | The *result*: Ana's inbox has one message |

Follow-up you will get: **"Which do you prefer?"** Fakes and stubs, because they let you check results (state). Spies and mocks check *how* the code works (interaction), so a harmless refactoring breaks them. Use interaction checks when the call *is* the result, such as "the card is charged exactly once". In daily speech, and in Jest or Vitest, "mock" means any of these.

**What is a "unit"?** Two schools. One isolates each class and replaces all neighbors. The other tests a behavior with its real neighbors and replaces only slow or external things. The second survives refactoring better and is a good default; the first points more precisely at the broken part.

Over-mocking gives tests that pass while production fails. Mock at boundaries you do not own, and use contract tests to keep mocks honest.

### Common mistakes

- Checking business rules only through the UI.
- Mocking the very thing whose behaviour is in doubt.

### Say it in an interview

"I put each check at the cheapest layer that can catch the bug with confidence. Logic goes into unit tests, anything about the database or queue into integration tests, agreements between services into contract tests, and a few journeys stay end to end."

Then they usually push:

- **"Your team has 900 UI tests and a slow build."** I find which of them check logic, move those down, keep the journeys, and show the time saved and that the same bugs are still caught.

## Risk-based testing

**What it is.** Spending the most effort where failure would hurt most.

**How it works.** For each area estimate how likely a failure is (new code, complex, often broken) and how bad it is (money, data, safety, many users). Multiply in your head and sort.

### Step by step

1. List the things that could go wrong, as harms to users or the business.
2. Judge likelihood from change, complexity and history.
3. Judge impact from money, data, safety, reach and whether it can be undone.
4. Sort, test from the top, and write down what you skip.
5. Revisit after incidents and large changes.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Risk is likelihood times impact | A rare unrecoverable bug can outrank a common cosmetic one |
| 2 | Name the harm, not the feature | "A customer is charged twice", not "payments" |
| 3 | Skipping is a decision with an owner | Record who accepted it |
| 4 | Monitoring is part of the answer | Deferred areas still need detection |

### In detail

| Defect | Likely harm | First evidence to get |
|---|---|---|
| One order charges twice | Money lost and support work | Two concurrent retries create one charge effect |
| Promo text wraps awkwardly | Poor readability | Check at the supported widths most likely to break |
| Receipt email is delayed | Customer may retry checkout | Order completes and the delay is visible to operations |

**Risk** combines how bad a failure would be and how likely it is. Rank risks with reasons. Recent changes and known failure history can inform likelihood. Revenue loss, accessibility barriers, and inability to recover can inform impact. Say what you would defer if you have two hours and how the team would detect trouble in the deferred area. The prioritization is part of your answer.

```mermaid
quadrantChart
  title Where to spend test effort
  x-axis Low likelihood --> High likelihood
  y-axis Low impact --> High impact
  quadrant-1 Test deeply
  quadrant-2 Test key cases and monitor
  quadrant-3 Accept or skip
  quadrant-4 Cheap automated checks
  Double charge: [0.72, 0.92]
  Data loss: [0.25, 0.88]
  Wrong label: [0.7, 0.2]
  Old browser layout: [0.25, 0.15]
```

Risk = likelihood × impact.

- **Likelihood:** new code, complexity, many authors, past defects, weak tests.
- **Impact:** money, data loss, safety, legal, users affected, reversibility.

Spend effort from the top. Say what you will *not* test and why. That is a staff signal.

### Common mistakes

- Ranking by what is easy to test.
- Never revisiting the ranking after incidents.

### Say it in an interview

"I rank harms by likelihood and impact, spend effort from the top, and say clearly what I am not testing and how we would notice if it broke."

Then they usually push:

- **"The product manager says everything is critical."** I ask which failure we would roll a release back for, and use those as the top tier.

## Metrics

**What it is.** A number that stands for something you care about. It is never the thing itself.

**How it works.** Start from a decision: "what would we do differently if this number changed?" If nothing, do not collect it.

### Picture it

A thermometer tells you there is a fever, not the illness. A team that is rewarded for a low reading will find a way to cool the thermometer.

### A worked example

A team reports "coverage rose from 60% to 85%". Then you look:

```ts
it('applies the coupon', () => {
  applyCoupon(cart, 'SAVE10');   // the line runs, so it counts as covered
});                              // nothing is checked
```

Coverage went up and nothing is safer. A better report: escaped defects per month, first-attempt flake rate, and minutes from push to result.

### Step by step

1. Name the decision the number should support.
2. Define exactly what is counted and from where.
3. Take a baseline before changing anything.
4. Pair it with a counter-measure.
5. Review whether anyone acted on it, and remove it if not.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A target changes behaviour | Expect gaming of any single number |
| 2 | Averages hide the tail | Look at p95 or the worst cases |
| 3 | Coverage shows execution only | Use mutation testing to judge assertions |
| 4 | Trends beat single values | Compare a team with its own past |

### In detail

| Metric | Useful for | Trap |
|---|---|---|
| Escaped defects | Outcome of the whole system | Needs consistent counting |
| Change failure rate | Release safety | Teams may hide small failures |
| Lead time, deploy frequency | Flow | Fast is not the same as good |
| Time to restore | Resilience | Averages hide the worst case |
| Flake rate | Trust in the suite | Retries can hide it |
| Suite duration (p95) | Developer feedback | - |
| Code coverage | Finding untested areas | A target gets gamed; does not prove assertions |
| Number of tests | Almost nothing | Rewards duplicates |

Goodhart's law: when a measure becomes a target, it stops being a good measure. Pair metrics so that one checks the other, such as speed with change failure rate.

### Common mistakes

- Making a number a target, so people work on the number.
- Reporting a figure with no decision attached.

### Say it in an interview

"I pick a few metrics tied to decisions, such as escaped defects, change failure rate, time to feedback and flake rate, and I pair speed with safety so that neither is gamed."

Then they usually push:

- **"Leadership asks for 90% coverage."** I explain what coverage does not show, propose covering named risks with a check for each, and use coverage to find blind spots.

## What to automate

**What it is.** A choice between a person doing a check and a program doing it.

**How it works.** Automation costs time to write and keeps costing to maintain. It pays back when the check is repeated often, has a clear expected result and protects something important.

### A worked example

A check takes 10 minutes by hand. Automating takes 8 hours, plus 1 hour of upkeep a month.

| Runs per month | Saved per month | Pays back after |
|---|---|---|
| 1 | 10 min − 60 min upkeep | never |
| 20 (each working day) | 200 − 60 = 140 min | about 3.5 months |
| 200 (every pull request) | 2,000 − 60 = 1,940 min | about a week |

The same script is a waste or a bargain depending on how often it runs.

### Step by step

1. Count how often the check runs.
2. Ask whether the expected result is clear and stable.
3. Estimate build, maintenance and triage time.
4. Compare with the manual time and the cost of missing the bug.
5. Automate at the lowest useful layer and give it an owner.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Unstable features cost more to automate | Wait, or test below the UI |
| 2 | A check nobody reads has no value | Delete or repair it |
| 3 | Automation does not explore | Keep time for people to look |

### In detail

Automate when a check is repeated, stable, objective and valuable. Keep people for new features, usability and judgment.

Return estimate: `(manual minutes × runs) − (build + maintenance + triage)`. Say plainly when automation is not worth it.

### Common mistakes

- Automating a feature that is still changing daily.
- Ignoring upkeep.

### Say it in an interview

"I automate what is repeated, objective and valuable, and keep human time for new, unclear and experiential things. I also count maintenance, not only writing time."

## Answering "how would you test X?"

**What it is.** The most common SDET interview question. It tests your order of thinking, not the number of cases you can list.

**How it works.** Ask who uses it and what matters, name the risks, choose layers, give concrete cases, and say how you would know in production that it works.

### Step by step

1. Clarify users, goal, scale and what failure costs.
2. Sketch the parts and the data flow.
3. Rank the top five risks.
4. Give a check and a layer for each, then non-functional needs.
5. Close with release, monitoring, what you skip and who owns it.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Ask before listing | Cases depend on the answers |
| 2 | Prioritise aloud | Ten ranked risks beat fifty unordered cases |
| 3 | End in production | Testing does not stop at release |

### In detail

```mermaid
flowchart LR
  C["C<br/>Clarify"]:::key --> R["R<br/>Risks ranked"]:::bad --> A["A<br/>Architecture"]:::sys --> F["F<br/>Fit to layers"]:::good --> T["T<br/>Trade-offs + tracking"]:::key
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Use **CRAFT**:

1. **Clarify** (3-5 min): users, scale, purpose, what changed, what failure costs, existing coverage, deadline.
2. **Risks:** list and rank the top five.
3. **Architecture:** sketch components, data flow, dependencies.
4. **Fit to layers:** for each risk, the cheapest layer that catches it. Then non-functional: performance, security, accessibility, compatibility.
5. **Trade-offs and tracking:** what you skip, what gates release, what you monitor after release, how you roll back.

A senior answer lists many test cases. A staff answer ranks risk, fits checks to layers, covers release and production, and names who owns what.

### Common mistakes

- Listing cases before asking what matters.
- Forgetting failures, permissions and recovery.

### Say it in an interview

"Before I list cases, may I ask who uses this, what the worst failure would be and what already exists? Then I will rank the risks and place a check for each."

Then they usually push:

- **"You have one day instead of one week."** I keep the top two risks, one journey and production monitoring, and name the rest as accepted gaps.

## Worked example: "Test a money transfer feature"

**Clarify:** Same bank or external? Currencies? Limits? Synchronous? Regulated? Assume same bank, one currency, 100 transfers per second, a mobile and a web client.

**Risks, ranked**

1. Money is created, lost or sent twice.
2. Someone transfers from an account they do not own.
3. The balance shown is wrong after a partial failure.
4. Limits or fraud rules are bypassed.
5. Outage at peak.

**Fit**

| Risk | Check | Layer |
|---|---|---|
| Lost or duplicate money | Property: total of all balances never changes. Same idempotency key twice gives one transfer | Unit + integration with a real database |
| Concurrent overdraft | 50 parallel transfers from an account that can afford one: exactly one succeeds | Integration |
| Partial failure | Kill the service between debit and credit; after recovery, both or neither happened | Integration with fault injection |
| Wrong owner | Matrix of user × account × action | API |
| Limits | Boundaries: limit − 1 cent, limit, limit + 1 cent; zero; negative; many decimals | Unit |
| Clients | One happy journey, one clear rejection, a double tap on Send | End to end |
| Peak | Load at 2× the expected peak, with p99 and error targets | Performance |

**Release:** feature flag, internal users, 1%, 10%, 100%. **Monitor:** a reconciliation job that compares debits with credits, failure rate and latency. **Rollback:** turn the flag off; transfers in progress must still finish.

**Skipped:** old browsers beyond the supported list, and full end-to-end coverage of rejection reasons, which are cheaper at API level.

## Bug reports

**What it is.** A message that lets someone who was not there see the problem and decide how urgent it is.

**How it works.** Title (what fails, where), steps, expected, actual, evidence, impact.

### Step by step

1. Reproduce it and reduce the steps to the minimum.
2. Write expected against actual.
3. Attach evidence: log, trace, request id, screenshot.
4. State impact and frequency.
5. Follow it until fixed or explicitly accepted.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The title states effect and condition | It can be triaged without opening |
| 2 | Facts before theories | Mark guesses as guesses |
| 3 | Severity and priority differ | Each has its own owner |

### In detail

Title with effect and condition, environment, minimal steps, expected, actual, evidence, frequency, impact.

> **Double tap on Send creates two transfers on slow networks.** Android 15, build 812, 3G. 5 of 5 tries. Impact: customers lose money and support must reverse it by hand.

### Common mistakes

- "It does not work."
- No steps, environment or expected result.

### Say it in an interview

"A good report lets someone who was not there reproduce it and judge urgency: what fails, under which condition, how often, who is hurt, with evidence."

## Questions with model answers

**A developer says your bug is not a bug. What do you do?** Go back to the user effect and the requirement. If the requirement is unclear, ask the product owner to decide and write it down. If we accept the risk, record who accepted it.

**100% coverage and bugs still escape. Why?** Coverage shows that lines ran, not that results were checked. It also misses absent requirements, combinations, concurrency and configuration. I would analyze the escapes and strengthen the layer that should have caught each one.

**The release is in two hours and you found a serious bug.** State the impact, how many are affected, whether there is a workaround and whether we can disable it by flag. Offer options with a recommendation. The accountable owner decides, with the risk stated clearly.

**Who owns quality?** The whole team. I own making quality cheap and visible: tools, standards, feedback, coaching.

## In depth: test design on one real rule

**Separate the decisions.** Eligibility starts at $50 → calculate 10% → apply the $20 ceiling → apply shipping and coupon-use rules.

A **derived boundary** comes from a calculation. Solve `0.10 × order = 20` to get $200. Check just below, on, and above both $50 and $200 using the product's rounding rule. Then use a decision table for combinations such as member status, expired coupon, and prior use. Each test should say which rule it would catch if that rule were wrong.

Definitions of techniques are easy. Interviewers give you a rule and watch. Take this one:

> A coupon gives 10% off orders of $50 or more. Maximum discount $20. Members can combine it with free shipping. A coupon works once per customer and expires at the end of its last day.

**Step 1. Find the boundaries, including the hidden one.** The $50 edge is visible. The other edge is computed: 10% reaches $20 at an order of **$200**. Most candidates miss it, because the number is not in the text.

| Order | Discount | Why this value |
|---|---|---|
| $49.99 | $0.00 | Just below the minimum |
| $50.00 | $5.00 | On the edge: catches `>` written instead of `>=` |
| $50.05 | $5.005 → ? | Forces a rounding decision |
| $199.90 | $19.99 | Just below the cap |
| $200.00 | $20.00 | Both formulas agree here |
| $200.10 | $20.00 | Just above the cap: catches a missing cap |

Notice that $200.00 alone proves nothing about the cap: with or without the cap, the answer is $20. **A good test value is one where the correct code and the likely wrong code give different answers.** That sentence is the principle under every design technique.

**Step 2. Ask what the text leaves open.** Is $50 measured before or after tax? Before or after other discounts? Which timezone is "end of day" in? If the order is cancelled, does the coupon come back? If an item is returned and the order falls below $50, is the discount taken back? Each is a requirement bug found without running anything.

**Step 3. States.** `available → reserved → used`, and `reserved → available` when payment fails. The dangerous path: payment fails *after* the coupon was marked used.

**Step 4. Concurrency.** The same coupon in two browser tabs, both paying at once. Exactly one may succeed.

**Step 5. Layers.** Steps 1 and 2 are pure calculation: unit tests, milliseconds. Step 3 needs a database. Step 4 needs a real database, because a mock has no locks. One UI test shows that the discount appears and that the charged amount equals the shown amount.

## In depth: why coverage lies, shown in code

| Evidence | Question it answers |
|---|---|
| Line or branch coverage | Did the test execute this code or take this path? |
| Expected value at $50 | Would the test notice the wrong threshold? |
| Expected value for a large order | Would the test notice the missing cap? |

A **mutant** is a small deliberate edit to production logic used to challenge the assertions. A mutant **survives** when tests still pass. For `>= 50` changed to `> 50`, a call at exactly $50 exposes the difference. A discount call whose return value is ignored can add coverage while catching neither wrong value.

```ts
function discount(total: number): number {
  if (total >= 50) return Math.min(total * 0.1, 20);
  return 0;
}

test('discount', () => {
  discount(100);
  discount(10);
  expect(discount(100)).toBe(10);
});
```

Line coverage: 100%. Branch coverage: 100%. Now change the code on purpose, which is what **mutation testing** automates:

| Mutant | Does the test fail? | Meaning |
|---|---|---|
| `>= 50` → `> 50` | No, survives | The boundary is untested |
| `20` → `2000` | No, survives | The cap is untested |
| `return 0` → `return 1` | No, survives | The line ran, but nobody checked its result |
| `* 0.1` → `* 0.2` | Yes, killed | The only thing really tested |

Three of four mutants survive with 100% coverage. Mutation score = killed ÷ all valid mutants = 25%.

**Why not run it everywhere?** Cost. Each mutant needs a test run: 2,000 mutants × 3 seconds is 100 minutes. Tools reduce this by running only the tests that cover the changed line. In practice, run it on changed files in critical modules. Some mutants are *equivalent*: they change the code but not its behavior, so no test can kill them. That is why 100% is not a sensible target.

## In depth: when mocks give false confidence

| Moment | Registration A | Registration B |
|---|---|---|
| Read | Email absent | Email absent |
| Insert | Writes the email | Attempts to write the same email |
| Desired result | One succeeds | One gets a defined conflict |

A **mock** is a stand-in whose behavior the test controls. It can prove that the service calls insert after a lookup returns empty. Check the concurrency claim with the real database constraint and two requests overlapping at the same point. Verify both the responses and that the stored email appears once under the product's normalization rule.

```ts
// Production code
const user = await repo.findByEmail(email);
if (user) throw new Error('Email is taken');
await repo.insert({ email });

// Unit test with a mock: passes
repo.findByEmail.mockResolvedValue(null);
await register('ana@example.com');
expect(repo.insert).toHaveBeenCalled();
```

The test is green, and three real bugs remain: two parallel registrations both find nothing and both insert; `Ana@Example.com` counts as a different user; the column allows 50 characters and the form 100. All three live **in the boundary that the mock replaced**.

The rule: a mock repeats *your belief* about the other side. It can test your logic given that belief, never the belief itself. So for each mock, name the test that checks the belief: an integration test, or a contract.

**When mocks are right:** a failure that is hard to cause (timeout, disk full), something with a cost (SMS, payment), or a pure question of logic ("do we retry three times?").

## In depth: making a risk ranking defensible

**Work one row.** A 10% quarterly chance of a $200,000 incident gives `0.10 × $200,000 = $20,000` in expected cost.

**Expected cost** is an average across repeated quarters under the assumptions, even if a single quarter has no incident. Show where the chance estimate came from. Then ask whether the ranking changes if the estimate is wrong by a factor of two. Irreversible harm, required controls, and slow detection can still justify earlier work than the arithmetic alone suggests.

"High, medium, low" invites the question "says who?". Use rough numbers and show your reasoning:

| Risk | Chance per quarter | Cost if it happens | Expected cost | Time to detect |
|---|---|---|---|---|
| Double charge | 10% | $200,000 | $20,000 | Days (customer complaints) |
| Wrong label | 60% | $500 | $300 | Minutes |
| Data loss | 1% | $5,000,000 | $50,000 | Hours |

The numbers are estimates, and you should say so. Their value is that others can now *disagree with a specific cell*. Two adjustments matter: raise a risk that is **hard to detect**, and raise one that is **hard to undo**. A wrong label is fixed by the next deploy. Lost data may never come back.

## Under fire: follow-ups with spoken answers

**"You say push tests down. Then why have any end-to-end tests?"**
"Because some bugs live only in the connections: a wrong environment variable, a proxy that removes a header, a frontend that calls the old API version. Every part can be correct while the whole is broken. So I keep a small number that prove the critical journeys are wired together, and I don't use them to check rules. If an end-to-end test fails because of a calculation, that's a sign that a unit test is missing."

**"How many is a small number?"**
"I start from journeys, not from a number: which flows, if broken, would make us roll back or wake somebody? For most products that is 10 to 30. Then I check the budget: they need to finish within our feedback target, and their combined false failure rate must stay under about 1%. If I can't stay in the budget, I remove the least valuable one."

**"A bug escaped to production. Walk me through what you do."**
"First the users: roll back or turn off the flag. Then I ask two questions. Why did we make it, and why didn't we catch it? For the second, I go layer by layer: what is the cheapest place that *could* have caught this? I add the test there, not automatically at the UI. And I look for siblings, meaning the same pattern elsewhere. One escape is a bug, three of the same kind are a gap in the strategy."

**"Your team has no requirements. How do you test?"**
"I still have oracles, just weaker ones. The previous version, comparable products, consistency inside the product, laws and standards, and what the user is obviously trying to do. I write my assumptions as examples and send them to the product owner: 'I'm assuming a cancelled order returns the coupon. Correct?' People who don't have time to write requirements usually have time to correct them."

**"Isn't risk-based testing just an excuse for not testing?"**
"We always leave things out, because the input space is practically infinite. The question is whether we choose on purpose. Risk-based testing makes the choice visible: here is what we skip, why, who accepted it, and what will tell us in production if we were wrong."

**"What would change your mind about your strategy?"**
"Data on escapes. If bugs keep escaping from an area I ranked low, my ranking is wrong. If a group of tests has caught nothing in a year while the area changed a lot, I'm probably paying for the wrong tests. I'd review both every quarter."

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| How do you test login? | "Valid password, invalid password, empty field…" | "What worries me most is account takeover and locking out real users. Those pull in opposite directions, so let me start there." |
| What is your coverage target? | "80%" | "None as a gate. I use it to find what nobody touched, and I look at escapes to judge the result." |
| Is the release ready? | "All tests passed" | "The top five risks are covered, one is accepted by Maria, and we can undo it in two minutes." |

## Drill (20 minutes, spoken)

Use CRAFT on one: a file upload service, an elevator, a ride-hailing price, a notification system, a login with one-time codes. Then ask an agent: "Grade my answer with the mock B rubric."
