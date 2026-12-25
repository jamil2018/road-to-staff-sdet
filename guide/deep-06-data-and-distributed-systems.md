# Deep dive 6. Data and distributed systems

> [!TIP]
> **Remember:** in a network, "no answer" does not mean "it did not happen".

## How to study this chapter

A **distributed system** is several computers that work together over a network. The network can lose or delay any message, and that one fact causes most problems below.

```mermaid
sequenceDiagram
  participant C as Client
  participant S as Server
  C->>S: create order
  S--xC: reply lost
  Note over C: Did it happen? The client cannot know
```

## Start with a reply that never arrives

~~~mermaid
flowchart LR
  A["Submit order with key K"]:::sys --> B["Store order 42"]:::sys
  B --> C["Client times out waiting for reply"]:::bad
  C --> D["Retry with key K"]:::key
  D --> E["Return order 42 again"]:::good
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
~~~

A **distributed system** runs work in more than one process or machine. The client and the order service see different parts of the story. A client timeout says it stopped waiting. The server may already have committed the order. **Idempotency** here means one logical submit produces one effect even when requests repeat.

The test should create the difficult order of events. Save the order, delay or lose the response, and retry with the same key. Assert one durable effect and a consistent response. Add two concurrent requests with the same key, because a check followed by a separate write can let both requests believe they are first.

## The one problem behind most others

**What it is.** No reply does not mean failure. The work may have happened.

**How it works.** A client has three outcomes: success, failure and **unknown**. Good designs make retrying an unknown safe.

### Step by step

1. Send with a deadline.
2. On no reply, treat as unknown.
3. Query or retry safely.
4. Reconcile.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Unknown is not failed | Do not undo blindly |

### In detail

```mermaid
sequenceDiagram
  participant C as Client
  participant S as Payment service
  Note over C,S: Case 1: request lost
  C-xS: charge $10
  Note over C: timeout
  Note over C,S: Case 2: response lost
  C->>S: charge $10
  S->>S: charged
  S--xC: OK
  Note over C: timeout. Looks exactly like case 1
```

The client cannot tell these apart. Not retrying may lose the payment; retrying may charge twice. The answer: retry **and** make repeating harmless.

### Picture it

You post a letter asking for money to be sent, and no answer comes. The letter may be lost, or the money sent and the reply lost.

### Common mistakes

- Turning a timeout into "failed" on screen, so the user pays again.

### In testing work

Drop the *reply* after the work is done, not only the request. It is the case most suites miss.

### Say it in an interview

"A timeout tells me about my patience, not about the server."

## Idempotency, properly

**What it is.** Doing the same request twice has the same effect as doing it once.

**How it works.** The client sends a unique **key** with the request. The server stores the key with the result, atomically, and returns the stored result on a repeat.

```ts
await api.post('/orders', { item: 'A' }, { headers: { 'Idempotency-Key': key } }); // same key on every retry
```

### Step by step

1. Client creates a key per logical action.
2. Server reserves the key atomically.
3. Does the work.
4. Stores the result.
5. Repeats return it.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Check-then-insert races | Use a unique constraint |
| 2 | Same key with different body is an error | Reject it |

### In detail

