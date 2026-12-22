## The one problem behind most others
? A payment call times out. What does the client know?
+ Nothing about whether it was charged
- That the charge did not happen
- That the charge happened, but the answer was lost
= Lost request and lost response look the same. So make repeating harmless.

## Idempotency, properly
? Why "insert the key and see" and not "look first, then insert"?
= A unique constraint makes it atomic. Looking first leaves a gap in which two requests both see nothing.
? Same key, different request body. What should the service do?
+ Return an error
- Return the saved response of the first request
- Process it as a new request
= The key was reused for something else.

## Isolation levels through their failures
? Two doctors go off duty at the same time and nobody is on call. What is this called?
+ Write skew
- Lost update
- Dirty read
= They changed different rows, so snapshot isolation sees no conflict.
? How do you test for a race without hoping?
= Control the order: two connections, or a pause between read and write, so that the bad order happens every time.

## Indexes: enough to answer three whys
? When does an index on `email` not help?
= With `LOWER(email)` (unless the expression is indexed), with a leading wildcard, or if most rows match.
? Why do missing indexes escape tests?
= With 100 test rows a full scan is always fast. Check the plan or the rows examined on realistic volume.

## Consistency models
? Save the profile, reload, old name. Which promise is broken?
+ Read your writes
- Monotonic reads
- Eventual consistency
= The write went to the primary, the read to a replica that is behind.
? Say CAP in one honest sentence.
= While the network is split, a system either refuses some requests or risks inconsistent answers.

## Queues: ordering and duplicates
? "Paid" (v2) arrives before "created" (v1). What protects you?
= A version number: ignore an event that is older than the current state.
? Which property test covers duplicates and wrong order at once?
= Shuffle and duplicate a valid list of events. The final state must equal the clean run.

## Distributed locks and fencing
? Who must check the fencing token?
+ The storage
- The lock service
- The worker, before it writes
= A paused worker believes that it still has the lock.

## Retry storms
? Three layers each try three times. How many calls for one user action?
+ 27
- 9
- 6
= Retry at one layer, with backoff, jitter and a budget.

## Ladders
? What do contract tests miss?
= Meaning: a field that changes from dollars to cents keeps its shape.
? Why is a very long polling limit bad?
= It hides a broken promise. Use the agreed limit and record the actual delay.

## The basics behind this chapter
? Which "partition" does CAP mean?
+ The network one
- The data one
= Machines cannot reach each other.
? Few conflicts on a row: optimistic or pessimistic lock?
= Optimistic: check the version at the end. With many conflicts everybody would repeat all the time.
? How do you avoid deadlocks between two transfers?
= Always lock in the same order, for example by ascending ID.

## In depth: proving exactly one effect
? Which assertion matters most in the test with 20 parallel payments?
+ The provider saw exactly one charge
- All answers have status 200
- All answers arrive within one second
= Only the outside system knows how often money moved.
? How do you show that this test can fail?
= Remove the unique constraint. It must turn red.

## Under fire: follow-ups with spoken answers
? The event arrives before the data is in the database. Likely cause and fix?
= It was sent before the commit. Use an outbox: store the event in the same transaction and publish it afterwards.
? Can you order events from several machines by time?
= No, clocks differ and can jump. Use a version number per entity.
