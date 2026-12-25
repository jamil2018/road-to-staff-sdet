# Deep dive 5. Flakiness and the statistics behind it

> [!TIP]
> **Remember:** one green run proves little. Ask how likely green would be if the bug were still there.

Few candidates can do these calculations. Ten minutes of practice make you stand out.

## How to study this chapter

A little probability is enough. A **rate** of 1 % means about 1 failure in 100 runs. Independent chances **multiply**.

## Start with two tests and multiply

| Outcome | Probability if the tests fail independently |
|---|---|
| A passes | 0.99 |
| B passes | 0.99 |
| Both pass | 0.99 × 0.99 = 0.9801 |
| At least one fails | 1 − 0.9801 = 0.0199, or 1.99% |

A **false failure** is a red result while the product behavior being checked is correct. **Independent** here means A’s result does not change the chance of B’s result. Each test has a 1% false failure chance. For 100 independent tests, multiply 0.99 one hundred times. About 37% of full runs stay clean.

Now imagine the browser never starts on one runner. Many tests can fail together. Group failures by runner and time before applying the formula. The model helps you understand how small rates combine, and comparing it to the observed suite rate can tell you where to investigate next.

## Small rates become big problems

**What it is.** Each test passing 99.9 % of the time sounds fine.

**How it works.** With 1,000 such tests, all pass together with probability 0.999¹⁰⁰⁰, about 37 %. So most builds are red for no reason.

### Step by step

1. Estimate per-test pass rate.
2. Raise it to the number of tests.
3. Decide the rate you need.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Independence is an assumption | Shared causes cluster failures |

### In detail

P(clean run) = (1 − p)ⁿ for n independent tests with false failure rate p.

| Tests | p = 0.01% | p = 0.1% | p = 1% |
|---|---|---|---|
| 100 | 99% | 90% | 37% |
| 500 | 95% | 61% | 0.7% |
| 2,000 | 82% | 14% | about 0% |

**Backwards:** you want 99% clean runs with 1,000 tests. Then p ≈ 0.01 / 1000 = 0.001%, one false failure in 100,000 executions. This shows why fixing tests one by one is not enough, and why *fewer* blocking tests help so much.

### Picture it

A string of a thousand old party lights in series: each bulb is very reliable, and the string is still dark most evenings.

### Common mistakes

- Judging one test's rate alone and ignoring how many there are.
- Treating failures as independent when one broken environment fails fifty at once.

### In testing work

This is the argument for a small blocking set: every test added to the gate spends some of the team's trust in a red build.

### Say it in an interview

"For 95% green builds with 1,000 tests each needs about 99.995%."

## How sure are you that it is fixed?

**What it is.** A passing run does not prove a flake is gone.

**How it works.** If it failed 2 % of the time, 50 passes in a row still happen by luck about 36 % of the time (0.98⁵⁰). About 150 passes bring that to 5 %.

### Step by step

1. Measure the old rate.
2. Compute how many passes make luck unlikely.
3. Run them under the same conditions.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | About 3 divided by the rate gives 95% confidence | 2% needs about 150 |

### In detail

A test failed 2% of the time. After your fix, 100 repeats pass. Proven?

If nothing was fixed: 0.98¹⁰⁰ ≈ 13%. So there is a 13% chance to see this by luck. Not convincing.

To choose a run count, pick the old failure rate you want to rule out and a threshold such as 5%. Find the number of clean runs that would occur at most 5% of the time under that old rate. The exact calculation uses `(1 − p)ⁿ ≤ 0.05`. For small `p`, the rule of three approximates `n` as `3 / p`.

| Old failure rate | Clean runs needed |
|---|---|
| 10% | about 29 |
| 5% | about 59 |
| 2% | about 149 |
| 0.5% | about 598 |

To get evidence faster, find a repeatable condition that makes the same failure more frequent. If slowing the CPU raises the old rate to 40%, six independent clean runs under the same stress have probability 0.6⁶ ≈ 4.7% if the old rate still holds. This is evidence for that condition. Follow it with a check under normal conditions.

### Common mistakes

- "I ran it ten times and it passed."
- Repeating under easier conditions than the ones where it failed, such as alone on a fast laptop.

### In testing work

