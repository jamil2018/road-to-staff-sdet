# Deep dive 8. AWS in practice

> [!TIP]
> **Remember:** most AWS problems are one of three: no permission, no route, or a limit.

This is your weakest area, so this chapter favors *reasoning you can reuse* over lists. Check limits and prices in the AWS documentation before quoting them.

## How to study this chapter

Read chapter 10 first for the services. Here you follow decisions, packets and bills.

## Start with one job that is picked up twice

| Time | Queue and worker state |
|---|---|
| 12:00 | Worker A receives run 42, shard 7. The message becomes temporarily hidden |
| 12:05 | The five-minute visibility timeout expires while A still runs |
| 12:06 | Worker B receives the same job |
| 12:08 | A writes a result |
| 12:09 | B tries to write another result for the same shard |

**SQS** is Amazon Simple Queue Service. **Visibility timeout** is the time a received message is hidden from normal pickup. **At-least-once delivery** means a message can be delivered more than once. Extending the timeout reduces overlap from long runs. Your result store still needs a rule for concurrent and repeated deliveries.

One possible design keeps artifacts per attempt and final status per logical shard. Give each attempt a trace path such as `42/7/a/trace.zip`. Publish the final status using an atomic update that checks the current state and which attempt is allowed to finish. Simulate A returning late after B has become the active attempt. Expect one authoritative outcome and separate debugging evidence. [SQS visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)

## How AWS decides: allowed or not?

**What it is.** Every call is checked against all policies that apply.

