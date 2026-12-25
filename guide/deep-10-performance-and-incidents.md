# Deep dive 10. Performance and incidents

> [!TIP]
> **Remember:** systems do not get slow gradually. They are fine, and then a queue forms.

## How to study this chapter

Read chapter 12 first. The one idea to hold: when work arrives nearly as fast as it can be done, a queue forms and waiting grows sharply.

## Start with a service that can finish ten requests each second

| Second | Arrivals | Finishes | Waiting at end of second |
|---|---|---|---|
| 1 | 8 | 8 | 0 |
| 2 | 12 | 10 | 2 |
| 3 | 12 | 10 | 4 |
| 4 | 12 | 10 | 6 |

This simplified model separates **arrival rate**, how fast requests come in, from **service capacity**, how fast they can finish. Even with steady throughput at ten, waiting grows by two per second. Users experience that queue as added latency.

An **open** load model schedules arrivals independently of responses. A **closed** model uses a fixed set of simulated clients that wait for replies before doing more work. During a slowdown, those clients may send fewer requests. **Coordinated omission** can occur when the generator skips arrivals that would have happened while it was blocked, making measured latency look better. Record intended load, started requests, and completed requests so you can see the gap.

## Why latency explodes

**What it is.** A server that handles 10 requests per second is 90 % busy at 9 per second.

**How it works.** Arrivals are uneven, so some wait. In the simplest queue model the average time in the system is `1 / (capacity - arrivals)`: at 5/s it is 0.2 s, at 9/s 1 s, at 9.9/s 10 s.

### Step by step

1. Find capacity.
2. Find arrival rate.
3. Compute utilisation.
4. Keep headroom.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Above about 70 to 80% delay climbs fast | A rule of thumb |

### In detail

For a simple queue: time in system = service time ÷ (1 − utilization). With 10 ms of work:

```mermaid
xychart-beta
  title "Response time (ms) by utilization, 10 ms of work"
  x-axis "utilization %" [10, 30, 50, 70, 80, 90, 95]
  y-axis "ms" 0 --> 200
  line [11, 14, 20, 33, 50, 100, 200]
```

From 50% to 70% you pay 13 ms. From 90% to 95% you pay 100 ms. That is why people plan for 60-70% at peak, and why a system that was fine at 85% dies with 10% more traffic. Real systems have several workers and different traffic, so the numbers differ, but the *shape* stays.

### Picture it

A single till in a shop: at half busy you barely wait, and when customers arrive almost as fast as they are served the queue never clears.

### Common mistakes

- Reading low average CPU as spare capacity when a pool is the limit.

### Say it in an interview

"The queue, not the work, makes the request slow."

## Reading a load test result

**What it is.** Looking at traffic, latency percentiles, errors and resource use **together**, over time.

### Step by step

1. Check load achieved.
2. Latency percentiles.
3. Errors.
4. Saturation.
5. Find where they change together.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The knee marks the limit | Look for it |

### In detail

| Requests/s | p50 | p99 | Errors | CPU app | DB connections |
|---|---|---|---|---|---|
| 100 | 40 ms | 90 ms | 0% | 20% | 12/50 |
| 200 | 42 ms | 110 ms | 0% | 39% | 26/50 |
| 300 | 45 ms | 480 ms | 0% | 55% | **50/50** |
| 400 | 900 ms | 5 s | 7% | 56% | 50/50 |

Read it aloud: "Up to 200 it is flat. At 300 p99 jumps while p50 is stable, so some requests are *waiting* for something. CPU is at 55%, not the limit. The connection pool is full: that's the bottleneck. At 400 throughput is above capacity, the queue grows, timeouts begin."

**What next? Not simply a larger pool.** By Little's law, 50 connections at 300 requests per second means each is held for about 167 ms. But queries take 20 ms. So the code holds the connection while it does something else, perhaps an external call. Fixing this gives about 8 times the capacity. A larger pool would only move the queue to the database.

This is the difference between reporting a number and engineering.

### Common mistakes

- Looking at averages only.
- Not checking that the planned load was really sent.

### Say it in an interview

"Throughput stopped rising while latency climbed, so we hit a limit here."

## Is the difference real?

**What it is.** Two runs never give identical numbers. Repeat both versions and see whether the gap is larger than the normal spread.

### A worked example

Old p95 over five runs: 210, 230, 205, 225, 215. New: 220, 235, 210, 228, 218. The ranges overlap, so there is no evidence of a change.

