# 12. Performance, reliability and observability

**After this chapter you can:** plan a load test, read latency numbers correctly, define SLOs and lead an incident discussion.

```mermaid
mindmap
  root((Reliability))
    Load
      Open model
      Percentiles
    Observe
      Metrics
      Traces
      Logs
    Targets
      SLI
      SLO
      Budget
    Incidents
      Mitigate
      Review
```

> [!TIP]
> **Remember:** Metrics say that. Traces say where. Logs say why.

## How to study this chapter

First the measurements, then how to create load, then how to watch a live system and react.

```mermaid
flowchart LR
  A["Measure"]:::key --> B["Load tests"]:::sys --> C["Observe"]:::sys --> D["Targets: SLO"]:::key --> E["Production and incidents"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with 100 checkout requests

| Requests | Time each |
|---|---|
| 90 | 100 ms |
| 5 | 800 ms |
| 5 | 2,000 ms |

**Latency** is time per request. **Throughput** is how many requests finish in a unit of time. A **percentile** names a point in a sorted list. With the nearest-rank definition, the 95th value out of 100 is 800 ms, so p95 is 800 ms. The average is 230 ms even though five users waited two seconds.

Define “good” as a correct response within 500 ms. If every request succeeds, 90 of 100 count as good. That measured ratio is a **service level indicator** (SLI). An **SLO** is its target over a window, such as 99% over 30 days. The 1% allowed to be bad is the **error budget**.

In a load test, check offered load, finished requests, slow requests, and errors together. Finished requests per second can level off while the waiting line grows.

## Performance terms

**What it is.** **Latency** is how long one request takes. **Throughput** is how many finish per second. **Errors** are the share that fail. **Saturation** is how full a resource is.

**How it works.** Sort all latencies. **p95** is the value that 95 % of requests are at or below. The average hides the slow ones.

`10, 10, 10, 10, 10, 10, 10, 10, 10, 1000 ms` has an average of 109 ms, but most users saw 10 ms and one saw a full second.

### Step by step

1. Measure latency per request.
2. Sort and read percentiles.
3. Count throughput and errors over the same window.
4. Watch resource saturation.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | State percentile, load and window | "200 ms" alone means little |
| 2 | Averages hide pain | Use p95 and p99 |
| 3 | Fast errors lower latency | Read errors beside it |

### In detail

- **Latency:** time for one request. **Throughput:** requests per second. **Concurrency:** requests in progress. **Saturation:** how full a resource is.
- **Percentiles:** p95 = 300 ms means 95% finished within 300 ms. Averages hide pain: 99 requests at 100 ms and one at 10 s average about 200 ms.
- **You cannot average percentiles** across machines. Combine the histograms.
- **Tail effect:** if a page makes 20 calls and each is slow 1% of the time, 1 − 0.99²⁰ ≈ 18% of pages meet at least one slow call.
- **Little's law:** concurrency = throughput × latency. 200 requests per second × 0.5 s = 100 in progress.

### The terms, one level deeper

**Latency and throughput are not opposites.** Think of a supermarket. *Latency* is how long you need at the checkout. *Throughput* is how many customers per hour leave the store. Opening more checkouts raises throughput, but your own checkout is not faster. A faster cashier improves both.

**Why does latency explode near full load?** In a simple queue model, response time ≈ service time ÷ (1 − utilization). With 10 ms of service time:

| Utilization | Response time |
|---|---|
| 50% | 20 ms |
| 80% | 50 ms |
| 90% | 100 ms |
| 95% | 200 ms |
| 99% | 1,000 ms |

Real systems differ, but the shape is right: from 50% to 80% almost nothing seems to happen, from 90% on it falls apart. So "CPU is at 90% and it still works" is not reassuring, and a load test at half of the peak tells you little about the peak.

**Percentiles by hand.** Ten response times, sorted: 80, 90, 95, 100, 100, 110, 120, 130, 400, 2000 ms. Median (p50): about 100. p90: 400. Average: 322, a value that *no* user experienced. With ten samples there is no meaningful p99: you need at least several hundred, better thousands.

**Why you cannot average percentiles.** Server A: 1,000 requests, p99 = 100 ms. Server B: 10 requests, p99 = 5,000 ms. The average is 2,550 ms, but in the combined data only about 1% are slow, so the true p99 is close to 100 ms. Combine histograms, meaning the counts per time range, and then calculate.

**Little's law as a tool.** A pool has 20 database connections, and a query takes 50 ms. Maximum throughput: 20 ÷ 0.05 = 400 queries per second. If the queries slow down to 100 ms, the limit falls to 200. At 300 arriving per second, a queue now grows without end. That is how a *slightly* slower database takes down a healthy service.

### Common mistakes

- Reporting averages.
- Confusing latency with throughput.

### Say it in an interview

"p95 under 300 ms at 500 requests per second with under 0.1% errors is a testable statement."

## Types of test

| Type | Question it answers |
|---|---|
| Load | does it meet targets at expected traffic? |
| Stress | where and how does it break? |
| Spike | can it absorb a sudden jump? |
| Soak | does it degrade over hours, for example a leak? |

**How it works.** Choose the question first; the shape of the traffic follows from it.

### Picture it

A lift: does it carry the normal crowd (load), at what weight does it stop (stress), what if a whole bus arrives at once (spike), and is it still fine after running all week (soak)?

### Step by step

1. State the question.
2. Choose the traffic shape.
3. Set stop conditions.
4. Run and watch both sides.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | One test answers one question | Do not mix goals |
| 2 | Stress tests need permission | They can break shared systems |
| 3 | Soak long enough for slow leaks | Hours, not minutes |

### In detail

```mermaid
xychart-beta
  title "Load over time: spike rises suddenly, load ramps and holds"
  x-axis "time" [1, 2, 3, 4, 5, 6, 7, 8, 9]
  y-axis "requests per second" 0 --> 100
  line [10, 25, 40, 50, 50, 50, 50, 30, 10]
  line [10, 10, 10, 95, 95, 10, 10, 10, 10]