In Playwright, `--repeat-each=150 --retries=0` with the CI worker count is one direct way to collect this evidence.

### Say it in an interview

"Fifty green runs do not prove a 2% flake is gone."

## What retries hide

**What it is.** A **retry** runs a failed test again.

**How it works.** A 10 % failure with two retries shows red only 0.1 % of the time, while the problem remains. Record first-attempt results.

### Step by step

1. Record first-attempt outcome.
2. Report flaky separately.
3. Set a budget.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A pass on retry is information | Keep it |

### In detail

| First result | Retry result | What you should retain |
|---|---|---|
| Pass | No retry | A first-pass result |
| Fail | Pass | A signal that the first attempt failed |
| Fail | Fail | Two failure records and a final failed run |

A retry gives a second observation. The final run status and the first-attempt rate answer different questions. The multiplication below assumes comparable independent failure chances; a shared outage may persist and a warmed retry may behave differently. Use the data to label retests, then investigate what the first attempt exposed.

Let a real product bug appear in 5% of the runs.

- No retry: seen in 5% of the builds.
- One retry: both must fail: 0.05² = 0.25% of builds are red. You see it 20 times less often.

So retries hide *rare real bugs* as efficiently as noise. This is the argument for recording each pass-on-retry as a separate signal.

### Common mistakes

- Reporting only the final status.
- Retries at three layers at once: action, test and pipeline job.

### In testing work

Keep the trace of the failed first attempt. It is the evidence you would otherwise have to reproduce.

### Say it in an interview

"Retries can keep delivery moving, as long as the first result is tracked and someone owns it."

## Detecting flakiness in data

**What it is.** Finding tests whose result changes while the code does not.

### A worked example

Commit `4f2a` ran `checkout` five times: pass, pass, fail, pass, pass. Same code, two results: flaky, at 1 in 5 on a very small sample.

### Step by step

1. Collect results with commit and environment.
2. Find mixed outcomes on one commit.
3. Rank by cost.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Rare flakes need many runs | Look over weeks |

### In detail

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

### Common mistakes

- Comparing runs from different commits or environments and calling it flaky.
- Quarantining automatically with no owner or date to bring the test back.

### Say it in an interview

"I rank by blocked builds, not only by rate."

Then they usually push:

- **"What data do you need?"** Test name, result of each attempt, commit, environment, duration and time. Without the commit you cannot tell flaky from broken.

## Grouping failures

**What it is.** Putting failures with the same cause together, by removing changing parts (ids, times) from the message and stack.

### A worked example

`Timeout: order 5531 at 12:03` and `Timeout: order 9102 at 14:40` become `Timeout: order <id> at <time>`, one group with two hits.

### Step by step

1. Normalise the message.
2. Keep the top stack frames.
3. Hash and group.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Too coarse hides causes, too fine splits them | Tune with samples |

### In detail

500 red tests are often 3 causes. Normalize the message (replace ids, numbers, times and addresses), add the top frames of the stack, and hash it: a **fingerprint**. Show groups, not tests. It is a simple rule that beats an AI model on cost, so use it first.

### Common mistakes

- Removing so much that all timeouts become one group.
- Trusting the group without opening one example from it.

### In testing work

Test the grouping code itself with pairs that must merge and pairs that must stay apart.

### Say it in an interview

"One environment outage should appear as one group, not 200 tickets."

## A worked investigation

**What it is.** The method on one example: observe, form a hypothesis, make it fail on purpose, fix, prove.

### Step by step

1. Observe.
2. Hypothesise.
3. Force.
4. Fix.
5. Verify.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Change one thing at a time | Know what fixed it |

### In detail

**Symptom.** "Edit profile" fails in 3% of CI runs: expected "Ana B", received "Ana". Never locally.

1. **Compare traces.** In the failing run, the page reloads *before* the save response arrives.
2. **Hypotheses.** (a) The test reloads too early. (b) The app shows "Saved" before the server confirms. (c) A read replica lags.
3. **Cheapest separating check.** Delay the save response by 2 s through `route`. Now it fails 100%: the "Saved" message appears immediately. That is (b), an *optimistic* message.
4. **Is it a product bug?** Yes: a user who closes the tab loses the change, although the page said "Saved".
5. **Fix.** The app shows "Saving…", then "Saved" after the response. The test needs no change.
6. **Proof.** With the delay: 20 of 20 pass. Without: 150 of 150.
7. **Prevent.** Search for the same pattern in other forms: 4 more found. Add a rule to the form component.

