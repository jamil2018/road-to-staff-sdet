# Deep dive 9. System designs, worked to the end

> [!TIP]
> **Remember:** requirements choose the design. If two different sets of requirements lead you to the same drawing, you skipped the thinking.

Draw each one yourself first. Then compare decisions.

## How to study this chapter

Read chapter 11 first. Before each design, try it on paper for ten minutes, using the same order: requirements, numbers, drawing, deep dive, failures.

## Start with five devices and six jobs

| Time | Running | Waiting |
|---|---|---|
| 09:00 | Five devices each run one job | One job is queued |
| 09:04 | One job finishes and releases a device | The waiting job takes that device |
| 09:05 | The device disconnects | The job needs a new device or a clear failure |

A **device farm** is a shared pool of phones or emulators. A **scheduler** decides which job gets which resource. A **lease** is a time-limited reservation, such as reserving a phone for five minutes and renewing while it works. A stale worker might still think it owns a device after the lease expires. The system that grants access needs a way to reject that stale owner.

If a job needs a specific phone model, six available devices can still be insufficient. Ask about demand and capacity per model, then explain how you would help teams see that distinction in their queue times.

## Design A: device farm for 50 mobile teams

<!-- sim: device-lease -->

| Device type | Jobs waiting | What an aggregate count would miss |
|---|---|---|
| iOS model X | 10 | Needs capacity of this device type |
| Android model Y | 0 | Idle capacity cannot satisfy iOS jobs |

**Capacity by pool** means count demand and usable slots separately for compatible devices. Convert device-minutes into concurrent demand, then account for offline devices, reset time, and peak arrivals. Test a disconnect after job assignment and confirm the result, device state, and later owner's access are all consistent.

**Clarify.** Real devices or emulators? Which platforms? Who may use it, by hand or only in CI? Existing vendor?

Assume: 50 teams, 3,000 jobs a day, 6 minutes each, iOS and Android, results within 15 minutes, 200 real devices are thinkable.

**Estimate.** 3,000 × 6 = 18,000 device-minutes a day. If 80% fall in 8 hours: 14,400 / 480 = 30 devices busy on average. Peak three times: 90. With 70% usable (charging, broken, updating): about **130 devices**. And the peak per *model* matters, not the total: if 40% ask for one phone, you need 50 of that model.

**First decision: build or buy?** Price a vendor for 18,000 minutes a day. Compare it with devices, a room, network, replacement of about a third each year, and 2-3 engineers. Building is justified by secret hardware, special peripherals, data rules or a very large volume. *Continue only because the interviewer asks.*

```mermaid
flowchart TD
  CI["CI or person"]:::sys --> API["API: job + device needs"]:::sys --> S["Scheduler: match, quota, priority"]:::key
  S --> DB[("Devices: state, lease, health")]:::sys
  S --> H1["Host 1: agent"]:::good & H2["Host 2: agent"]:::good
  H1 --> D1["10 phones"]:::good
  H2 --> D2["10 phones"]:::good
  H1 --> O[("Object storage: video, logs")]:::sys
  HC["Health checker"]:::bad --> DB
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Deep dive: device state**

```mermaid
stateDiagram-v2
  [*] --> Free
  Free --> Leased: job assigned
  Leased --> Cleaning: finished or lease expired
  Cleaning --> Free: check passed
  Cleaning --> Sick: check failed
  Sick --> Cleaning: automatic repair, up to 3 times
  Sick --> Broken: a person is needed
  Broken --> Cleaning: repaired
