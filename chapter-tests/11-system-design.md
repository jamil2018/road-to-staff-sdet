## The structure
? "Design a system to run our tests." What is your first sentence?
+ "Who uses it, and what hurts today: speed, trust or cost?"
- "I'd use a queue, autoscaled workers and an object store."
- "I'll start with the database tables, since they are the core."
- "How many machines am I allowed to use for this?"
= Requirements choose the design. Drawing before asking is the most common mistake.
? Which sentence follows the trade-off formula completely?
+ "Pull over fixed shards because of p95; it costs messages; I'd switch if setup were expensive"
- "Pull is the better option, because workers balance themselves and big companies use it as well"
- "Fixed shards and pull both have advantages, so it depends on what the team prefers"
- "Pull over fixed shards, because it scales better and is more modern in its design"
= Choice, requirement, cost, and the condition for changing it.

## Building blocks
? The cache answers 95% of the reads. It restarts empty at peak. What does the database get?
+ About 20 times its usual read load
- About 5% more read load than usual
- About twice its usual read load
- The same load, but spread over more time
= Normally it sees 5% of the reads, now all of them. Test the cold start and limit concurrent rebuilds.
? Login sessions live in the memory of each app server. You add a second server. What happens?
+ Users are logged out when they reach the other server
- Users see the site twice as fast as before
- Nothing, because the load balancer copies the memory
- Sessions are merged at the next request
= The servers are not stateless. Move sessions to a shared store or a signed token.
? A dependency gets slow. Every service calls it three times without pause, and it dies. What was missing?
+ Backoff with jitter, a retry budget and a circuit breaker
- A larger timeout, so that each call can finish
- More retries, so that at least one call succeeds
- A second load balancer in front of the dependency
= Immediate retries multiply the load at the worst moment.
? Work arrives at 120 jobs per minute, and workers finish 100. You add a queue. What happens?
+ The queue grows without end
- The queue balances it out over time
- The workers become faster
- 20 jobs per minute are lost
= A queue handles bursts, not permanent overload. Add workers or reduce the work.
? "History of one test over all runs" is slow. Results are partitioned by run ID. Best answer?
+ Keep a second table by test ID, and pay with double writes
- Partition by date instead, since history is about time
- Partition by team, since each test belongs to a team
- Remove the partitions and use one larger machine
= The key follows the most important query; a second one needs its own table. Date gives a hot partition for all of today's writes.
? Two services in a row, each 99.9% available. What does the user get, at best?
+ About 99.8%
- 99.9%
- About 99.99%
- About 99.0%
= Dependencies in series multiply.

## Design 1: distributed test execution platform
? The estimate shows 28,000 browser-hours a day if each pull request runs everything. What is the right use of this number?
+ Make test selection a requirement of the design
- Order enough machines for 28,000 hours
- Mention it, then continue with the drawing
- Move all browser tests to the nightly run
= An estimate has value when it changes the design.
? A worker loses its network in the middle of a batch. How should this appear to the developer?
+ Not at all: the batch is repeated and counted as infrastructure
- As failed tests, so that somebody looks at them
- As flaky tests, because they passed at the second try
- As a cancelled run that must be started again
= If infrastructure problems look like test failures, people learn to ignore failures.

## Design 2: flaky test management
? Teams put failing tests into quarantine to get green builds. Which rule helps most?
+ A limit per team and an expiry date
- A public list of the teams with the most tests
- A longer time in quarantine for difficult tests
- Quarantine only for tests older than one year
= Also require approval for critical tests, and keep running and reporting them.

## Design 3: test data service
? A test crashes while it holds a "premium user" from the pool. How does the user come back?
+ The lease expires and a cleaner takes the user back
- The next test asks the crashed one to release it
- An administrator resets the pool every morning
- The user is deleted together with the test's logs
= A lease with a time limit handles crashes without anyone noticing them.

## Design 4: an ordinary product, notifications
? During a campaign with 5 million emails, login codes arrive after 20 minutes. What was wrong in the design?
+ Codes and campaigns share the same lane
- The email provider was too cheap
- Codes were sent without an idempotency key
- The preferences were checked at send time
= Different urgency needs separate queues and workers.

## In depth: one deep dive, fully argued
? In the pull model, batches last 5 seconds. What is the disadvantage?
+ Too much overhead for starting and queue calls
- A slow machine delays the entire run
- A dead worker costs a lot of repeated work
- The queue cannot hold so many messages
= The next two are the problems of batches that are too large. 30-60 seconds is a reasonable start.

## Under fire: follow-ups with spoken answers
? "I don't agree with your choice of SQL here." How do you react?
+ Ask what worries them, then answer with your numbers and your limit
- Change to NoSQL, because the interviewer probably has a reason
- Explain again, more slowly, why SQL is the best choice
- Suggest to use both, so that everybody is satisfied
= Neither give in at once nor defend by reflex. Say which number would change your mind.
? "What is the weakest part of your design?" Which part should you name first?
+ The part that fails silently, such as test selection
- The part that is the most expensive to run
- The part that you have explained the least
- The part that uses the newest technology
= Loud failures get repaired. A wrong green result does damage unnoticed, so say how you measure it.
