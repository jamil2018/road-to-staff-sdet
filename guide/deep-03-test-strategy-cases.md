# Deep dive 3. Test strategy: worked cases

> [!TIP]
> **Remember:** a strategy is a list of choices. If nothing is left out, nothing was chosen.

Attempt each case aloud before reading. Compare *reasoning*, not wording.

## How to study this chapter

Chapter 4 gives the tools. Here you use them on whole products. For every case follow the same path, and try it yourself before reading.

```mermaid
flowchart LR
  A["Understand"]:::sys --> B["Ask questions"]:::key --> C["Risks"]:::bad --> D["Cases and layers"]:::sys --> E["Production checks"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start by choosing the first two tests

| Possible failure during a resumable upload | Customer impact | Evidence |
|---|---|---|
| Connection drops halfway | User has to upload a large file again | A restart sends only the missing parts |
| A retry saves a part twice | Final file is corrupt | Downloaded bytes exactly match the fixture |
| Status text is unclear | User may not know the upload resumed | The browser shows progress and completion |

**Resumable** means unfinished work can continue after a pause or interruption. A **part** is a piece of the file sent separately. A **test oracle** is how you decide the result is correct, such as byte-for-byte equality for a small deterministic fixture.

Run the upload to the second part, interrupt it, then resume and verify the final data. That covers the claim central to the feature. Use a separate representative-size run for throughput, timeout, and memory concerns. State the risks the small regression test and large run each cover.

## Case 1: resumable upload of files up to 5 GB

**The basics.** A large file is sent in numbered **parts**. The server remembers which arrived. After a break, the client asks and sends only the rest. A **checksum** proves the bytes are unchanged.

### Step by step

1. Clarify resume window, limits, clients.
2. Rank: corrupted file, lost progress, wrong owner.
3. Interrupt at each boundary.
4. Verify by checksum.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Never compare by size alone | Corruption keeps the size |
| 2 | Use smaller part sizes in tests | Fast coverage of boundaries |

### In detail

| Event | What to verify |
|---|---|
| Part 1 succeeds | The upload session records completion |
| Connection drops partway through part 2 | The session survives with part 2 unfinished |
| Client returns | It sends only missing work |
| Finish requested | The service assembles the exact file once |

A **multipart upload** sends a file in separately tracked pieces. Use a deterministic small file and deliberately interrupt one part, then compare the returned bytes to the original. Use a separate realistic-size run for bandwidth and memory. Include a test where finishing is attempted before all parts have arrived.

**Questions that change the plan:** Who uploads, on which networks? What happens after upload (scan, convert)? Can others see the file? Is the browser sending directly to object storage?

```mermaid
flowchart LR
  B["Browser: split into parts"]:::sys -->|"1. start"| A["API"]:::sys
  A -->|"2. signed links"| B
  B -->|"3. parts, parallel, retried"| S[("Object storage")]:::key
  B -->|"4. finish: list of parts"| A --> Q["Queue"]:::sys --> V["Virus scan, convert"]:::bad --> R["Ready"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Rank | Risk | Cheapest useful check |
|---|---|---|
| 1 | Corrupt file reported as success | Property: checksum before equals checksum after, for random sizes and random failing parts |
| 2 | Another user opens the file | API matrix: user × file × state; expired and altered links |
| 3 | Malware reaches others before the scan | State test: no download path while status is "scanning" |
| 4 | Resume starts again or skips a part | Component test with a fake storage that fails part 3, then a page reload |
| 5 | Abandoned parts cost money | Check that the lifecycle rule exists, as an infrastructure test |

**Boundaries:** 0 bytes, 1 byte, exactly one part, one part ± 1 byte, 5 GB, 5 GB + 1. You do *not* need real 5 GB files in most tests: make the part size configurable and use 5 *kilobyte* parts. Keep one real large upload nightly.

That sentence, "I'd make the size configurable for testability", is what separates staff answers here: **you change the design so that it can be tested.**

**Skip:** every file type. Conversion belongs to its own service.

### Common mistakes

- Testing only the successful upload.
- Using huge files in every run.
- Forgetting that another user might resume or read your upload.

### Say it in an interview

"The oracle is the checksum of the stored file against the original."

Then they usually push:

- **"Two tabs upload the same file."** Each needs its own upload session, or the server must join them safely. Ask which, then test it.

## Case 2: search

**The basics.** Text is prepared into an **index** ahead of time. A query looks it up and **ranks** the matches. So there are two questions: are the right things found, and in a useful order?

### Step by step

1. Clarify ranking and freshness.
2. Build a fixed data set.
3. Check exact matches and relations.
4. Measure relevance with judged queries.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | No single right order | Use relations and judged sets |
| 2 | Index updates are delayed | Poll with a deadline |

### In detail

| Query change | Relationship to check |
|---|---|
| `blue shoes` → `BLUE SHOES` | Results remain equivalent if matching is case-insensitive |
| Add an “in stock” filter | Every returned item meets the filter |
| Use an account lacking access to private items | Results omit those items even for exact titles |

A **metamorphic test** checks a relationship between two executions when writing a whole expected result list is difficult. Confirm the product's matching rules first. For subjective ordering, grade a set of representative queries and compare old versus new rankings separately from hard constraints such as permission filtering.

Harder, because there is no single right answer.

| Layer of truth | Example |
|---|---|
| **Must always hold** | No result the user may not see. Exact title is on page one. Filters only remove results |
| **Metamorphic** | Capital letters do not change results. Adding a filter never adds one. Swapping two words changes little |
| **Judged set** | 300 real queries with graded results. Track a ranking measure such as NDCG. No large drop allowed |
| **Online** | A/B test: clicks, reformulated queries, no-result rate |

**Freshness:** an item is created; when must it be findable? Agree on a number (for example 30 seconds at p95), then poll with this limit. Without an agreed number, the test cannot be right.

**Follow-up: "Ranking got better on average, but one customer is angry."** Averages hide groups. Report by segment, add this query to the judged set, and decide whether it is a rule ("exact product code must be first") or a preference.

### Common mistakes

- Asserting an exact result list against live data.
- A fixed sleep for indexing.
- Forgetting permissions, which is the one failure that cannot be taken back.

### Say it in an interview

"Adding a filter must never add results."

Then they usually push:

- **"How do you know the judged set is still right?"** Refresh it from real queries on a schedule and have people grade the new ones.

## Case 3: one-time login codes

**The basics.** The server makes a short random code, stores it with an expiry, sends it, and accepts it once. Attackers try to guess, reuse or redirect it.

### Step by step

1. Clarify length, expiry, limits.
2. Test expiry and reuse.
3. Test guessing limits.
4. Test delivery failure.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Rate limiting is the main protection | A short code can be guessed |
| 2 | Do not reveal whether an account exists | Same message |

### In detail

| State | Action on a seeded account | Expected outcome |
|---|---|---|
| Valid and unused | Submit the code within the allowed window | One session is created |
| Already used | Submit the same code again | No additional session |
| Expired | Advance the test clock to the documented cutoff | Apply the exact inclusive or exclusive expiration rule |

A **state transition** is a move from one known state to another. With a one-time code, consumption and creation of the authorized effect must stay consistent when two valid submissions arrive close together. Use a controllable clock for expiration boundaries and synthetic accounts for tests. Check both the reply and the durable session records.

```mermaid
stateDiagram-v2
  [*] --> Sent: request code
  Sent --> Used: correct code
  Sent --> Expired: 10 minutes
  Sent --> Locked: 5 wrong tries
  Sent --> Replaced: new code requested
  Used --> [*]
  Expired --> Sent: request again
  Replaced --> Sent
  Locked --> [*]: wait
```

Every arrow is a test, and so is every *missing* arrow: using a used code, an expired code, the replaced one, another person's code.

**Numbers:** 6 digits are 1,000,000 values. With 5 tries per code, the chance to guess one is 1 in 200,000. But an attacker with 200,000 *accounts* expects one success. So limits per account are not enough; add limits per address and for the whole system. Showing this calculation is memorable.

**Time:** inject the clock. Test 9:59, 10:00 and 10:01 without waiting.

**Race:** the same right code sent twice at the same time must create one session.

**How do tests get the code?** Best: a test inbox or a fake SMS provider in the test environment. Bad: a fixed code "000000" that may reach production. If a bypass must exist, the production build must *fail* when it is configured.

### Common mistakes

- Testing the happy path and expiry, but not guessing.
- Writing codes into logs.
- A new code that leaves the old one valid.

### Say it in an interview

"I would test the clock boundaries, reuse, parallel verification and attempt limits."

Then they usually push:

- **"SMS can arrive late."** Decide whether a resend replaces the code, and test the old one arriving after the new one.

## Case 4: "Migrate the billing database with no downtime"

**The basics.** A **migration** changes where or how data is stored while the system keeps running. You write to both, copy old data, compare, move reads, then remove the old.

### Step by step

1. Expand the schema.
2. Write both.
3. Backfill.
4. Compare.
5. Switch reads, then contract.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Reconcile continuously | Totals and samples |
| 2 | Keep a way back until the last step | Rollback |

### In detail

| Compare | Why count and value differ |
|---|---|
| Number of invoices before and after | Finds missing or extra records |
| Each invoice's total, currency, and version | Finds changed values even if the count matches |
| New writes while old rows are being copied | Finds data the backfill misses or overwrites |

A **shadow read** compares new and old storage while still serving the current authoritative result. Record mismatches by type and resolve acceptable formatting differences separately from money differences. Test a write during copying, verify what rollback would read, and define a measured threshold before increasing traffic.

1. **Expand:** add the new storage. Nobody reads it yet.
2. **Write to both.** The old one is the truth.
3. **Backfill** the history in small, repeatable batches.
4. **Compare:** read from both, serve the old, log each difference.
5. **Switch reads** for 1%, then more.
6. **Stop** old writes. **Contract:** delete later.

| Risk | Check |
|---|---|
| Lost or changed rows | Row counts and checksums per customer per month; compare sums of money exactly |
| Rounding or timezone changes | Property tests on the converter with real distributions |
| Writes during the backfill | Test: update a row while its batch is being copied |
| No way back | Rehearse the switch back in staging *with data written after the switch* |

**The key insight:** the comparison in step 4 is the best test you can have, because it uses all production data. Pre-release tests only have to make it safe enough to *start*.

### Common mistakes

- Comparing only row counts.
- A backfill that overwrites a newer value with an older one.
- Calling it reversible without having rehearsed the way back.

### Say it in an interview

"Reconciliation of money is my release gate."

Then they usually push:

- **"The two writes disagree."** Say which store is the truth at each phase, record the difference, and repair from the truth.

## Case 5: you have two days

**The basics.** Not everything can be tested. Rank by harm and likelihood, test the top, and say clearly what is left.

### Step by step

1. Ask what changed.
2. Rank harms.
3. Test the top.
4. Arrange monitoring and rollback.
5. Report gaps.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Say what is untested | Honesty is the deliverable |

### In detail

| Risk in an example checkout release | First check | Release evidence |
|---|---|---|
| Double charge | Concurrent repeat submissions in integration | One durable charge |
| Wrong total | Price boundary checks | Correct amount across the changed rules |
| Shopper cannot complete checkout | One browser journey and exploratory session | Checkout works on priority paths |

A **time box** caps the time you spend. Use the remaining time for the highest-impact uncertainty rather than spreading an hour over every possible feature. Agree who can accept leftover risk and put a monitoring or rollout checkpoint in the release plan. In a staff answer, name what decision the evidence informs at the end of day two.

A manager says: "The feature is late. You have two days for testing."

1. Ask what makes the date fixed.
2. Rank the top three risks with product and engineering in 30 minutes.
3. Cover these at the fastest layer, plus one exploratory session by someone fresh.
4. Reduce the *exposure*: flag, 1% of users, office hours, on-call person.
5. Write down what is not tested, who accepted it, and when it will be done.

You did not say "no", and you did not say "fine". You **traded coverage for a smaller blast radius**.

### Common mistakes

- Trying to run the whole old regression list.
- Reporting "tested" without saying what was not.
- Accepting a risk that is not yours to accept.

### Say it in an interview

"Here is what I covered, what I did not and who accepts it."

Then they usually push:

- **"It still broke in production."** Show the written list: was this a risk you named and someone accepted, or one you missed? The answer changes what you fix.

## Choosing pre-release or production checks

**The basics.** Before release you catch problems while no user is harmed. In production you see real data and traffic. You need both.

### A worked example

A wrong button colour can be found in production and fixed. A double charge cannot be taken back quietly, so it is checked before release and also monitored.

### Step by step

1. Ask whether it can be reproduced before release.
2. Ask the harm if it escapes.
3. Place the check.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Irreversible harm needs pre-release checks | Money and data |

### In detail

```mermaid
quadrantChart
  title Where should a risk be caught?
  x-axis Easy to undo --> Hard to undo
  y-axis Easy to see before release --> Only visible in production
  quadrant-1 Both, with a slow rollout
  quadrant-2 Canary and monitor
  quadrant-3 Cheap automated checks
  quadrant-4 Test deeply before release
  Layout bug: [0.15, 0.2]
  Wrong payout: [0.85, 0.3]
  Cache behavior: [0.25, 0.8]
  Data migration: [0.88, 0.8]
```

### Common mistakes

- Using production as the first test of irreversible actions.
- A production check that creates real orders or emails real people.

### Say it in an interview

"Production shows real behaviour; it must not be the first place a double charge is found."

## Ladders

### Ladder: test pyramid

- **L1.** Many unit tests, fewer integration tests, few end-to-end tests.
- **L2. Why?** Lower tests are faster, more stable and more precise about the cause.
- **L3. When is it wrong?** Thin services whose logic is mostly queries and calls: unit tests with mocks prove little. There, integration tests carry the weight.
- **L4. How would you move a company with an inverted pyramid?** Do not set ratio targets. Take the slowest and flakiest E2E tests, ask which risk each covers, move it to the lowest layer that catches it, delete the original, and report feedback time and escapes. The shape follows.

### Ladder: exit criteria

- **L1. When do you stop testing?** When the agreed criteria are met.
- **L2. Which?** No open critical bugs, top risks covered, monitoring and rollback ready.
- **L3. "Zero bugs"?** Not provable. Tests show the presence of bugs, never their absence.
- **L4. Really, then?** When the expected cost of waiting is higher than the expected loss from what is still unknown, given how quickly we could detect and undo it. So investing in fast rollback *lowers the amount of testing needed*.

### Ladder: coverage

- **L1.** The share of code executed by tests.
- **L2. Useful?** Yes, as a map of what is *not* touched.
- **L3. As a target?** People write tests without assertions. Branch coverage is stricter than line coverage, but has the same weakness.
- **L4. A director wants 80% everywhere.** Agree with the goal (fewer escapes), then propose: coverage on *changed* lines as information, mutation testing on critical modules, and escapes per area as the result measure. Offer to compare both approaches on two teams.

## Case 6, fully spoken: price estimate for a ride

| Customer action | Test clock | Price rule to verify |
|---|---|---|
| Accept an estimate shortly before expiry | 4 min 59 s | Original quoted price still applies |
| Accept exactly at expiry | 5 min | Clarify and apply the product's cutoff rule |
| Accept after expiry | 5 min 1 s | User sees the correct refresh or expiry behavior |

A **binding estimate** is a quote the product promises to honor under defined conditions. Ask which system's clock determines validity. Check what happens if the user clicks before expiry but the server receives the request after it. Test the agreed rule using an injected server clock instead of waiting through a five-minute sleep.

*This is how 12 minutes can sound. Read it aloud once.*

> "First, what does a wrong price cost us? If it's too low, we lose money on each ride. If it's too high, people leave and may complain publicly. And if the estimate and the final price differ, we lose trust. Is the estimate binding?" *— "Yes, for five minutes."*
>
> "That's important, because then the estimate is a *contract*. My top risks: one, the final price differs from the promised one. Two, the surge factor is wrong or applied twice. Three, the price is different for two people with the same request, which could be unfair or even illegal. Four, the map service is down, and nobody can order. Five, rounding and currencies."
>
> "The calculation itself is a pure function: distance, time, city, factor. I'd ask the team to separate it from fetching the data. Then I can test it with thousands of cases in milliseconds. Properties: a longer distance never costs less. Factor 1 changes nothing. Never below the minimum price. And estimate plus booking within five minutes gives exactly the same amount."
>
> "The five minutes are a boundary with a clock: 4:59, 5:00, 5:01. I inject the time. And the interesting case: the *price rule* changes during these five minutes. So the estimate must store the result, or the version of the rule."
>
> "For the map service: a fake that is slow, fails, or returns nonsense, such as a distance of zero. What should happen then? I'd suggest the last known average for this area, marked as an estimate that isn't binding. That's a product decision."
>
> "One test goes through the app: see a price, order, receipt shows the same price. In production I compare estimate and final price for *every* ride, and alert when more than 0.1% differ. This finds what I haven't thought of. A new price model runs in shadow mode first: it calculates, nobody sees it, and we compare."
>
> "I leave out the quality of the route and the design of the surge factor. The riskiest gap in my plan is fairness between groups of users. I'd want to look at that with data and legal, not with a test."

**Why this is strong:** one question changed the entire plan ("binding"). Testability was requested as a *design change*. Each risk has a check. Production is part of it. At the end, the speaker names the own gap.

## Under fire: follow-ups with spoken answers

**"You talked for ten minutes and haven't named a single test case."**
"I can go deeper anywhere. Let me take the riskiest one: the promise of five minutes. Cases: booking at 4:59 and 5:01, a rule change in between, two bookings with one estimate, a change of the destination after the estimate, and a device with a wrong clock."

**"What if the team says that they can't separate the calculation?"**
"Then I test through the API, which is slower, with fewer cases. I'd show what it costs: 2,000 cases take 200 ms as a function and perhaps 20 minutes through the API. I'd also offer to do the separation together, because usually it's a day of work."

**"Your risk list is wrong. Fraud is the biggest one."**
"You know the business better. What kind, drivers with false positions? Then this goes to the top, and it changes something: I'd need tests with manipulated location data, and monitoring for unusual patterns. What would I drop? Currencies, if we start in only one country."

**"How long does this take?"**
"The function with properties: two to three days. The API and failure cases: about a week. Monitoring is the most valuable, and I'd build it *first*, because it already helps with the current version. These are rough estimates before I've seen the code."

## Prove it to yourself

Do a sixth case alone: ride price estimate, elevator, or calendar invitations across timezones. Then ask an agent: "Grade this with mock B, and attack my ranking."
