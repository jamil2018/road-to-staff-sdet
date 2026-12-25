## Performance terms
? A service handles 300 requests per second, each taking 200 ms. How many are in progress at once?
+ 60
- 1,500
- 15
- 600
= Little's law: 300 × 0.2 s = 60.
? Server A reports p99 = 100 ms, server B p99 = 900 ms. What is the p99 of both together?
+ Unknown without the counts behind both values
- 500 ms, the average of the two values
- 900 ms, since the slower server decides
- 1,000 ms, because the two values add up
= Percentiles cannot be averaged. If B served only a few requests, the result is close to 100 ms. Combine the histograms.
? A server runs at 80% and answers in 50 ms (simple queue model, 10 ms of work). Traffic grows so that it runs at 95%. What do you expect?
+ About 200 ms
- About 60 ms
- About 95 ms
- About 1,000 ms
= 10 ÷ (1 − 0.95) = 200. The last percents before full load are the expensive ones.
? A pool has 10 connections, each held for 40 ms per request. What is the highest throughput?
+ 250 requests per second
- 400 requests per second
- 25 requests per second
- 2,500 requests per second
= 10 ÷ 0.04 s = 250. If the hold time doubles, the limit halves.

## Types of test
? A service gets slower over a day and is fast again after each restart. Which test would have shown this?
+ Soak
- Spike
- Stress
- Smoke
= It looks like a leak: memory, connections or files. Only hours at a steady load reveal it.

## Open and closed models
? A test with 50 virtual users shows a good p99, although the system hung for ten seconds. Why?
+ The waiting users sent nothing, so few slow samples exist
- The tool removes the slowest samples from the report
- Fifty users are too few to calculate a percentile
- The system answered from the cache during the pause
= Coordinated omission. With a fixed arrival rate, all requests of these ten seconds would count as slow.

## Planning a load test
? The load test uses 100 products, production has 2 million. How does this distort the result?
+ Too good, since almost everything comes from the cache
- Too bad, since the same rows are locked all the time
- Not at all, since the number of requests is what counts
- Only the error rate is wrong, the times are right
= Volume and variety of the data matter as much as the request rate.
? Throughput stops rising at 400 requests per second, while the server is at 30% CPU. What do you check first?
+ Whether the load generator itself is at its limit
- Whether the server needs a faster processor
- Whether the threshold in the script is too strict
- Whether production has the same number of servers
= After that: pools, locks and downstream limits. Low CPU means that the work waits somewhere.

## Observability
? A developer adds the user ID as a label to a metric. What is the problem?
+ Each value creates a new time series, which gets expensive
- Metrics can only have labels that contain numbers
- The percentiles of the metric become less precise
- The label would appear in the traces as well
= Unlimited values belong in logs or traces.
? A request passes six services and takes 4 seconds. Which signal shows most quickly where?
+ A trace
- Error logs of each service
- The CPU metric of each service
- The SLO dashboard
= Metrics say that, traces say where, logs say why.

## SLI, SLO, SLA, error budget
? SLO 99.9%, 5 million requests a month. 4,000 have failed by day 10. What follows?
+ 1,000 failures are left, so reliability work gets priority
- The SLO is broken, so penalties are due to the customer
- 46,000 failures are left, so there is no need to act
- All is well, because 4,000 is less than 0.1%
= The budget is 5,000. 80% is gone after a third of the time. Penalties belong to an SLA.

## Chaos engineering
? A team without dashboards wants to switch off production servers at random. What do you recommend?
+ First monitoring, a hypothesis and a stop switch, then a small test in staging
- Start immediately, because only production shows how the system really behaves
- Switch off only one server per week, and wait for customers to report problems
- Leave it, because chaos engineering makes sense only for very large companies
= Without measuring, you would learn nothing and still cause damage.

## Incidents
? Errors rise two minutes after a deploy. You are not sure whether it is the cause. What now?
+ Roll back, since it is cheap and can be undone
- Read the diff until the cause is certain
- Wait ten minutes to see whether it settles
- Ask the author of the change to explain it
= Mitigate first. If the errors stay, say that the hypothesis was wrong and continue.
? Which question belongs in a blameless review?
+ "What made this step seem reasonable at the time?"
- "Who approved the pull request, and why?"
- "Why did the engineer not follow the rules?"
- "How do we make sure that people are more careful?"
= "Be more careful" is not an action. Change the system so that the mistake is harder to make, or found sooner.

## In depth: reading a load test
? Throughput is flat at 310, app CPU 56%, database CPU 41%, 20 of 20 connections in use. What is the best next step?
+ Find out what holds each connection for so long
- Double the number of app servers behind the balancer
- Raise the pool to 100 connections
- Move the database to a larger machine
= Neither CPU is full. A connection held during an external call is a typical cause; a larger pool may only move the pressure.

## In depth: alerts from an error budget
? SLO 99.9% over 30 days. The error rate is now 1%. How long does the budget last?
+ About 3 days
- About 10 days
- About 30 hours
- About 43 minutes
= Burn rate 1% ÷ 0.1% = 10, and 30 ÷ 10 = 3 days.

## Under fire: follow-ups with spoken answers
? Performance tests in CI fail at random by 15%. What do you check on each pull request instead?
+ Counts, such as queries and bytes per request
- The time, with a limit that is 50% higher
- The time, as an average of all tests together
- Nothing, since performance is seen only in production
= Counts are stable on noisy machines. Measure time nightly on a fixed machine against the previous version.