### Step by step

1. Repeat runs.
2. Look at spread.
3. Compare.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | One run each proves little | Noise |

### In detail

Version A: p95 210 ms. Version B: 225 ms. Is B slower?

1. Run A against A several times. If these differ by up to 20 ms, then 15 ms means nothing.
2. Alternate the runs (A, B, A, B) so that time of day affects both.
3. Compare the distributions, not one number.
4. Report: "B is 5-9% slower at p95 in 10 paired runs", not "7.1%".

In CI, a gate at 10% with noise of 8% will cry wolf. Reduce the noise first (dedicated machine, more runs, count instructions or queries instead of time), then set the limit.

### Common mistakes

- Running all of A in the morning and all of B at night.
- Deciding on the threshold after seeing the result.

### Say it in an interview

"The gap is smaller than the run-to-run variation."

## Coordinated omission, in numbers

**What it is.** A tool that waits for a slow reply stops sending, so it never measures the requests that would have waited.

### Step by step

1. Use a fixed arrival rate.
2. Measure from intended send time.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Waiting users must be counted | Or p99 looks fine |

### In detail

| Second | Planned arrivals | Generator waits for the previous response |
|---|---|---|
| 0 | Request A | A starts and stalls for 3 seconds |
| 1 | Request B | No new request starts |
| 2 | Request C | No new request starts |
| 3 | Request D | Generator resumes |

**Coordinated omission** can hide waiting that real arrivals would have experienced when the load tool waits for a slow response before generating the next request. Record the intended schedule and the actual starts. A generator overloaded on its own CPU can also underdeliver; check generator health alongside service metrics.

A closed test sends one request, waits, sends the next: 100 per second at 10 ms. The server freezes for 10 seconds.

- **Tool reports:** 1 slow request among thousands. p99 = 10 ms. Great!
- **Real users:** about 1,000 requests would have arrived in these 10 seconds, and waited 5 seconds on average.

An open model, with latency measured from the *planned* start, shows the truth.

### Picture it

A surveyor who counts waiting customers only between their own visits to the counter, and leaves the queue out.

### Common mistakes

- Reporting percentiles from a closed test as what users would see.

### Say it in an interview

"A two second stall at 100 per second affects 200 requests, not one."

Then they usually push:

- **"How do you avoid it?"** Use an arrival-rate model, such as k6 arrival-rate executors, and watch for dropped iterations, which mean the generator could not keep up.

## SLOs: burn rate

**What it is.** How fast you are using the error budget. A rate of 1 uses it exactly over the period; 10 uses it ten times faster.

### Step by step

1. Compute error ratio.
2. Divide by the allowed ratio.
3. Alert on a long and a short window.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Fast burn pages, slow burn tickets | Match urgency |

### In detail

SLO 99.9% over 30 days: budget 0.1%.

**Burn rate** = current error rate ÷ allowed rate. At 1 the budget lasts exactly 30 days. At 14.4 it is gone in about 2 days: one hour costs 2% of the month.

| Alert | Condition (example) | Reaction |
|---|---|---|
| Fast | Burn above 14.4 over 1 h *and* over 5 min | Page someone |
| Slow | Burn above 3 over 24 h *and* over 2 h | Ticket |

The long window makes sure that it matters. The short one makes sure that it is *still happening*, so the alert ends soon after the repair.

**Choosing the SLI:** measure as near to the user as possible. A load balancer that counts HTTP 200 thinks "200 with an error page" is a success. Better: the share of checkouts completed.

### Common mistakes

- Alerting on every error spike.
- An SLI measured so far from the user that failures do not show.

### Say it in an interview

"At 10 times burn, a 30-day budget lasts 3 days."

## A chaos experiment, worked

**What it is.** A hypothesis, one injected failure, a stop rule and a result.

### Picture it

A fire drill: planned, limited, watched, and it shows which door sticks.

### Step by step

1. Hypothesis.
2. Scope.
3. Inject.
4. Observe.
5. Stop and learn.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A refuted hypothesis is a success | You learned |

### In detail

| Before the test | During the test | After the test |
|---|---|---|
| Define normal success rate and scope | Introduce one controlled dependency delay or loss | Remove the change and verify recovery |
| Agree when to stop | Observe the customer-facing signal and retries | Compare observed behavior with the hypothesis |

