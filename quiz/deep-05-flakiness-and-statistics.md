## Small rates become big problems
? 2,000 tests with a false failure rate of 0.1%. Share of clean runs?
+ 14%
- 86%
- 98%
= 0.999²⁰⁰⁰ ≈ e⁻² ≈ 14%.

## How sure are you that it is fixed?
? It failed 5% of the time. How many clean runs give about 95% confidence?
+ About 60
- About 20
- About 500
= Rule of three: 3 / 0.05 = 60 (exactly 59).
? How do you get better evidence with fewer runs?
= Make the failure more frequent first, for example with a slow CPU, and repeat under the same stress.

## What retries hide
? A real bug appears in 5% of runs. With one retry, how often is the build red?
+ 0.25%
- 2.5%
- 5%
= Both must fail: 0.05². Retries hide rare bugs as well as noise.

## Detecting flakiness in data
? 1 failure in 2 runs. Why not quarantine it as "50% flaky"?
= Too little data. Demand a minimum number of runs or use a cautious estimate.
? Many tests failed on one machine in the same minute. What do you conclude?
= Infrastructure. Do not blame the tests.

## Grouping failures
? How do you make a fingerprint?
= Normalize the message (IDs, numbers, times, addresses), add the top stack frames, hash it.

## A worked investigation
? The save response was delayed by 2 s and the test failed every time. What did that prove?
+ The page said "Saved" before the server confirmed
- The test needed a longer timeout
- The read replica was behind the primary
= An optimistic message: a product bug, since users can lose changes too.

## Sharding theory
? 60 minutes of work, 3 minutes of setup, 10 shards. Time and machine-minutes?
= 9 minutes and 90 machine-minutes.
? What limits the time, however many machines you have?
= The longest single test, plus the setup.

## Ladders
? Which flake do you repair first?
+ The one with the most minutes lost
- The one with the highest failure rate
- The one that was reported first
= Impact = rate × runs × people blocked × minutes.
? The formula assumes independent failures. What happens in reality?
= Failures come in groups, for example from one slow machine. So the share of clean runs is often higher than calculated.

## The basics behind the formulas
? How do you calculate "at least one of 100 tests fails"?
= 1 minus the probability that none fails.
? 300 clean runs. What do you know with 95% confidence?
+ The failure rate is below about 1%
- The failure rate is zero
- The failure rate is below about 5%
= 3 / 300.

## In depth: which flake first?
? Test A fails 8% in a nightly run, B 0.5% on 900 pull request runs a day. Which costs more?
= B, because it runs far more often and blocks people.

## In depth: a rare failure and a rule against false accusations
? You check 500 tests at the 2% level. How many look suspicious by chance?
+ About ten
- None
- About one
= That is why a second step with new runs is needed.

## Under fire: follow-ups with spoken answers
? "Our flake rate is 2%." What do you ask?
= 2% of what? Of test executions it is terrible, of builds it is good.
? New tests run 50 times before the merge. What do you still miss?
= Rare flakes, such as 0.1%. For those you need the statistics from main.