```

The gradual line is a **load** test. The sudden peak is a **spike** test. A **soak** test holds the plateau for hours; a **stress** test keeps climbing until something breaks.

| Type | Question |
|---|---|
| Smoke | Does the script work? |
| Load | Are targets met at expected peak? |
| Stress | Where does it break, and how? |
| Spike | Does it survive a sudden jump? |
| Soak | Does it degrade over hours (leaks)? |
| Capacity | How much can we serve per unit of cost? |

### Common mistakes

- One "load test" expected to answer everything.
- A soak test too short to show a leak.

### Say it in an interview

"I start from the question: expected peak, breaking point, sudden jump or slow degradation."

## Open and closed models

**What it is.** Two ways to create load.

**How it works.** **Closed:** a fixed number of virtual users, each waits for a reply before sending again. **Open:** requests arrive at a set rate, whether or not earlier ones finished.

### A worked example

The server slows from 0.1 s to 2 s per request. With 100 closed users, throughput drops from 1,000 to 50 requests per second: the test stops pushing. With an open rate of 500 per second, requests keep arriving and the queue grows, which is what real visitors would cause.

### Step by step

1. Ask how real users arrive.
2. Choose arrival rate or user count.
3. Check the tool actually achieved it.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Public traffic is mostly open | Model arrivals |
| 2 | If the generator is saturated, results are wrong | Monitor it too |

### In detail

**Closed:** a fixed number of users, each waits for an answer before the next request. When the system slows, load *falls*. **Open:** requests arrive at a fixed rate regardless. Public traffic behaves like the open model.

A closed test can hide problems: while the system is stuck, the tool sends nothing, so few slow samples are recorded. This is **coordinated omission**.

```js
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    peak: {
      executor: 'ramping-arrival-rate',       // open model
      startRate: 10, timeUnit: '1s', preAllocatedVUs: 100, maxVUs: 500,
      stages: [{ target: 200, duration: '5m' }, { target: 200, duration: '15m' }],
    },
  },
  thresholds: { http_req_failed: ['rate<0.01'], http_req_duration: ['p(95)<300', 'p(99)<800'] },
};

