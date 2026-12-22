## Foundations
? What does a second Availability Zone protect against?
+ The failure of one data center group
- A deleted table
- The failure of the whole region
= AZs are separate buildings in one region. Deleted data is gone in both; a region failure needs a second region.
? Your managed RDS database has a weak password and is broken into. Whose responsibility?
= Yours. AWS patches the system below; data, access and configuration are always your part.

## IAM: who may do what
? One policy allows an action, another explicitly denies it. Result?
+ Denied
- Allowed
= An explicit deny always wins, and the default without any policy is also deny.
? Why is a role better than an access key in CI?
= The credentials are temporary and nothing is stored that could leak.

## Networking
? What makes a subnet public?
+ A route to an internet gateway
- Its name
- A security group that allows everything
= Private subnets reach out through a NAT gateway, and nobody outside can start a connection to them.
? What does "stateful" mean for a security group?
= It remembers connections: replies to allowed traffic are allowed automatically. A network ACL does not.

## Compute
? A job takes 25 minutes. Which service is out?
+ Lambda
- Fargate
- EC2
= Lambda has a limit of 15 minutes.
? When are Spot instances suitable for tests?
= When shards can be repeated safely, because the machine can be taken back with two minutes' notice.

## Storage and data
? Multi-AZ or read replica: which one helps when the primary dies?
+ Multi-AZ
- Read replica
= Multi-AZ is for failover, replicas are mainly for read load.

## Messaging
? A job takes 20 minutes, the visibility timeout is 5. What happens?
= The message appears again and another worker does the same job. Extend the timeout, and make the job idempotent.
? One event should reach three systems. SQS alone or SNS/EventBridge?
+ SNS or EventBridge
- One SQS queue for all
= In a queue, one consumer takes each message.

## Observing
? "Who deleted the bucket?" Where do you look?
+ CloudTrail
- CloudWatch metrics
- X-Ray
= CloudTrail records the calls to AWS APIs and who made them.

## Infrastructure code
? What does a lifecycle rule on a report bucket do for you?
= It deletes old objects automatically, which limits cost and the storage of sensitive traces.

## Architecture: a test runner on AWS
? Why can a worker disappear without losing work?
= Its message was not deleted, so it becomes visible again. Results have a unique key (run, shard, attempt), so a repetition does no harm.

## Cost control
? Which cost number do leaders understand best?
= Cost per pull request, because it relates money to work.

## Reliability terms
? RTO and RPO: what do they mean?
= RTO: how long recovery may take. RPO: how much data, measured in time, may be lost.

## Build one thing (about 3 hours, optional but valuable)
? What do you do before you create any resource?
+ Set a budget alert and do not use the root user
- Request higher limits, so that nothing is blocked
- Buy reserved capacity, because it is cheaper
= A forgotten resource is the most common beginner's cost.

## How to talk about your level
? Why is precise honesty better than "I know AWS well"?
= Bluffing fails at the second "why?" and then damages everything else you said. Say what you built and what you have not run.

## In depth: IAM, the part everybody asks
? Trust policy or permission policy: "Jobs of repository acme/shop on main may become this role."
+ Trust policy
- Permission policy
= Trust: who may take the role. Permission: what the role may do.
? What is the risk of `repo:acme/*` in the `sub` condition?
= Every repository of the organization can take the role.
? Uploading is denied although `s3:PutObject` is allowed. Name two causes.
= Wrong ARN (bucket instead of bucket/*), an explicit deny, a missing permission for the KMS key, or you are another role than you think.

## In depth: following a packet
? The app gets a timeout to the database. Security group or password?
+ Security group
- Password
= Silence means network. A wrong password would give an answer.

## In depth: choosing compute for 200 browser shards
? Why start with Fargate and perhaps move to Spot later?
= It removes operating work while the problem is feedback time. When the bill justifies the effort, only the workers change; the queue stays.

## Under fire: follow-ups with spoken answers
? Multi-AZ is on. Why do you still need backups?
= Multi-AZ copies mistakes at once. Backups protect against a broken change, and count only after a tested restore.