```

**Cleaning is the heart of the product.** Remove apps and data, reset language, time and network, check battery and temperature, close dialogs. If it fails, the *next* team gets a mysterious failure. This is why "device health" must be separated from "test failed" in the results.

**Matching:** jobs say "Android 14 or newer, at least 6 GB", not a model, unless needed. Flexible requests give shorter waits. Show teams what their strict request costs in waiting time.

**Failure:** a host dies and 10 phones vanish. Leases expire, jobs run elsewhere, one alarm for the host, not ten.

**Security:** apps before release are secret. Wipe between teams, no shared accounts, limited network.

**Weakness I would name:** iOS. It needs Macs, signing and more manual care. I'd plan it as a second phase, with a vendor until then.

### Common mistakes

- Sizing by the total and not by device model.
- Returning a device to the pool without cleaning and checking it.

Then they usually push:

- **"A job hangs."** A lease with a heartbeat and a hard time limit, then reset the device before anyone else gets it.

## Design B: feature flag service

**The basics.** A **feature flag** is a switch read at run time. The service stores rules; applications fetch them, keep a local copy and decide in memory, so it keeps working if the service is down.

### Step by step

1. Store rules.
2. Serve them to SDKs.
3. Evaluate locally.
4. Stream changes.
5. Audit.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Define the default when unreachable | Safety |
| 2 | Test both flag states | Combinations explode |

### In detail

| Action | Where it happens |
|---|---|
| Editor publishes rule version 17 | Control side saves the change and audits it |
| Application receives it | SDK saves validated rules locally |
| One request needs a flag decision | Application uses the local rules |
| Control side becomes unreachable | SDK follows the last-known-good or startup-default policy |

A **feature flag** changes behavior without a new deploy. **Local evaluation** means user requests do not need a live control-service call. Define how quickly versions should arrive, what happens on first startup with no copy, and which defaults are safe. Test both a stale-version outage and recovery to a newer version.

**Requirements.** 500 services, 10,000 flags, 200,000 evaluations per second, changes live within 10 seconds, and **a failure of this service must never take the products down.**

The last sentence decides the design: evaluation must be **local**.

```mermaid
flowchart TD
  UI["Admin UI"]:::sys --> API["API + approval"]:::sys --> DB[("Rules + audit log")]:::sys
  DB --> R["Relay: streams changes"]:::key --> SDK["SDK in each service: rules in memory"]:::good
  SDK --> E["Evaluate in microseconds, no network"]:::good
  CDN[("Snapshot in object storage")]:::sys -.->|"start-up, or relay down"| SDK
  SDK -.->|"nothing available"| DEF["Default in code"]:::bad
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**The estimate drops the problem:** 200,000 evaluations per second look scary, but they never leave the process. The service only handles changes: some hundred a day, sent to a few thousand connections.

**Deep dive: stable percentages.** 10% of users: `hash(flagKey + userId) % 100 < 10`.

- With the user id, the same person always gets the same answer.
- With the flag key, not always the *same* 10% of people suffer from all experiments.
- Going from 10% to 20% keeps the first 10%.

**Inconsistency to accept:** for up to 10 seconds, services can disagree. If a checkout spans three services, evaluate once at the edge and pass the result along.

**Testability:** tests set flags per request or context, never globally. Otherwise parallel tests disturb each other. CI runs with "production flags" and with "all planned flags on".

**The human side:** flags become debt. Owner and expiry are required; old flags open a ticket, later a pull request that removes them.

**Property tests:** same input, same answer; growing percentage never removes a user; distribution within 1% over a million ids; all SDK languages give the *same result* for a shared set of examples.

### Common mistakes

- Calling the flag service on every request.
- A default that turns the risky feature on.

### Say it in an interview

"The application must keep working when the flag service is down."

Then they usually push:

- **"How do you turn something off fast?"** A kill switch flag with a tested off path, and a known time for the change to arrive everywhere.

## Design C: preview environments per pull request

**The basics.** Each pull request gets its own running copy of the system at its own address, and it is deleted afterwards.

### Step by step

1. Trigger.
2. Provision.
3. Seed.
4. Publish address.
5. Destroy.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Stale work must not overwrite newer | Use generations |

### In detail

| Request in preview PR 42 | Route |
|---|---|
| Frontend with no change | Shared frontend |
| Checkout code modified by the PR | PR 42 checkout service |
| Checkout's downstream state | Test data scoped to the preview |

A **preview environment** runs branch changes for review. Sharing unchanged services saves resources but introduces isolation requirements. Trace one request through the router and downstream calls. Verify preview identity is preserved and controlled, the shared system does not read preview-only data without authorization, and expired preview resources are cleaned up.

**Requirements.** 300 pull requests a day, 40 services, ready in 5 minutes, automatic cleanup, cost limit.

**Naive cost:** 300 × 40 = 12,000 service instances. Alive for 8 hours each: impossible. So the central decision is **share what did not change**.

