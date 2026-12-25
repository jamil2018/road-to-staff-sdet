## How AWS decides: allowed or not?
? A role in account A should read a bucket in account B. The role's policy allows it, access is denied. What is missing?
+ An allow in the bucket policy of account B
- An access key from account B
- A second allow in the role's policy
- A VPC that contains both of the accounts
= Between accounts you usually need both sides. Within one account, one allow is generally enough.
? "Not authorized to perform sts:AssumeRole" in the CI job. What do you read first?
+ The trust policy of the role
- The permission policy of the role
- The bucket policy
- The security group of the runner
= The trust policy says who may become the role. The permission policy says what it may do afterwards.
? The trust policy for GitHub contains `repo:acme/*`. What is the problem?
+ Each repository of the organization can take the role
- Only public repositories can take the role
- The role works only on the main branch
- The role never expires for these repositories
= Limit `sub` to a repository and branch or environment. This condition is the whole protection.
? `s3:PutObject` is allowed on the right path, but uploads are denied. The bucket is encrypted with a KMS key. What now?
+ Give the role permission to use the key
- Turn off the encryption of the bucket
- Allow `s3:*` instead of `s3:PutObject`
- Make the bucket readable for everyone
= The key has its own permissions. This is a frequent trap.

## Follow one packet
? The runner gets "connection refused" from the API. Which cause fits?
+ The process listens only on 127.0.0.1
- The subnet has no route to the API
- The security group blocks the port
- The network ACL blocks the reply ports
= Refused means that the machine answered. The other three give a timeout.
? How should the API's security group allow the runners, whose addresses change all the time?
+ By naming the runners' security group as the source
- By a list of all addresses, updated each night
- By allowing the entire address range of AWS
- By a network ACL with the same addresses
= Then no addresses have to be maintained.

## Compute for browser tests: a real decision
? 20 developers, 100 hours of tests a month, no special needs. What do you choose?
+ Hosted CI runners
- EC2 Spot with an own image
- A Kubernetes cluster for tests
- Fargate with an own scheduler
= At low use, your working time is dearer than the minutes. Compare again when the hours grow.

## SQS, worked with numbers
? 600 messages of 30 seconds each should be done in 3 minutes. How many workers?
+ 100
- 60
- 200
- 20
= 600 × 30 ÷ 180.
? The workers scale on CPU, and the queue still grows. Why?
+ Browser workers mostly wait, so their CPU stays low
- CPU is measured only once per hour by AWS
- The queue uses the CPU of the workers
- Workers with a low CPU are stopped at once
= Scale on backlog per worker, and alarm on the age of the oldest message.
? Why is a maximum of 1 receive before the dead-letter queue a bad idea with Spot machines?
+ Each interruption would send good work there
- Spot machines cannot delete any messages
- The queue would deliver each message twice
- The dead-letter queue would be too expensive
= The attempt counts although the message is not at fault. Three is a reasonable start.

## Lambda: the questions they ask
? 500 parallel calls, and the database refuses connections. Why, in the standard model?
+ Each call has its own environment with its own connection
- Lambda opens one connection for each line of code
- The connections stay open for 15 minutes in any case
- All calls share a connection, and it is overloaded
= One environment handles one request at a time. Limit the concurrency or use RDS Proxy.
? A user sometimes sees the name of another user. The handler stores `currentUser` in a global variable. What happened?
+ The environment was reused for the next request
- Two requests ran at once in one environment
- Lambda copied the variable to all environments
- The name came from an old version of the function
= Globals survive between calls: good for connections, bad for user data. Test two users in sequence.

## DynamoDB in five sentences
? The partition key is `status` with the values "passed" and "failed". What happens under load?
+ Nearly all traffic hits one partition
- The table refuses keys with so few values
- Each query has to read the entire table
- The items get sorted by time automatically
= A hot key. Choose a key with many values, such as the run ID.

## S3 for test reports
? You create a presigned URL for 7 days with a role's temporary credentials. After an hour it is dead. Why?
+ The credentials behind it have expired
- The bucket deletes files after one hour
- Presigned URLs can be opened only once
- The link was opened from another network
= The link never lives longer than what signed it.

## When one zone fails
? Three zones share the load equally. Up to which use per zone can you lose one?
+ About 66%
- About 90%
- About 50%
- About 33%
= Two zones must carry what three did: 3 × 66% ≈ 2 × 100%. With two zones, the limit would be 50%.

## Ladders
? NAT costs 40% of the test bill. What do you do first?
+ VPC endpoints for S3 and the image registry
- Fewer tests in each of the pull requests
- A larger NAT gateway for more traffic
- Runners in a public subnet with public addresses
= Images and packages then no longer pass through NAT.
? The plan of an infrastructure change is green. What do you still not know?
+ Whether it works: permissions, limits, behavior
- Which resources will be created or deleted
- Whether the syntax of the files is right
- Whether a bucket is meant to become public
= Deploy it to a sandbox account, check the behavior, destroy it.

## Under fire: follow-ups with spoken answers
? "It's only the test account, so give CI administrator rights." What do you answer?
+ "Then anyone who can open a pull request is an administrator"
- "Fine, since the test account contains nothing of value"
- "Fine, as long as we store the key in a secret"
- "No, because AWS does not allow this for CI roles"
= The pipeline runs new code from everyone. Start small and extend when something is refused.
