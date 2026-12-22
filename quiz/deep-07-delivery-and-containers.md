## Batch size: the idea behind CI/CD
? "Won't daily releases reduce quality?" Your answer?
= Small changes fail less often, and when one does there is one suspect instead of fifty. At 2% risk each, 50 changes are clean with only about 36%.

## What a gate costs
? Which two mistakes can a gate make?
= It lets a bug through, or it stops a good change. Both have a price that you can calculate.
? A check finds real bugs but is slow, and the damage is easy to undo. Where does it run?
+ After the merge, with an alert to its owner
- Before the merge, as a blocking check for everyone
- Nowhere, because slow checks should be deleted
= If the damage were hard to undo, it would block the deploy.

## Canary analysis that is honest
? With what do you compare the canary?
+ A fresh instance of the old version
- The average of all old instances last week
- The oldest instance that is still running
= A new instance has a cold cache, so compare like with like.
? What can a canary not find?
= Problems at full load, slow leaks, rare customers, damage already written to the data.

## Database changes during a rolling update
? You rename a column over four releases. Which step is the point of no return?
+ Dropping the old column
- Adding the new nullable column
- Reading from the new column while writing both
= Everything before can be undone.

## What a container really is
? Why is mounting the Docker socket into a CI job dangerous?
= It practically gives away the host.
? What must PID 1 in a container do?
= React to SIGTERM and collect finished child processes. A shell often does neither.

## CPU throttling: the silent cause of flakes
? Limit 1 CPU, 8 busy threads. What happens in each 100 ms?
+ They run for 12.5 ms, then stand still
- They run at one eighth of the speed all the time
- The container is killed and started again
= The average looks fine and tests time out.

## The life and death of a pod
? Why do errors appear at every deployment, and how do you repair it?
= SIGTERM and the removal from traffic happen in parallel. Wait a moment in `preStop`, then shut down gracefully.

## Debugging, worked
? Exit code 137, reason "Error", events: "liveness probe failed". Memory?
+ No, Kubernetes killed it because of the probe
- Yes, 137 always means that memory ran out
- No, the program ended itself with an error
= 137 says only SIGKILL. Read the reason and the events.

## Supply chain
? Why pin a CI action to a full commit hash?
= A tag can be moved to other code, a full hash cannot.

## Ladders
? The build takes 12 minutes, but people wait 25. Where is the rest?
+ In the queue for a runner
- In the parallel steps that end early
- In the upload of the artifacts after the build
= Measure from push to result.
? When does a rollback not work?
= After data was written in a new format, or when clients already depend on the new API.

## The basics behind this chapter
? You delete a pod by hand and it comes back. Why?
= Reconciliation: a controller compares wish and reality and creates it again. Change the description instead.

## In depth: the cost of slow feedback, calculated carefully
? Why present 72 hours a week and not 216?
= People do other work while they wait. If someone finds the naive error, your other numbers lose their value too.

## Under fire: follow-ups with spoken answers
? The canary was fine, at 100% the site went down. A likely cause?
+ A limit that depends on total load
- An error in how the page looks
- Too many users in the canary group
= For example database connections. Compare consumption per instance and go up in steps.
? "Our customers are banks." How do you still deploy daily?
= Separate deployment from release: deploy switched off, turn on at the agreed date with approval.