export default function () {
  const res = http.get('https://staging.example.test/api/products');
  check(res, { 'status is 200': (r) => r.status === 200 });
}
```

### Common mistakes

- Using fixed users to model public traffic.
- Ignoring dropped iterations.

### Say it in an interview

"With a closed model a slow system throttles the test, so I use arrival rates for public APIs."

## Planning a load test

**What it is.** Writing down the question and the pass mark before running anything.

**How it works.** Goal, traffic mix from real data, data volume, environment, target numbers, what you watch on the server, and when you stop.

### A worked example

| Field | Entry |
|---|---|
| Question | Can checkout take the sale-day peak? |
| Load | 3× the busiest hour last month, arrival rate |
| Data | 2 million orders in the database |
| Pass | p95 < 500 ms, errors < 0.5% |
| Watch | CPU, database connections, queue age |
| Stop | errors > 5% for one minute |

### Step by step

1. Get real traffic mix and peaks.
2. Define pass criteria.
3. Prepare realistic data volume.
4. Run a small baseline.
5. Ramp, observe, report and decide.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | An empty database lies | Use realistic size |
| 2 | Change one thing between runs | Or you cannot explain a difference |
| 3 | Tell people before loading | Avoid false incidents |

### In detail

1. **Goal:** what decision will this support?
2. **Model:** real mix and peak from production data, plus growth.
3. **Targets:** p95, p99, error rate, throughput.
4. **Environment:** as close to production as you can afford. State the differences. Results do not scale in a straight line.
5. **Data:** enough volume and variety, or caches make it look too good.
6. **Permission:** warn owners and third parties; stub paid services.
7. **Run:** warm up, change one thing at a time, repeat to see the variance.
8. **Find the bottleneck:** watch the system, not only the client. Check that the load generator itself is not the limit.
9. **Report:** result, bottleneck, recommendation, confidence.

**Usual bottlenecks:** missing index, N+1 queries, exhausted connection pool, lock contention, no caching, CPU-bound serialization, garbage collection, a downstream limit.

**In CI:** small benchmarks with thresholds. Shared runners are noisy, so compare with a baseline on the same machine and use several runs.

**Web vitals:** LCP (loading), INP (response to input), CLS (layout shift). "Good" is commonly LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, at the 75th percentile of real users. Lab tools find regressions; field data shows the truth.

### Common mistakes

- No pass criteria before the run.
- Tiny data and a warm cache.

### Say it in an interview

"The plan states the question, the model of traffic, the pass mark and what decision follows."

## Observability

**What it is.** Being able to ask new questions about a running system from the signals it sends.

| Signal | Answers |
|---|---|
| Metrics | how many, how fast, over time |
| Logs | what happened in one place |
| Traces | where time went for one request across services |

### Picture it

A car: the dashboard (metrics) says the engine is hot, the trip recorder (trace) shows when and on which stretch, the mechanic's notes (logs) say the hose leaked.

### A worked example

```json
{"level":"error","requestId":"a91f","route":"/checkout","msg":"payment timeout","ms":5003}
```

Search the request id `a91f` and you get the same request in every service.

### Step by step

1. Instrument requests with an id.
2. Emit metrics, structured logs and traces.
3. Start from the user symptom.
4. Narrow with traces, explain with logs.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | High-cardinality values do not belong in metric labels | Cost explodes |
| 2 | Do not log personal data | Legal and security risk |

### In detail

```mermaid
flowchart LR
  M["METRICS<br/>something is wrong, since when"]:::bad --> T["TRACES<br/>which service or call"]:::key --> L["LOGS<br/>why, in detail"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Monitoring tells you *that* something is wrong. Observability lets you ask *why* without shipping new code.

- **Logs:** events. Structured JSON, with a trace id and no personal data.
- **Metrics:** cheap numbers over time. Avoid labels with unlimited values, such as user id.
- **Traces:** the path of one request through services, made of spans.

**OpenTelemetry** is the vendor-neutral standard for producing all three.

**RED** for services: rate, errors, duration. **USE** for resources: utilization, saturation, errors. **Four golden signals:** latency, traffic, errors, saturation.

For tests: send a trace id with each test request, and link it in the failure report. Triage time drops sharply.

### Common mistakes

- Collecting everything and asking nothing.
- High-cardinality values such as user ids as metric labels.

### Say it in an interview

"Metrics tell me that something is wrong, traces where, logs why."

## SLI, SLO, SLA, error budget

**What it is.** An **SLI** is a measurement (share of good requests). An **SLO** is your target for it (99.9 % over 30 days). An **SLA** is a promise to a customer with consequences. The **error budget** is the failure the SLO still allows.

**How it works.** 99.9 % over 30 days allows 0.1 % of 43,200 minutes, about 43 minutes of full outage.

### A worked example

A 99.9% SLO over 30 days with 1,000,000 requests allows 1,000 failures. A bad deploy on day 10 fails 700. 300 remain for 20 days, so the team slows releases and fixes the cause.

### Step by step

1. Pick what users feel.
2. Define the good/total ratio.
3. Set a target and window.
4. Alert on fast budget burn.
5. Agree what happens when it is gone.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | 100% is the wrong target | No room for change |
| 2 | The SLO is stricter than the SLA | Warning before penalty |

### In detail

| Item | Worked example |
|---|---|
| Good event | Checkout completes successfully in at most 500 ms |
| Eligible event | A checkout request included in the measurement |
| SLI | 9,975 good / 10,000 eligible = 99.75% |
| SLO | At least 99.9% good for the chosen window |
| Budget | 0.1% × 10,000 = 10 allowed bad requests |
| Actual | 25 bad requests, or 2.5 times the allowed budget |

An **SLA** is an agreement that can define obligations or remedies. In an interview, say exactly which events are counted and where they are observed. If client timeouts disappear from the denominator because the server never saw those requests, the metric may look better than the experience. Use the measurement point that best represents the promise.

```mermaid
pie title 30 days at an SLO of 99% (exaggerated for visibility)
  "Good requests: 99%" : 99
  "Error budget: 1%" : 1
```

- **SLI:** a measurement: share of checkouts that succeed within 1 s.
- **SLO:** a target: 99.9% over 30 days.
- **SLA:** a contract with penalties, looser than the SLO.
- **Error budget:** what the SLO allows to fail. 99.9% of 10 million requests allows 10,000 failures.

Budget left: ship faster. Budget spent: reliability work goes first. It turns an argument about feelings into a rule agreed in advance.

**Alerts:** page on user-visible symptoms and fast budget burn. Every page needs an action. Use tickets for slow problems.

You can treat your CI the same way: SLO "95% of pull request runs finish in 10 minutes" and "99% have no infrastructure failure".

### Common mistakes

- A 100% target.
- A budget with no agreed action when it is spent.

### Say it in an interview

"The budget turns reliability into a shared decision: while it lasts we ship, when it is spent we stabilise."

## Testing in production

**What it is.** Checking behaviour where real users are, in a controlled way.

**How it works.** Canaries, feature flags, synthetic checks that act like users, and monitoring.

### A worked example

A synthetic check signs in with a marked test account every five minutes, adds an item and stops before payment. It tells you checkout is broken before a customer does, and marked traffic stays out of sales reports.

### Step by step

1. Choose what only production can show.
2. Limit the audience.
3. Watch defined signals.
4. Have an off switch.
5. Clean up test data.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Never endanger real users' money or data | Use test accounts |
| 2 | Exclude test traffic from business numbers | Mark it |

### In detail

Canary releases, synthetic checks of critical journeys, shadow traffic, feature flags, real user monitoring. Rules: marked test accounts, no side effects on real users, excluded from business metrics, a quick stop switch.

### Common mistakes

- No way to tell test traffic from real.
- No kill switch.

### Say it in an interview

"It complements pre-release testing; it does not replace it."

## Chaos engineering

**What it is.** Breaking something on purpose to learn whether the system copes.

**How it works.** State what should stay normal, inject one failure, watch, stop at a limit you set in advance.

### A worked example

| Step | Entry |
|---|---|
| Steady state | error rate below 0.1% |
| Hypothesis | killing one of three instances does not raise it |
| Injection | stop one instance |
| Stop rule | errors above 1% |
| Finding | errors rose for 20 s: health checks were too slow |

### Step by step

1. Define steady state.
2. State a hypothesis.
3. Inject one failure with a small blast radius.
4. Observe and stop if limits break.
5. Fix and repeat.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Start outside production | Then small in production |
| 2 | No monitoring, no experiment | You cannot judge it |

### In detail

```mermaid
flowchart LR
  N["Define normal"]:::sys --> H["Hypothesis"]:::key --> I["Inject, smallest reach"]:::bad --> C{"Within limits?"}:::key
  C -->|yes| W["Widen slowly"]:::good --> H
  C -->|no| S["Stop, fix"]:::bad --> H
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

1. Define normal by a business measure.
2. Hypothesis: "if one cache node dies, checkout success stays above 99.9%".
3. Inject the failure with the smallest possible reach.
4. Compare. Stop automatically if limits are crossed.
5. Fix and repeat.

Start in staging. Without monitoring and a stop switch, you are not ready. Good first experiments: a slow dependency (often worse than a dead one), a killed instance, an expired certificate.

### Common mistakes

- No hypothesis.
- No stop condition.

### Say it in an interview

"I test that recovery works before a real failure tests it for us."

## Incidents

**What it is.** An unplanned problem that hurts users and needs action now.

**How it works.** Detect, declare, stop the harm (often roll back), then find the cause, then write a review.

### Picture it

A kitchen fire: put it out, then ask why the oil was left on. Not the other way round.

### Step by step

1. Declare and name a lead.
2. Limit harm.
3. Communicate on a rhythm.
4. Verify recovery.
5. Review and track actions.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Mitigate before diagnosing | Users first |
| 2 | Write a timeline as you go | Memory is unreliable |
| 3 | Blameless reviews | People then tell what happened |

### In detail

```mermaid
flowchart LR
  D["Declare"]:::bad --> M["Mitigate FIRST<br/>roll back, flag off"]:::key --> C["Communicate"]:::sys --> R["Resolve + watch"]:::good --> V["Blameless review"]:::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

1. **Declare** early. Name an incident commander, someone for communication and someone for operations.
2. **Mitigate first:** roll back, turn off the flag, move traffic. The root cause can wait.
3. **Communicate** on a rhythm, including "no news".
4. **Resolve** and watch.
5. **Blameless review:** timeline, impact, contributing factors, what helped, actions with owners and dates.

Ask "what made this seem reasonable at the time?" rather than "who did it?" An SDET's strongest question is: "which check could have caught this, at the cheapest layer?" Sometimes the honest answer is faster detection or rollback instead of another test.

### Common mistakes

- Hunting the cause before reducing harm.
- A review that blames a person.

### Say it in an interview

"I would confirm impact, stop the harm, keep people informed, then investigate and add the missing check."

## In depth: reading a load test

| Order to read the table | Evidence |
|---|---|
| Compare offered load and completions | 400 offered, only 310 completed per second |
| Check latency before that point | p95 already exceeds its target at 300 |
| Find a resource that looks saturated | All 20 database connections are in use |

A **bottleneck** is the resource or limit that constrains the system at that load. A full connection pool is a clue. Measure time waiting to acquire a connection and time holding it. If many calls wait, profile the long queries or transactions before assuming a larger pool will help. Repeat at the same offered load after changing one factor.

Target: 300 requests per second, p95 below 300 ms.

| Load (req/s) | Throughput | p50 | p95 | Errors | App CPU | DB CPU | DB pool in use |
|---|---|---|---|---|---|---|---|
| 100 | 100 | 40 | 90 | 0% | 20% | 15% | 5 of 20 |
| 200 | 200 | 42 | 110 | 0% | 38% | 28% | 11 of 20 |
| 300 | 300 | 55 | 420 | 0% | 55% | 40% | **20 of 20** |
| 400 | 310 | 900 | 5,000 | 12% | 56% | 41% | 20 of 20 |

How to read it aloud:

1. **Where does it bend?** Between 200 and 300. At 400 the throughput no longer rises: that is the capacity, about 310.
2. **What is full there?** Neither CPU. The connection pool. So requests are waiting for a connection, not calculating.
3. **Why does p50 look fine at 300 while p95 does not?** Most still get a free connection, and some have to wait.
4. **Hypothesis and check:** by Little's law, 20 connections ÷ 310 per second ≈ 65 ms per connection. Is a query that slow? The trace shows 15 ms of query and 50 ms of an HTTP call to another service *while the connection is held*.
5. **Fix:** release the connection before the external call. The capacity rises to more than 1,000 without new hardware. Just enlarging the pool would have moved the pressure to the database.

The target failed: at 300, p95 is 420 ms. Report it exactly like this: result, bottleneck, evidence, recommendation.

## In depth: alerts from an error budget

**Compute one burn rate.** At 0.6% bad requests with 0.1% allowed, divide 0.6 by 0.1. The rate is 6×.

A **burn rate** expresses how fast you're using the allowed failures, relative to a rate that would use the entire budget over the period. For a fresh 30-day budget and steady traffic, 30 ÷ 6 is about five days. If most traffic arrives during the day, reason directly from eligible request counts and budget remaining. Use a short and a long alerting window to distinguish a sustained problem from a brief spike.

SLO: 99.9% in 30 days, so 0.1% may fail. **Burn rate** = current error rate ÷ allowed error rate.

| Error rate now | Burn rate | Budget lasts | Reaction |
|---|---|---|---|
| 0.1% | 1 | 30 days | None, that is the plan |
| 0.6% | 6 | 5 days | Page if it continues for some hours |
| 1.44% | 14.4 | About 2 days | Page now: 2% of the monthly budget per hour |
| 100% | 1,000 | 43 minutes | Everything is down |

Why is this better than "alert at 1% errors"? A fixed limit knows nothing about duration or promise. One bad minute at night wakes someone for nothing, and 0.5% for a week never triggers, although it uses up the budget. In practice, combine a long window (is it serious?) with a short one (is it *still* happening?).

## In depth: an incident, minute by minute

| Time in the example | What changed in your understanding |
|---|---|
| 14:06 | A recent deployment is a plausible cause and rollback is available |
| 14:11 | Rollback did not reduce failures, so the next hypothesis needs new evidence |
| 14:13 | Region-specific traces narrow the likely failing dependency |

**Mitigation** reduces current harm. **Diagnosis** explains the cause. After every action, compare the same customer-facing measure from before and after. Give one person ownership of coordination while others investigate, so nobody mistakes a plausible explanation for a recovery signal.

| Time | What happens | Good move |
|---|---|---|
| 14:02 | Alert: checkout failures 8% | |
| 14:04 | You open the dashboard | Declare the incident. Too early is cheaper than too late |
| 14:06 | A deploy went out at 13:58 | **Roll back now**, although it is not proven. It is cheap and can be undone |
| 14:11 | Failures still 8% | Say "hypothesis wrong". Do not defend it |
| 14:13 | Split by region: only one | The payment provider's status page is green, but our traces show timeouts there |
| 14:18 | Turn on the second provider by flag | Failures fall to 0.3% |
| 14:20 | | Tell support and leaders: what, who is affected, next update when |
| Next day | Review | Why did failover need a person? Why did it take 11 minutes to split by region? |

The review does not ask who deployed. The actions: automatic failover with a test for it, a dashboard that shows failures by region first, and a monthly exercise that uses the second provider.

## Under fire: follow-ups with spoken answers

**"Average response time is 200 ms. Is this good?"**
"I can't say. The average can hide that 5% wait for four seconds. I'd ask for p50, p95 and p99, split by endpoint, and then compare them with what the user is trying to do. 200 ms is great for a report and slow for typing suggestions."

**"Your load test passed and production still fell over. Why?"**
"The usual reasons: the data was too small or too uniform, so caches looked perfect. The model was closed, so the tool slowed down together with the system. Real users did something we didn't model, for example everyone refreshing at once. Or a dependency was stubbed that is slow in reality. I'd compare the traffic mix of the test with production first, because that's the most common one."

**"Can you load test in production?"**
"Yes, carefully, and it's often the only realistic place. I'd use marked traffic that doesn't create real orders, start at a low level at a quiet time, define stop conditions that act automatically, and have the owners in the room. If we can't separate test traffic from real money, then we aren't ready."

**"The team wants 99.99%. Agree?"**
"I'd ask what it's worth. 99.99% is about four minutes of downtime in a month. A person can't even react in four minutes, so it means automatic failover for everything, including our dependencies. If the payment provider offers 99.9%, we can't promise more without a second one. For the checkout maybe yes. For the admin page certainly not."

**"Performance tests in CI are flaky. Remove them?"**
"Not remove, but change what I measure. Time on shared machines varies by 20% or more, so a 5% regression is invisible. Counts are stable: number of queries, bytes sent, memory allocations. Those I'd check on each pull request. Time I'd measure nightly on a fixed machine, several runs, compared with the previous version on the same machine."

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| How many users can it handle? | "5,000" | "310 requests per second. The limit is the connection pool, and here is what it would take to double it." |
| Root cause? | "A developer pushed a bug" | "A change that nobody could see was risky, no canary, and an alert that came after 11 minutes." |

## Questions with model answers

**p50 is stable, but p99 tripled. Why?** Something affects a minority: one bad instance, large customers, lock waits, garbage collection, cache misses, retries. Split p99 by instance, endpoint, customer and region, then compare slow traces with normal ones.

**How do you know a test environment is good enough for load tests?** I check that the *bottleneck type* would match: same instance types, data volume, pool sizes and limits. Then I calibrate with a known production load. If they differ, I use it only for comparison between versions.

**Leaders want 100% uptime.** Every extra nine costs much more, and users' own networks fail more often than that. Offer SLOs per journey, with the cost of each level.

## Check yourself

1. 500 requests per second at 200 ms: how many in progress? (100)
2. Why can a closed model hide an outage?
3. Write an SLI and SLO for your current test suite.
