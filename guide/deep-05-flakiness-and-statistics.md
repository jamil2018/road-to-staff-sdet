# Deep dive 5. Flakiness and the statistics behind it

> [!TIP]
> **Remember:** one green run proves little. Ask how likely green would be if the bug were still there.

Few candidates can do these calculations. Ten minutes of practice make you stand out.

## Small rates become big problems

P(clean run) = (1 − p)ⁿ for n independent tests with false failure rate p.

| Tests | p = 0.01% | p = 0.1% | p = 1% |
|---|---|---|---|
| 100 | 99% | 90% | 37% |
| 500 | 95% | 61% | 0.7% |
| 2,000 | 82% | 14% | about 0% |

**Backwards:** you want 99% clean runs with 1,000 tests. Then p ≈ 0.01 / 1000 = 0.001%, one false failure in 100,000 executions. This shows why fixing tests one by one is not enough, and why *fewer* blocking tests help so much.

## How sure are you that it is fixed?

A test failed 2% of the time. After your fix, 100 repeats pass. Proven?

If nothing was fixed: 0.98¹⁰⁰ ≈ 13%. So there is a 13% chance to see this by luck. Not convincing.

Rule of three: for 95% confidence you need about **3 / p** clean runs.

| Old failure rate | Clean runs needed |
|---|---|
| 10% | about 29 |
| 5% | about 59 |
| 2% | about 149 |
| 0.5% | about 598 |

Faster: **make the failure more frequent first**. If slowing the CPU raises it from 2% to 40%, then 6 clean runs under the same stress are enough. Better evidence, less time.

## What retries hide

Let a real product bug appear in 5% of the runs.

- No retry: seen in 5% of the builds.
- One retry: both must fail: 0.05² = 0.25% of builds are red. You see it 20 times less often.

So retries hide *rare real bugs* as efficiently as noise. This is the argument for recording each pass-on-retry as a separate signal.

## Detecting flakiness in data

| Evidence | Strength | Trap |
|---|---|---|
| Pass and fail on the same commit | Strong | Needs the same environment and configuration |
| Pass on retry | Strong | The retry may run in a warmer state |
| Fails in unrelated pull requests | Medium | Main may really be broken |
| Failure rate changed after a commit | Medium | Shows a date, not a cause |

**Score with little data.** 1 failure in 2 runs is not "50% flaky". Use a minimum number of runs, or a cautious estimate such as the lower end of a confidence interval, before automatic quarantine.