```mermaid
flowchart TD
  R["Request + key"]:::sys --> I{"Insert key: is it new?"}:::key
  I -->|"new"| W["Do the work, save the response, in ONE transaction"]:::good --> OK["Return response"]:::good
  I -->|"exists, finished"| H{"Same request body?"}:::key
  H -->|yes| OLD["Return the saved response"]:::good
  H -->|no| E["Error: key reused"]:::bad
  I -->|"exists, still running"| B["409: try again later"]:::key
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

- "Insert, and see whether it worked" is atomic thanks to a **unique constraint**. "Look first, then insert" has a race.
- The key belongs to one user. Otherwise one client could read another's response.
- Keys expire, for example after 24 hours. Define what happens then.
- An *external* call cannot be in your transaction. Pass your key to the provider, or record "started" first and reconcile later.

**Tests:** same key twice in sequence; 20 at the same time; a different body; crash after the work and before the response; expiry.

### Common mistakes

- A new key on each retry.
- Saving the key after the work, so a crash in between repeats it.

### In testing work

Send twenty copies at once and assert one row and one charge. Sequential repeats do not find the race.

### Say it in an interview

"The unique constraint, not the application check, prevents the duplicate."

## Isolation levels through their failures

**What it is.** **Transactions** running at the same time can see each other's work. The isolation level sets how much.

| Failure | Plain meaning |
|---|---|
| Dirty read | you see data that is later undone |
| Non-repeatable read | the same row changes between two reads |
| Lost update | two writers, one overwrites the other |
| Write skew | each check is true, together they break a rule |

### Step by step

1. Name the harm.
2. Pick the level or lock that prevents it.
3. Handle aborts by retrying.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Higher isolation costs throughput | Use where needed |
| 2 | Defaults differ by database | Check yours |

### In detail

| Transaction A | Transaction B | What to observe |
|---|---|---|
| Read available stock as 1 | Read available stock as 1 | Both may initially see one item |
| Try to reserve it | Try to reserve it | At most one reservation should succeed |
| Report final status | Report final status | Stock and successful reservations agree |

**Isolation** controls what concurrent transactions can see and what combinations can commit. A transaction groups work, while the isolation level, constraints, and update logic determine whether two concurrent choices can conflict. Use a barrier in the test to force the reads to overlap before asserting results. Identify the database and isolation configuration you are relying on.

**Lost update.** Both read 100. A writes 110, B writes 120. A's change is gone.
Fix: `UPDATE accounts SET balance = balance + 10`, a lock, or a version check.

**Write skew.** Rule: at least one doctor on call. Two are.

| Time | Ana's transaction | Bob's transaction |
|---|---|---|
| 1 | Reads: 2 on call | Reads: 2 on call |
| 2 | Sets Ana off | Sets Bob off |
| 3 | Commit | Commit |

Now nobody is on call. They changed *different* rows, so snapshot isolation sees no conflict. Fix: serializable isolation (and retry on serialization errors), or lock the rows that the rule reads.

**Testing for races:** running it 1,000 times and hoping is weak. Better: place a **pause between read and write** (two database connections in the test, or a test hook), so that the bad order happens every time.

```ts
await a.query('BEGIN'); await b.query('BEGIN');
await a.query('SELECT ...'); await b.query('SELECT ...');   // both have read
await a.query('UPDATE ...'); await a.query('COMMIT');
await b.query('UPDATE ...');                                // must fail or see the new state
```

### Picture it

Two people editing a paper form, each from a photocopy made this morning. Whoever hands theirs in last wipes out the other.

### Common mistakes

- Assuming a transaction alone prevents lost updates.
- Not retrying the transaction the database aborted.

### Say it in an interview

"For stock I use an atomic conditional update."

## Indexes: enough to answer three whys

**What it is.** A sorted extra copy of some columns that points to the rows, like the index of a book.

**How it works.** It turns reading every row into a short walk down a tree. Each index must be updated on every write.

### Step by step

1. Find the slow query.
2. Read the plan.
3. Index the filter and sort columns.
4. Measure again.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Column order matters | The leftmost part is used first |
| 2 | Each index slows writes | Do not add blindly |

### In detail

A B-tree index is a sorted tree. Finding one row in a billion takes only a few page reads. An index on `(user_id, created_at)` is sorted by user, *then* by date, like a phone book by last name, then first name. So it helps for:

- one user: yes
- one user, newest first: yes, and no extra sort
- a date alone: generally no

It is not used, or not helpful, when: a function wraps the column (`LOWER(email)`, unless there is an index on that expression), the pattern starts with a wildcard (`LIKE '%x'`), or most rows match anyway.

**As a test:** run the critical queries on production-like volume and check the *plan* or the rows examined. Timing alone is noisy, and with 100 test rows a full scan is always fast. This is why N+1 and missing indexes escape: the test data is too small. Count queries per request instead: "loading 50 orders runs at most 3 queries".

### A worked example

```sql
EXPLAIN SELECT * FROM orders WHERE user_id = 7 ORDER BY created_at DESC LIMIT 10;
-- before: a sequential scan, then a sort
CREATE INDEX ON orders (user_id, created_at);
-- after: an index scan that reads the ten rows
```

The exact plan wording depends on the database, and with very few rows it may scan anyway.

### Common mistakes

- Testing performance with a hundred rows.
- Indexing each column alone when the query filters on two together.

### Say it in an interview

"The plan shows a full scan, so the filter has no usable index."

## Consistency models

**What it is.** The promise about how soon a write is visible to readers.

**How it works.** **Strong:** every later read sees it. **Eventual:** copies agree after a while. **Read your own writes:** at least you see yours.

### Step by step

1. Ask what a user must see.
2. Choose the guarantee.
3. Test with delay.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Tests on eventual systems poll with a limit | No fixed sleeps |

### In detail

| After a profile update commits | What the read can show |
|---|---|
| Read on a replica before it catches up | An older value |
| Read through a route that guarantees read-your-writes | At least the change that caller just made |
| Read after replicas catch up | The replicated value |

**Consistency** here means what values readers are allowed to observe and when. A pause might hide lag in a browser test while users still see old data. Define the product promise, then test that promise. If the service explicitly says “changes show up within two seconds,” check the deadline instead of treating any immediate stale read as a bug.

| Model | Promise | Test |
|---|---|---|
| Linearizable | Behaves like one copy | After a write is confirmed, each read sees it |
| Read your writes | *You* see your own changes | Write, then read with the same session |
| Monotonic reads | You never go back in time | Repeated reads never show an older state |
| Eventual | Copies agree some day | Poll with an agreed limit |

Typical bug: save the profile, reload, old name. The write went to the primary and the read to a replica. Users call it "it didn't save". Fix: read from the primary for a short time after a write.

**CAP in one honest sentence:** *while* the network is split, a system either refuses some requests or risks giving inconsistent answers. **PACELC** adds: *else*, in normal operation, you still trade latency against consistency. The second is the daily choice.

### Common mistakes

- A fixed sleep for replication.
- Calling every stale read a bug without knowing the promise.

### In testing work

Delay the replica on purpose and walk the user journey that writes and then reads.

### Say it in an interview

"After saving, the author must see their own change; others can wait a few seconds."

## Queues: ordering and duplicates

**What it is.** Messages can be delivered again, and workers finish in any order.

<!-- sim: queue-redelivery -->

### Step by step

1. Give messages ids and versions.
2. Ignore seen or older ones.
3. Dead-letter repeated failures.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Ordering limits parallelism | Order per key only |

### In detail

- Order is guaranteed at most *per key* (partition, message group). Choose the key by what must be in order: the order id, not the customer.
- One slow or broken message in an ordered partition blocks all behind it. Decide: skip to a dead-letter queue and lose order, or stop. It is a business decision.
- **Deduplicate** by storing the event id in the same transaction as the effect.
- **Version numbers** solve wrong order: ignore an event that is older than the current state.

```ts
// "paid" (v2) arrives before "created" (v1)
await handle({ orderId, version: 2, state: 'paid' });
await handle({ orderId, version: 1, state: 'created' });
expect(await stateOf(orderId)).toBe('paid');
```

**Property test for consumers:** take a valid list of events. Shuffle it, duplicate some at random, and process it. The final state must equal the clean run. One test, and it covers a whole class of bugs.

### A worked example

"Email changed to A" then "email changed to B". Worker 2 finishes B before worker 1 finishes A, and the account ends with the old address. A version on each message lets the consumer drop A.

### Common mistakes

- Assuming exactly-once delivery.
- A dead-letter queue nobody watches.

### Say it in an interview

"Order per customer, parallel across customers."

## Distributed locks and fencing

**What it is.** A lock says only one worker may act. Over a network it is a **lease** that expires.

**How it works.** A paused worker may wake after its lease expired. A growing **fencing token**, checked by the resource, rejects it.

<!-- sim: device-lease -->

### Step by step

1. Acquire a lease with a token.
2. Renew while working.
3. The resource rejects older tokens.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A lease alone is not safe | Pauses happen |

### In detail

~~~mermaid
flowchart TD
  A["A gets token 41, then pauses"]:::sys --> B["Lease expires, B gets token 42"]:::key
  B --> C["Storage accepts B's write with 42"]:::good
  C --> D["A resumes, storage rejects stale 41"]:::bad
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
~~~

A **fencing token** is an increasing number attached to a lease. The state owner compares it with the newest token already accepted. The old worker can still run after expiry; its write has to be refused by the system that stores the result. Test the pause, the takeover, and the stale write in that precise order.

A worker takes a 30-second lease and then pauses for 40 (garbage collection, a frozen machine). Another gets the lease. The first wakes up and writes: two owners.

```mermaid
sequenceDiagram
  participant A as Worker A
  participant L as Lock service
  participant B as Worker B
  participant D as Storage
  A->>L: lease, token 33
  Note over A: long pause, lease expires
  B->>L: lease, token 34
  B->>D: write with 34: accepted
  A->>D: write with 33: REJECTED, too old
