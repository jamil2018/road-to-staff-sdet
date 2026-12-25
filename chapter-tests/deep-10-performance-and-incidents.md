## Why latency explodes
? 20 ms of work, simple queue model. Utilization rises from 50% to 90%. How does the response time change?
+ From 40 ms to 200 ms
- From 20 ms to 36 ms
- From 40 ms to 72 ms
- From 20 ms to 200 ms
= 20 ÷ 0.5 and 20 ÷ 0.1. That is why people plan for 60-70% at peak.

## Reading a load test result
? 40 connections, all in use at 200 requests per second. A query takes 20 ms. What do you conclude?
+ Each is held for about 200 ms, mostly without a query
- The queries are too slow and need an index
- The pool is too small and needs 200 connections
- The database is at its limit and needs more CPU
= 40 ÷ 200 = 0.2 s. The code does something else while it holds the connection.
? p50 is stable and p99 jumps. What does this pattern tell you?
+ Some requests have to wait for something
- All requests do more work than before
- The load generator sends too few requests
- The measurement of p50 is wrong
= Most still get a free place. Look for a pool, a lock or a queue that is filling up.

## Is the difference real?
? How do you compare two versions fairly?
+ In turns, A B A B, several times
- First A for an hour, then B for an hour
- A today and B tomorrow at the same time
- Both at once on the same machine
= Then changes over the day affect both. First run A against A to learn the noise.
? Your performance gate stops at +10%, and the noise is 8%. What do you do first?
+ Reduce the noise, for example by counting queries
- Set the limit to 5%, to find more problems
- Repeat each failed run until it is green
- Turn off the gate for large pull requests
= Otherwise it cries wolf, and people learn to ignore it.

## Coordinated omission, in numbers
? One virtual user, 20 ms per request. The server freezes for 5 seconds. What does the report show?
+ One slow request among many fast ones
- 250 slow requests, one for each that was planned
- A gap without any requests, marked as an error
- An average of about 5 seconds
= About 250 requests would have arrived in the real world. Measure from the planned start, with an open model.

## SLOs: burn rate
? Why does a good alert combine a long and a short window?
+ The long one shows it matters, the short one that it lasts
- The long one is for day, and the short one is for night
- The long one finds errors, the short one finds latency
- The long one goes to leaders, the short one to engineers
= So the alert ends soon after the repair.
? The load balancer counts 200 answers, but users see "Something went wrong" with status 200. What do you change?
+ The SLI: the share of completed checkouts
- The SLO: from 99.9% to 99.99%
- The alert: from one hour to five minutes
- The load balancer: from layer 7 to layer 4
= Measure as near to the user as possible.

## A chaos experiment, worked
? Recommendations take 5 seconds, and so does the checkout. What is the repair?
+ A short timeout and an empty box as fallback
- More servers for the checkout service
- A longer timeout, so that all of it is shown
- Three attempts to load the recommendations
= Slow is worse than dead: it holds your connections. Then keep the experiment as an automated test.

## An incident, minute by minute
? The rollback did not help. Was it wrong?
+ No, it was cheap and removed a hypothesis
- Yes, since the cause was somewhere else
- Yes, since you must know the cause first
- No, since rollbacks always help a little
= "After" is not "because", but testing the cheap explanation first is right.
? Which action item is best?
+ "Automatic switch at 5% provider errors, Kim, 14 March"
- "Everyone checks the provider status more often"
- "Improve the monitoring of all of our dependencies"
- "Discuss with the provider why this has happened"
= It changes the system, and has a person and a date.

## Where does an SDET add the most here?
? You cannot prevent a certain kind of failure. How do you still lower the harm most cheaply?
+ Detect it faster and roll back faster
- Write a longer report after each failure
- Test it by hand before each release
- Warn the users about it in advance
= Harm = how often × how many × how long. This shortens the third part, and a canary lowers the second.

## Ladders
? A page calls 30 services. Each is slow in 1% of the calls. How many pages meet at least one slow call?
+ About 26%
- About 1%
- About 30%
- About 3%
= 1 − 0.99³⁰. Internal services need stricter targets than the page.
? The profile page is cached under the key `/profile`. What is the worst that can happen?
+ A user sees another user's data
- The page shows an old picture
- The cache needs too much memory
- The page is slower than before
= The key lacks the user. Test with two users, in both orders.

## The basics behind this chapter
? All spans in a trace are short, but the request takes 800 ms. What do you look for?
+ Gaps between the spans
- The span with the most calls
- Errors in the last span
- High CPU in the database
= It is waiting for a turn: a pool, a lock or a full thread pool.
? A trace shows 12 price calls one after the other. What helps most?
+ Load all prices with one call
- Give each call a shorter timeout
- Move the prices to a faster server
- Repeat the calls that are slow
= N+1. The connection is also free again sooner.

## In depth: how much load do I need?
? A million visits with 5 pages each, 36% of them in one hour. What is the average rate in this hour?
+ 500 per second
- 1,400 per second
- 100 per second
- 5,000 per second
= 1.8 million ÷ 3,600. Then add the peak factor and a reserve.

## Under fire: follow-ups with spoken answers
? Node on 8 cores shows 13% CPU, and all is slow. What do you suspect?
+ One core is at its limit
- The machine is nearly idle
- The memory is full
- The CPU display is broken
= One thread at 100% is 12.5% of eight cores. Look at the event loop delay.
? The database is at its limit. "We'll add app servers." What happens?
+ It gets worse, since each brings more connections
- It gets better, since the load is spread wider
- Nothing, since the database does not notice it
- It gets better, but only during the night
= Find the bottleneck first.