```mermaid
flowchart LR
  R["Request"]:::sys --> D{"Explicit deny?"}:::key
  D -->|yes| X["Denied"]:::bad
  D -->|no| A{"Allowed by every layer that applies?"}:::key
  A -->|no| X
  A -->|yes| Y["Allowed"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

This is the simplified view; resource policies add cases within one account.

### Step by step

1. Gather policies.
2. Look for deny.
3. Look for allow.
4. Apply boundaries.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Read the denial message and CloudTrail | They name the action |

### In detail

```mermaid
flowchart LR
  R["Request"]:::sys --> D{"Explicit deny anywhere?"}:::key
  D -->|yes| X["DENIED"]:::bad
  D -->|no| O{"Organization policy permits it?"}:::key
  O -->|no| X
  O -->|yes| B{"Permission boundary and session policy permit it?"}:::key
  B -->|no| X
  B -->|yes| A{"Allowed by identity or resource policy?"}:::key
  A -->|no| X
  A -->|yes| OK["ALLOWED"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

This is simplified. The main detail to know: *inside* one account, an allow in either the identity policy or the resource policy is usually enough. *Between* accounts you need **both**.

**A role has two sides.** The *trust policy* says **who may become** the role. The *permission policy* says **what the role may do**. "Not authorized to perform sts:AssumeRole" points at the first; "not authorized to perform s3:PutObject" at the second. In practice it can also be a missing permission on the caller's side.

**Trust policy for GitHub, annotated:**

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Federated": "arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com" },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": {
        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
        "token.actions.githubusercontent.com:sub": "repo:acme/shop:ref:refs/heads/main"
      }
    }
  }]
}
```

The `sub` condition is the whole security. With `repo:acme/*`, each repository of the organization can take the role. Without it, potentially *anyone's* workflow on GitHub.

A frequent trap: S3 uploads fail with access denied although `s3:PutObject` is allowed, because the bucket uses a KMS key and the role lacks permission for the **key**.

### Picture it

A building door: you need a pass that lets you in, and any single "banned" notice wins over every pass.

### Common mistakes

- Granting `*` to make an error go away.
- Loose trust conditions on a role that outside systems can assume.

### In testing work

Test the denial as well as the success: a job from another branch must *fail* to assume the role.

### Say it in an interview

"An explicit deny cannot be overridden by any allow."

## Follow one packet

**What it is.** A network problem is found by walking the path: name, route table, network ACL, security group, listening process, and the way back.

### Step by step

1. Name.
2. Route.
3. ACL.
4. Security group.
5. Listener.
6. Return path.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Change one thing and retest | Find the real cause |

### In detail

"The test runner in a private subnet cannot reach the API." Go in order:

| Step | Question | Symptom |
|---|---|---|
| 1 | Does the name resolve? | "Could not resolve host" |
| 2 | Is there a route in the subnet's route table? | Timeout |
| 3 | Runner's security group: outbound allowed? | Timeout |
| 4 | API's security group: inbound from the *runner's group*? | Timeout |
| 5 | Network ACLs: both directions, including high reply ports? | Timeout |
| 6 | Is the process listening on 0.0.0.0, not only 127.0.0.1? | Connection refused |
| 7 | TLS name and certificate? | Certificate error |
| 8 | Application permission? | 401 or 403 |

VPC Flow Logs show ACCEPT or REJECT. Reachability Analyzer checks the configuration without sending traffic.

Good practice: a security group can name *another group* as its source ("allow from the runners' group"), so no addresses need maintaining.

### Common mistakes

- Opening everything to `0.0.0.0/0` to see whether it helps, and leaving it.
- Forgetting the return path on stateless network ACLs.

### Say it in an interview

"I would use flow logs to see where it is rejected."

## Compute for browser tests: a real decision

**What it is.** Choosing where 200 shards run, from start time, memory, run length and price.

### Step by step

1. Measure one shard.
2. Estimate daily volume.
3. Compare start time and price.
4. Trial.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Image pull time matters | Keep it small or cached |

### In detail

| | Hosted CI runners | Fargate | EC2 Spot |
|---|---|---|---|
| Start time | Seconds to a minute | About a minute, with image download | Minutes, or seconds from a warm pool |
| Work for you | None | Little | Most: images, scaling, interruptions |
| Cost at high use | Highest | Middle | Lowest |
| Special needs | Limited | No privileged containers | Everything: emulators, GPU |

**A staff answer:** "Begin with hosted runners. At N hours a month, compare the bill with EC2 Spot *plus* the cost of about a quarter of an engineer. Move when the saving is clearly larger, or when we need private network access."

**Spot interruption, handled:** notice arrives → stop taking new work → finish or give back the current batch → upload partial results → exit. Spread over several instance types and zones, because capacity disappears by type and zone.

### Common mistakes

- Comparing hourly prices and ignoring engineer time.
- Using interruptible machines for work that cannot be restarted.

### Say it in an interview

"I decide from minutes per shard and shards per day, not from preference."

## SQS, worked with numbers

**What it is.** The queue from chapter 7 with its settings: how long a message stays hidden, how often it may fail.

<!-- sim: queue-redelivery -->

### Step by step

1. Set visibility above the longest job, or extend it.
2. Set maximum receives.
3. Alarm on age and dead letters.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Too short causes duplicates, too long delays retry | Balance |

### In detail

| Estimate | Calculation |
|---|---|
| Work waiting | 400 messages × 60 s = 24,000 worker-seconds |
| Ideal drainage with 40 workers | 24,000 ÷ 40 = 600 s |
| Ideal drainage with 80 workers | 24,000 ÷ 80 = 300 s |

**Drain time** is the time to finish the current backlog. This estimate assumes no new work, equal average worker speed, and negligible startup. Check oldest job age and unfinished work while a short job and a long job run together. A **heartbeat** can renew visibility for a living worker and let unfinished work return after a worker stops.

Batches take 30-90 seconds. 400 messages arrive at once. 40 workers.

- **Visibility timeout:** longer than the slowest job. Choose 180 s, or 60 s extended by a heartbeat. The heartbeat finds dead workers sooner.
- **Maximum receives:** 3, then the dead-letter queue. With a limit of 1, a first interruption can send a recoverable job to the dead-letter queue before a normal retry.
- **Drain time:** 400 × 60 s ÷ 40 = 600 s = 10 min. Goal 5 min? Then 80 workers.
- **Scaling signal:** backlog *per worker*, not CPU. Browser workers can wait on the network with low CPU while the queue grows.
- **Alarm:** age of the oldest message. The length alone does not tell you whether people are waiting.
- **Long polling** (up to 20 s) reduces empty requests and cost.

### Common mistakes

- Deleting the message on receipt, so a crash loses the job.
- A heartbeat that keeps running for a stuck job, hiding it for ever.

### Say it in an interview

"The message is deleted only after the result is stored."

## Lambda: the questions they ask

**What it is.** A function that runs when an event arrives, for a limited time, with nothing kept for certain between runs.

### Picture it

A night-bell porter: asleep until it rings, slower to answer the first time, and remembers nothing you should rely on.

### Step by step

1. Event arrives.
2. Environment starts or is reused.
3. Handler runs.
4. Result or retry.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Make handlers idempotent | Retries happen |
| 2 | Concurrency is limited | Protect downstream systems |

### In detail

- **Cold start:** the first request in a new environment waits for start and initialization. Reduce it with a small package and little startup work; *provisioned concurrency* keeps some warm for a price.
- **One environment handles one request at a time** in the standard model. 100 parallel requests mean 100 environments, and perhaps 100 database connections. A database with a limit of 100 falls over. Use RDS Proxy, or limit the concurrency.
- **Asynchronous calls are retried** by AWS. So the handler must be idempotent.
- **Global variables survive** between calls in the same environment: good for connections, bad for user data. A real security bug, and a good test: two users in sequence in one warm environment.

### Common mistakes

- Opening a new database connection on every call.
- Work left running after the handler returns, which may be frozen.

### Say it in an interview

"Globals may survive between calls, so I never store user state there."

## DynamoDB in five sentences

**What it is.** A database that finds items by key. You design the keys from the questions you will ask.

### A worked example

Question: "all results of run 8812". Partition key `run#8812`, sort key the test name. "All runs of test X" is a different question and needs an index.

### Step by step

1. List queries.
2. Design partition and sort keys.
3. Add indexes if needed.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Hot keys throttle | Spread load |

### In detail

| Question you need to ask | Example key layout |
|---|---|
| Show the results for run 42 | Use run ID to find results grouped for that run |
| Find all attempts for test A within that run | Order that run's entries by test ID and attempt |
| Show test A over many runs | Build an index that starts with test ID |

An **access pattern** is a lookup your application must answer repeatedly. A **partition key** identifies a group to look up, and a **sort key** orders items with the same partition key. Write actual queries before choosing keys. A key that concentrates nearly all requests on a small number of values can become a hot spot even if the rest of the system has headroom. [DynamoDB partition key design](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html)

Data is spread by the **partition key**; the **sort key** orders items inside a partition. You design the table from the *questions* you will ask, not from the entities. A key with few values, such as `status`, sends all traffic to one partition: a hot key. A `Query` reads one partition; a `Scan` reads everything and is nearly always a mistake in a request path. A **conditional write** (`attribute_not_exists(id)`) is your tool for idempotency and locks.

Test results table: partition key `run_id`, sort key `test_id#attempt`. A second index with `test_id` and time answers "history of one test".

### Picture it

Filing cabinets: the partition key picks the drawer, the sort key orders the folders in it. A question that names no drawer means opening them all.

### Common mistakes

- Designing tables from the entities and discovering the queries later.
- Ignoring that secondary index reads are eventually consistent.

### Say it in an interview

"The partition key decides where data lives."

## S3 for test reports

**What it is.** Storage for files, each with a key. Share with short-lived signed links, never a public bucket.

### Step by step

1. Upload under a run id.
2. Encrypt.
3. Share signed links.
4. Expire.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Traces can hold secrets | Restrict access |

### In detail

- Block public access. Share by presigned URL, or an internal page with login.
- A presigned URL works for **everyone who has it** until it expires. With temporary role credentials it stops when *those* expire, even if you asked for longer. This surprises people: "the link was valid for 7 days, but died after one hour".
- Lifecycle: delete traces of passed tests after a few days, of failed ones after 30. Also remove incomplete multipart uploads.
- Traces can contain tokens and personal data. Treat them as confidential.

### A worked example

A key such as `runs/2026-03-01/run-8812/shard-3/trace.zip` lets you list one run by prefix and expire by age. The job uploads even when tests fail (`if: always()`).

### Common mistakes

- Uploading only on success, when the failures are what you need.
- Pasting a signed link into a public place.

### Say it in an interview

"Each run has its own prefix and a retention rule."

## Multi-account thinking

**What it is.** Separate accounts as walls between production, test and teams, so a mistake stays inside one.

### Picture it

Watertight compartments in a ship: a leak in one does not sink the others.

### Step by step

1. Separate by environment.
2. Central identity.
3. Guardrails.
4. Central logs.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | An account limits the blast radius | Use it |

### In detail

Separate accounts for production, staging, tests and sandbox. The account is the strongest simple wall: a wrong permission in the test account cannot reach production. It also makes cost visible and cleanup easy. Organization policies set limits that not even administrators in the account can cross.

### Common mistakes

- One role that can reach both test and production.
- Sandbox accounts with no budget alarm or cleanup.

### Say it in an interview

"Tests can never touch production data because they cannot reach that account."

## When one zone fails

**What it is.** Keeping the service running when a data centre is lost, by having capacity and data in another.

### A worked example

Three zones with 4 tasks each, peak needs 9. Lose a zone and 8 remain: not enough. Running 15 (5 per zone) leaves 10.

### Step by step

1. Run in at least two zones.
2. Health check.
3. Keep spare capacity.
4. Practise.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Failover that is never run is unproven | Drill |

### In detail

| Layout | Normal utilization | Utilization after losing one equal-sized zone |
|---|---|---|
| Two zones | 60% of total capacity | 60% ÷ 0.5 = 120% |
| Three zones | 60% of total capacity | 60% ÷ (2/3) = 90% |

**Headroom** is unused capacity that absorbs extra work. The arithmetic assumes load can redistribute and surviving zones are equivalent. Spell out what happens to pending jobs, in-progress work, and database sessions. Test the failure in staging under a representative load and measure recovery time and lost work.

1. The load balancer stops sending to the zone. Pods or instances there are gone.
2. Do the other zones have enough capacity? With 2 zones at 60% each, one cannot take 120%. With 3 zones, stay below about 66%.
3. The database fails over, typically in one to two minutes. Do your clients reconnect, or do they hold dead connections?
4. **Test it:** force a failover in staging under load and measure the errors.

### Common mistakes

- Spare capacity on paper that the account limits would not allow to start.
- Clients that cache the old address and never reconnect.

### Say it in an interview

"I would remove one zone in a game day and watch the error rate."

## Ladders

### Ladder: IAM roles

- **L1.** An identity with permissions that others assume for a while.
- **L2. Why better than keys?** Short-lived, not stored, traceable.
- **L3. Your CI role leaked the wrong way: a pull request from a fork used it. How?** The trust condition was too wide, or the workflow ran untrusted code with the token permission. Limit `sub` to a branch or environment, and separate the test role from the deploy role.
- **L4. 200 repositories?** A template that creates one role per repository and purpose, permission boundaries, automatic checks of trust policies, and unused permissions removed on the basis of access data.

### Ladder: cost

- **L1. The test bill doubled. What do you do?** Look at cost by service and tag.
- **L2. Typical causes?** Idle environments, NAT traffic, stored artifacts, retries, too many shards.
- **L3. NAT is 40%. Why?** Each runner downloads images and packages through it. Use VPC endpoints for S3 and the registry, a pull-through cache, and baked images.
- **L4. How do you keep it down?** Cost per pull request on the dashboard, budgets by team, default expiry for everything. Compare it with developer time before cutting: saving $500 by making 100 people wait is a loss.

### Ladder: "How would you test infrastructure code?"

- **L1.** Format, validate, plan.
- **L2. What does a plan not show?** Whether it works: permissions, limits, real behavior.
- **L3. So?** Policy tests on the plan (no public buckets), then deploy the module to a sandbox account, check its *behavior*, destroy it.
- **L4. For all teams?** Few tested modules instead of free-form code, policies in the pipeline, drift detection, and versioned releases of the modules with their own tests.

## The basics behind this chapter: one test run through AWS

If you can tell this story freely, you understand how the services fit together.

| Step | What happens | Service | If it fails |
|---|---|---|---|
| 1 | A developer pushes. The CI job proves its identity | GitHub OIDC → IAM/STS | "Not authorized to assume role": look at the trust policy |
| 2 | The job asks our API for a run | Load balancer → API container | 502: the container is not healthy |
| 3 | The API writes the run and 40 tasks | RDS and SQS | Written but not sent: outbox pattern |
| 4 | The queue grows, more workers are started | CloudWatch → Auto Scaling | Nothing happens: wrong metric, or a limit of the account |
| 5 | A worker loads its image | ECR through a VPC endpoint | Timeout: no route |
| 6 | It takes a message, tests, sends heartbeats | SQS | The message appears again: visibility timeout too short |
| 7 | Traces are stored | S3 | Access denied: often the KMS key |
| 8 | Results are written, the message is deleted | RDS, SQS | A duplicate: unique key |
| 9 | The queue is empty, workers are stopped | Auto Scaling | They keep running: cost |

**The terms in this table:** *ECR* is a store for container images. *STS* gives out temporary credentials. *KMS* manages encryption keys. *Auto Scaling* changes the number of machines or tasks on the basis of a measured value.

## In depth: a bill, taken apart

| Cost driver | Unit to find | Question to answer |
|---|---|---|
| Compute | Task-hours or instance-hours | How much time do workers sit idle? |
| Networking | Data transferred and gateway hours | Which destination and traffic path drive this charge? |
| Storage | Retained bytes and request counts | Which artifacts are accessed after their first week? |

A **cost driver** is the resource consumption that explains a charge. Compare cost per completed run across equivalent workloads, with capacity and reliability also measured. If artifact cleanup changes the bill, check whether engineers still have enough failure evidence to diagnose incidents.

An invented bill of $9,000 a month for testing. What do you see?

| Item | $ | Question | Measure | New |
|---|---|---|---|---|
| EC2 workers | 3,800 | On-demand? Running at night? | Spot, scale to zero | 1,300 |
| NAT gateway | 2,100 | Which traffic? | Endpoints for S3 and ECR | 300 |
| S3 | 1,400 | How old? | Failures only, 14 days | 200 |
| RDS | 1,200 | Used at 8%? | Smaller size | 600 |
| Logs | 500 | Debug level? Kept forever? | 14 days, less detail | 150 |
| **Total** | **9,000** | | | **2,550** |

**The order is not the same as the amount.** NAT and S3 are done in an afternoon and carry hardly any risk. Spot needs changes in the workers. So: first NAT, S3 and logs, together −$3,350, then the rest. And say it in relation: with 10,000 pull requests a month, this is $0.90 → $0.26 per pull request.

## Under fire: follow-ups with spoken answers

**"Your worker can't reach S3, but it can reach the internet."**
"Then I'd think of permission before network. Is it 403 or a timeout? With 403: role, bucket policy, key. With a timeout: perhaps there's an S3 endpoint whose policy allows only certain buckets, or its route is missing in this subnet. The kind of error decides which half I can forget."

**"Why not give the CI role administrator rights? It's only the test account."**
"Because the pipeline runs code from every pull request. Whoever can open one would be administrator. In a test account that's still expensive machines, access to test data, and maybe a way into other accounts. I start with what's necessary, and extend it when something is refused."

**"SQS or Kafka?"**
"What do I need: a task that *one* worker does once, or an event that *several* systems read, maybe again later? Test shards are tasks: SQS, nothing to operate. If the results should go to the dashboard, to flake detection, and to an archive, and I want to be able to replay them, a stream is right: Kinesis or Kafka. Only for the shards, Kafka would be too much."

**"An entire region fails. What happens to your test platform?"**
"It's down, and I'd accept that. It's internal. A second region would double the effort for a rare case. What I make sure of: that developers can still release in an emergency, with a documented way that doesn't need the platform. For the *product* I'd decide differently."

**"What don't you know about AWS?"**
A fair question that you should be able to answer precisely: "I haven't operated large VPC networks between several accounts, and I know EKS only from the concepts. IAM, S3, SQS and Fargate I can build and debug myself. If I had to start tomorrow with [X], I'd begin with [Y]." *Adapt it to what is really true for you.*

## Prove it to yourself

1. Build the project in chapter 10. Then break it on purpose: wrong branch, missing permission, expired link. Write down each error message.
2. Explain trust policy and permission policy with a house key as the picture.
3. Recalculate the queue for 1,000 messages of 45 s in 5 minutes. (150 workers)
