# Deep dive 7. Delivery, containers and Kubernetes

> [!TIP]
> **Remember:** delivery is about making changes small, visible and easy to undo. Tools come second.

## How to study this chapter

Read chapters 8 and 9 first. Here the same ideas get numbers and failure cases.

## Start with two versions running side by side

| Rollout step | Old app | New app | Database requirement |
|---|---|---|---|
| Before deploy | Reads old field | Absent | Old field exists |
| During rollout | Still reads old field | Can work with both schemas during transition | Both fields exist |
| After cutover and rollback window | Retired | Reads new field | Old field can be removed once usage stops |

A **rolling update** replaces instances in batches. For part of the deployment, old and new code run together. A **schema** describes the database’s fields and rules. **Expand and contract** means add a compatible shape first, migrate data and readers, then remove the old shape when safe.

Test a mixed-version environment. Read data written by the old app from the new app, and check the reverse if rollback needs it. During data migration, prove recent writes are accounted for. Use the result to decide when cleanup can proceed.

## Batch size: the idea behind CI/CD

**What it is.** **Batch size** is how much change travels together.

**How it works.** A release with 1 change that fails has 1 suspect. With 50 changes it has 50, and they can interact.

### Step by step

1. Split the change.
2. Merge behind a flag.
3. Release often.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Small batches find causes faster | Fewer suspects |

### In detail

If each change has a 2% chance to cause trouble, a release with 50 changes is clean with 0.98⁵⁰ ≈ 36%. And when it fails, there are 50 suspects. With one change per release there is one suspect.

That is why frequent releases can be *safer*, and it is the answer to "won't daily releases reduce quality?"

### Picture it

Carrying shopping: drop one bag and you know which broke. Tip over a full trolley and you search everything.

### Common mistakes

- Long-lived branches that turn daily commits back into a big batch.

### Say it in an interview

"If one of one change broke it, there is nothing to search."

## What a gate costs

**What it is.** Each blocking check adds waiting time and may block good changes by mistake (a false alarm). Compare that with what it catches.

### A worked example

A 12-minute gate on 40 changes a day is 8 hours of waiting daily. If it wrongly fails 5%, that is two reruns a day. What did it catch last month? Put the three numbers side by side.

### Step by step

1. Measure its time.
2. Measure false alarms.
3. List what it caught.
4. Keep, move or remove.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A gate with many false alarms gets bypassed | Fix it |

### In detail

A gate has two kinds of mistakes: it lets a bug through, or it stops a good change.

Example: a gate stops 2% of the good changes by mistake. At 200 merges a day, 4 people lose about 30 minutes: 2 hours a day, some 500 hours a year. If it finds one serious bug a year, is it worth it? Perhaps. But now it is a *calculation*, and it can be compared with running the same test after the merge.