Tell a story like this in interviews. It shows method, statistics, user focus and scale.

### Common mistakes

- Fixing the test to wait longer, which would have hidden a real loss of user data.
- Changing three things at once.

### Say it in an interview

"If I cannot make it fail on purpose, I do not yet understand it."

## Sharding theory

**What it is.** Splitting tests over machines. The run ends when the slowest shard ends.

**How it works.** Balance by measured duration: give the longest remaining test to the least loaded shard.

### Step by step

1. Gather durations.
2. Sort longest first.
3. Give each to the lightest shard.
4. Refresh data regularly.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The longest file is the floor | Split it |
| 2 | Setup cost per shard limits the gain | Measure it |

### In detail

| Batch of four tests | Worker 1 | Worker 2 | Finish time |
|---|---|---|---|
| Split in original order | 9 + 5 min | 2 + 2 min | 14 min |
| Assign longest remaining to earliest available worker | 9 min | 5 + 2 + 2 min | 9 min |

A **shard** is a subset assigned to one worker. The wall-clock duration is governed by the last shard to finish. The best possible duration is at least the longest test and at least total work divided by workers. Add per-worker setup before predicting speedups. Those lower bounds explain why adding workers eventually stops helping.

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

### A second example

One file takes 12 minutes and everything else takes 24. With four machines the average is 9 minutes, but the run still takes at least 12. Split the file first.

### Common mistakes

- Splitting by number of tests instead of by time.
- Shards that share data and fail only in parallel.

### Say it in an interview

"More shards stop helping when setup and the longest test dominate."

Then they usually push:

- **"Fixed assignment or a queue?"** A queue adapts to slow machines and new tests. Fixed shards are simpler and easier to rerun. Start fixed with fresh timings.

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

**Calculate B's cost.** `900 × 0.005 = 4.5` false failures per day on average. `4.5 × 25 = 112.5` blocked minutes per day.

The **denominator** is what you divide by to get the reported rate. Count comparable executions and estimate real minutes lost per incident. Separate expected productivity cost from coverage risk. A quarantined test may block nobody while hiding a defect that matters far more than the minutes saved.

| Test | Fails | Runs a day | People blocked each time | Minutes lost each | Minutes a day |
|---|---|---|---|---|---|
| A | 8% | 10 (nightly) | 1 | 15 | 12 |
| B | 0.5% | 900 (every PR) | 1 | 25 | **112.5** |
| C | 2% | 900, but not blocking | 0 | 0 | 0 |

A has the worst rate, and yet B costs nine times as much. A list sorted by failure rate would send you to the wrong test. C costs nothing directly, but asks another question: if nobody is blocked and nobody looks, why does it run?

## In depth: a rare failure and a rule against false accusations

| Question | Calculation |
|---|---|
| Chance of zero failures in 5 runs at an old rate of 0.4% | `0.996⁵`, about 98% |
| Chance of at least one | `1 − 0.996⁵`, about 2% |
| What would strengthen the claim? | Fresh repeated runs in a comparable environment and a mechanism you can reproduce |

This calculation asks how unusual the observation would be **if** the old rate still applied, assuming independent comparable runs. It does not give the chance that the pull request caused it. When hundreds of tests are checked at once, some look unusual by chance. Confirm independently and use a threshold that accounts for the number of checks and the cost of a false accusation.

A test fails once in 5 runs on a pull request. Is the change to blame? On main, it failed 4 times in 1,000 runs (0.4%).

If the old rate still applies, the chance of at least one failure in five independent runs is about 2%. In a fresh set of 20 runs, the chance of two or more failures at the old rate is about 0.3%. That would support a higher failure rate in the observed conditions. Compare with the unchanged revision under the same runner conditions before attributing it to the pull request.

But note: if you check 500 tests per pull request in this way, about ten will look suspicious at the 2% level *by chance*. **Whoever tests many hypotheses must be stricter.** Use an independent confirmation step or an appropriate multiple-testing rule before acting on an unusual result.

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
