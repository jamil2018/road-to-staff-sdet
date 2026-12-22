## Why latency explodes
? Why do people plan for 60-70% utilization at peak?
= Waiting time explodes near 100%. From 90% to 95% the simple model doubles the response time.

## Reading a load test result
? p99 jumps, p50 is stable, CPU 55%, connections 50/50. What is it?
+ Requests wait for a connection
- The CPU is overloaded
- The network is too slow for the load
= Then ask why each connection is held for so long.
? 50 connections, 300 requests per second. How long is each one held?
+ About 167 ms
- About 20 ms
- About 6 seconds
= 50 / 300. If queries take 20 ms, the code holds the connection while doing something else.

## Is the difference real?
? What do you run before comparing version A with version B?
= A against A, to know the normal variation. Then alternate the runs.

## Coordinated omission, in numbers
? A server freezes for 10 seconds. How many slow requests does a closed test with one user record?
+ One
- About 1,000
- None
= It waits too, so it sends nothing. An open model shows the truth.

## SLOs: burn rate
? Burn rate 14.4. How long does a 30-day budget last?
+ About 2 days
- About 14 days
- About 2 hours
= 30 / 14.4.
? Why does the alert use a long and a short window?
= The long one shows that it matters, the short one that it is still happening.

## A chaos experiment, worked
? Why is a slow dependency worse than a dead one?
= A dead one answers no at once. A slow one holds your connections until you are down too.

## An incident, minute by minute
? Which one is a good action item?
+ Automatic switch at over 5% provider errors, with owner and date
- Everybody will be more careful with releases from now on, as agreed by the team
- Improve the monitoring of all of our systems as soon as there is time for it
= It changes the system and somebody owns it.
? A release and a failure happen together. What do you keep in mind?
= "After" is not "because". Roll back because it is cheap, and keep looking.

## Where does an SDET add the most here?
? What is the formula for user harm?
= How often × how many × how long. Prevention, canaries and fast rollback each lower one factor.

## Ladders
? A page makes 50 calls. How many pages meet the p99 of a service?
+ About 39%
- About 1%
- About 50%
= 1 − 0.99⁵⁰. So internal services need stricter targets.
? Which cache bug is the most dangerous?
= One user's data shown to another, because the key lacks the user.
? "Production is slow", but all dashboards look normal. What now?
= You measure in the wrong place: client side, DNS, CDN, queue waiting time, one region or customer.

## The basics behind this chapter
? All queries take 10 ms, the request 800. What do you look for in the trace?
+ Gaps between the spans
- The span with the most database rows
- Spans with a wrong name
= Gaps show waiting for a turn: a lock or a pool.

## In depth: how much load do I need?
? 3.6 million pages in two hours. What is your target per second?
= 500 on average, times 3 for peaks = 1,500, plus 30% reserve: about 2,000.
? Checkout is only 5% of the traffic. Why include it?
= It writes and locks, so it is often the real limit.

## Under fire: follow-ups with spoken answers
? The database is the limit. What do more app servers do?
+ They make it worse
- They help a little
- They change nothing
= Each brings its own connections.
? "The review says human error." What is missing?
= Why it was possible and why nobody noticed. Change the system, not the person.
