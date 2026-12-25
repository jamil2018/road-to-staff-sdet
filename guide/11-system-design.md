# 11. System design

**After this chapter you can:** lead a 60-minute design interview for a test platform or an ordinary product.

```mermaid
mindmap
  root((System design))
    Ask
      Users
      Scale
      Limits
    Draw
      API
      Data
      Flow
    Go deep
      Options
      Trade-offs
    Break it
      Failure
      Security
      Cost
```

> [!TIP]
> **Remember:** I choose A over B because of X. It costs C. I would switch if D.

## How to study this chapter

First the method, then the parts you can use, then full designs.

```mermaid
flowchart LR
  A["The method"]:::key --> B["Building blocks"]:::sys --> C["Worked designs"]:::sys --> D["What makes it staff"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start by designing for two engineers

| Requirement | First decision | How you check it |
|---|---|---|
| Engineers can request runs | Return a run ID from an API | Each submission gets its own ID |
| Tests can take several minutes | Use a worker to run them in the background | Submit returns quickly |
| Engineers can see results later | Store status and the report by run ID | Reloading shows the result |
| A worker can crash | Keep recoverable jobs and define retry rules | Stop a worker mid-run and observe recovery |

**System design** means deciding how parts of a system work together. A **requirement** is something the system must do or a condition it must meet. A **trade-off** is what you gain and what it costs.

Trace one request from submit to report. Then remove one box. If a worker disappears, who knows what remains unfinished? A queue can let another worker take over, but two attempts may overlap. Decide which attempt can publish the final result before talking about adding workers.

## The structure

**What it is.** System design means deciding which parts a system has, what each does and how they talk, so that it meets stated needs.

**How it works.** Always in this order: what it must do, how well (speed, size, safety), rough numbers, a simple drawing, then depth on the risky part and how it fails.

```mermaid
flowchart LR
  R["Requirements"]:::key --> N["Numbers"]:::sys --> S["Simple design"]:::sys --> D["Deep dive"]:::sys --> F["Failures and trade-offs"]:::bad
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

### Step by step

1. Requirements, functional and not.
2. Rough numbers.
3. Interfaces and data.
4. A simple drawing that works.
5. Deep dive on the riskiest part, then failures and trade-offs.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Agree scope first | Or you design the wrong thing |
| 2 | Numbers justify parts | No queue or cache without a reason |
| 3 | Always say how it is tested and watched | Your advantage as an SDET |

### In detail

