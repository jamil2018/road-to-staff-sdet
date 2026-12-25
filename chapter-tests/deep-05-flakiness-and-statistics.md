## Small rates become big problems
? 1,000 tests, each with 0.2% false failures. How many runs are clean, roughly?
+ 14%
- 98%
- 80%
- 37%
= n × p = 2, and e⁻² ≈ 14%.
? You move 1,500 of 2,000 tests out of the blocking set. p stays 0.1%. What happens to the share of clean runs?
+ It rises from about 14% to about 61%
- It rises from about 14% to about 25%
- It stays the same, since p did not change
- It rises from about 14% to about 99%
= From n × p = 2 to 0.5. Fewer blocking tests help at once, without repairing one.

## How sure are you that it is fixed?
? A test failed 3% of the time. After the fix you want 95% confidence. How many clean runs?
+ About 100
- About 30
- About 20
- About 300
= Rule of three: 3 ÷ 0.03.
? It failed 4% of the time, and 25 runs after the fix are clean. How likely is that without any fix?
+ About 36%
- About 4%
- About 1%
- About 96%
= 0.96²⁵ ≈ 0.36, or e⁻¹. No evidence yet.
? With a slower CPU the test fails in 50% of the runs. How many clean runs under this stress are about enough?
+ 5
- 60
- 2
- 100
= 0.5⁵ ≈ 3%. Making the failure frequent first is the cheapest evidence.

## What retries hide
? A real race occurs in 10% of the runs. You allow *two* retries. How often is the build red because of it?
+ 0.1%
- 1%
- 3.3%
- 10%
= 0.1³. Record each pass on retry, or this bug stays invisible.

## Detecting flakiness in data
? A test fails in five unrelated pull requests within an hour. What do you check first?
+ Whether it fails on main as well
- Whether the five authors work in one team
- Whether the test was written recently
- Whether it passes on your own machine
= Main may be truly broken. If it fails there in every run, it is a regression, not a flake.
? What is the strongest evidence that a test is flaky?
+ Red and green on the same commit and configuration
- A failure rate that has risen since last week
- A failure in a pull request that changed only text
- A comment by the author that it is unstable
= Same code, same environment, different result: this is the definition.

## Grouping failures
? `Timeout after 5012 ms on order 881` and `Timeout after 5007 ms on order 97` appear as two problems. What is missing?
+ Replacing numbers and IDs before the hash
- A longer hash with fewer collisions
- An AI model that compares the texts
- A list of all known order numbers
= Normalize, add the top frames of the stack, then hash.

## A worked investigation
? The message "Saved" appears before the server has answered. Your test then reloads and finds the old value. What is the right repair?
+ The app shows "Saved" only after the answer
- The test waits two seconds before the reload
- The test waits for the network to be idle
- The test checks only the message, not the value
= A user who closes the tab loses the change. The flake revealed a product bug.

## Sharding theory
? Work 40 minutes, setup 2 minutes, 8 shards. Time and machine-minutes?
+ 7 and 56
- 5 and 40
- 7 and 42
- 5.25 and 42
= 2 + 40/8 = 7. Each shard pays for its own setup: 8 × 7 = 56.
? The suite has 60 minutes of tests, one of them takes 9 minutes. You use 30 shards. How fast can it be at best, without setup?
+ 9 minutes
- 2 minutes
- 11 minutes
- 30 minutes
= The longest test is the lower limit. Split it before you buy machines.

## Ladders
? "200 tests are in quarantine, and all builds are green." What do you ask?
+ Which risks are uncovered now, and how old is each entry?
- How many more tests can be moved into quarantine?
- Who wrote these tests, and why are they so bad?
- Can we delete the results, to save storage?
= A quarantine that only grows is deletion without a decision.
? The formula says 37% clean runs, you measure 60%. What is the most likely reason?
+ Failures come in groups, for example from one bad machine
- The formula is valid only for more than 10,000 tests
- The tests have become more stable in the meantime
- Someone deletes failed runs from the statistics
= It assumes independence. Treat the groups as infrastructure with their own owner.

## In depth: which flake first?
? Test A: 5%, 20 runs a day, 10 minutes lost. Test B: 0.4%, 1,000 runs a day, 20 minutes lost. Which costs more per day?
+ B, about 80 minutes against 10
- A, because its rate is much higher
- Both cost nearly the same
- B, about 800 minutes against 100
= A: 1 failure × 10. B: 4 failures × 20.

## In depth: a rare failure and a rule against false accusations
? You check 1,000 tests per pull request and accuse all that look suspicious at the 1% level. What happens?
+ About ten innocent tests are accused each time
- About one innocent test is accused each time
- No innocent one, since 1% is very strict
- About a hundred are accused each time
= Whoever tests many hypotheses must be stricter. Confirm with new runs.

## Under fire: follow-ups with spoken answers
? A colleague is sure about the cause of a flake. What do you ask for?
+ Making it worse, so that the test fails more often
- A second colleague who is of the same opinion
- A longer explanation with the source code
- A repair, followed by ten green runs
= If the suspected cause is right, the failure rate must follow it.
