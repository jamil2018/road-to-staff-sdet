# 10. AWS from zero

**After this chapter you can:** explain the main services, draw a sensible architecture for test infrastructure, and speak honestly about your level.

```mermaid
mindmap
  root((AWS))
    Identity
      Roles
      Policies
    Network
      VPC
      Subnets
    Compute
      EC2
      Fargate
      Lambda
    Data
      S3
      RDS
      SQS
```

> [!TIP]
> **Remember:** Who may do it, where it runs, where data lives, what connects them.

You said your AWS level is beginner. The goal is solid concepts and one small thing you have really built, not a list of 200 services. Prices, limits and features change; check them before quoting.

## How to study this chapter

Learn who may do what (IAM) before anything else, because every other service depends on it. Then network, compute, storage and messages.

```mermaid
flowchart LR
  A["Foundations"]:::sys --> B["IAM"]:::key --> C["Network"]:::sys --> D["Compute"]:::sys --> E["Storage, messages"]:::sys --> F["Observe, pay, recover"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start by moving one Playwright job to AWS

| What the job needs | AWS building block | Example |
|---|---|---|
| A place to wait | SQS queue | Save a message with run 42, shard 1 |
| A place to run | ECS task on Fargate | Start a container with Chromium and Playwright |
| A place to keep files | S3 bucket | Store `42/1/trace.zip` |
| Permission | IAM role | Allow the worker to receive jobs and upload traces |
| Network access | VPC and subnet | Give the worker a network and a route to the app |

**AWS** (Amazon Web Services) provides computing resources on demand. **Compute** means the CPU and memory that run your code. A **worker** is the program that takes a job and runs it. A **shard** is a slice of the suite. If four workers run four different shards, each does only its own share.

Walk one run through the table. CI asks the queue to hold the work. A worker picks it up, runs the tests, uploads the trace and records the result. Then it deletes the message. If the worker stops early, another worker can process the job again. Keep the job ID stable so two attempts can be tied to one logical run.

Start a diagnosis with the evidence you have. If S3 responds with `AccessDenied`, ask what identity made the request and what that identity is allowed to do. If connecting to the app times out, start with the network path.

## Foundations

**What it is.** AWS rents computers and ready-made services by use. You ask through an API, and you pay for what runs or is stored.

**How it works.** A **region** is a geographic area. It holds several **availability zones**, which are separate data centres. An **account** is the boundary for resources and billing.

### Picture it

Renting instead of owning: a flat (account) in a city (region) with several separate buildings (zones). If one building loses power the others still stand.

### Step by step

1. Choose an account and region.
2. Set up identity and limits.
3. Create resources, ideally from code.
4. Watch cost and health.
5. Delete what you no longer need.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Zones fail independently | Spread what must survive |
| 2 | Shared responsibility | Your data and access rules are yours |
| 3 | Never use the root user for daily work | Protect it with MFA |

### In detail

- **Region:** a geographic area. **Availability Zone (AZ):** one or more separate data centers in it. Use at least two AZs for high availability.
- **Shared responsibility:** AWS secures the cloud itself; you secure what you put in it: data, access, configuration.
- **Managed services** cost more per unit and less in human work.

### Foundations, one level deeper

**What problem does the cloud solve?** Before, you bought servers for your busiest day and they were idle for the rest of the year. In the cloud you rent by the second, and an API call creates a machine. For testing this is ideal: 200 machines for 10 minutes cost about as much as one machine for 33 hours.

**Region and AZ, as a picture.** Think of a region as a geographic area and an AZ as a separate failure boundary within it. Two AZs can help the service stay up when one zone fails, if both the application and its dependencies are set up for failover. Using a second region can cover a broader outage, at the cost of more data replication and operational work. The right choice depends on what the service must survive.

**Shared responsibility, in cases:**

| Event | Whose fault? |
|---|---|
| A disk in the data center dies | AWS |
| Your S3 bucket is public | You |
| The operating system on your EC2 has no updates | You |
| The operating system under Lambda or Fargate has no updates | AWS |
| Your database has a weak password | You, even with managed RDS |

The pattern: the more managed the service, the less you patch. But **data and permissions are always yours.**

**The names, translated:** EC2 = a computer. S3 = a huge folder reached over HTTP. RDS = a database that someone else backs up. SQS = a to-do list. Lambda = a function without a server to manage. IAM = the doorman. VPC = your own fenced area. CloudWatch = graphs and logs.

### Common mistakes

- Working in the root user.
- One account for everything.

### Say it in an interview

"I think in accounts for isolation, regions for location and zones for failure."

## IAM: who may do what

**What it is.** Identity and Access Management decides, for every API call, allow or deny.

**How it works.** A **principal** (user or role) asks to do an **action** on a **resource**. **Policies** are JSON statements that allow or deny. A **role** is an identity that you borrow for a short time.

### Step by step

1. A principal makes a request.
2. AWS gathers the policies that apply.
3. Any explicit deny ends it.
4. Otherwise every needed layer must allow.
5. The call is logged.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Default deny | No policy, no access |
| 2 | Least privilege | Name actions and resources |
| 3 | Prefer temporary credentials | Leaked long-lived keys stay valid |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| `"Action": "*"` to make it work | Read the denied action and add only that |

### In detail

| Question | Rule that answers it | Example |
|---|---|---|
| Which CI job may assume the role? | Trust policy | The job in your repository on the main branch |
| What may it do once it has the role? | Permissions policy | Upload objects under the reports prefix |
| Where does it get credentials? | AWS Security Token Service (STS) | Exchange the job’s signed OpenID Connect (OIDC) token for temporary AWS credentials |

An **identity** is who AWS sees making a request. A **role** is an identity with permissions that a trusted person or program can assume. To **assume** a role means to obtain temporary credentials for a session acting as that identity. An **ARN** is an Amazon Resource Name, a structured identifier for an AWS resource.

Read a permission rule as action plus target. `s3:PutObject` means upload an object. `arn:aws:s3:::acme-test-reports/*` identifies objects in the reports bucket. If the job uploads successfully but cannot download the same file, check whether it has `s3:GetObject`. Successful sign-in and successful upload each establish a narrower fact than “this job has access to S3.” [AWS IAM roles](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html)

```mermaid
sequenceDiagram
  participant J as CI job
  participant G as GitHub OIDC
  participant S as AWS STS
  participant R as S3
  J->>G: ask for a signed token
  G-->>J: token: repo + branch
  J->>S: assume role with token
  S->>S: check trust policy
  S-->>J: short-lived credentials
  J->>R: upload report
```

- **User:** long-lived identity. Prefer single sign-on for people.
- **Role:** an identity with permissions. A person, service, or CI job can get temporary credentials by assuming it.
- **Policy:** JSON that allows or denies actions on resources.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:PutObject"],
    "Resource": "arn:aws:s3:::acme-test-reports/*"
  }]
}
```

Default is deny. An explicit deny always wins. Give the least privilege. Use roles, not access keys, on machines and in CI.

**CI with OIDC:** GitHub issues a signed token for the job, AWS checks repository and branch in the role's trust policy, and returns short-lived credentials. No stored secret.

### Say it in an interview

"Roles with temporary credentials, least privilege, and CI assumes a role through OIDC instead of storing keys."

## Networking

**What it is.** A **VPC** is your private network inside AWS.

**How it works.** It is split into **subnets**. A public subnet has a route to the internet gateway. A private one does not, and reaches out through a NAT gateway. **Security groups** are firewalls around each resource.

### A worked example

```mermaid
flowchart LR
  I["Internet"]:::sys --> L["Load balancer<br/>public subnet"]:::key --> A["App<br/>private subnet"]:::good --> D["Database<br/>private subnet"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Only the load balancer can be reached from outside. The database accepts connections only from the app's security group.

### Step by step

1. Create a VPC and subnets in several zones.
2. Add routes: public to the internet gateway, private to NAT.
3. Put security groups on resources.
4. Test the path.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Public means it has a route to the internet gateway | A name does not make it public |
| 2 | Security groups are stateful | Replies are allowed automatically |
| 3 | Network ACLs are stateless | Both directions need rules |

### In detail

| Term | Question it answers |
|---|---|
| VPC, or Virtual Private Cloud | Which private network is this resource in? |
| Subnet | Which set of network addresses and Availability Zone does it use? |
| Route table | Where is traffic to a given destination sent? |
| Security group | Which network traffic is allowed for this resource? |

Suppose your browser worker has only a private IPv4 address and needs to download packages from the public internet. In a common setup, its subnet routes that traffic to a public NAT gateway, which sends it out through the internet gateway. **NAT**, network address translation, lets outside services reply to a connection that the private worker started. For direct public IPv4 access, a resource also needs a public IP and appropriate traffic rules. Subnet routing alone only tells you where traffic would go. [AWS VPC subnets](https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html) · [AWS internet gateways](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html)

```mermaid
flowchart TD
  NET["Internet"]:::sys <--> IG["Internet gateway"]:::sys
  subgraph VPC["VPC"]
    subgraph PUB["Public subnet"]
      LB["Load balancer"]:::key
      NAT["NAT gateway"]:::key
    end
    subgraph PRI["Private subnet"]
      APP["App"]:::good --> DB["Database"]:::good
    end
  end
  IG <--> LB --> APP
  APP -->|"outbound only"| NAT --> IG
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

- **VPC:** your private network. **Subnet:** a slice of it in one AZ.
- **Public subnet:** has a route to an internet gateway. **Private subnet:** does not. It reaches out through a NAT gateway, which costs money by the hour and by traffic.
- **Security group:** firewall on a resource, stateful (replies are allowed automatically).
- **Network ACL:** firewall on a subnet, stateless.
- **VPC endpoint:** private access to services such as S3 without NAT.

Typical layout: load balancer in public subnets, application and database in private subnets.

### Common mistakes

- Databases in public subnets.
- Opening a port to the world to debug and leaving it.

### Say it in an interview

"For "cannot connect" I check name, route, security group, ACL and whether anything listens."

## Compute

**What it is.** The places where your code can run.

| Service | You manage | Fits |
|---|---|---|
| EC2 | the whole virtual machine | full control, long work |
| ECS with Fargate | only the container | test shards, services |
| EKS | Kubernetes workloads | teams already on Kubernetes |
| Lambda | only a function | short, event-driven jobs |

### Picture it

EC2 is renting a car, Fargate is a taxi that brings your luggage in a standard box, Lambda is a parcel courier: one short trip, paid per trip.

### Step by step

1. Measure run time, memory and burst size.
2. Choose the service.
3. Package the workload.
4. Scale by queue length or load.
5. Set limits and timeouts.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Lambda has a maximum run time of 15 minutes | Long browser suites need containers |
| 2 | Spot capacity is cheap and can be taken back | Jobs must be retryable |

### In detail

| If you already have… | Ask who does the work of… |
|---|---|
| A script that responds to an event | Starting a process to run short application code |
| A Playwright container image | Placing and running the container and supplying CPU and memory |
| An emulator that needs machine-level setup | Managing the OS, networking and machine lifecycle |

**EC2** is a virtual machine you can configure. **ECS** schedules and runs containers. **Fargate** supplies managed compute capacity for containers. In “ECS on Fargate,” ECS decides what task to launch and Fargate supplies the resources. A **task** is an instance of a defined workload, such as one Playwright container with 2 vCPUs and a memory limit. Compare options by the needs of the actual test image, startup time, and who will operate the runners.

```mermaid
flowchart TD
  Q{"What do you run?"}:::key
  Q -->|"short event code, under 15 min"| L["Lambda"]:::good
  Q -->|"containers, no servers"| F["ECS on Fargate"]:::good
  Q -->|"company already on Kubernetes"| K["EKS"]:::good
  Q -->|"full control, emulators"| E["EC2"]:::good
  Q -->|"large queued jobs"| B["AWS Batch"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Service | What | Choose for |
|---|---|---|
| EC2 | Virtual machines | Full control, emulators, special hardware |
| ECS | AWS container orchestrator | Containers without Kubernetes |
| EKS | Managed Kubernetes | Teams already on Kubernetes |
| Fargate | Serverless capacity for ECS or EKS | No servers to manage, bursts |
| Lambda | Functions on events, up to 15 minutes | Short glue tasks, webhooks |
| AWS Batch | Queued jobs | Large test or data runs |

**Spot instances** offer discounted compute that AWS can interrupt. Design the worker to recover even if no notice arrives. [EC2 Spot interruption notices](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-instance-termination-notices.html)

**Lambda testing:** keep the handler thin and test logic as normal code, test integrations in a real account, cover duplicate events, timeouts, cold starts and concurrency limits.

### Common mistakes

- Choosing a service by habit.
- Ignoring start-up time.

### Say it in an interview

"For browser shards I would use containers on Fargate or EC2 Spot, scaled by queue depth, with retryable jobs."

## Storage and data

**What it is.** Different shapes of data go to different stores.

| Service | Holds | Use for |
|---|---|---|
| S3 | files by name | reports, traces, videos |
| RDS | tables with SQL | relational data |
| DynamoDB | items by key | very high, simple access |

### A worked example

A test run produces three things, and each has a natural home: the trace files go to S3, the list of runs with search and joins to RDS, and "status of run 8812 right now", read thousands of times, to DynamoDB.

### Step by step

1. List the access patterns.
2. Choose the store.
3. Set encryption and access.
4. Set retention.
5. Test restore.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Block public access on S3 by default | Share with signed URLs |
| 2 | DynamoDB design follows queries | Scans are expensive |
| 3 | Backups need restore tests | Otherwise unproven |

### In detail

| Service | What | Notes |
|---|---|---|
| S3 | Object storage | Traces, reports, videos. Lifecycle rules delete old ones. Strongly consistent reads |
| EBS / EFS | Disk for one instance / shared file system | |
| RDS / Aurora | Managed SQL | **Multi-AZ** is for failover, **read replicas** are for read load |
| DynamoDB | Key-value and document | Design by access pattern. Bad keys cause hot partitions. Reads are eventually consistent by default |
| ElastiCache | Managed Redis-compatible or Memcached | Cache, locks, counters |

Presigned S3 URLs give temporary access to one object: a clean way to share a private trace.

### Common mistakes

- A public bucket.
- No expiry on test artifacts.

### Say it in an interview

"Reports and traces go to S3 with a lifecycle rule; relational data to RDS; key lookups at scale to DynamoDB."

## Messaging

**What it is.** Services that carry messages so that parts do not wait for each other.

| Service | Shape |
|---|---|
| SQS | a queue: one worker gets each message |
| SNS | publish once, copy to many |
| EventBridge | route events by their content |

### A worked example

A test run finishes. SNS publishes "run finished" once. One SQS queue feeds the chat notifier and another the statistics service. If statistics is down, its queue keeps the messages and the notifier is not affected.

### Step by step

1. A producer sends.
2. The service stores and delivers.
3. A consumer processes and confirms.
4. Failures retry and then go to a dead-letter queue.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Make consumers idempotent | Duplicates happen |
| 2 | Visibility timeout must exceed processing time | Or two workers run it |
| 3 | Alarm on the age of the oldest message | It shows a stuck consumer |

### In detail

```mermaid
sequenceDiagram
  participant Q as SQS
  participant A as Worker A
  participant B as Worker B
  Q->>A: message, hidden for 5 min
  Note over A: job takes 20 min
  Q->>B: 5 min passed: SAME message
  Note over A,B: Duplicate work. Extend the timeout and be idempotent.
```

| Service | Model | Example |
|---|---|---|
| SQS | Queue: one consumer group takes each message | Test shards waiting for workers |
| SNS | Publish/subscribe: push to many | Notify several systems |
| EventBridge | Event bus with rules, schedules | "On deploy finished, run smoke tests" |
| Kinesis | Ordered stream, can be replayed | Live test events |
| Step Functions | Workflows with state and retry | Create environment → test → destroy |

**SQS details that come up:** standard queues deliver at least once, in approximate order. FIFO queues keep order inside a group and remove duplicates within a time window. After a consumer receives a message, it is hidden for the **visibility timeout**. If the consumer does not delete it in time, it appears again. After too many tries it goes to a **dead-letter queue**. Set the timeout longer than the job, or extend it while working.

### Common mistakes

- Assuming a message arrives once.
- No dead-letter queue or alarm.

### Say it in an interview

"SQS for work to be done once by someone, SNS to tell many, EventBridge to route events by rules."

## Observing

**What it is.** Seeing what your system does without logging into machines.

**How it works.** **CloudWatch** keeps logs, metrics and alarms. **CloudTrail** records who called which AWS API. **X-Ray** follows one request across services.

### A worked example

"Tests started timing out at 14:00." A CloudWatch graph shows database CPU rising at 13:58. CloudTrail shows a change to the database instance size at 13:57, made by a pipeline role. Three tools, three different questions.

### Step by step

1. Emit logs with ids.
2. Publish metrics.
3. Alarm on user-facing symptoms.
4. Trace slow requests.
5. Audit changes with CloudTrail.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Logs cost money | Set retention |
| 2 | Alarm on what needs action | Noise is ignored |

### In detail

- **CloudWatch:** metrics, logs, alarms. **X-Ray:** traces. **CloudTrail:** who called which AWS API.
- "Who deleted the bucket?" → CloudTrail. "Why is it slow?" → metrics and traces.

### Common mistakes

- Logs with no request id.
- Alarms nobody acts on.

### Say it in an interview

"CloudWatch for health, X-Ray for where time goes, CloudTrail for who changed what."

## Infrastructure code

**What it is.** AWS resources described in files: CloudFormation, CDK or Terraform.

**How it works.** The tool turns your files into API calls and keeps track of what it created, so it can change or remove it.

### A worked example

```ts
new s3.Bucket(this, 'Reports', {
  blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
  lifecycleRules: [{ expiration: Duration.days(30) }],
});
```

This CDK code states the safety and retention rules where a reviewer can see them.

### Step by step

1. Write the template or program.
2. Preview the change.
3. Apply through the pipeline.
4. Verify.
5. Destroy test stacks.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Console changes cause drift | Change the code |
| 2 | Protect stateful resources | Deletion protection and retention |

### In detail

CloudFormation is native templates. CDK writes them from TypeScript, so it suits you. Terraform works across clouds. CDK example:

```ts
const reports = new s3.Bucket(this, 'Reports', {
  blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
  enforceSSL: true,
  lifecycleRules: [{ expiration: Duration.days(30) }],
});
```

### Common mistakes

- Manual changes beside the code.
- Reviewing the code and not the change set.

### Say it in an interview

"The same code creates test and production environments with different parameters."

## Architecture: a test runner on AWS

**What it is.** A worked example that joins the pieces above.

**How it works.** Read it as one story: a request arrives, a job is queued, a worker picks it up, results are stored, and someone is told.

### A worked example

```mermaid
sequenceDiagram
  participant CI
  participant API
  participant Q as SQS
  participant W as Worker
  participant S as S3
  CI->>API: start run
  API->>Q: one message per shard
  W->>Q: take a shard
  W->>S: upload results and traces
  W->>Q: delete the message
  API-->>CI: combined result
```

### Step by step

1. A pipeline calls the service to start a run.
2. Test groups go to a queue.
3. Workers take them and run browsers.
4. Results and traces are stored.
5. A final step combines and notifies.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Workers are disposable | A lost one means the message returns |
| 2 | Scale on queue depth | Pay for what you use |
| 3 | Keep the run state in one place | Or results get lost or double counted |

### In detail

| Step | What makes it recoverable |
|---|---|
| Accept run 42 | Store that it exists before reporting success |
| Schedule shard 7 | Give the job a stable ID and make scheduling retryable |
| Finish attempt B | Store the artifacts where the next process can find them |
| Publish the final result | Update the logical shard once using the active attempt and current state |
| Delete the job message | Do it after the result is durable |

**Durable** means the result survives the worker stopping. **Atomic** means a state change happens as a single operation from the perspective of concurrent workers. If a worker writes a passing result and crashes before deleting the message, a second attempt can retrieve the existing terminal state or be rejected by the final update. An attempt-specific key preserves debug history. The run and shard IDs identify the single status a dashboard will count.

```mermaid
flowchart TD
  GH["GitHub Actions"]:::sys -->|"submit run"| API["API"]:::key
  API --> DB[("RDS: runs, results")]:::sys
  API --> Q["SQS: one message per shard"]:::key --> W["Workers: Fargate or EC2 Spot"]:::good
  W --> S3[("S3: traces, videos")]:::sys
  W -->|results| DB --> DASH["Dashboard"]:::good
  Q -->|"too many tries"| DLQ["Dead-letter queue + alarm"]:::bad
  EB["EventBridge: nightly, cleanup"]:::sys --> API
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Why: the queue absorbs bursts, workers scale on queue depth, a lost Spot worker lets its message reappear, a separate record per attempt preserves history, and only the authorized attempt can publish the final shard result. S3 stores large files separately from the result record.

Alternatives to mention: hosted runners (less work, less control), EKS (if the company already runs it).

### Common mistakes

- Workers keeping state on their own disk.
- No plan for a job that runs twice.

### Say it in an interview

"A queue between the request and the workers absorbs bursts and survives lost workers; I would cover duplicates with an idempotent result write."

## Cost control

**What it is.** Making sure you pay only for what gives value.

**How it works.** Know what charges by time (running machines, NAT gateways), by request and by stored size. Tag resources with an owner, set budgets and alerts, and stop what is idle.

### A worked example

Forty runners at an illustrative $0.20 an hour, left on all month, cost `40 × 0.20 × 730 = $5,840`. Running them 8 hours on 22 workdays costs `40 × 0.20 × 176 = $1,408`. Check real prices before quoting them.

### Step by step

1. Tag everything.
2. Look at the bill by service.
3. Find idle and oversized resources.
4. Set budgets and expiry.
5. Review monthly.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Data transfer and NAT can surprise | Look at them early |
| 2 | Cheapest is often not running | Scale to zero |

### In detail

Tag by team and environment, set budgets and alerts, stop idle environments at night, expire old artifacts, use Spot, watch NAT and cross-AZ traffic. Report **cost per pull request**; it is a number leaders understand.

### Common mistakes

- Idle runners overnight.
- No tags, so nobody knows who spends.

### Say it in an interview

"I track cost per test run, so that speed and cost can be traded openly."

## Reliability terms

**What it is.** Words for how much failure you can accept.

**How it works.** **RTO** is how long you may be down. **RPO** is how much data you may lose, measured in time. **Multi-AZ** survives the loss of a zone.

### A worked example

Backups every hour and a restore that takes two hours means: up to 1 hour of data lost (RPO) and at least 2 hours down (RTO). If the business can lose 5 minutes, hourly backups do not meet it, however reliable they are.

### Step by step

1. Ask the business how much downtime and data loss is acceptable.
2. Choose a design that meets it.
3. Practise failover and restore.
4. Measure the real values.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Lower RTO and RPO cost more | Match the need |
| 2 | Untested recovery is a guess | Drill it |

### In detail

- **RTO:** how long recovery may take. **RPO:** how much data, measured in time, you may lose.
- Recovery options from cheap to fast: backup and restore, pilot light, warm standby, active-active.
- The **Well-Architected** pillars: operational excellence, security, reliability, performance efficiency, cost optimization, sustainability.

### Common mistakes

- Backups that were never restored.
- Confusing data loss allowed (RPO) with downtime allowed (RTO).

### Say it in an interview

"RTO is time to recover, RPO is data we may lose; I would test both, not only document them."

## Build one thing (about 3 hours, optional but valuable)

1. Create an account with MFA. Do not use the root user. **Set a small budget alert first.**
2. With CDK or Terraform, create a private S3 bucket that expires objects after 7 days.
3. Create a role that only your GitHub repository's main branch may assume through OIDC, with permission only to put objects in that bucket.
4. Upload the lab's Playwright report from a workflow. Verify the object with a separate authenticated reader. If you also want to try a presigned download link, create it with an identity that has read permission for that object. Treat the link as temporary access to the report. [S3 presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html)
5. Destroy everything.

You can then say: "I've built keyless CI access to AWS with a least-privilege role." That is a real, specific claim.

## How to talk about your level

**What it is.** Honest wording for a skill you are still building.

**How it works.** Say what you have done, what you have only studied, and how you would learn the rest.

### A worked example

> "I've used S3 and IAM roles in a pipeline. I've studied ECS but haven't operated it in production. For your shards I'd start with Fargate and measure image pull time, because I expect that to matter."

### Step by step

1. Say what you have built.
2. Say what you have studied.
3. Explain how you would reason about the unknown.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Never claim experience you lack | Follow-ups reveal it |
| 2 | Show learning speed with an example | It counts in your favour |

### In detail

> "My AWS experience is hands-on but limited: I've set up S3, IAM roles with OIDC, and [what you did]. I understand how VPCs, ECS and SQS fit together and have designed with them, but haven't run them at large scale. In my last role I learned [X] in [time] when we needed it."

Precise honesty scores well. Bluffing fails at the second "why?".

### Common mistakes

- Claiming production experience you do not have.
- Saying "I don't know" and stopping there.

### Say it in an interview

"I have not run this in production. From what I know I would start like this, and verify these points."

## In depth: IAM, the part everybody asks

| Last successful step | First failure | Start checking |
|---|---|---|
| CI has a job token | Exchanging that token for AWS credentials fails | OIDC provider and role trust conditions |
| STS returns credentials for the role | S3 returns `AccessDenied` for an upload | Requested S3 action and resource, policies and denies |
| Upload succeeds | A download request is denied | Read permission for that object and any applicable key access |

**Trust** answers who can become the role. **Permission** answers what the resulting session can do. First identify the exact request that was denied. Then check the named action and the bucket or object involved. Granting broad permissions can mask the distinction and make it harder to explain the correct minimal change. [AWS IAM roles](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html)

**A role has two policies, and people mix them up:**

| | Trust policy | Permission policy |
|---|---|---|
| Question | **Who** may take this role? | **What** may the role do? |
| Picture | Who may borrow the key | Which doors the key opens |
| Example | "Jobs of repository acme/shop on branch main" | "Put objects into acme-test-reports" |

```json
{
  "Effect": "Allow",
  "Principal": { "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com" },
  "Action": "sts:AssumeRoleWithWebIdentity",
  "Condition": { "StringEquals": {
    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub": "repo:acme/shop:ref:refs/heads/main"
  } }
}
```

`sub` is the token's subject claim. Here it identifies the repository and branch. AWS checks that the GitHub trust policy includes a subject condition and that it has a meaningful value. A broad wildcard pattern can still grant access to more repositories or workflows than intended. Match the exact expected subject for the job. [AWS GitHub OIDC trust policy](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html)

**"Access denied": a method instead of guessing**

1. *Who am I really?* `aws sts get-caller-identity`. Surprisingly often it is another role than you think.
2. *What exactly was refused?* The message names the action and resource.
3. *Is there an allow?* Look for the precise ARN. `arn:aws:s3:::reports` is the bucket (for listing). `arn:aws:s3:::reports/*` is the objects (for reading and writing). Confusing the two is the most common S3 mistake.
4. *Is there an explicit deny?* In the bucket policy, a permission boundary or an organization rule.
5. *Is the object encrypted with a KMS key?* Then you also need permission for the key.

## In depth: following a packet

~~~mermaid
flowchart LR
  W["Worker in private subnet"]:::sys --> R{"Where does the route send it?"}:::key
  R --> N["Public NAT gateway"]:::sys --> I["Internet gateway"]:::sys --> P["Public package registry"]:::good
  R --> X["No usable route"]:::bad
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
~~~

The picture follows outbound IPv4 traffic to a public registry. A **route** chooses a path and traffic rules determine whether the connection may pass. Start diagnostics from the worker: resolve the hostname, try the connection, then check whether HTTP replies. A database login error indicates the connection reached a listener, so it points you farther up the path than a connection timeout. [AWS VPC route examples](https://docs.aws.amazon.com/vpc/latest/userguide/route-table-options.html)

**A worker in a private subnet downloads a package from npm:**

worker → route table says "everything outside: NAT" → NAT gateway in the public subnet → internet gateway → npm. The answer returns the same way. Nobody outside can *start* a connection to the worker.

**A user opens the site:** internet gateway → load balancer (public) → app (private) → database (private). The security groups form a chain: the app accepts only traffic *from the load balancer's group*, and the database only *from the app's group*. Referring to groups instead of IP addresses keeps working when machines change.

**The app cannot reach the database, and the connection times out.** A timeout means silence, so think of the network: security group of the database, then route tables, then network ACLs. "Password failed" would mean that the network is fine.

**Stateful and stateless, why it matters:** a security group remembers that you started the conversation, so the answer may enter. A network ACL does not. You must also allow the *reply* ports (1024-65535), and forgetting this gives a confusing timeout.

## In depth: choosing compute for 200 browser shards

| Quantity | Calculation |
|---|---|
| Total test work | 200 × 8 minutes = 1,600 shard-minutes |
| Ideal runtime with 50 slots | Four waves × 8 minutes = 32 minutes |
| Ideal runtime with 200 slots | One wave × 8 minutes = 8 minutes |

A **slot** is capacity for one shard at a time. The estimates assume equal shard durations, no queue wait, and instant startup. Name the actual time budget, measure image pulls and start times, and include retries. Then compare managed capacity with the staffing work to operate a pool yourself. A cheaper slot can still be an expensive choice if slow or interrupted runs block enough developers.

Each shard needs 2 CPUs, 4 GB and 8 minutes, and arrives in bursts.

| Option | For | Against | Verdict |
|---|---|---|---|
| Lambda | Starts fast, scales to many | 15-minute limit, awkward for browsers, limited debugging | Only for very small tests |
| Fargate | No machines to manage, pay per task | Slower start (often around a minute), no privileged containers | Good first version |
| EC2 Spot group | Cheapest, images stay cached on the machine | You manage scaling and interruptions | When the bill justifies the work |
| EKS | One platform for everything | A lot to operate | Only if it already exists |

**Say it like this:** "I'd start with Fargate, because our problem is feedback time, not infrastructure. When the monthly bill is higher than about a week of an engineer's time, I'd move the workers to Spot. The queue between them stays the same, so the change is contained."

**Spot interruption, handled:** if the worker gets a notice, it stops taking new work and prepares to exit. Treat other worker losses the same way. The unacknowledged job can reappear. Save each attempt under its own ID and use an atomic update so a stale attempt cannot overwrite the final shard status.

## Under fire: follow-ups with spoken answers

**"Why SQS between the API and the workers? Why not call the workers directly?"**
"Because then the API needs to know which workers are alive, and a burst of 500 shards has to be accepted immediately by someone. With the queue, the API is finished as soon as the message is stored. Workers take what they can. If one dies, its message comes back. The price is a bit more delay, and that I must handle duplicates."

**"What if a worker finishes the job but crashes before deleting the message?"**
"Then another one does the job again. That's normal with at-least-once delivery. So the job must be repeatable: results are written with a unique key, and files go to a path that depends on run, shard and attempt. I design for the duplicate instead of trying to avoid it."

**"Your test bucket costs $4,000 a month. What do you do?"**
"I look at what is in it before I delete anything. Usually it's traces and videos of *passing* tests that nobody opens. So: record only on failure, delete after 14 days with a lifecycle rule, and keep main-branch failures longer. Lifecycle rules also need to clean up incomplete multipart uploads, which are invisible in the normal listing and still cost money."

**"Multi-AZ is on. Do you still need backups?"**
"Yes. Multi-AZ copies everything immediately, including my mistake. If someone deletes a table, it's gone in both places. Multi-AZ is for a broken machine, backups are for a broken *change*. And a backup counts only after I've restored it once."

**"Have you run this at scale?"**
Answer honestly, then show reasoning: "No. I've built [what you did]. At larger scale I'd expect problems with [service limits, NAT cost, image pull time], and I'd test for that before I trust it." An interviewer can teach AWS details. They cannot fix a candidate who pretends.

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| How do you store AWS keys in CI? | "In encrypted secrets" | "I don't. The job proves who it is and gets credentials for an hour." |
| Why Fargate? | "It's serverless and scalable" | "It removes work we don't want now. It costs more per hour, and here is when I'd switch." |

## Check yourself

1. What makes a subnet public?
2. A shard takes 20 minutes, and the visibility timeout is 5. What happens?
3. Multi-AZ or read replica: which helps when the primary dies?
4. Why is a role better than an access key in CI?