A **steady-state hypothesis** says what customer behavior should remain acceptable during the experiment. A **stop condition** defines when to end it and recover. Start with one approved staging failure and a small load. Test that stopping the experiment returns the system to its expected state before making a broader claim about resilience.

**Hypothesis:** "If recommendations take 5 seconds, checkout still works, and its p95 rises by less than 100 ms."

**Result in staging:** checkout p95 rises to 5.2 s. The page waits for the recommendations.

**Fixes:** 300 ms timeout, empty box as fallback, circuit breaker.
**Second run:** p95 +40 ms. Now make it an automated test, so that it stays that way.

Slow is worse than dead: a dead dependency answers "no" immediately; a slow one holds your connections until you are down too. *Test slowness first.*

### Common mistakes

- Injecting failure with no stop rule or no one watching.
- Starting in production before staging.

### Say it in an interview

"I expected no user errors when one instance died; I measure whether that held."

## An incident, minute by minute

**What it is.** The order of work under pressure: confirm, declare, reduce harm, communicate, then investigate.

### Step by step

1. Confirm.
2. Declare.
3. Mitigate.
4. Update.
5. Review.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Roll back first if a deploy matches | Cheap and fast |

### In detail

```mermaid
flowchart TD
  A["14:02 Release 412 reaches 100%"]:::sys --> B["14:09 ALERT: checkout success 91%"]:::bad --> C["14:11 Incident declared, commander named"]:::key
  C --> D["14:16 Roll back: only texts changed, but it is cheap"]:::key --> E["14:21 No improvement"]:::bad
  E --> F["14:24 Traces: payment provider timeouts since 14:05"]:::sys --> G["14:27 Switch to second provider"]:::key --> H["14:31 Success back to 99.9%"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Lessons to say aloud:**

- Rolling back was right although it did not help: it was cheap, quick, and removed one hypothesis.
- "After" is not "because". The release and the failure happened together by chance.
- Why did it take 15 minutes to look at the provider? There was no dashboard for dependencies. That is the best action item.
- Why was the switch manual? A circuit breaker could do it in seconds.

**Good action items** change the system: "automatic switch when provider errors exceed 5% for 1 minute, owner Kim, by 14 March". **Bad:** "be more careful".

### Common mistakes

- Debugging for half an hour before rolling back.
- Silence, so people ask the person who is fixing it.

### Say it in an interview

"I say what we know, what we do not and when the next update comes."

## Where does an SDET add the most here?

**What it is.** Making problems visible early and making recovery checkable.

### A worked example

An incident was caused by an expired certificate. The SDET's addition: a daily check that alerts 14 days before expiry.

### Step by step

1. Reproduce.
2. Add the missing check.
3. Test recovery.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Turn incidents into tests | They do not return silently |

### In detail

```mermaid
flowchart LR
  P["Prevent<br/>tests, types"]:::sys --> D["Detect<br/>SLO alerts, canary"]:::key --> M["Mitigate<br/>rollback, flags, breaker"]:::good --> L["Learn<br/>reviews into checks"]:::sys --> P
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

User harm = how often × how many × how long. Prevention lowers the first. Canaries lower the second. Detection and rollback lower the third, and are often the cheapest improvement. An SDET who works on all three thinks like staff.

### Common mistakes

- Adding only an end-to-end test for something that needs an alert.
- Action items with no owner or date.

### Say it in an interview

"Every incident leaves a check or an alert behind."

## Ladders

### Ladder: percentiles

- **L1.** p99: 99% of the requests are at least this fast.
- **L2. Why not the average?** It hides the slow minority, often your largest customers with the most data.
- **L3. Can you average the p99 of 10 servers?** No. Merge the histograms, then compute.
- **L4. Which should be the target?** Depends on the fan-out. If a page makes 50 calls, the p99 of one service is felt on 1 − 0.99⁵⁰ ≈ 39% of the pages. So internal services need stricter targets than the page.

### Ladder: caching

- **L1.** Keep results near, to avoid repeated work.
- **L2. The danger?** Old data, and *one user's data shown to another* if the key lacks the user.
- **L3. The cache restarts empty at peak.** All requests hit the database at once. Warm it, limit concurrent rebuilds, and test this case.
- **L4. How do you test caches as a class?** Metamorphic: with cache and without cache must give the same answer within the allowed age. Run it with random operations, two users, and in both orders.

### Ladder: "Production is slow"