```mermaid
flowchart LR
  T["A check"]:::sys --> A{"Finds real bugs?"}:::key
  A -->|no| D["Delete"]:::bad
  A -->|yes| B{"Fast and reliable?"}:::key
  B -->|yes| G["Block the merge"]:::good
  B -->|no| C{"Damage easy to undo?"}:::key
  C -->|yes| P["Run after merge, alert the owner"]:::good
  C -->|no| F["Block the deploy, and make it faster"]:::key
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

### Common mistakes

- Adding a check after each incident and never removing one.
- Counting runtime and ignoring the reruns and lost attention.

### Say it in an interview

"I would show minutes added against defects stopped."

## Canary analysis that is honest

**What it is.** Comparing a small group on the new version with a group on the old, at the same time.

### A worked example

Old version: 100 errors in 100,000. Canary: 2 errors in 1,000. The rate is double, yet with so few requests it could easily be chance. Wait for more traffic or accept the uncertainty aloud.

### Step by step

1. Set measures and limits.
2. Run a control beside it.
3. Wait for enough requests.
4. Decide automatically where possible.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Compare with a control, not with yesterday | Traffic changes |

### In detail

- **Compare like with like.** A new instance has a cold cache. Start a *baseline* of the same size with the old version at the same time, and compare those two.
- **Do you have enough traffic?** Normal error rate 0.1%, canary gets 1,000 requests: you expect 1 error. Seeing 3 says little. To notice a change from 0.1% to 0.2% reliably takes about 23,000 requests per group. With little traffic, use a longer canary, or a larger share.
- **Look at business signals too.** A broken "Buy" button gives no errors, just fewer orders.
- **What a canary cannot find:** problems at full load, slow leaks, rare customers, damage already written to the data.

### Common mistakes

- Calling it healthy because nothing alarmed during five quiet minutes.
- Choosing the limits after seeing the numbers.

### Say it in an interview

"With 100 requests I cannot see a change from 0.1% to 0.2% errors."

## Database changes during a rolling update

**What it is.** Old and new code run together, so the schema must serve both.

**How it works.** **Expand** (add), move data and code, then **contract** (remove), in separate releases.

### Step by step

1. Add.
2. Write both.
3. Backfill.
4. Switch reads.
5. Remove later.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Each release works with the previous schema | Rollback stays possible |

### In detail

Old and new code run at the same time. Renaming `name` to `full_name`:

| Release | Database | Code | Can go back? |
|---|---|---|---|
| 1 | Add `full_name`, nullable | Writes both, reads `name` | yes |
| - | Backfill in batches | | yes |
| 2 | | Reads `full_name`, writes both | yes |
| 3 | | Uses only `full_name` | yes, to release 2 if it can handle rows with an old `name` |
| 4 | Drop `name` | | no: the point of no return |

**Test in CI:** apply the new migration, then run the *previous* version's tests against it. A simple check that catches most of these outages.

### Picture it

Replacing a bridge while cars use it: build the new lane, move traffic over, and only then remove the old one.

### Common mistakes

- Adding a required column with no default, which breaks the old version's inserts.
- Dropping the old column in the same release that stops using it.

### In testing work

Run the previous version's tests against the new schema in CI.

### Say it in an interview

"A rename is several releases, not one."

## What a container really is

**What it is.** An ordinary Linux process with a limited view and limited resources.

**How it works.** **Namespaces** limit what it sees (processes, network, files). **cgroups** limit what it uses (CPU, memory).

### Picture it

A flat in a building: its own door and rooms (namespaces), a metered supply of power (cgroups), the same foundations as the neighbours (kernel).

### Step by step

1. The runtime creates namespaces.
2. Sets cgroup limits.
3. Starts your process.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | It shares the host kernel | Not a VM boundary |

### In detail

```mermaid
flowchart LR
  P["Normal Linux process"]:::sys --> N["Namespaces<br/>what it can SEE"]:::key --> C["Cgroups<br/>what it can USE"]:::key --> F["Layered filesystem<br/>what it has"]:::key --> S["Fewer capabilities, seccomp<br/>what it may DO"]:::bad --> R["A container"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Consequences:

- The kernel is shared: a kernel hole affects all containers. For untrusted code use stronger isolation (gVisor, micro-VMs, separate machines).
- `--privileged`, or mounting the Docker socket, practically gives away the host. "Docker in Docker" in CI has exactly this risk.
- The first process (**PID 1**) must react to SIGTERM and collect finished children. A shell as PID 1 often does neither. Use the exec form, or an init such as `tini`.

### Common mistakes

- Treating it as a security wall for untrusted code.
- Writing data inside it and expecting it to survive.

### In testing work

"Works on my machine" with containers often means different limits, architecture or environment variables. Compare those three first.

### Say it in an interview

"It is a process with a restricted view."

## CPU throttling: the silent cause of flakes

**What it is.** A CPU limit gives a process a time budget per short period.

**How it works.** When the budget is used up, it is paused until the next period. Tests see random slowness although the machine looks idle.

### A worked example

A limit of 1 CPU gives 100 ms of work per 100 ms period. A browser needing 4 cores for 50 ms (200 ms of work) is stopped halfway and continues in the next period, so the step takes about twice as long.

### Step by step

1. Read throttling counters.
2. Compare with slow tests.
3. Raise the limit or lower workers.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Average CPU can look low | Bursts are cut |

### In detail

A limit of 1 CPU means 100 ms of CPU time in each 100 ms period, for all threads *together*. A browser with 8 busy threads uses this in 12.5 ms and then stands still for 87.5 ms.

The average looks fine and the test times out. Check `nr_throttled` in the cgroup's `cpu.stat`, or the container throttling metric. Then raise or remove the CPU limit, or run fewer browsers. Memory limits must stay.

### Common mistakes

- Raising test timeouts when the machine is being paused.
- Running as many browsers as the host has cores, while the container may use two.

### Say it in an interview

"I check throttled time before blaming the test."

## The life and death of a pod

**What it is.** Pods are created, become ready, receive traffic and are asked to stop.

**How it works.** On shutdown, a pod gets SIGTERM and a grace period. It should stop taking new work and finish what it has.

### Picture it

A shop closing: lock the door to new customers, serve those inside, then turn off the lights.

### Step by step

1. Start.
2. Pass readiness.
3. Serve.
4. Receive SIGTERM.
5. Drain and exit.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Handle SIGTERM | Or requests are cut |

### In detail

| Signal | Decision |
|---|---|
| Startup still in progress | Allow the process time to initialize |
| Not ready | Keep the instance out of normal service traffic |
| Process cannot recover | Restart according to the policy |
| Pod terminating | Drain and finish shutdown within the allowed time |

A **probe** is a periodic check. Readiness answers whether an instance can serve traffic; liveness helps decide whether to restart it. A database outage can leave an app unable to serve while the app process itself is healthy. Test these checks with a delayed startup and a failed dependency so you can see which policy fires.

```mermaid
sequenceDiagram
  participant K as Kubernetes
  participant P as Pod
  participant S as Service endpoints
  K->>P: start
  K->>P: startup probe, then readiness
  P-->>K: ready
  K->>S: add pod
  Note over K,P: later: delete
  par at the same time
    K->>S: remove pod
  and
    K->>P: SIGTERM
  end
  Note over P: keep serving a few seconds, finish requests, exit
  K->>P: SIGKILL after the grace period (default 30 s)
```

Removing endpoints and SIGTERM happen in parallel. If the app stops at once, some requests still arrive and fail: errors during *every* deployment. A short `preStop` wait plus graceful shutdown fixes it.

**Test:** send constant traffic during a rollout and require zero errors. Few teams have this test. Suggest it.

### Common mistakes

- A liveness check that calls the database, so a database problem restarts every pod.
- A shell as the first process, so SIGTERM never reaches the app.

### Say it in an interview

"I test a rollout under load and count failed requests."

## Debugging, worked

**What it is.** A method: look at state, then events, then logs, then get inside.

### A worked example

```bash
kubectl describe pod shop-7c9   # Last State: Terminated, Reason: OOMKilled
kubectl logs shop-7c9 --previous
```

### Step by step

1. Describe.
2. Events.
3. Logs, including the previous container.
4. Exec or debug container.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Read before restarting | Restart destroys evidence |

### In detail

| Observable symptom | Evidence to collect first |
|---|---|
| Container never launched | Recent scheduling and image-pull events |
| Container starts then exits | Exit reason and logs from the previous instance |
| Healthy container never gets requests | Readiness and service routing evidence |

Start diagnosis from the lifecycle step where things first diverge. A **previous log** is output from the last container execution, which can explain why a replacement started. Record timestamps and compare with the deployment. Then reproduce the smallest responsible change rather than restarting all services at once.

"Our service restarts every few minutes since yesterday."

1. `kubectl get pods`: restart count 14, on all pods. So not one bad node.
2. `describe`: last state *terminated*, exit code 137, reason **OOMKilled**? No: the reason is "Error", and the events say **liveness probe failed: timeout**.
3. So Kubernetes killed it, not the memory limit. (Both can give 137. This is why you read the reason.)
4. What does the liveness probe do? It calls `/health`, which queries the database.
5. The database has been slow since yesterday: a new report runs each few minutes.
6. **Relieve:** pause the report. **Fix:** liveness checks only the process itself. **Prevent:** a policy check in CI that flags dependency calls in liveness probes, and an alert on restarts.

### Common mistakes

- Deleting the pod first and losing the evidence.
- Reading the exit code and not the reason: 137 has more than one cause.

### Say it in an interview

"The previous container's log usually explains a crash loop."

## Supply chain

**What it is.** Everything your build takes from others: packages, images, actions.

### A worked example

```yaml
uses: actions/checkout@<full commit hash>   # cannot be moved, unlike a tag
```

### Step by step

1. Inventory dependencies.
2. Pin.
3. Scan.
4. Sign and verify artifacts.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | New versions can be hostile | Update deliberately |

### In detail

```mermaid
flowchart LR
  D["Dependency"]:::bad --> B["Build"]:::key --> R["Registry"]:::sys --> P["Production"]:::good
  D -.- d1["lock file, review, scan, wait before new versions"]:::sys
  B -.- b1["isolated, short-lived credentials, pinned actions"]:::sys
  R -.- r1["sign, SBOM, provenance"]:::sys
  P -.- p1["admit only signed images"]:::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

A test pipeline is an attractive target: it runs new code, has credentials and is watched less than production. A tag such as `@v4` can be moved to other code; a full commit hash cannot.

### Picture it

A kitchen that writes down the supplier and batch of each ingredient can tell what is affected when one is recalled.

### Common mistakes

- `npm install` in CI instead of `npm ci`, so versions can drift from the lock file.
- Long-lived secrets available to pull requests from forks.

### Say it in an interview

"I want to know exactly what went into a build."

## Ladders

### Ladder: fast pipelines

- **L1. The pipeline takes 40 minutes. What do you do?** Measure each step first.
- **L2. Then?** Critical path: only steps *on the longest chain* matter. Speeding up a parallel step that ends earlier changes nothing.
- **L3. Next limit?** Queue time for runners. The build takes 12 minutes, but people wait 25. Look at the time from push to result, not at the build alone.
- **L4. How do you keep it fast?** A budget with an owner, a trend per step, an alert on the p95, and new checks must fit in or replace something. Say what 10 minutes are worth: people switch tasks when they wait longer.

### Ladder: rollback

- **L1.** Return to the previous version.
- **L2. When does it not work?** After data was changed in a new format, or when clients already depend on the new API.
- **L3. Then?** Roll forward, or turn off the flag. Keep each step backward compatible, so that it does not come to this.
- **L4. How do you know it works?** Practice it: roll back regularly in production at a quiet time, and measure how long it takes. An untested rollback is a hope.

### Ladder: preview environments

- **L1.** A temporary environment for each pull request.
- **L2. Why?** Isolation and early feedback.
- **L3. 60 services?** Do not start them all. Deploy the changed ones, and route by a request header to them; everything else uses a shared stable environment.
- **L4. What breaks?** Shared databases and queues: messages do not carry the header by themselves, so you must pass it on in events. Also cost and ownership. I'd begin with stateless services and measure how many bugs it finds earlier.

## The basics behind this chapter

**Why is a queue for a merge useful?** Pull request 1 renames `getUser` to `fetchUser`. Pull request 2, opened earlier, adds a new call of `getUser`. Both are green, because each was tested against the old main. There is no text conflict, because they touch different files. After both merges, main does not compile. A merge queue tests 2 *on top of* 1, and it is rejected before it does damage.

**What does Kubernetes do when you say "I want three"?**

1. You send a description: Deployment, image v2, 3 copies.
2. It is stored. Nothing is running yet.
3. A controller compares wish and reality: 0 of 3. It creates three pods.
4. The scheduler looks for a machine with enough *requested* CPU and memory for each.
5. The kubelet on that machine loads the image, starts the container and runs the probes.
6. If a pod dies, the comparison says 2 of 3, and one is created again.

This constant comparison is called **reconciliation**. It explains why deleting a pod by hand does not help: it comes back. And why you change the *description*, not the running thing.

## In depth: the cost of slow feedback, calculated carefully

| Step | Calculation |
|---|---|
| Weekly runs | 120 × 3 × 2 = 720 |
| Pipeline time removed | 720 × 18 min = 216 run-hours |
| Active waiting if one-third is spent blocked | 216 ÷ 3 = 72 person-hours |

Run-hours are pipeline time summed over runs. Person-hours are time people could use. Two parallel runs can save overlapping wall time for one engineer. Derive a range from actual observations and compare it with the build and maintenance cost. Then decide whether slow feedback is the highest-value problem to fix.

120 developers, 3 pull requests each per week, 2 pipeline runs each: 720 runs a week. The pipeline is shortened from 30 to 12 minutes, so 18 minutes less per run.

- **Naive:** 720 × 18 min = 216 hours per week. Impressive, and wrong: people do something else while they wait.
- **More honest:** suppose a third really wait or lose their thread: 72 hours per week.
- **Cost:** two people for six weeks, 480 hours. Paid back after about seven weeks.

Present the *second* calculation, and say what you assumed. If a director finds the error in the first one, all your other numbers lose their value as well. And even with only 10% it would pay off in under six months: this kind of statement ("it is still worth it if I am wrong by a factor of three") is more convincing than an exact number.

## Under fire: follow-ups with spoken answers

**"Daily releases? Our customers are banks."**
"Then I separate deployment and release. We can deploy small changes daily, switched off, and turn them on at the agreed date, with approval. The bank gets its fixed dates and its records. We get small changes that are easy to undo. And an audit is easier with one commit per change than with 300 in one release."

**"The canary looked fine, and at 100% the site went down."**
"The canary shows errors that depend on the *request*, not those that depend on the total load. Perhaps each new instance opens twice as many database connections: with one instance nobody notices, with forty the limit is reached. So I'd also compare consumption per instance, and go up in steps: 5, 25, 50, with a wait."

**"Who may skip a gate?"**
"Somebody must be able to, or people find a secret way in an emergency. So: an official way, with a name, a reason, and an automatic entry in a list that we look at every week. If the same gate is skipped every week, the gate is wrong and not the people."

**"Exit code 137. Memory, right?"**
"Often, but it only says SIGKILL. It can also be a failed liveness probe or a shutdown that took too long. I look at the reason in `describe`: OOMKilled, or the events. I've seen that people double the memory and nothing changes, because it was the probe." (Say the last sentence only if it is true for you.)

**"Why not test with `latest`? Then we always have the newest."**
"Because then two runs of the same commit can use different images. If it fails today and passed yesterday, I don't know whether it's us or them. I pin the version and let a bot suggest updates as pull requests. I still get the newest, but as a visible change that I can undo."

## Prove it to yourself

1. Exit code 137: name two causes and how you tell them apart.
2. Draw the column rename and mark the point of no return.
3. Write the CI workflow for the lab, then defend each line against an agent.
