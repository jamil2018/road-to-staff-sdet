## Case 1: resumable upload of files up to 5 GB
? How do you test part boundaries without 5 GB files?
+ Make the part size configurable
- Compress the files before the upload
- Test only with files below one part
= Changing the design so that it can be tested is the staff answer. Keep one real large upload nightly.
? What is the first risk, and its check?
= A corrupt file reported as success. Property: checksum before equals checksum after, for random sizes and failing parts.

## Case 2: search
? There is no single right result. Name two metamorphic checks.
= Capital letters do not change results. Adding a filter never adds a result.
? "Items must be findable quickly." What is missing for a test?
= An agreed number, for example 30 seconds at p95.

## Case 3: one-time login codes
? Five tries per code for each account. Why is this not enough?
+ An attacker can use very many accounts
- Users often mistype their code
- Six digits are only 100,000 values
= With 200,000 accounts one success is expected. Add limits per address and for the whole system.
? Besides each arrow in the state diagram, what do you test?
= Each missing arrow: a used, expired or replaced code, and another person's code.

## Case 4: "Migrate the billing database with no downtime"
? Which step is the best test, and why?
= Reading from both and comparing: it uses all production data.
? What must a rehearsal of the way back include?
+ Data written after the switch
- A completely empty new database
- Only rows that existed before the backfill
= Those rows are what a naive way back loses.

## Case 5: you have two days
? What do you trade when time is too short?
= Coverage for a smaller blast radius: flag, 1% of users, office hours. And write down what is untested and who accepted it.

## Choosing pre-release or production checks
? Hard to undo and visible before release, such as a wrong payout. Where do you catch it?
+ With deep tests before release
- With a canary and monitoring
- With a customer survey
= Easy to undo and visible only in production suits a canary.

## Ladders
? When is the classic pyramid wrong?
= For thin services that are mostly queries and calls. There, integration tests carry the weight.
? "80% coverage everywhere." What do you propose?
= Agree with the goal, then coverage on changed lines as information, mutation testing for critical modules, and escapes as the result measure.

## Case 6, fully spoken: price estimate for a ride
? Which single question changed the plan?
+ Is the estimate binding?
- Which map service do we use?
- How many rides are there per day?
= A binding estimate is a contract for five minutes, with a clock boundary and possible rule changes.
? Why separate the calculation from fetching data?
= As a pure function it can be tested with thousands of cases in milliseconds.

## Under fire: follow-ups with spoken answers
? "Your risk list is wrong. Fraud is the biggest one." How do you react?
= Accept the knowledge, ask which kind, move it to the top, say what changes and what you would drop.