- **L1.** What is slow, for whom, since when?
- **L2.** Metrics to limit the area; traces to find the part.
- **L3. Everything looks normal.** Then you measure in the wrong place: check the client side, DNS, CDN, queue *waiting* time, and one region or customer.
- **L4. After it is solved?** Which signal would have shown it 30 minutes earlier? Add that, and remove an alert that nobody acts on.

## The basics behind this chapter

**Where can time go in one request?** Always one of two: it is *working* or it is *waiting*.

| Kind | Examples | How it looks | What helps |
|---|---|---|---|
| Working | Calculating, parsing JSON, rendering | High CPU | Better code, more CPU |
| Waiting for others | Database, HTTP, disk | Low CPU, long spans in the trace | Faster dependency, parallel, cache |
| Waiting for a turn | Lock, connection pool, full thread pool | Low CPU, *gaps* in the trace | Hold it for less time, more capacity |

The third is the hidden one, because no component is "slow". If all queries take 10 ms and the request 800, look for gaps between the spans.

**Reading a trace:**

```text
GET /checkout                    |----------------------------------------| 820 ms
  load cart                      |--| 40 ms
  (nothing)                         |----------------|  330 ms   ← waiting for a connection
  price per item  (x 12)                             |-|-|-|-|-|-|  300 ms  ← one after the other: N+1
  save order                                                      |---| 60 ms
```

Two findings within ten seconds: the pool is too busy, and twelve calls run one after another. Loading the 12 prices in one call shortens the request *and* relieves the pool, so it probably helps with both.

## In depth: how much load do I need?

| Quantity | Calculation |
|---|---|
| Total pages | 2 million visits × 6 = 12 million |
| Pages in peak two hours | 12 million × 0.30 = 3.6 million |
| Average per second in that window | 3.6 million ÷ 7,200 = 500 |

A **peak multiplier** models a spike above the window average. A page view can issue many API calls, and some are cached. To estimate checkout load specifically, use endpoint traffic and conversion or journey mixes. State the assumptions and exercise the ramp, spike, and steady interval separately.

Expected: 2 million visits on the sale day, 6 pages each, 30% of it in the busiest two hours.

1. 12 million pages, 30% = 3.6 million in 7,200 seconds: **500 per second** on average.
2. Within the two hours there are peaks, for example at the start: times 3 = **1,500 per second**.
3. Reserve for wrong assumptions: +30%, so about **2,000 per second** as the test target.
4. How many virtual users? In the open model, that is only a question for the tool: rate × duration. At 2,000 per second and 0.4 s per request, 800 are active at the same time. If responses get slower, at 2 s, 4,000. Plan for enough, or the *tool* becomes the limit.

Say each assumption aloud. The interviewer will change one of them, and you calculate again calmly.

**The mix:** not 2,000 times the home page. For example 55% product, 25% search, 15% cart, 5% checkout. The checkout is rare, but it writes and locks, so it is often the real limit.

## Under fire: follow-ups with spoken answers

**"CPU is at 30% and everything is slow. How can this be?"**
"Then it's waiting and not working. I'd look at the connection pool, locks, and slow dependencies. One special case: a single-threaded process on a machine with eight cores. One core at 100% looks like 12.5% in total. For Node, I therefore look at the event loop delay and not only at the CPU."

**"We'll just add servers."**
"Helps if the application is the limit. If it's the database, more servers make it worse: each brings its own connections. That's why I'd find the bottleneck first. It takes an hour, and prevents us from paying for something that does harm."

**"Is a p99 of two seconds acceptable?"**
"For whom? 1% sounds small. With 20 requests per visit, about one in five visitors meets it. And often it's always the same people: customers with much data, so the most important ones. I'd look at who they are before I say that it's acceptable."

**"The incident is over. Can we skip the review?"**
"We can keep it short. Three questions, 20 minutes: what surprised us, what took the longest, what do we change? If we skip it, we pay for the incident and get nothing for it. If there's no action with a name and a date in the end, though, the meeting really was a waste."

**"The review says 'human error'."**
"Then it isn't finished. A person did something that seemed right to them. Why was it possible? Why did nobody notice? If one wrong command can delete the database, the command is the problem. The next person will make the same mistake, no matter what we tell this one."

## Prove it to yourself

1. Explain the load test table to an agent without looking at the text.
2. 100 connections, each held for 50 ms: maximum throughput? (2,000 per second)
3. Turn your worst real incident into a timeline. It is probably also a story for `stories/`.