```mermaid
flowchart LR
  F["Failure arrives"]:::bad --> A{"Many tests failed on this machine or minute?"}:::key
  A -->|yes| I["Infrastructure: do not blame the test"]:::sys
  A -->|no| B{"Failed on main too, same error?"}:::key
  B -->|"yes, every run"| R["Regression: block"]:::bad
  B -->|"yes, sometimes"| K["Known flake: record"]:::sys
  B -->|no| C{"Passes when repeated on the same commit?"}:::key
  C -->|yes| N["New flake, probably from this change: tell the author"]:::key
  C -->|no| P["This change broke it: block"]:::bad
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Grouping failures

500 red tests are often 3 causes. Normalize the message (replace ids, numbers, times and addresses), add the top frames of the stack, and hash it: a **fingerprint**. Show groups, not tests. It is a simple rule that beats an AI model on cost, so use it first.

## A worked investigation

**Symptom.** "Edit profile" fails in 3% of CI runs: expected "Ana B", received "Ana". Never locally.

1. **Compare traces.** In the failing run, the page reloads *before* the save response arrives.
2. **Hypotheses.** (a) The test reloads too early. (b) The app shows "Saved" before the server confirms. (c) A read replica lags.
3. **Cheapest separating check.** Delay the save response by 2 s through `route`. Now it fails 100%: the "Saved" message appears immediately. That is (b), an *optimistic* message.
4. **Is it a product bug?** Yes: a user who closes the tab loses the change, although the page said "Saved".
5. **Fix.** The app shows "Saving…", then "Saved" after the response. The test needs no change.
6. **Proof.** With the delay: 20 of 20 pass. Without: 150 of 150.
7. **Prevent.** Search for the same pattern in other forms: 4 more found. Add a rule to the form component.

Tell a story like this in interviews. It shows method, statistics, user focus and scale.

## Sharding theory

- Total time ≥ the longest single test, and ≥ total work ÷ machines.
- Longest-first is within about 4/3 of the best result.
- **Setup counts:** time = setup + work / n, cost = n × setup + work. More shards always cost more.

Work 60 min, setup 3 min:

| Shards | Time | Machine-minutes |
|---|---|---|
| 1 | 63 | 63 |
| 5 | 15 | 75 |
| 10 | 9 | 90 |
| 30 | 5 | 150 |

From 10 to 30 you save 4 minutes and pay 67% more. Is it worth it? Developer time says perhaps yes at 200 runs a day *if* people really wait. Then show that shortening the setup to 1 minute at 10 shards gives 7 minutes for 70: better than most sharding.

## Ladders

### Ladder: flaky tests

- **L1. What is one?** Different results for the same code.
- **L2. Why care?** People stop believing red. Then the whole suite has no value.
- **L3. How do you decide what to repair first?** Impact = failure rate × runs × people blocked × minutes lost. Not the failure rate alone.
- **L4. "We quarantined 200 tests and builds are green. Good?"** Not yet. Which risks are uncovered now? Track the age of quarantine, the share fixed or deleted, and escaped bugs in these areas. A quarantine that only grows is deletion without a decision.

### Ladder: retries

- **L1.** Run a failed test again.
- **L2. Good or bad?** Good for flow, bad for truth. Keep the first result.
- **L3. Where exactly?** Prefer retrying infrastructure steps (start browser, download) over whole tests, because the cause is known.
- **L4. Policy?** One retry in pull requests, none in the nightly run, so the true rate stays visible. Budget: if more than 1% of runs need a retry, test health goes first.

### Ladder: independence

- **L1.** The formula multiplies probabilities.
- **L2. What does it assume?** Independent failures.
- **L3. Is this true?** No. One slow machine fails many tests at once. So the real share of clean runs is often *higher* than calculated, and failures arrive in groups.
- **L4. So what?** Treat the groups as infrastructure with its own SLO and owner. Fixing machines may help more than fixing tests. Let the data decide which.

## The basics behind the formulas

You need only three rules of probability. With examples:

**1. "And" means multiply** (if independent). A test passes with 0.99. Two tests both pass: 0.99 × 0.99 = 0.9801. 100 tests all pass: 0.99¹⁰⁰ ≈ 0.37.

**2. "At least one" means: 1 minus none.** At least one of 100 fails: 1 − 0.37 = 0.63. Calculating it directly would be very difficult, the detour is one step.

**3. For small p, a shortcut:** n tests with p each give about n × p failures on average. 500 × 0.1% = 0.5 false failures per run. The share of clean runs is about e^(−0.5) ≈ 61%. You can do this in your head: 0.5 → 61%, 1 → 37%, 2 → 14%, 3 → 5%.

**Where does the "rule of three" come from?** Clean in n runs, although the error rate is p: (1−p)ⁿ ≈ e^(−np). This should be at most 5%, and e^(−3) ≈ 5%. So n × p = 3, therefore n = 3 / p. If you can derive it, you never need to memorize it.

**Turned around:** 300 runs without a failure do *not* prove that the rate is zero. They say: with 95% confidence it is below 3/300 = 1%.

## In depth: which flake first?

| Test | Fails | Runs a day | People blocked each time | Minutes lost each | Minutes a day |
|---|---|---|---|---|---|
| A | 8% | 10 (nightly) | 1 | 15 | 12 |
| B | 0.5% | 900 (every PR) | 1 | 25 | **112** |
| C | 2% | 900, but not blocking | 0 | 0 | 0 |

A has the worst rate, and yet B costs nine times as much. A list sorted by failure rate would send you to the wrong test. C costs nothing directly, but asks another question: if nobody is blocked and nobody looks, why does it run?

## In depth: a rare failure and a rule against false accusations

A test fails once in 5 runs on a pull request. Is the change to blame? On main, it failed 4 times in 1,000 runs (0.4%).

If the change were innocent, at least one failure in 5 runs has the probability 1 − 0.996⁵ ≈ 2%. So the suspicion is justified, but not certain. Run it 20 more times. If two or more fail: with the old rate this has a probability of only about 0.3%. Now you may say: "This change made it flaky."

But note: if you check 500 tests per pull request in this way, about ten will look suspicious at the 2% level *by chance*. **Whoever tests many hypotheses must be stricter.** That is why the second step with new runs is not optional.

## Under fire: follow-ups with spoken answers

**"You ran it 100 times and it passed. Fixed?"**
"Depends on how often it failed before. With 10% before: yes, luck would be about 0.003%. With 1%: no, 37% of the time I'd see this without any repair. So first I need the old rate. If it's small, I look for conditions under which it fails more often."

**"Isn't it simpler to delete all flaky tests?"**
"It would be quick, and builds would be green. But some of them are flaky because the *product* is. In the last analysis [use your own number], some were real race conditions. So: a short look at the cause, then a deadline. After the deadline I do delete, and write down which risk is open now."

**"Our flake rate is 2%. Good or bad?"**
"2% of what? Of the test executions it would be terrible: with 500 tests no run would be clean. Of the builds it would be good. I always ask for the unit, and I report the share of builds that failed falsely, because that's what people feel."

**"Can AI find the cause of flakes?"**
"It can sort and suggest, especially when it gets the traces of a good and a bad run. I'd use it to form a hypothesis. The proof remains an experiment: I make the suspected condition worse, and the failure must become more frequent."

**"How do you stop new flaky tests?"**
"New and changed tests run 20 to 50 times before the merge, in parallel with others and with slow CPU. This finds everything above about 10% reliably, but not a rate of 0.1%. For those I have the statistics from main. So both, and I'm honest about what the first one can't do."

## Prove it to yourself

1. 800 tests, p = 0.05%. Share of clean runs? (about 67%)
2. A test fails 1% of the time. Clean runs for 95%? (about 299)
3. Solve `runsToProveFix`, then explain the logarithms in plain words.
