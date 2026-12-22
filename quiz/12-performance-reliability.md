## Performance terms
? 500 requests per second at 200 ms each. How many are in progress?
+ 100
- 2,500
- 40
= Little's law: 500 × 0.2.
? Why can you not average the p99 of ten servers?
= Servers have different amounts of traffic, and percentiles do not add up. Combine the histograms, then calculate.
? Service time 10 ms, utilization rises from 90% to 95%. Response time in the simple model?
+ From 100 ms to 200 ms
- From 100 ms to 105 ms
= Service time ÷ (1 − utilization). That is why systems seem fine and then suddenly are not.

## Types of test
? Which test finds a memory leak?
+ Soak
- Spike
- Smoke
= It holds the load for hours.

## Open and closed models
? Why can a closed model hide a freeze?
= The virtual users wait too, so hardly any requests are sent and few slow samples are recorded: coordinated omission.

## Planning a load test
? What is the first question when planning?
+ Which decision will this test support?
- Which load testing tool do we want to use?
- How many virtual users can we afford?
= Goal first, then a model of the real traffic, targets, environment and data.

## Observability
? What do metrics, traces and logs each tell you?
= Metrics: that something is wrong and since when. Traces: where. Logs: why.

## SLI, SLO, SLA, error budget
? "99.9% of checkouts succeed within 1 s over 30 days." What is it?
+ SLO
- SLI
- SLA
= The measured share is the SLI, the target is the SLO, a contract with penalties is the SLA.
? What does a team do when the error budget is spent?
= Reliability work goes before new features, by a rule agreed in advance.

## Testing in production
? Name three safety rules.
= Marked test accounts, no side effects on real users, excluded from business metrics, a quick stop switch.

## Chaos engineering
? What do you need before the first experiment?
= A definition of normal, a hypothesis, monitoring, the smallest possible reach, and a stop switch.

## Incidents
? What comes first?
+ Mitigation: roll back, flag off
- Analysis: find the root cause
- Writing: begin with the review
= The root cause can wait. Users cannot.

## In depth: reading a load test
? p95 jumps, CPU is at 55%, the connection pool is 20 of 20. Bottleneck?
= The pool: requests wait for a connection. Before enlarging it, check why each connection is held so long.

## In depth: alerts from an error budget
? What does burn rate 1 mean?
+ The budget lasts exactly for the period
- Exactly 1% of all requests fail now
- The budget will be gone in one hour
= Current error rate ÷ allowed error rate. At 14.4, a 30-day budget lasts about two days.

## In depth: an incident, minute by minute
? The rollback did not help. Was it a mistake?
= No. It was cheap, quick and removed one hypothesis. The mistake would be to keep defending it.

## Under fire: follow-ups with spoken answers
? "Performance tests in CI are flaky." What do you measure instead of time?
= Counts: queries, bytes, allocations. Measure time nightly on a fixed machine, several runs, against the previous version.
? "The average is 200 ms. Good?"
= Cannot be said. Ask for p50, p95 and p99 by endpoint, and what the user is trying to do.

## Questions with model answers
? p50 is stable and p99 tripled. How do you search?
= Something affects a minority. Split p99 by instance, endpoint, customer and region, then compare slow traces with normal ones.
