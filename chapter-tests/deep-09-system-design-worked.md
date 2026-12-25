## Design A: device farm for 50 mobile teams
? 10,000 device-minutes fall into 500 minutes. Peak is three times the average, 75% of the devices are usable. How many do you need?
+ 80
- 20
- 60
- 45
= 20 on average, 60 at peak, 60 ÷ 0.75 = 80. Then look at the peak per model.
? What is your first question before you design a device farm?
+ Whether buying it from a vendor is cheaper
- Which database stores the state of devices
- How many phones fit on one host
- Which framework the teams use
= Build only for special hardware, data rules or a very large volume.
? A phone still has a dialog open from the previous team, and the next test fails. Which part of the design failed?
+ The cleaning between two jobs
- The matching of job and device
- The lease of the device
- The upload of the video
= A device is only free after a passed check. And report "device health" apart from "test failed".
? A host with 10 phones dies. What should happen?
+ Leases expire, jobs run elsewhere, one alarm for the host
- Ten alarms, and the jobs are reported as failed
- The jobs wait until the host has been repaired
- All of the jobs in the farm are started again
= One cause, one alarm. Developers see a delay, not a failure.

## Design B: feature flag service
? "A failure of the flag service must never take products down." What follows from this?
+ Services evaluate flags locally, from rules in memory
- The flag service runs in three regions at once
- Each service asks twice before it gives up
- The flag service gets its own large database
= No network call per evaluation. If nothing is available, a default in the code applies.
? A flag goes from 10% to 20%. Some users who had the feature lose it. What is wrong?
+ The group does not come from a stable user hash
- The relay needed more than ten seconds
- The flag key was included in the hash as well
- The percentage may only be doubled once
= With `hash(flag + user) % 100 < percent`, growing never removes anyone.
? Parallel tests disturb each other because they switch the same flag. What do you change?
+ Tests set flags per request or context
- Tests that use flags run one after the other
- Each test resets the flag at the end
- Tests may run only with the default values
= Never set flags globally in tests.

## Design C: preview environments per pull request
? 300 pull requests a day, 40 services. What is the central decision?
+ Start only what changed, and share the rest
- Start all services, but with less memory
- Allow only ten previews at the same time
- Start all services, but only during the night
= Requests are routed by a header, and each service must pass it on.
? How do you make sure that no preview is left behind?
+ On close, on expiry, and by a daily comparison
- On close, since each pull request is closed one day
- By a message to the author after one week
- By a limit on the number of environments
= Never rely on one of them: events get lost.

## Design D: load testing platform
? 20 generators measure latency. What does each one send to the controller?
+ A histogram
- Its p99
- Its average
- Its slowest request
= Histograms can be added. Percentiles and averages alone cannot be combined correctly.
? Two identical runs differ by 8%. The new version is 5% slower in one run. What do you report?
+ No provable difference yet
- The new version is 5% slower
- The new version is 3% faster
- The platform is broken
= Know the normal variation first, then repeat in pairs.

## Switching the requirement
? The test platform must now run code from strangers. What changes first?
+ Isolation: micro-VMs, no shared nodes, no network
- Speed: more workers and smaller batches
- Storage: results are kept for seven years
- Reporting: one dashboard for each stranger
= Ordinary containers share the kernel.

## Ladders
? A newer push arrives while the tests for the older one are still in the queue. What is best?
+ Cancel the old run
- Finish both in order
- Give the old run a higher priority
- Merge the two runs into one
= The cheapest work is the work that you drop.
? The results database is down. What should CI do?
+ Run the tests and upload the results later
- Stop all merges until it is back
- Report all of the tests as failed
- Skip the tests and allow the merges
= Design the degraded mode, then each part needs less availability.

## The basics behind this chapter: numbers without fear
? 3 million results a day. How many writes per second, on average and at a peak of five times?
+ About 30 and 150
- About 3 and 15
- About 300 and 1,500
- About 3,000 and 15,000
= Divide by 100,000. One ordinary database is enough, and saying this is the purpose of the estimate.
? 10,000 traces of 5 MB a day, kept for 14 days. How much storage?
+ About 700 GB
- About 50 GB
- About 7 TB
- About 70 GB
= 50 GB a day × 14. So object storage with an expiry rule.

## In depth: walking through a failure
? The scheduler crashes after it assigned a device. What prevents a second assignment after the restart?
+ The lease in the database, set by a conditional update
- The memory of the scheduler, which is saved on a crash
- A pause of two minutes before it continues
- The phone, which refuses a second connection
= Nothing is only in memory. Then even two schedulers at once are allowed.

## Under fire: follow-ups with spoken answers
? "That won't scale." What is a strong reply?
+ "To what size? The first limit I see is at about [x]"
- "It will scale, because the cloud grows by itself"
- "Then I'd use Kafka, Kubernetes and sharding now"
- "We can think about scaling when the time comes"
= Numbers, the first limit, and the one thing that you prepare now because it is hard to add later.
