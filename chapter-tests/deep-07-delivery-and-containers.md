## Batch size: the idea behind CI/CD
? Each change has a 1% chance to cause trouble. A monthly release contains 70. How often is it clean?
+ About 50% of the time
- About 99% of the time
- About 30% of the time
- About 93% of the time
= 0.99⁷⁰ ≈ 0.49. And if it fails, there are 70 suspects.

## What a gate costs
? A slow, unreliable check finds real bugs, and the damage would be easy to undo. Where does it belong?
+ After the merge, with an alert to an owner
- Before the merge, blocking everybody
- Nowhere, since it is unreliable
- Before the deploy, blocking the release
= Block only with fast and reliable checks. If the damage were hard to undo, block the deploy and make it faster.
? "This gate found one serious bug last year." Which number do you put next to it?
+ The hours lost by good changes that it stopped
- The number of tests that belong to the gate
- The number of people who know the gate
- The minutes that one run of the gate takes
= A gate makes two kinds of mistakes. Then compare with running the same check after the merge.

## Canary analysis that is honest
? Normal error rate 0.1%. The canary got 2,000 requests and has 4 errors. What do you say?
+ Too little data, 2 would be expected
- Roll back, the error rate has doubled
- Go on, 4 errors are not worth looking at
- Go on, since 0.2% is below 1%
= Small numbers vary a lot by chance. Longer canary or a larger share.
? Error rate and latency of the canary are perfect, but orders fell by 30%. What happened, probably?
+ Something visible to users is broken, without an error
- The canary gets fewer requests than the old version
- The old version has a problem, not the new one
- Orders always fall while a canary is running
= A dead "Buy" button causes no error. Watch business signals, relative to the traffic.

## Database changes during a rolling update
? Which step makes it impossible to go back to the version that still uses `name`?
+ Dropping the column `name`
- Adding the column `full_name`
- Reading from `full_name`
- Copying the old rows in batches
= That is why it comes last, in a release of its own.
? How do you catch dangerous migrations automatically before the merge?
+ Apply the migration, then run the *previous* version's tests
- Apply the migration, then run the new version's tests
- Apply the migration twice, one after the other
- Compare the number of tables before and after
= During a rolling update, old code runs on the new schema.

## What a container really is
? A CI job mounts the Docker socket and runs code from pull requests. What is the risk?
+ The code can take over the entire host
- The code can fill the disk with images
- The code can stop only its own container
- The code can read only public images
= Whoever controls the Docker daemon practically has the host.
? The app never receives SIGTERM, though Kubernetes sends it. `CMD npm start` is the start command. What is likely?
+ A shell or npm is PID 1 and does not pass it on
- The grace period of 30 seconds is too short
- The app runs as a user without root rights
- The container has too little memory
= Use the exec form with the program itself, or an init such as `tini`.

## CPU throttling: the silent cause of flakes
? Limit 2 CPUs, 8 busy threads, a period of 100 ms. How long does everything stand still in each period?
+ 75 ms
- 25 ms
- 50 ms
- 0 ms
= 200 ms of CPU time ÷ 8 threads = 25 ms of work, then a pause.

## The life and death of a pod
? How do you prove that deployments lose no requests?
+ Constant traffic during a rollout, zero errors allowed
- A request before and a request after the rollout
- A look at the readiness probe during the rollout
- A test of the new version in the staging environment
= Few teams have this test. The usual repair: `preStop` wait plus orderly shutdown.

## Debugging, worked
? All pods restart. `describe` shows exit code 137, reason "Error", and "liveness probe failed: timeout". What do you do?
+ Look at what the liveness probe calls
- Double the memory limit of the pods
- Move the pods to other nodes
- Remove the readiness probe
= Not OOMKilled. If the probe asks the database, a slow database restarts everything.

## Supply chain
? Why is `uses: some/action@v4` riskier than a full commit hash?
+ The tag can be moved to other code
- The tag is loaded more slowly
- The tag works only in public repositories
- The tag gets no security updates
= A hash cannot change. Let a bot suggest updates as visible pull requests.

## Ladders
? The build takes 11 minutes, people wait 26. Where do you look?
+ Time in the queue for runners
- The slowest unit test
- The size of the image
- The number of steps in the build
= Measure from push to result, not only the build.
? Preview environments with routing by header work, except for events. What is missing?
+ The header in the message attributes
- A separate cluster for the queue
- A longer lifetime of the messages
- A second gateway behind the queue
= Messages do not carry the header by themselves.

## The basics behind this chapter
? You delete a faulty pod by hand, and an identical one appears. Why?
+ The controller restores the described state
- The node had stored the pod in its cache
- The deletion needs 30 seconds to take effect
- The pod was protected by the readiness probe
= Reconciliation. Change the description, not the running thing.

## In depth: the cost of slow feedback, calculated carefully
? You save 500 runs a week 12 minutes each. How do you present this to a director?
+ "100 hours, and if a third really waits, about 33"
- "100 hours of working time a week, exactly"
- "A lot of time, though nobody can measure it"
- "12 minutes, which is not much per person"
= State the assumption, and show that it still pays off if you are wrong by a factor.

## Under fire: follow-ups with spoken answers
? "The canary was fine, at 100% the site broke." Which cause fits best?
+ Each new instance opens twice as many connections
- One kind of request fails in the new version
- The new version shows a wrong text on one page
- The canary ran with a cold cache at first
= A canary finds errors per request, not those that depend on total load. Compare consumption per instance.