```mermaid
flowchart TD
  T["Test: header preview = pr-42"]:::sys --> G["Gateway"]:::key --> W["web: shared"]:::sys
  W -->|"passes header on"| C["cart: PR-42 version"]:::good
  C -->|"passes header on"| P["pricing: shared"]:::sys
  C --> DB[("Own small schema")]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Option | Isolation | Cost | Condition |
|---|---|---|---|
| Everything per PR | Complete | Extreme | Few services |
| Changed services + routing | Good for stateless | Low | *Every* service passes the header on |
| Shared staging | None | Lowest | People wait for each other |

**Hard parts:** (1) *Queues:* put the header into message attributes; the PR's consumer takes only its own messages. (2) *Databases:* own schema with small seed data for the changed service. (3) *Migrations:* run on that schema. (4) *Baseline health:* if shared services are broken, all previews are. So the baseline gets an SLO and automatic rollback.

**Cleanup:** on close, on expiry after 24 hours, and a daily comparison of what exists with what should. Never rely on one of them.

**Rollout:** measure how many bugs are found late today; start with the 5 services that change most; expand if it pays.

### Common mistakes

- Production data in previews.
- One service that drops the routing header, so requests silently reach the shared copy.

### Say it in an interview

"Cleanup is the hard part, so every environment has an owner and an expiry."

Then they usually push:

- **"How do you know routing works?"** A test that sends a request through every service and asserts which copy answered.

## Design D: load testing platform

**The basics.** A controller tells many load generators what to send, collects their measurements and stops the test if limits are broken.

### Step by step

1. Define scenario.
2. Start generators.
3. Ramp.
4. Aggregate.
5. Stop on limits.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Merge histograms, not percentiles | Correct numbers |
| 2 | A kill switch is required | Safety |

### In detail

| Metric | What it tells you |
|---|---|
| Planned requests per second | The configured experiment |
| Actual arrivals sent | Whether generators kept up |
| Errors by generator and target | Whether the test tooling or the service failed |

A **generator** sends the requests. A **histogram** counts measurements in buckets. Merge compatible buckets across workers before deriving percentiles. Averaging their p95 values does not give the p95 for all requests. Allow termination when the approved target or load limits fail, and test that stop behavior with a small safe run.

**Requirements.** 60 teams, up to 100,000 requests per second, targets in staging and, with approval, production.

- **Controller** divides the load between generators, starts them at the same moment and gathers results.
- **Generators** use the open model. Each one reports its own CPU: a busy generator produces false latencies.
- **Results:** each sends *histograms*, which can be added. Averages and percentiles cannot.
- **Safety is the deep dive:** allow-listed targets, limit per target, approval for production, automatic stop when the target's error rate passes a limit, a large stop button, marked traffic that analytics and billing ignore.
- **Learning:** store each run with version and configuration, so that results are comparable. Repeat a baseline to know the normal variation: a 5% change is meaningless if two identical runs differ by 8%.

### Common mistakes

- Trusting results from a generator at full CPU.
- No allow-list, so a typo loads someone else's system.

### Say it in an interview

"The platform must never be able to target production by accident."

Then they usually push:

- **"The controller dies mid-run."** Generators stop by themselves when they lose it. The safe state is no load.

## Switching the requirement

**What it is.** The interviewer changes one requirement to see whether you can change the design and name what it costs.

### Step by step

1. Repeat the new requirement.
2. Say which parts it breaks.
3. Offer options.
4. State the new cost.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Change calmly | Designs follow requirements |

### In detail

Train this: change one requirement and say what changes in the design.

| Change | Consequence |
|---|---|
| Test platform: 10 teams, not 100 | No own platform. CI with shards and a results table |
| Runs *untrusted* code | Micro-VMs, no shared nodes, no network by default |
| Results must be kept for 7 years | Immutable storage, retention rules, access log |
| Flag changes within 1 second | Persistent connections instead of polling, and more relays |
| Company with no Kubernetes | Managed containers or VMs. Do not introduce Kubernetes just for tests |

### Common mistakes

- Defending the old design.
- Adding a component without saying what it replaces or costs.

### Say it in an interview

"That changes the consistency need, so this cache no longer works as drawn."

## Ladders

### Ladder: queue between services

- **L1.** The producer does not wait for the consumer.
- **L2. The cost?** Delay, duplicates, harder debugging, and the user does not get an immediate result.
- **L3. The queue grows without end.** Consumers are too slow or broken. Scale, shed old work, or slow the producer. A queue handles *bursts*; it does not fix permanent overload.
- **L4. Is the work still worth doing?** Pull request results after a newer push are worthless: cancel them. The cheapest work is that which you drop.

### Ladder: "Make it highly available"

- **L1.** Several instances in several zones.
- **L2. Of which part?** Find single points: database, queue, configuration, *the deployment itself*.
- **L3. Which target?** Ask what one hour of failure costs. An internal test platform may need 99.5%, not 99.99%.
- **L4. What do users do meanwhile?** Design the degraded mode: when the results database is down, CI still runs and uploads later; when selection is down, run everything. Then availability of the parts matters less.

### Ladder: SQL or NoSQL for test results?

- **L1.** SQL: relations, and questions we do not know yet.
- **L2. 500 million rows a month?** Partition by month, drop old partitions, keep daily summaries.
- **L3. The dashboards become slow.** Move analysis to a column store, fed by events. Keep SQL for live runs.
- **L4. Do we need the raw data?** For 30 days, for investigation. Afterwards summaries. It is a product decision with a cost, so ask the users.

## The basics behind this chapter: numbers without fear

Estimates are the part where many people get stuck. Four steps are enough:

1. **Per day → per second:** divide by 100,000. (86,400 is close enough.)
2. **Peak:** times 3 to 5. If everything happens in 8 hours, times 3 already.
3. **Storage:** number × size × days kept.
4. **Sentence:** "So this means that…" Without it the calculation was useless.

**Worked example: results of a test platform.** 2,000 pull requests, 500 tests each: 1 million results a day.

- Per second: 1,000,000 / 100,000 = 10, at peak 50. *So one normal database is enough. No Kafka needed for this.*
- Size: 500 bytes each, so 0.5 GB a day, about 180 GB a year. *So one machine is enough here too.*
- Traces: 2% fail, 5 MB each: 20,000 × 5 MB = 100 GB **a day**. *So the traces are the real storage problem: object storage, delete after 14 days: 1.4 TB.*

The calculation took a minute, and it told you where *not* to spend design time. That is its purpose.

**Useful sizes:** a UUID as text 36 bytes, a small JSON record 0.5-1 KB, a screenshot 100-500 KB, a trace 1-20 MB, a minute of video 5-20 MB.

## In depth: walking through a failure

| Event | Durable outcome you need |
|---|---|
| A device is reserved immediately before scheduler crash | Reservation survives or expires |
| Host is already running a valid job | It can continue under the defined lease rules |
| Scheduler returns and sees an expired reservation | It reconciles ownership before giving the device away |

**Reconciliation** compares intended state with what actually exists and repairs gaps. State what's durable before the crash, what keeps running, and what a new scheduler reads first. Then inject the crash at more than one point, especially between writing a lease and notifying a worker.

Interviewers like: "The scheduler crashes. What happens?" Answer with a fixed scheme: **what stops, what continues, what do users see, how does it recover, can something be done twice?**

For design A (device farm), scheduler down:

| Question | Answer |
|---|---|
| What stops? | New jobs do not get a device |
| What continues? | Running jobs, because the host agents work alone |
| What do users see? | "Waiting", and after 2 minutes a note that the service has a problem. Not "failed" |
| How does it recover? | Kubernetes restarts it. It reads the state from the database, nothing is only in memory |
| Twice? | It crashed after assigning, before confirming? The lease in the database decides: only one can hold it |
| Two schedulers at once? | Allowed, because assigning is a conditional update: `SET lease = ... WHERE state = 'free'` |

Train this scheme for *each* box in your drawing. With practice it takes 30 seconds per box, and makes you sound like someone who has been on call.

## Under fire: follow-ups with spoken answers

**"That's over-engineered."**
"Could be. Which part can we leave out? If we have only 10 teams, I'd drop the own scheduler and use what the CI brings along. I'd keep the separation between device failure and test failure, because without that nobody trusts the results, at any size."

**"That's too simple. It won't scale."**
"Up to what size? With my numbers, 50 writes per second at peak, one database has a lot of reserve. The first limit I see would be at about [ten to a hundred times that]. I'd prepare one thing for it now: a time column for partitioning, because it's hard to add later. The rest I'd build when it's needed."

**"Draw me the data flow for a single job, with times."**
"Push at 0 s. Job in the queue at 2 s. Assigned at 5 s, if a device is free. Cleaning was done before, so installing takes 20 s. The test runs for 6 minutes. Upload 15 s, in parallel to releasing the device. Comment on the pull request at about 7 minutes. The largest part that I can influence is the waiting for a device, so that's what I'd measure first."

**"How do you migrate 50 teams to it?"**
"Not all at once. Two teams with real pain first. The old way stays available. I provide a change of one line in the pipeline, not a new way of writing tests. When both are satisfied, five more. At some point the old way gets an end date, announced with a quarter's notice. The last three teams will have special cases, and I plan time for that."

**"What would you do differently with unlimited money?"**
A question about priorities. "Not more devices. I'd put it into making tests need fewer real devices. And into iOS automation, my weakest point." If you say "everything bigger", you have missed the chance.

## Prove it to yourself

1. Draw design B from memory, and say what happens when each box fails.
2. Take design A and halve the budget. What goes first?
3. Mock C with prompt 4 or 5. Ask the agent to change one requirement halfway.