```mermaid
flowchart TD
  A["Requirements<br/>8 min"]:::key --> B["Estimates<br/>4"]:::sys --> C["API + data<br/>5"]:::sys --> D["High level<br/>13"]:::sys --> E["Deep dives<br/>20"]:::key --> F["Failure + security<br/>8"]:::bad --> G["Summary<br/>2"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Minutes | Step | Output |
|---|---|---|
| 0-8 | Requirements | Users, 3-5 features, what is out of scope, scale, latency, availability |
| 8-12 | Estimates | Requests per second, storage, concurrency: only what affects the design |
| 12-17 | API and data model | Main endpoints and tables |
| 17-30 | High-level design | Boxes and arrows; walk one request through |
| 30-50 | Deep dives | Two hardest parts, options and choice |
| 50-58 | Failure, security, operation | What breaks, how you know, how you recover |
| 58-60 | Summary | Trade-offs and next steps |

You lead. After each step say: "I'll go deeper on X because it's the riskiest, unless you prefer something else."

Trade-off formula: **"I choose A over B because of [requirement]. The cost is C. I would switch if D."**

### Common mistakes

- Drawing boxes before agreeing requirements.
- Running out of time before discussing failure.

### Say it in an interview

"Let me confirm what it must do and how big it is, then I will draw the simplest version and improve it where it breaks."

## Building blocks

**What it is.** A small set of parts that most systems are made of.

| Block | Job | Price you pay |
|---|---|---|
| Load balancer | spreads requests over servers | one more hop |
| Database | keeps the truth | hardest part to scale |
| Cache | keeps copies close and fast | may be out of date |
| Queue | absorbs bursts, decouples | delay, duplicates |
| Object storage | holds large files | not for queries |
| Scheduler | decides who does what when | must survive crashes |

### Step by step

1. Name the need.
2. Pick the block.
3. Say what it costs.
4. Say what happens when it fails.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Every added part can fail | Keep the design small |
| 2 | Caches need an invalidation story | Or users see old data |
| 3 | Queues need duplicate and dead-letter handling | Always mention it |

### In detail

| Need | Start with | What you must explain |
|---|---|---|
| Remember run status | Database | Which record is authoritative and what transitions are valid? |
| Run tests later | Queue and workers | What happens to a job when a worker disappears? |
| Keep a large trace | Object storage | Which path identifies it and who can read it? |
| Serve popular reads faster | Cache, a faster temporary copy | When can readers see old data? |

A **stateless** API instance does not need its own memory of an earlier request. Another instance can serve the next request by reading the same shared state. A **load balancer** routes requests among instances. Imagine losing one API instance while a developer refreshes the results page. If status lived only in that instance’s memory, the next instance cannot answer. With authoritative status in the database, any instance can.

```mermaid
flowchart TD
  U["Users"]:::sys --> CDN["CDN"]:::sys --> LB["Load balancer"]:::key --> A["Stateless app"]:::good
  A --> C["Cache"]:::key
  A --> DB[("Database")]:::sys --> R[("Read replica")]:::sys
  A --> Q["Queue"]:::key --> W["Workers"]:::good --> O[("Object storage")]:::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Load balancer.** Spreads traffic and removes unhealthy servers. Keep application servers stateless.

**Cache.** *Cache-aside:* read the cache, on a miss read the database and store. Problems: stale data (set a TTL, invalidate on write), stampede when a hot key expires (lock, or random TTL), eviction (LRU).

**Database.** Start with SQL: transactions, joins, flexible queries. Go to NoSQL for a clear access pattern at very high scale.

- **Replication:** copies for reads and failover. Lag gives old reads.
- **Partitioning (sharding):** split data by key. Choose a key that spreads load. Cross-partition queries get hard. Do it late.
- **Consistent hashing:** adding a node moves only a small share of keys.

**Queue.** Decouples, absorbs bursts, allows retry. Consumers must be idempotent. Watch the age of the oldest message.

**Object storage** for large files, with links in the database. **CDN** for content near users. **Search index** for text. **Time-series or column store** for metrics and analytics.

**Resilience.** Timeouts everywhere. Retry with exponential backoff *and jitter*, only for idempotent work, with a retry budget. A *circuit breaker* stops calling a failing dependency. A *bulkhead* separates resources so one failure does not take all. *Load shedding* rejects early. *Graceful degradation* keeps the core working.

**Rate limiting.** Token bucket allows short bursts at a steady average. A fixed window is simple but allows double at the edge. A sliding window is more exact.

**Estimates.** A day has 86,400 seconds, about 100,000. So 10 million requests a day is about 100 per second on average, and perhaps 3-5 times that at peak.

**Availability.** 99.9% allows about 43 minutes down per 30 days; 99.99% about 4.3 minutes. Dependencies in series multiply: two at 99.9% give about 99.8%.

### The building blocks, one level deeper

**Vertical or horizontal scaling?** Vertical: a bigger machine. Simple, no code change, but it has an upper limit and is one point of failure. Horizontal: more machines. Nearly unlimited, but the app must be stateless. *Do not despise vertical:* one modern database server handles many thousands of simple queries per second, which is enough for most companies.

**What does "stateless" mean?** Any server can answer any request, because nothing important lives in one server's memory. If the login session is in the memory of server 1, a user sent to server 2 is logged out. Move it to a shared store or a signed token. Then you may add, remove or lose servers freely.

