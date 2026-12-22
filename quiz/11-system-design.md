## The structure
? Say the trade-off formula.
= I choose A over B because of a requirement. The cost is C. I would switch if D.
? What do you do in the first eight minutes?
+ Clarify requirements, scope and scale
- Draw the main components and arrows
- Choose the database and the queue
= Requirements choose the design. Drawing first is the most common mistake.

## Building blocks
? 90% of reads hit the cache, and it restarts empty. What happens to the database?
+ It gets about ten times its usual load
- Its load rises by about 10 percent
- Nothing, since the cache refills itself
= Normally it sees only 10% of the reads. Test the cold start.
? Why delete a cache entry after a write instead of updating it?
= Two parallel writes can update the cache in the wrong order. After a delete, the next read loads the truth. Keep a TTL as well.
? Work arrives faster than it is done, on average. Does a queue help?
+ No, it only grows
- Yes, it absorbs everything
= A queue handles bursts, not permanent overload.
? Why is the date a bad partition key for test results?
= All of today's writes hit one partition: a hot partition. The key must spread load and fit the most important query.
? 10 million requests a day: roughly how many per second?
+ About 100 on average
- About 10 on average
- About 10,000 on average
= A day has about 100,000 seconds. Multiply by 3 to 5 for the peak.

## Design 1: distributed test execution platform
? How did the estimate change the design?
= Running everything for each pull request needs 28,000 browser-hours a day. So test selection became a requirement.
? Why keep infrastructure failures apart from test failures?
= Otherwise tests are wrongly marked flaky, and people learn to ignore red results.

## Design 2: flaky test management
? Which evidence for flakiness is the strongest?
+ Mixed results on the same commit
- A test that is slower than others
- A failure on the main branch
= Same code, different result. The others can have ordinary causes.
? How can quarantine be abused, and what prevents it?
= Teams hide failing tests there. Limits per team, an expiry date, and approval for critical tests.

## Design 3: test data service
? Why create data through product APIs and not by direct inserts?
= So that business rules hold and the data is valid.
? What is a lease for?
= Two tests never use the same item, and it comes back automatically after a crash.

## Design 4: an ordinary product, notifications
? Why do login codes have their own queue?
= A marketing campaign must not delay them. Different urgency needs separate lanes.

## In depth: the first ten minutes, as a transcript
? What do you gain by calculating the load before drawing?
= It can show that the obvious solution is too expensive, and gives you a real trade-off to discuss with the interviewer.

## In depth: one deep dive, fully argued
? When are fixed shards better than workers that pull small batches?
= When an expensive setup per group would be repeated. Pulling is better against slow or dying machines.

## Under fire: follow-ups with spoken answers
? "What is the weakest part of your design?" What is a good answer like?
+ A real weakness, plus how you detect and limit it
- "I don't see any weak part in this design"
- A list of ten small problems without an order
= Naming your own weakness first is a staff signal. A failure that is silent deserves the most attention.
? Results storage is down. What should a developer see?
= "Results delayed", not "failed". Tests continue and results are written later.

## What moves the grade to staff
? Name three things.
= For example: narrows the problem and questions its value, lets numbers decide, small first version, covers migration, ownership and cost, names weaknesses first.

## Common mistakes
? "I'd use Kafka and Kubernetes" as a first sentence. What is wrong?
= Products are named before needs. The interviewer sees no requirement behind the choice.
