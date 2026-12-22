## Design A: device farm for 50 mobile teams
? What is the first decision, before any drawing?
+ Build or buy
- Which scheduler algorithm
- SQL or NoSQL for the device states
= Building needs a reason: secret hardware, data rules, very large volume.
? Why is cleaning the heart of the product?
= If it fails, the next team gets a mysterious failure and stops trusting the results.
? Why should jobs ask for "Android 14, 6 GB" and not for a model?
= Flexible requests match more devices, so waiting is shorter.

## Design B: feature flag service
? Which requirement decides the design?
+ Its failure must never take products down
- It has to store 10,000 flags
- Every change needs an approval in the UI
= So evaluation must be local, with rules in memory.
? Why is the flag key part of the hash?
= Otherwise the same 10% of users would be hit by every experiment.

## Design C: preview environments per pull request
? What is the central decision?
= Share what did not change: deploy only changed services and route to them by a header.
? Where does the header get lost?
+ In queues, unless you add it to the message
- In the gateway, because it removes all headers
- In the browser after the first page
= Every service must pass it on, and events need it in their attributes.

## Design D: load testing platform
? Why do generators send histograms?
= Histograms can be added. Averages and percentiles cannot.
? Two identical runs differ by 8%. What does a 5% change mean?
+ Nothing
- A small regression
- A small improvement
= Know the normal variation first.

## Switching the requirement
? Only 10 teams instead of 100. What changes for the test platform?
= No own platform: CI with shards and a results table is enough.

## Ladders
? Results for a pull request that has a newer push: what do you do with the work?
+ Cancel it
- Run it with lower priority
- Run it and hide the result
= The cheapest work is that which you drop.
? "Make it highly available." What do you ask?
= Of which part, and what does an hour of failure cost? Then design the degraded mode.

## The basics behind this chapter: numbers without fear
? What are the four steps of an estimate?
= Per day to per second (divide by 100,000), peak (times 3 to 5), storage, and a sentence "so this means that…".
? 1 million results a day at 500 bytes, 20,000 traces at 5 MB. What is the storage problem?
+ The traces: 100 GB a day
- The results: 180 GB a day
- Both need about the same space
= The results are only 0.5 GB a day.

## In depth: walking through a failure
? Which five questions do you ask for each box?
= What stops, what continues, what do users see, how does it recover, can something be done twice?

## Under fire: follow-ups with spoken answers
? "That's over-engineered." How do you react?
= Ask at which size, name what you would leave out, and what you keep at any size and why.
? How do you migrate 50 teams?
+ Two teams with real pain first
- All at once on an announced weekend
- The largest team first, to prove the scale
= Keep the old way available, then give it an end date.