**Load balancing methods:** *round robin* takes turns, and is unfair when requests differ in cost. *Least connections* sends to the least busy server. *Hash by key* always sends one user to the same server, which is good for local caches and bad when one user is huge.

**Cache, in numbers.** The database takes 20 ms, the cache 1 ms, and 90% are hits. Average: 0.9 × 1 + 0.1 × 21 = 3 ms. More important: the database gets only **10%** of the load. Now imagine the cache restarts empty: the database suddenly gets *ten times* its usual load. A cache that you cannot live without is no longer an optimization, it is a critical part. Test the cold start.

**Cache writing strategies:**

| Strategy | How | Risk |
|---|---|---|
| Cache-aside | The app deletes the entry after writing to the database | A short time with old data |
| Write-through | Write both, always | Slower writes |
| Write-back | Write to the cache, save later | Data is lost if the cache dies |

Why *delete* rather than update the entry? Two parallel writes can update the cache in the wrong order, and it stays wrong until it expires. After a delete, the next read loads the truth. A small race remains, so keep a TTL as well.

**SQL or NoSQL: decide by questions.** Do I need several rows changed together? Do I not know my future queries? Then SQL. Do I always read by one key, at a volume that one machine cannot write? Then a key-value store. "NoSQL because it scales" is a weak answer: ask what *does not fit* in SQL.

**Choosing a partition key.** For test results:

| Key | Problem |
|---|---|
| Date | All of today's writes hit one partition: a *hot* partition |
| Team | One team has 60% of the data |
| Run ID | Even spread. But "history of one test" must ask every partition |

The answer: partition by run ID, and keep a second table by test ID for the history. You pay with double writes. **The key follows the most important query.**

**When is a queue wrong?** When the user is waiting for the answer. A queue does not make work faster, it moves it out of the way. And if work arrives faster than it is done *on average*, a queue only delays the collapse: it grows forever.

**Useful numbers:**

| Action | Rough time |
|---|---|
| Read from memory | 100 ns |
| Read from SSD | 100 µs |
| Round trip inside a data center | 0.5 ms |
| Round trip between continents | 100-150 ms |

### Common mistakes

- Adding a queue or cache with no reason.
- A cache with no rule for when it goes stale.

### Say it in an interview

"I add a queue here because bursts exceed what workers can take, which means handling duplicates."

## Design 1: distributed test execution platform

**What it is.** A service that takes a test run, splits it over many machines and reports one result.

**How it works.** Accept the run, store it, put test groups on a queue, workers take them, upload results, the service combines them. The hard parts are lost workers and slow shards.

### Step by step

1. Accept and record the run.
2. Split by historical duration.
3. Queue the groups.
4. Workers lease, run and report.
5. Detect lost workers, combine results, notify.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Results are written idempotently | A retried group counts once |
| 2 | Balance by time, not by test count | Avoid one long shard |
| 3 | Separate infrastructure failures from test failures | Different owners |

### In detail

| Failure point | What the next worker sees | Check |
|---|---|---|
| Worker crashes before saving | A job with no finished result | Retry can do the work |
| Worker crashes after saving | A job whose result may already exist | Report still counts each logical test once |
| Worker A resumes after worker B finishes | A late result from an expired attempt | The authoritative result stays correct |

A **lease** is permission to work on a job for a limited time. A **heartbeat** is a periodic “still working” update that can renew it. A stale worker may continue after the lease expires. Create an explicit policy for accepting or rejecting each attempt’s final update. Test the timeline with a delayed worker so you know the policy holds under overlap.

**Clarify.** 100 teams, 2,000 pull requests per day, 5,000 browser tests in the full suite, 10 seconds on average. Goal: pull request results in 10 minutes at p95. Web only.

**Estimate.**

- Full run: 5,000 × 10 s = 50,000 s ≈ 14 machine-hours of test time.
- To finish in 8 minutes (480 s): about 104 parallel browsers per run.
- Every PR running everything: 2,000 × 14 = 28,000 browser-hours a day. Too expensive, so **test selection is a requirement, not an extra**. At 10% selected it is 2,800 browser-hours a day.
- Spread over 10 busy hours: about 280 browsers on average, and maybe 3 times that at peak: 840.

