# Deep dive 3. Test strategy: worked cases

> [!TIP]
> **Remember:** a strategy is a list of choices. If nothing is left out, nothing was chosen.

Attempt each case aloud before reading. Compare *reasoning*, not wording.

## Case 1: resumable upload of files up to 5 GB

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

## Case 2: search

Harder, because there is no single right answer.

| Layer of truth | Example |
|---|---|
| **Must always hold** | No result the user may not see. Exact title is on page one. Filters only remove results |
| **Metamorphic** | Capital letters do not change results. Adding a filter never adds one. Swapping two words changes little |
| **Judged set** | 300 real queries with graded results. Track a ranking measure such as NDCG. No large drop allowed |
| **Online** | A/B test: clicks, reformulated queries, no-result rate |

**Freshness:** an item is created; when must it be findable? Agree on a number (for example 30 seconds at p95), then poll with this limit. Without an agreed number, the test cannot be right.

**Follow-up: "Ranking got better on average, but one customer is angry."** Averages hide groups. Report by segment, add this query to the judged set, and decide whether it is a rule ("exact product code must be first") or a preference.

## Case 3: one-time login codes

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

## Case 4: "Migrate the billing database with no downtime"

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

## Case 5: you have two days

A manager says: "The feature is late. You have two days for testing."

1. Ask what makes the date fixed.
2. Rank the top three risks with product and engineering in 30 minutes.
3. Cover these at the fastest layer, plus one exploratory session by someone fresh.
4. Reduce the *exposure*: flag, 1% of users, office hours, on-call person.
5. Write down what is not tested, who accepted it, and when it will be done.

You did not say "no", and you did not say "fine". You **traded coverage for a smaller blast radius**.

## Choosing pre-release or production checks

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
