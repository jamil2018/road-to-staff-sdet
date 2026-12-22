## How AWS decides: allowed or not?
? A role in account A reads a bucket in account B. Where must it be allowed?
+ On both sides
- Only in the role's own policy
- Only in the policy of the bucket
= Inside one account, one of the two is usually enough.
? "Not authorized to perform sts:AssumeRole." Where do you look first?
= At the trust policy: who may become the role. Also check the caller's own permission.
? What happens without a `sub` condition in the trust policy for GitHub?
= Potentially any workflow on GitHub can take the role.

## Follow one packet
? "Connection refused", not a timeout. What do you check?
+ Whether the process listens on 0.0.0.0
- The route table of the subnet
- The outbound rules of the runner's security group
= Routes, security groups and network ACLs normally show up as timeouts.
? How do you allow the runners without maintaining addresses?
= The API's security group names the runners' group as its source.

## Compute for browser tests: a real decision
? What belongs in the comparison besides the EC2 bill?
= The cost of the engineer who looks after it.
? What does a worker do after a Spot interruption notice?
= Take no new work, finish or give back the batch, upload partial results, exit.

## SQS, worked with numbers
? 400 messages of 60 s, done within 5 minutes. How many workers?
+ 80
- 40
- 400
= 400 × 60 / 300.
? Which number should trigger scaling?
+ Backlog per worker
- Average CPU of the workers
- Number of messages sent since midnight
= Browser workers can wait with low CPU while the queue grows.

## Lambda: the questions they ask
? 100 parallel requests, database limit 100 connections. What is the risk?
= Each environment may open its own connection, so the database runs out. Use RDS Proxy or limit the concurrency.
? Why is user data in a global variable a security bug?
= The variable survives between calls in the same environment, so the next user can get it.

## DynamoDB in five sentences
? Why is `status` a bad partition key?
+ It has few values, so one partition gets hot
- It changes, and DynamoDB forbids text keys
- It cannot be combined with a sort key
= Spread the load, and design from the questions you will ask.

## S3 for test reports
? The link was valid for 7 days and died after an hour. Why?
= It was signed with temporary role credentials, and those expired.

## Multi-account thinking
? What is the main advantage of a separate test account?
= A wrong permission there cannot reach production. Cost and cleanup get easier as well.

## When one zone fails
? Two zones, each at 60%. One fails. What happens?
+ The other is overloaded, at 120%
- The other takes over with 40% in reserve
- AWS moves the machines to a third zone at once
= With three zones, stay below about 66%.

## Ladders
? NAT is 40% of the bill. Why, and what helps?
= Runners download images and packages through it. VPC endpoints, a pull-through cache, baked images.
? What does `terraform plan` not show?
= Whether it works: permissions, limits, real behavior. Deploy to a sandbox and check.

## The basics behind this chapter: one test run through AWS
? The queue grows but no workers start. Two possible causes?
= The wrong metric for scaling, or an account limit.
? A message appears again while its worker is still busy. What is wrong?
+ The visibility timeout is too short
- The queue has too many consumers
- The worker deleted it too early
= Extend it, or send heartbeats.

## In depth: a bill, taken apart
? Why begin with NAT and S3, although EC2 is the largest item?
= They are done in an afternoon with hardly any risk. Spot needs changes in the workers.

## Under fire: follow-ups with spoken answers
? The worker can't reach S3. What do you ask first?
+ Is it a 403 or a timeout?
- How large is the file?
- Which region is the cheapest?
= 403: role, bucket policy, key. Timeout: endpoint or route.
? SQS or Kafka for test shards?
= SQS: a task that one worker does once. A stream fits when several systems read the same event or replay it.