This is the point of estimating: it changed the design.

**API.** `POST /runs {commit, suite, selection}` → run id. `GET /runs/:id`. Events or webhook on completion. `POST /runs/:id/cancel`.

**Data.** `runs(id, repo, commit, state)`, `shards(id, run_id, attempt, state, worker, heartbeat)`, `results(run_id, test_id, attempt, status, ms, error_hash)`, `tests(id, name, owner, p50_ms, flake_rate)`.

**Design.**

```mermaid
flowchart TD
  CI["CI"]:::sys --> API["API"]:::sys --> S["Scheduler"]:::key --> Q["Priority queue"]:::key --> W["Autoscaled workers"]:::good
  W --> O[("Object store: traces")]:::sys
  W -->|"result events"| IN["Ingest"]:::sys --> DB[("Results DB")]:::sys
  DB --> D["Dashboard + PR comment"]:::good
  DB --> F["Flake detector"]:::bad --> S
  DB -->|"past durations"| S
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Deep dive: scheduling.** Static shards by past duration are simple, but one slow machine delays the run. A pull model, where workers take small batches, balances itself but adds queue traffic. Choose pull with batches of about 30-60 seconds, longest first. New tests use the median duration.

**Deep dive: fairness.** One team can fill the queue. Give each team a quota, share spare capacity, and order merge queue > pull request > nightly.

**Deep dive: worker failure.** Workers send heartbeats and hold a lease. A lost lease returns the batch. Store results per (run, test, attempt) for history. Apply an explicit rule to choose the authoritative result for (run, test), so overlapping attempts cannot inflate counts or override an accepted result. *Infrastructure* failures retry without marking the test flaky; keep the two categories apart.

**Failures.** Queue down: CI gets a clear infrastructure error, not a test failure. Results DB down: buffer events. Bad browser image: canary images on 5% of workers.

**Security.** Workers run code from pull requests: isolate them, no production network, short-lived credentials, one run per container.

**Measure.** p95 time to result, queue wait, infrastructure failure rate (target below 0.5%), flake rate, cost per pull request.

**Build or buy?** First compare hosted grids and CI-native sharding. Build only if scale, cost, security or integration justifies a permanent team. Saying this is a staff signal.

### Common mistakes

- No handling for a worker that dies mid test.
- Splitting by test count instead of duration.

### Say it in an interview

"The interesting parts are scheduling, lost workers, and telling a product failure from a platform failure."

## Design 2: flaky test management

**What it is.** A system that finds tests that change result on the same code, and makes someone fix them.

**How it works.** Collect every result with its commit and environment, detect flips, assign an owner, quarantine with an expiry date.

### Step by step

1. Ingest every attempt.
2. Group by test and commit.
3. Score flakiness.
4. Open a task for the owner.
5. Quarantine with expiry and verify the fix.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Keep first attempts | Retries hide the signal |
| 2 | A test needs a stable identity | Renames break history |
| 3 | Quarantine must be visible | Or coverage silently shrinks |

### In detail

| Observation | Next decision |
|---|---|
| Same commit, same environment, one fail then one pass | Mark suspected and group the evidence |
| Five unrelated tests fail on one runner in the same minute | Inspect runner health |
| Repeated noisy failure with a known owner and workaround | Time-box quarantine and continue recording results |

**Quarantine** means a test can run but its result temporarily does not block merges. A quarantined checkout test leaves a gap in your release evidence until repaired or replaced. Ask who owns that gap and when to revisit it. Repeated passes under comparable conditions are evidence of improvement. Decide how many matter using the old failure rate and the scope of the fix.

```mermaid
stateDiagram-v2
  [*] --> Healthy
  Healthy --> Suspect: mixed results on one commit
  Suspect --> Healthy: was infrastructure
  Suspect --> Quarantined: above threshold
  Quarantined --> Healthy: fixed, 200 clean runs
  Quarantined --> Deleted: deadline passed
  Deleted --> [*]
