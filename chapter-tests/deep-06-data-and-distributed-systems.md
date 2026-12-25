## The one problem behind most others
? A fake provider in your test always reports a timeout and does nothing. Which important case is missing?
+ It does the work, and then reports a timeout
- It reports a timeout twice in a row
- It answers quickly with an error 400
- It needs a second longer than the timeout
= Lost answers look like lost requests. Only this fake shows whether a repetition charges twice.

## Idempotency, properly
? The service crashes after the charge was saved and before the key was saved. What does the client's retry do?
+ It charges again
- It gets the saved answer
- It gets a 409
- It gets a 404
= Key, effect and answer must be saved in one transaction.
? Two different users send the same key by chance. What should happen?
+ Both are processed, since a key belongs to one user
- The second one gets the answer of the first one
- The second one gets an error, since the key is used
- Both are rejected, since the key is not safe
= Otherwise one user could read the answer of another.
? A request with the same key arrives while the first one is still running. A good answer?
+ 409, try again later
- 200, with an empty body
- 500, internal error
- 201, with a second object
= The result is not known yet. Waiting for the first would also be possible.

## Isolation levels through their failures
? Two workers read "balance 100", one writes 110, the other 120. What is the simplest repair?
+ `SET balance = balance + 10` in one statement
- Reading the balance twice before writing
- A replica for the second worker
- An index on the balance column
= A lost update. The database then does reading and writing in one step. A version check also works.
? Rule: at least one test account stays free. Two workers each see two free ones and each take a *different* one. Why does snapshot isolation not help?
+ They change different rows, so there is no conflict
- It allows reading data that was not committed
- It works only within one table
- It locks the rows for too short a time
= Write skew. Use serializable, or lock the rows that the rule reads.

## Indexes: enough to answer three whys
? Index on `(user_id, created_at)`. Which query benefits least?
+ `WHERE created_at > '2026-01-01'`
- `WHERE user_id = 7`
- `WHERE user_id = 7 ORDER BY created_at DESC`
- `WHERE user_id = 7 AND created_at > '2026-01-01'`
= Like a phone book: by last name first. A first name alone means searching everywhere.
? A list of 50 orders is fast in all tests and slow in production. Which check would have warned you?
+ At most 3 queries per request
- The answer in under 500 ms on a test machine
- 100% coverage of the repository class
- The right order of the 50 entries
= N+1 is invisible with little data. Counting queries does not depend on the amount or the machine.

## Consistency models
? You reload a page three times and see: new, old, new. Which promise is broken?
+ Monotonic reads
- Atomic writes
- Idempotency
- Isolation of transactions
= You went back in time, since the reads went to different replicas.
? Everything runs normally, no network is split. Do you still have a trade-off?
+ Yes, latency against consistency
- No, CAP applies only during a split
- Yes, availability against security
- No, unless a replica is missing
= That is the "else" in PACELC, and the daily choice.

## Queues: ordering and duplicates
? All events of a large customer are in one partition, and it falls behind. Only the order *per order* matters. What do you change?
+ The order ID becomes the key
- The customer gets a queue of their own
- The partition gets more consumers
- The key is removed completely
= Choose the key by what must stay in order. Within a group, only one consumer reads a partition.
? One broken message blocks an ordered partition. Who decides whether it is skipped?
+ The business, since order is lost if you skip
- The consumer, since it knows the error
- The queue, after a fixed number of attempts
- Nobody, since messages may never be skipped
= Dead-letter queue and lost order, or stop. Both have a price.

## Distributed locks and fencing
? Worker A pauses for 40 seconds, its lease of 30 seconds expires, B takes over. A wakes up and writes. What prevents damage?
+ The storage rejects A's older token
- A checks the clock before it writes
- The lease is extended to 60 seconds
- B waits ten seconds before it starts
= A may pause again right after its check. Only the storage sees both writes.

## Retry storms
? Four layers, each tries three times in total. The lowest service fails. How many calls does it get for one user action?
+ 81
- 12
- 7
- 64
= 3⁴. Retry in one layer, with backoff, jitter and a budget.

## Ladders
? A field `amount` changes from dollars to cents. The contract test stays green. What would have helped?
+ A name such as `amountCents` and examples with meaning
- A stricter check that `amount` is a whole number
- A contract test that runs twice as often
- A check that the field is always there
= Contracts see the shape, not the meaning.

## The basics behind this chapter
? 500 workers all change the same row all the time. Which lock?
+ Pessimistic, or nearly all would have to repeat
- Optimistic, since nobody has to wait
- None, since the database orders the writes
- Optimistic, with a larger version number
= Optimistic fits if conflicts are rare.

## In depth: proving exactly one effect
? 20 parallel payments with one key all return the same payment ID. Why is this not enough?
+ Money may still have moved twice at the provider
- The IDs could have been sorted differently
- 20 requests are too few to find a race
- The test needs 20 different orders instead
= Check the fake provider: the truth is outside your own service.

## Under fire: follow-ups with spoken answers
? The consumer looks up order 7 after the event "order created", and it does not exist. The event was sent within the transaction. What is the lasting solution?
+ An outbox
- A pause of one second in the consumer
- A larger queue
- Serializable isolation
= The event is saved with the order and published only after the commit.
? Why is polling with a limit of 60 seconds a problem, if 5 seconds were promised?
+ A broken promise stays green
- The test always lasts 60 seconds
- The server receives too many requests
- The data could be deleted again by then
= Use the promise as the limit, and record the actual delay.