```

The number is a **fencing token**. The *storage* must check it; the lock alone cannot protect you.

### Picture it

A hotel key card that stops working when a new one is issued for the room. The old guest may still walk up to the door; the door refuses.

### Common mistakes

- Checking "do I still hold the lock?" and then writing. The pause can happen between the two.

### Say it in an interview

"Fencing is checked where the effect happens."

## Retry storms

**What it is.** Many clients retrying at once keep a struggling service down.

**How it works.** Wait longer each time (**exponential backoff**), add randomness (**jitter**) and cap the number of retries.

### Step by step

1. Retry only transient errors.
2. Back off with jitter.
3. Cap attempts and total time.
4. Stop calling when it is clearly down.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Retries multiply across layers | Retry at one layer |

### In detail

| Time | What 100 clients can do |
|---|---|
| Service slows | All 100 operations time out |
| Same fixed delay expires | All 100 retry together |
| With backoff and jitter | Retry attempts are delayed and spread across time |

**Backoff** increases delay after failures. **Jitter** varies the delay so callers avoid retrying as a crowd. Add a retry budget and stop after the overall deadline. If three layers each retry a call independently, traffic can multiply fast; assign one layer ownership of retries and test total attempts during a sustained failure.

A service slows down. Each of 3 layers tries 3 times: 27 calls for one user action. The overload gets worse, and it stays down even after the cause is gone (a *metastable* failure).

Retry at **one** layer, with backoff, jitter and a budget (for example at most 10% extra traffic). Test it: make a dependency fail and *count the calls* it receives.

### Common mistakes

- Retrying errors that will never succeed, such as a validation failure.
- No overall deadline.

### Say it in an interview

"Three layers with three tries each can become 27 calls."

Then they usually push:

- **"What is a circuit breaker?"** After many failures it stops calling for a while and fails at once, then lets a few requests through to see whether the service is back.

## Ladders

### Ladder: idempotency

- **L1.** Repeating an operation has the same effect as doing it once.
- **L2. Why is it needed?** After a timeout, the client does not know what happened.
- **L3. How is it built without a race?** Unique constraint on the key; key, effect and response in one transaction.
- **L4. The effect is an email or an external charge.** Exactly-once is impossible in general. Pass the key on, record the intent first, reconcile, and choose the safer mistake: a second email is annoying, a second charge is not acceptable.

### Ladder: contract tests

- **L1.** Check that consumer and provider agree on messages.
- **L2. Why not end-to-end tests?** Slower, need everything running, and tell you late and vaguely.
- **L3. What do they miss?** Meaning and flow: a field `amount` that changes from dollars to cents keeps its shape. Good contracts use examples with meaning, and types such as `amountCents`.
- **L4. 40 teams, nobody wants to do it.** Start with the pair that broke production most recently. Automate the broker and the deploy check in the shared pipeline. Require contracts only at boundaries that cross teams.

### Ladder: eventual consistency in tests

- **L1.** The data appears after some time.
- **L2. How do you test it?** Poll until it is there, with a limit.
- **L3. What limit?** The agreed promise, for example 5 s at p99. A longer limit hides a broken promise. Record the actual delay as a metric.
- **L4. How do you prove that something does *not* happen?** Do not sleep and hope. Send a marker event after it through the same path; when the marker has arrived, the earlier one was processed too, if order is guaranteed. Then check.

## The basics behind this chapter

| Term | In plain words | Everyday picture |
|---|---|---|
| Transaction | Several steps that count as one | A bank transfer: both sides or none |
| Commit, rollback | Make it final, or undo it all | Sign, or tear up the paper |
| Lock | Others have to wait | The key to the only toilet |
| Primary, replica | The original that is written to, and copies for reading | Original and photocopies |
| Partition (data) | Data divided over several machines | Phone book A-K and L-Z |
| Partition (network) | Machines cannot reach each other | The telephone line is cut |
| Consumer group | Several workers share one stream | Several cashiers, one line |
| Offset | How far a consumer has read | A bookmark |

"Partition" has two meanings, and CAP is about the *second*. Mixing them up is noticed immediately.

**Pessimistic or optimistic lock?** *Pessimistic:* take the key first, then work. Safe, but others wait. *Optimistic:* work without a key, and check at the end whether somebody else was there (`WHERE version = 7`). If so, try again. Few conflicts: optimistic. Many conflicts on the same row: pessimistic, because otherwise everybody repeats all the time.

**Deadlock:** A holds row 1 and wants row 2. B holds row 2 and wants row 1. Both wait forever. The database notices and stops one. Avoid it by always locking in the same order, for example by ascending ID. A test: transfer 1→2 and 2→1 at the same time, 100 times. The sum must be right, and each stopped transaction must be repeated.

## In depth: proving exactly one effect

| Request phase | What could break | Assertion |
|---|---|---|
| Many requests race on the same logical payment | Both see “not paid” | One durable payment |
| A reply is lost after the write | Retrying pays again | Same logical payment outcome |
| A different payment arrives afterward | Lock or key is scoped too broadly | The legitimate new action can proceed |

**Exactly one effect** is about what the user or ledger experiences. Multiple requests and retries can still be visible in logs. Count the payment or provider mock's events as well as database rows. A unique local record alone cannot establish how many effects an independent provider produced.

*Endpoint "pay an order". The same key, 20 requests at the same time.*

```ts
const key = crypto.randomUUID();
const results = await Promise.all(
  Array.from({ length: 20 }, () => api.pay(order.id, { key })),
);
const accepted = results.filter((r) => r.status === 200);
expect(accepted.length).toBeGreaterThan(0);
expect(results.every((r) => [200, 409].includes(r.status))).toBe(true);   // no 500
expect(new Set(accepted.map((r) => r.body.paymentId)).size).toBe(1);       // the same payment
expect(await provider.chargesFor(order.id)).toHaveLength(1);               // the truth is OUTSIDE
```

The last line is the most important one. The other three check what our service *says*. Only the fake provider knows how often money really moved.

**Is one green run enough?** No. The requests may have been processed one after the other by chance. Two improvements: repeat with new orders 50 times, or build a pause into the fake provider, so that all 20 are definitely inside at the same time. And check that the test *can* fail: remove the unique constraint, and it must turn red.

## Under fire: follow-ups with spoken answers

**"Can you guarantee exactly-once?"**
"Not for the delivery, because after a lost answer the sender can't know whether it arrived. For the *effect* yes, inside my own system: I store the event ID and the change in one transaction, and ignore repetitions. As soon as something outside is involved, such as an email, I only have 'at least once' or 'at most once', and choose the less harmful one."

**"Why not use serializable everywhere, and be safe?"**
"It costs throughput, and transactions can be rejected, so all the code must be able to repeat. For most operations a simple `UPDATE` with a condition is enough. I'd use serializable where a rule covers several rows, for example 'at least one doctor on duty', and measure the number of repetitions."

**"The event arrived before the data in the database. How can that be?"**
"Probably the event was sent *inside* the transaction, before the commit. The consumer was quicker. Or it reads from a replica that is behind. For the first case I use an outbox: the event is in the same transaction and is only published afterwards. For the second case the consumer reads from the primary, or tries again a little later."

**"How do you test a system that is only eventually consistent, without sleeps?"**
"I poll for the expected state, with the promised time as the limit. For 'nothing happens' I send a marker event through the same path and wait for that one. And I record how long it really took, because if it rises from 1 to 4 seconds with a limit of 5, the test is still green, but we have a problem."

**"Clocks: can you order events by time?"**
"Not between machines. Their clocks differ by milliseconds, sometimes more, and can even jump back. Within one entity I use a version number that one place increases. For testing I set the clock of one participant five minutes ahead, and check that nothing important depends on it."

## Prove it to yourself

1. Explain write skew with an example from testing (hint: two workers release the last test account).
2. Fix lab bugs 4 and 5 in `lab/server.mjs`, and explain why your fix has no race.
3. Name the safer mistake for: a refund, a push notification, deleting a file.