```

- **Ingest** every attempt with commit, branch, environment and machine.
- **Detect:** mixed results on one commit is strong evidence. Pass-on-retry is evidence. Failing across unrelated pull requests also is. Score over a recent window, with a minimum number of runs.
- **Separate:** if many tests fail on one machine or at one time, it is infrastructure.
- **Act:** open one ticket for the owner, quarantine above a threshold, comment on the pull request: "known flake, 4% over 7 days".
- **Release from quarantine** after, for example, 200 clean runs.
- **Prevent abuse:** a limit per team, an expiry date, critical tests cannot be quarantined without approval.
- **Risk to name:** a real race in the product may be hidden. Report quarantined failures and require a cause when closing.

### Common mistakes

- Hiding flakes without an owner or expiry.
- Losing the first-attempt result.

### Say it in an interview

"The system is only useful if it changes behaviour, so ownership and expiry matter as much as detection."

## Design 3: test data service

**What it is.** An API that gives each test its own ready data and takes it back.

**How it works.** A test asks for "a user with a paid order", gets a lease with an expiry, and releases it. Expired leases are cleaned up.

### Step by step

1. A test requests a data shape.
2. The service returns a ready record with a lease.
3. The test uses it.
4. It releases it or the lease expires.
5. The pool refills.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | One lease holder at a time | No shared mutation |
| 2 | Expiry handles crashed tests | No manual cleanup |
| 3 | Synthetic data only | No personal data |

### In detail

| Time | Lease state | Safe behavior |
|---|---|---|
| 10:00 | Test A leases user 42 | Only A may mutate it through this allocation |
| 10:30 | A's lease expires | Close or fence off A's access before reuse |
| 10:35 | Test B leases clean data | B starts with a defined state |

A **lease** is a time-limited reservation. The data service needs an atomic way to claim a user and a way to avoid stale access after expiration. Prove isolation with two concurrent lease requests and a delayed test that wakes after its lease expires. If you cannot revoke stale application access, use fresh identities or delay reuse until you can establish safety.

```mermaid
sequenceDiagram
  participant T as Test
  participant S as Data service
  participant P as Product API
  P-->>S: pool filled in advance
  T->>S: lease "premium-user", 30 min
  S-->>T: user + lease id
  T->>S: release
  Note over S: A cleaner removes expired leases after crashes
```

Needs: valid users, orders and tenants on demand, in seconds, isolated, safe.

- API: `POST /leases {template: "premium-user", ttl: "30m"}` returns data and a lease id.
- **Create through product APIs**, not direct inserts, so that business rules hold.
- Keep a **pool** of slow-to-create items ready. A lease prevents two tests using one item.
- A cleaner removes expired leases, including after crashes.
- Synthetic by default. If production data is needed, mask it before it leaves the production boundary.
- Templates are versioned and owned by product teams.

### Common mistakes

- Handing one account to two tests.
- Leases that never expire.

### Say it in an interview

"A leased pool gives fast setup and isolation; the hard part is cleanup after failures."

## Design 4: an ordinary product, notifications

**What it is.** A product design with no testing theme, to show you can design anything.

**How it works.** A request is accepted, stored, queued, sent by a worker through an email or push provider, and tracked. The hard parts are duplicates and provider failures.

### Step by step

1. Accept the request with an idempotency key.
2. Store and queue it.
3. A worker sends through the provider.
4. Record the outcome and retry with backoff.
5. Respect user preferences and limits.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Exactly once is not available | Deduplicate |
| 2 | Providers fail | Retry, then dead-letter, maybe a second provider |
| 3 | One noisy sender must not block others | Separate queues or limits |

### In detail

| Message | If delayed | Scheduling consequence |
|---|---|---|
| Sign-in code | May arrive after the user retries or the code expires | Reserve capacity for timely delivery |
| Order confirmation | May confuse a shopper who sees the order in the app | Retry within a defined window |
| Marketing update | Usually lower immediate user impact | Allow batching and slower delivery |

A **provider** sends messages through a channel such as email. **Failover** means switching to an alternative. If provider A receives a send but you lose the reply, provider B could send a duplicate. Explain which signals establish a confirmed failure, when the outcome stays unknown, and what the product prefers in that case. Test with a provider stub that records sends before delaying replies.

```mermaid
flowchart LR
  A["API + idempotency key"]:::sys --> F["Fast lane: codes"]:::bad & E["Email queue"]:::key & P["Push queue"]:::key
  F --> W["Workers: check preferences"]:::good
  E --> W
  P --> W
  W --> P1["Provider 1"]:::sys
  W -. "circuit open" .-> P2["Provider 2"]:::sys
  W -->|"gave up"| D["Dead-letter queue"]:::bad
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Requirements:** email, push, SMS; preferences; 10 million a day; no duplicates that users notice; urgent codes within seconds.

