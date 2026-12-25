## Foundations
? Which of these is AWS's job, not yours?
+ Updating the operating system below Lambda
- Updating the operating system on your EC2 machine
- Choosing a strong password for your RDS database
- Closing a public S3 bucket
= The more managed the service, the less you patch. Data and permissions are always yours.
? Your service must survive the loss of one data center group, but not of a whole region. What is enough?
+ Two or more Availability Zones in one region
- Two regions with data copied between them
- One Availability Zone with a larger machine
- Two accounts in the same Availability Zone
= Zones have separate power and network. A second region costs more, and protects against a rarer case.

## IAM: who may do what
? A role allows `s3:*`. The bucket policy explicitly denies deleting objects for everyone. Can the role delete?
+ No, an explicit deny always wins
- Yes, the role's policy is more specific
- Yes, since `s3:*` includes deleting
- Only if the role is used by an administrator
= Default is deny, an allow opens, and an explicit deny closes whatever the allows say.
? How should a GitHub workflow get access to AWS?
+ Take a role through OIDC, limited to the repository and branch
- Use an access key that is stored as an encrypted secret
- Use an administrator's key that is changed every 90 days
- Log in with a user name and password at the start of the job
= Nothing is stored, and the credentials live only for a short time.

## Networking
? A worker in a private subnet must download packages, but nobody outside may reach it. What does it need?
+ A route to a NAT gateway
- A route to an internet gateway
- A public IP address
- A load balancer in front of it
= NAT allows only connections that start inside. A direct route to an internet gateway would make the subnet public.
? The security group allows the request, but the reply never arrives. A strict network ACL is in place. Why?
+ ACLs are stateless, so reply ports must be allowed too
- Security groups are stateless, so replies are blocked
- ACLs work only in public subnets
- The ACL is checked before the DNS name is resolved
= A security group remembers the connection, a network ACL does not.

## Compute
? A nightly job takes 40 minutes in a container and nobody wants to manage servers. What fits?
+ Fargate
- Lambda
- EC2 with a fixed machine
- API Gateway
= Lambda ends at 15 minutes, and EC2 brings a machine to look after.

## Storage and data
? The dashboard makes reads slow, while writes are fine. What helps?
+ A read replica
- Multi-AZ
- A second NAT gateway
- A larger S3 bucket
= A standard Multi-AZ standby is for failover, not for read load. Expect the replica to be slightly behind.
? A developer needs one private trace from S3 for an hour. What is the cleanest way?
+ A presigned URL
- A public bucket for one hour
- An access key for the developer
- An email with the trace attached
= Temporary access to one object. Note that anyone who has the link can use it until it expires.

## Messaging
? Jobs take up to 20 minutes, the visibility timeout is 5. What do you see?
+ The same job is done by several workers
- Jobs disappear after five minutes
- All jobs go to the dead-letter queue at once
- Workers wait until the timeout is over
= The message appears again while it is still being worked on. Extend the timeout, and make the job repeatable.
? "Deployment finished" should start smoke tests, inform a chat and write a log. Which service receives it?
+ EventBridge or SNS
- One standard SQS queue
- RDS with a trigger
- CloudTrail
= One event, several receivers. In one queue, only one consumer would get each message.

## Observing
? A security group was changed last night, and nobody admits it. Where do you find out who it was?
+ CloudTrail
- CloudWatch metrics
- X-Ray
- VPC Flow Logs
= It records the calls to AWS APIs with their identity. Flow Logs show traffic, not changes.

## In depth: IAM, the part everybody asks
? A role may `s3:PutObject` on `arn:aws:s3:::reports`. Uploads are denied. What is wrong?
+ The ARN names the bucket, not the objects in it
- The action should be `s3:UploadFile`
- The role needs an access key to upload
- The trust policy must name the bucket
= Objects are `arn:aws:s3:::reports/*`. Mixing the two up is the most common S3 mistake.

## In depth: following a packet
? The app cannot connect to the database: "password authentication failed". What do you know?
+ The network is fine
- The security group blocks the app
- The route table has no entry
- The database is in the wrong subnet
= The database answered. Blocked traffic would be silence, so a timeout.

## In depth: choosing compute for 200 browser shards
? A Spot machine gets its two-minute notice in the middle of a shard. What should the worker do?
+ Stop taking work and let the message return to the queue
- Finish the shard, whatever time it needs
- Delete the message, so that nobody repeats the shard
- Report the shard's tests as failed
= Another worker takes it. The unique key (run, shard, attempt) makes duplicates harmless.

## Under fire: follow-ups with spoken answers
? "Multi-AZ is on, so we can stop the backups." What is your answer?
+ "It copies our mistakes at once, so we still need them"
- "Yes, because the data exists in two places now"
- "Only if both zones are in different regions"
- "Yes, if we also have a read replica"
= Multi-AZ helps against a broken machine, backups against a broken change. A backup counts after a tested restore.