API → validate and store with an idempotency key → separate queue per channel and priority → workers → providers. Status webhooks update state. Codes use their own fast lane, so that a marketing campaign cannot delay them. Retry with backoff, use a second provider behind a circuit breaker, then a dead-letter queue. Quiet hours and preferences are checked at *send* time, not only at request time.

Exactly-once delivery to an external provider is not achievable in general. Aim for at-least-once with deduplication, and pass an idempotency key if the provider supports one.

As an SDET, finish with **testability**: fake providers with failure injection, a trace id from request to delivery, replay, and synthetic notifications in production.

### Common mistakes

- Sending twice after a retry.
- Ignoring user preferences and provider limits.

### Say it in an interview

"I would separate accepting from sending, so a slow provider never slows the caller."

## In depth: the first ten minutes, as a transcript

**Turn an answer into a design decision.** 5,000 tests × 10 seconds gives 50,000 browser-seconds. Divide by 3,600 for about 14 browser-hours of work per full suite.

**Browser-hours** measure total work. **Wall time** measures how long the developer waits. Roughly 100 parallel slots can finish that work in about eight and a third minutes in an ideal model. Start with these assumptions, then ask about busy-hour requests, setup time, and selection safety. Estimate to choose which design question to solve first.

**Interviewer:** Design a system to run our tests.

**You:** "Before I draw: who uses it, and what hurts today? Is it slow, unreliable or expensive?"
**Interviewer:** Slow. Developers wait 40 minutes.
**You:** "So the goal is time to a trusted result. How many pull requests a day, and how large is the suite?"
**Interviewer:** 2,000 pull requests, 5,000 browser tests.
**You:** "Ten seconds each? Then one full run is about 14 hours of browser time, and all pull requests together 28,000 hours a day. I don't think we should pay for that. So part of the answer must be *running fewer tests*, not only running them faster. Is it acceptable that a rare failure appears after the merge?"
**Interviewer:** If it's rare, and found quickly.
**You:** "Good. Then my scope: choose the affected tests, distribute them, and report within 10 minutes at p95. I leave out mobile and the test authoring tools. Does this fit what you wanted to see?"

What this shows: you found the real problem, used a number to change the direction, got a decision on a trade-off, and set limits. Nothing has been drawn yet, and you are already ahead of most candidates.

## In depth: one deep dive, fully argued

| Two workers and four jobs | Slowest worker can affect |
|---|---|
| Fixed pair of jobs per worker | Both jobs assigned to that worker |
| Pull next job when idle | Only the jobs that worker manages to claim |
| Very tiny batches | Many more claims and possibly repeated setup |

A **batch** is a group of tests claimed together. Make batches small enough that a failed worker wastes little work and large enough to amortize setup and scheduling. Estimate overhead per batch, then compare the resulting p95 completion time under uneven job durations. State when a fixed assignment would be cheaper and sufficient.

**Problem: how does a worker get its next tests?**

| | A: fixed shards | B: workers pull small batches |
|---|---|---|
| How | Split into 100 equal parts at the start | Queue of 40-second batches, longest first |
| Slow machine | The entire run waits for it | It simply takes fewer batches |
| Worker dies | A full shard is repeated: 8 minutes | One batch is repeated: 40 seconds |
| Overhead | None | One queue call per batch |
| Shared setup | Easy | Must be repeated or kept per worker |

**Numbers:** if one machine runs at half speed, A needs 16 minutes instead of 8. With B, the loss is at most about one batch.

**Choice:** "B, because our target is p95, and slow machines are what makes p95 bad. The cost is more messages, about 1,250 per full run, which is nothing for a queue. I'd switch to A if tests needed an expensive setup per group, such as a two-minute database import."

**Batch size, argued:** 5 seconds would mean too much overhead for starting. 5 minutes brings back the problem of A. 30-60 seconds is a reasonable start, and then I would measure.

## Under fire: follow-ups with spoken answers

**"What is the weakest part of your design?"**
"Test selection. If it's wrong, we tell developers 'green' when it isn't. Everything else fails loudly, this fails silently. So I run the full suite on main, measure the misses, and always include a small set of critical tests, whatever the selection says."

**"Your traffic grows ten times. What breaks first?"**
"Let me go through it. The API is stateless, so I add instances. The queue is fine. Workers scale, but the *environment under test* doesn't: ten times more browsers hit the same staging system. That breaks first, and it isn't even in my diagram. Then the results database: at ten times the volume I'd partition by date for cleanup, and move the analytics to a column store."

**"The database is down. What does a developer see?"**
"Tests continue, because workers get their work from the queue. Results are kept in a durable stream and written later. The pull request shows 'results delayed', not 'failed'. That difference matters: if infrastructure problems look like test failures, people learn to ignore failures."

**"Why not simply use an existing product?"**
"That should be the first choice. I'd compare a hosted service with our volume, our security rules and the salary of about two engineers who'd have to run this. I would build only the parts that are specific to us, probably selection and flake handling, and buy the machines and browsers."

**"How would you deliver this? You have three engineers."**
"In slices that are each useful. First: balanced sharding on the existing CI, two weeks, gives perhaps half of the benefit. Second: a results store, because I need the data to choose tests and detect flakes. Third: test selection, in shadow mode at first: it only predicts, and we compare with the full run. Own workers come last, and only if the numbers still justify it."

**"I don't agree with your choice of SQL here."**
Do not defend by reflex, and do not give in at once. "What worries you, write volume or flexible fields? If it's volume: we have about 10 million results a day, that's 120 per second on average and maybe 1,000 at peak, which one server can handle. If I'm wrong about the peak by ten times, I'd change my mind."

### Weak and strong, side by side

| Moment | Sounds junior | Sounds staff |
|---|---|---|
| Start | "I'd use Kafka, Redis and Kubernetes" | "What decision does this system support, and for whom?" |
| Numbers | "It must be scalable" | "About 1,000 writes per second at peak, so one database is enough" |
| End | "I think that's it" | "The biggest risk is X. With more time, I'd first test Y." |

## Other prompts to practice

URL shortener, rate limiter, CI system, device farm, visual regression service, log search, feature flag service, load testing platform.

## What moves the grade to staff

- You narrow the problem and question its value.
- Numbers drive decisions.
- You propose a small first version and a path to grow.
- You cover migration, ownership, cost and adoption.
- You point out the weakness of your own design first.

## Common mistakes

Drawing before asking. Naming products instead of needs. Microservices for a tiny load. No failure discussion. Going silent. Ignoring hints: they usually show where the points are.

## Check yourself

1. Redo the estimate with 1,000 pull requests and 20-second tests.
2. Why keep infrastructure failures apart from flaky tests?
3. Give one trade-off for design 1 with the formula above.
