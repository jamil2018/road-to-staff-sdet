# 7. API, contract, database and event testing

**After this chapter you can:** test a backend thoroughly, explain contract testing, write interview SQL, and reason about distributed failures.

```mermaid
mindmap
  root((API and data))
    HTTP
      Methods
      Status codes
    Contracts
      Consumer
      Provider
    SQL
      Joins
      Groups
      Isolation
    Events
      Duplicates
      Dead letters
```

> [!TIP]
> **Remember:** Ask of every write: what if it happens twice, or at the same time?

## How to study this chapter

First how one request works, then how to test it, then the harder parts: contracts, databases and messages.

```mermaid
flowchart LR
  A["HTTP"]:::key --> B["Test an endpoint"]:::sys --> C["Login and permissions"]:::sys --> D["Contracts"]:::sys --> E["SQL"]:::sys --> F["Queues and events"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with one order through four boundaries

| Boundary | What you inspect | Bug you can find |
|---|---|---|
| HTTP reply | Status and returned order ID | A successful response is missing its ID |
| Database | Rows for the logical order | A retry creates two orders |
| Event delivery | `OrderPlaced` received by the worker | The same event reappears after a crash |
| User outcome | Recorded confirmation | The customer gets two messages |

An **endpoint** is a method and path, such as `POST /orders`. A **contract** is what the caller and provider agree to send and accept. A **queue** holds work for a **consumer**, the program that reads it and acts.

An API timeout leaves the outcome uncertain. The order might already be saved. An **idempotency key** gives repeat requests for the same action one identity. Simulate losing the response after saving an order, retry with the same key, and check that the same order ID returns and only one order exists. Test the worker's confirmation effect separately.

## HTTP

**What it is.** The language of the web: a **client** sends a request, a **server** sends back a response. An **API** is the set of requests a server accepts.

**How it works.**

```mermaid
sequenceDiagram
  participant C as Client
  participant S as Server
  C->>S: POST /orders (headers, JSON body)
  S-->>C: 201 Created (headers, JSON body)
```

A request has a **method** (what to do), a **path** (on what), **headers** (extra facts such as who you are) and often a **body**.

| Method | Means | Safe to repeat? |
|---|---|---|
| GET | read | yes, changes nothing |
| PUT | replace | yes, same result |
| DELETE | remove | yes, it stays removed |
| POST | create or act | **no**, may create twice |

| Status | Means |
|---|---|
| 2xx | it worked |
| 4xx | the request is wrong: 401 who are you, 403 you may not, 404 not here, 409 conflict, 429 too many |
| 5xx | the server failed |

### Step by step

1. The client finds the server's address and opens an encrypted connection.
2. It sends method, path, headers and body.
3. The server authenticates, checks permission and validates.
4. It does the work.
5. It answers with a status, headers and body.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Status says what kind of outcome | Do not return 200 with an error inside |
| 2 | A missing reply does not mean failure | Retries need idempotency |
| 3 | GET must not change data | Caches and crawlers repeat it |
| 4 | Never trust client input | The server validates everything |

### In detail

A request has a method, path, headers and an optional body. A response has a status, headers and a body.

| Method | Purpose | Safe | Idempotent |
|---|---|---|---|
| GET | Read | yes | yes |
| POST | Create or act | no | no |
| PUT | Replace | no | yes |
| PATCH | Change part | no | not guaranteed |
| DELETE | Remove | no | yes |

**Safe:** does not change state. **Idempotent:** repeating has the same effect as doing it once. The second DELETE may return 404; the *state* is still the same.

| Status | Meaning |
|---|---|
| 200, 201, 202, 204 | OK, created, accepted for later, no content |
| 301, 302, 304 | Moved, found, not modified |
| 400, 422 | Malformed, or well-formed but invalid |
| 401, 403 | Not authenticated, not allowed |
| 404, 409, 429 | Not found, conflict, too many requests |
| 500, 502, 503, 504 | Server error, bad upstream, unavailable, upstream timeout |

### HTTP, one level deeper

**A real exchange:**

```text
POST /orders HTTP/1.1                     ← method, path, version
Host: api.shop.example                    ← which site on this server
Authorization: Bearer eyJhbGci...         ← who is asking
Content-Type: application/json            ← format of MY body
Accept: application/json                  ← format I want back
Idempotency-Key: 7f3c...                  ← makes a repeat safe

{"sku":"BOOK-1","quantity":2}

HTTP/1.1 201 Created
Location: /orders/981                     ← where the new thing is
Content-Type: application/json
Cache-Control: no-store                   ← nobody may keep a copy

{"id":981,"status":"pending"}
```

HTTP is **stateless**: the server does not remember the previous request. That is why each one carries a cookie or token, and why any server behind a load balancer can answer.

**Safe and idempotent, where people slip.** `DELETE /orders/5` twice: the order is gone both times, so it is idempotent, although the answers may be 204 and then 404. Idempotency is about *state on the server*, not about equal responses. `PATCH {"quantity": 3}` is idempotent in effect; `PATCH {"increaseBy": 1}` is not. That is why the table says "not guaranteed". And these are *promises by convention*: a badly written GET that deletes data is possible, and a crawler will find it.

**Why does it matter?** Because browsers, proxies and client libraries repeat idempotent requests automatically after a network failure. If your PUT is not really idempotent, someone else's retry creates your bug.

**PUT or PATCH?** PUT replaces everything. If you send only `{"name": "Ana"}`, a strict PUT clears the phone number. A good test: PUT with a missing field, then read back.

**Status codes that are asked in pairs:**

| Pair | The difference | Typical bug |
|---|---|---|
| 401 / 403 | Who are you? / I know you, but no | 403 for an expired token, so the app never refreshes it |
| 400 / 422 | I cannot parse it / I understand it, and it is invalid | Many APIs use 400 for both. Consistency matters more |
| 403 / 404 | Forbidden / hidden | 403 reveals that the object exists |
| 502 / 504 | The upstream answered badly / did not answer in time | After a 504 the work may still have been done |
| 500 / 503 | A bug / temporarily unavailable | 503 can carry `Retry-After`; 500 for bad input means missing validation |
| 301 / 308 | Moved; the method may change to GET / moved, method kept | A redirected POST becomes a GET and loses its body |

**Caching.** `Cache-Control: max-age=60` lets a client reuse the answer for 60 s. An `ETag` is a version label: the client sends `If-None-Match`, and the server replies 304 with no body if nothing changed. The same label prevents lost updates: `If-Match: "v7"` makes the server refuse with 412 when someone else changed the object. The dangerous bug: a *shared* cache stores a personal response, and Bob sees Ana's page. Test that personal responses carry `private` or `no-store`.

### Common mistakes

- Asserting only the status code.
- Retrying a non-repeatable request automatically.

### Say it in an interview

"HTTP is a stateless request and response. I care about method semantics, especially which calls are safe to retry, status codes, headers for auth and caching, and timeouts."

Then they usually push:

- **"PUT or POST?"** PUT replaces a known resource and can be repeated; POST creates or triggers and needs an idempotency key to be repeated safely.

## What to test on an endpoint

**What it is.** An **endpoint** is one method on one path. It is a promise: given this request, you get that result and these changes.

**How it works.** Check five things: the status, the body, the effect (was it really saved?), who may call it, and what happens with bad input or a repeat.

### Step by step

1. Send a valid request and check status and body shape.
2. Read the data back to prove the effect.
3. Try no login, the wrong user and the wrong role.
4. Send missing, wrong-type, huge and boundary input.
5. Repeat and send in parallel.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The response is a claim | Verify the stored state too |
| 2 | Errors are part of the contract | Check status and error body |
| 3 | Authorization is checked per object | Change ids in the request |

### In detail

1. **Happy path:** status, body, headers *and* the side effect (read it back).
2. **Validation:** missing, null, wrong type, boundaries, too long, unknown fields, Unicode.
3. **Authentication:** none, expired, malformed.
4. **Authorization:** another user's object, a lower role. The most common serious API hole.
5. **State:** repeated, out of order, already deleted.
6. **Concurrency:** two at once; same idempotency key.
7. **Lists:** paging, sorting, filters, empty, last page, data changing between pages.
8. **Errors:** consistent format, no stack traces or secrets.
9. **Compatibility:** old clients still work.
10. **Limits:** rate, size, timeout.

```ts
test('a member cannot read another member\'s invoice', async ({ api }) => {
  const [owner, stranger] = await Promise.all([api.createUser(), api.createUser()]);
  const invoice = await owner.createInvoice({ cents: 500 });
  const res = await stranger.get(`/invoices/${invoice.id}`);
  expect(res.status()).toBe(404); // 404 rather than 403, so existence is not revealed
});
```

Validate the shape with a schema and the important values with explicit assertions. A schema alone accepts a wrong total.

### Common mistakes

- Testing only valid input with one user.
- Never checking that user A cannot read user B's data.

### Say it in an interview

"For each endpoint I cover the happy path with its side effect, identity and permission, invalid input, repeats and concurrency, and the error contract."

## Authentication

**What it is.** **Authentication** proves who you are. **Authorization** decides what you may do.

**How it works.** You sign in once and receive a session cookie or a token. You send it with every request. The server checks it, then checks your rights for *this* object.

### Step by step

1. The user proves identity once.
2. The server issues a session or token.
3. The client sends it with each request.
4. The server verifies it, including expiry.
5. The server checks permission on the resource.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | 401 means not authenticated, 403 not allowed | Test both |
| 2 | A JWT payload is readable by anyone | Never put secrets in it |
| 3 | Logout and expiry must really end access | Test old tokens |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| Testing only that the button is hidden | Call the API directly as the wrong user |

### In detail

```mermaid
sequenceDiagram
  participant U as User
  participant A as App
  participant I as Identity provider
  A->>I: redirect with PKCE challenge
  U->>I: log in and agree
  I-->>A: one-time code
  A->>I: code + PKCE verifier
  I-->>A: tokens
```

- **Session cookie:** the server stores the session. Flags: `HttpOnly` (no script access), `Secure` (HTTPS), `SameSite` (reduces CSRF).
- **JWT:** signed, *not encrypted*; anyone can read the payload. Hard to revoke, so keep it short-lived. Test an expired token, a changed payload, a wrong audience and `alg: none`.
- **OAuth 2.0** delegates access; **OpenID Connect** adds identity. Browser and mobile apps use the authorization code flow with PKCE. Services use client credentials.

### Authentication, one level deeper

**Cookie session or token?**

| | Session cookie | JWT |
|---|---|---|
| Where is the truth? | On the server. The cookie is only a ticket number | In the token itself |
| Log out now | Delete the session | Hard: valid until it expires, unless you keep a block list |
| Check costs | A lookup per request | Only a signature check |
| Main danger | CSRF: the browser sends it automatically | Theft by XSS if a script can read it |

**A JWT has three parts:** `header.payload.signature`. The first two are only Base64: paste one into a decoder and you can read it. The signature proves that nobody *changed* it. So never put a secret inside, and always verify on the server. Test it by changing `"role":"member"` to `"admin"` and keeping the old signature: the server must answer 401.

**What does PKCE protect?** The one-time code returns through the browser, where another app might catch it. The client creates a random secret (verifier) and sends only its hash at the start. To exchange the code, it must show the original. A stolen code alone is useless.

**CSRF and XSS, not the same.** *XSS:* the attacker's script runs *in your page*. *CSRF:* another site makes the user's browser send a request, and the cookie goes along. `HttpOnly` limits XSS theft, `SameSite` limits CSRF, and neither replaces the other.

### Say it in an interview

"Authentication says who, authorization says what. My most valuable tests try to reach another user's data by changing identifiers."

## REST, GraphQL, gRPC

**What it is.** Three styles for offering an API.

| Style | Idea | Watch for in tests |
|---|---|---|
| REST | many URLs, one per thing | status codes |
| GraphQL | one URL, the client asks for the fields it wants | errors can come with status 200 |
| gRPC | call a remote function, compact binary messages | its own status codes, streaming |

### Picture it

REST is a shop with a counter for each product. GraphQL is one counter where you hand over a list of exactly what you want. gRPC is a phone line between two departments who agreed on a form in advance.

### A worked example

The same question, "order 7 and its total":

```http
GET /orders/7                          → 404 if missing

POST /graphql                          → 200 even on failure
{ "query": "{ order(id: 7) { total } }" }
{ "data": { "order": null }, "errors": [{ "message": "not found" }] }
```

A GraphQL test that checks only the status passes while the query fails.

### Step by step

1. Find the schema or specification.
2. Check the style's error signal.
3. Test compatibility when the schema changes.
4. Test limits: page size, query depth, deadlines.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Schema changes can break old clients | Add, do not rename or remove |
| 2 | In GraphQL check `errors` as well as status | 200 can still be a failure |
| 3 | In gRPC set deadlines | A call can otherwise wait very long |

### In detail

- **REST:** resources and HTTP rules. Watch over- and under-fetching.
- **GraphQL:** the client picks fields. Errors often arrive with status 200, so check `errors`. Test depth and cost limits, per-field authorization and N+1 queries.
- **gRPC:** binary Protocol Buffers over HTTP/2, streaming. Never reuse a field number. Test deadlines and status codes.
- **WebSocket:** test reconnect, ordering, missed messages and authentication expiry.

### Common mistakes

- Trusting a GraphQL 200 without reading `errors`.
- Changing a gRPC field number.

### Say it in an interview

"The testing idea is the same for all three; what differs is where the contract lives and how errors are reported."

## Contract testing

**What it is.** A **consumer** calls a service, the **provider** offers it. A contract test checks that they still agree, without running both together.

**How it works.** The consumer records what it needs ("I read `id` and `total`"). The provider's build replays that expectation against the real provider. If a field disappears, the provider's build fails before release.

```mermaid
flowchart LR
  C["Consumer test"]:::sys --> K["Contract file"]:::key --> P["Provider verifies it"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

### Step by step

1. The consumer writes a test describing the request and the fields it needs.
2. That produces a contract file and publishes it.
3. The provider's pipeline replays it against the real code.
4. A mismatch fails the build.
5. Before deploying, check that the versions are compatible.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Specify only what you use | Otherwise harmless changes fail |
| 2 | Both sides must run it | A contract nobody verifies is a mock |
| 3 | It does not replace integration tests | Networking and data are not covered |

### In detail

```mermaid
sequenceDiagram
  participant C as Consumer build
  participant B as Broker
  participant P as Provider build
  C->>C: test against a mock
  C->>B: publish contract
  P->>B: fetch contract
  P->>P: replay on the real provider
  P->>B: publish result
  C->>B: may I deploy?
  B-->>C: yes, compatible with production
```

**Problem:** the consumer's mock says `name`; the provider now sends `fullName`. Both sides' tests pass and production fails.

**Consumer-driven (Pact style):**

1. The consumer test runs against a mock and records what it needs in a contract.
2. The contract is published to a broker.
3. The provider build replays it against the real provider, using *provider states* to set up data.
4. Before deploy, a check asks: is this version compatible with what is in production?

**Schema-based:** compare OpenAPI or protobuf versions for breaking changes. Cheaper, but does not know what consumers really use.

Contracts verify the *shape and meaning of messages*, not whole business flows. They work poorly for public APIs with unknown consumers; there, use schemas and versioning.

**Breaking:** removing or renaming a field, new required input, narrower types, changed meaning. **Usually safe:** new optional input, new output field, if clients ignore unknown fields.

**Expand and contract:** add the new field, move consumers, then remove the old one.

### Common mistakes

- Treating it as a replacement for functional tests.
- Contracts that demand exact values where only the shape matters.

### Say it in an interview

"Contract tests let two teams release independently: the consumer states its needs, and the provider proves it still meets them in its own build."

## SQL

**What it is.** The language for asking a relational database. Data is in **tables** of rows and columns. A **key** identifies a row, and rows point to each other by key.

```sql
SELECT u.email, COUNT(o.id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id   -- LEFT keeps users without orders
GROUP BY u.email
HAVING COUNT(o.id) = 0;                  -- filter after grouping
```

**How it works.** Think in this order: FROM and JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.

### Step by step

1. Name the tables that hold the answer.
2. Join them on keys.
3. Filter rows, then group, then filter groups.
4. Choose the columns and order.
5. Check the query plan if it is slow.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | `NULL` is not equal to anything, not even itself | Use `IS NULL` |
| 2 | An INNER JOIN drops rows without a match | LEFT JOIN keeps them |
| 3 | Without ORDER BY the order is not guaranteed | Tests must not depend on it |
| 4 | Use parameters, never string building | Prevents SQL injection |

### In detail

```mermaid
flowchart TD
  F["FROM + JOIN"]:::sys --> W["WHERE<br/>filters rows"]:::key --> G["GROUP BY"]:::sys --> H["HAVING<br/>filters groups"]:::key --> S["SELECT"]:::good --> O["ORDER BY"]:::sys --> L["LIMIT"]:::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Tables used below: `users(id, email)`, `orders(id, user_id, total_cents, created_at)`.

```sql
-- Users with no orders
SELECT u.id FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;

-- Users who spent more than $100: WHERE filters rows, HAVING filters groups
SELECT user_id, SUM(total_cents) AS spent
FROM orders GROUP BY user_id HAVING SUM(total_cents) > 10000;

-- Duplicate emails
SELECT LOWER(email), COUNT(*) FROM users GROUP BY LOWER(email) HAVING COUNT(*) > 1;

-- Latest order per user
SELECT * FROM (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS rn
  FROM orders o
) t WHERE rn = 1;

-- Second highest distinct total
SELECT MAX(total_cents) FROM orders WHERE total_cents < (SELECT MAX(total_cents) FROM orders);
```

- INNER JOIN keeps matches only. LEFT JOIN keeps all left rows. A filter on the right table in WHERE turns a LEFT JOIN into an INNER JOIN; put it in ON.
- `NULL = NULL` is not true; use `IS NULL`. `COUNT(col)` skips nulls, `COUNT(*)` does not. `NOT IN` with a null in the list returns nothing; prefer `NOT EXISTS`.
- An **index** speeds reads and slows writes. An index on (a, b) helps filters on a, or on a and b, but generally not b alone. Use `EXPLAIN` to see the plan.

**ACID:** atomic (all or nothing), consistent (rules hold), isolated (concurrent transactions do not disturb each other), durable (committed data survives).

| Isolation level | Dirty read | Non-repeatable read | Phantom |
|---|---|---|---|
| Read uncommitted | possible | possible | possible |
| Read committed | no | possible | possible |
| Repeatable read | no | no | possible by the standard |
| Serializable | no | no | no |

Databases differ from this table in details. PostgreSQL's repeatable read, for example, also prevents phantoms.

**Preventing oversell**

```mermaid
sequenceDiagram
  participant A as Ana
  participant D as Stock = 1
  participant B as Bob
  A->>D: read stock: 1
  B->>D: read stock: 1
  A->>D: stock - 1
  B->>D: stock - 1
  Note over D: Stock = -1. Sold twice.
  Note over A,B: Fix: check and decrement in ONE statement
```

```sql
UPDATE products SET stock = stock - 1 WHERE id = 12 AND stock >= 1; -- check affected rows
```

Alternatives: `SELECT ... FOR UPDATE` (pessimistic lock) or a version column (optimistic lock).

**Migration tests:** run on production-like volume, check that old and new app versions both work during rollout, measure locks, and rehearse the way back.

**NoSQL:** designed around access patterns. Test for stale reads and items with old shapes.

### Common mistakes

- A `WHERE` on the right table of a `LEFT JOIN`, which drops the unmatched rows.
- Comparing with `= NULL`.

### Say it in an interview

"I use SQL to verify effects and find bad data: joins, grouping, finding duplicates and orphans, and I read a query plan to see whether an index is used."

## Events and queues

**What it is.** Instead of calling another service and waiting, you leave a message. A **queue** keeps it until a worker takes it.

**How it works.** The worker receives a message, which becomes hidden for a while. It does the work and then deletes it. If it crashes first, the message appears again.

<!-- sim: queue-redelivery -->

### Step by step

1. The producer writes a message.
2. The queue stores it.
3. A consumer receives it; it is hidden from others.
4. The consumer does the work.
5. It deletes the message, or the message returns.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | At least once delivery is normal | Consumers must be idempotent |
| 2 | Order is not guaranteed by default | Use versions or a partition key |
| 3 | Poison messages need a way out | Dead-letter queue with an alert |
| 4 | Waiting tests poll with a deadline | Never sleep a fixed time |

### In detail

| Step | Durable order status | Queue message |
|---|---|---|
| Consumer receives the event | Pending | In progress |
| Consumer writes the result | Confirmed | Still in progress |
| Consumer acknowledges the event | Confirmed | Processing is complete |

An **acknowledgment** tells the messaging system the consumer is done. If the process crashes between the second and third rows, it may get the event again. Check that repeating it keeps the durable outcome correct. For an email or any side effect outside the database, check whether a stable operation ID can connect repeated attempts to the same downstream action.

```mermaid
flowchart LR
  P["Producer"]:::sys --> Q["Queue"]:::key --> C["Consumer"]:::sys
  C -->|"done: delete"| OK["Processed"]:::good
  C -->|"crash: delivered again"| Q
  Q -->|"too many tries"| D["Dead-letter queue"]:::bad
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

A producer sends a message; consumers process it later. Most queues deliver **at least once**, so duplicates happen and consumers must be idempotent.

Test: duplicates, wrong order, delay, malformed ("poison") messages, consumer crash midway, dead-letter handling, old schema versions, replay.

```ts
await publish({ eventId: 'e1', orderId, type: 'paid' });
await publish({ eventId: 'e1', orderId, type: 'paid' });   // duplicate
await expect.poll(() => ledger.entriesFor(orderId)).toHaveLength(1);
```

Careful: this can pass before the duplicate is processed. Send a marker event afterwards on the same partition, and check once the marker has been handled.

**Outbox pattern:** write the business row and the event in one transaction, then publish from that table. It avoids "saved but never sent".

**Saga:** a chain of local transactions with compensating actions. Test failure at every step.

**CAP:** during a network partition a distributed system must choose between consistency and availability. **Eventual consistency** means reads can be old for a while: poll with a limit, and agree on what that limit is.

### Common mistakes

- Assuming order and single delivery.
- A fixed sleep before checking the effect.

### Say it in an interview

"With queues I test duplicates, reordering, failure in the middle and the dead-letter path, and I assert the final state with a bounded wait."

## Integration tests with real dependencies

**What it is.** Tests that run your code against a real database or broker, usually started in a container for the test run.

**How it works.** Start it, wait until it is ready, create the schema, run tests with their own data, throw it away.

### Step by step

1. Start the dependency in a container.
2. Wait until it accepts connections.
3. Apply the real migrations.
4. Give each test its own data or schema.
5. Stop the container.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Ready is not the same as started | Use a health check |
| 2 | Use the same major version as production | Behaviour differs between versions |
| 3 | Fake only what you cannot run | Third parties behind a contract |

### In detail

Testcontainers starts a real database or broker in Docker for a test run. It finds problems that in-memory fakes miss, such as SQL dialect and constraints. Costs: a container runtime and start time. Reuse one container per suite and isolate by schema or transaction.

### Common mistakes

- Sharing one database between parallel tests.
- Using an in-memory substitute that behaves differently from the real one.

### Say it in an interview

"For database and queue behaviour I run the real thing in a container, because constraints, locks and query semantics are exactly what a fake gets wrong."

## Questions with model answers

**How would you test a payment API?** Rank risks: double charge, wrong amount, unauthorized use, lost confirmation. Use the provider's sandbox plus a stub for rare failures. Cover idempotency, timeout *after* the charge succeeded, duplicate and out-of-order webhooks, webhook signature, partial refunds and currency rounding. Reconcile daily in production.

**How do you test 50 microservices?** Strong tests per service with real dependencies, contracts between services, a few critical end-to-end journeys, then canaries and monitoring. A full shared environment for every pull request does not scale.

**What is the difference between 401 and 403?** 401: we do not know who you are. 403: we know, and you may not.

## In depth: testing one endpoint completely

| Evidence to collect | Question it answers |
|---|---|
| HTTP status and body | What did the caller learn? |
| Order rows and amount | What did the service actually store? |
| Events or downstream effects | What work did it start? |

Use one normal order as a control. For each variation, change one input and keep the other inputs constant. For a failed validation, prove the rule rejected the request and that no order or event escaped. For two requests with the same idempotency key, count durable effects and inspect both responses.

`POST /orders` with `{ "items": [{ "sku": "BOOK-1", "quantity": 2 }], "couponCode": "SAVE10" }` and the header `Idempotency-Key`.

| Area | Input | Expected | The bug it catches |
|---|---|---|---|
| Price | Client also sends `"total": 1` | Ignored or 400 | The server trusts a price from the client |
| Quantity | 0, −1, 1.5, "2", 10⁹ | 400 or 422 | A negative quantity gives a negative total: a refund |
| Items | Empty list; same SKU twice; 10,000 items | Defined behavior | Memory problems, wrong merging |
| Extra field | `"isPaid": true` | Ignored or rejected | *Mass assignment*: the body is written directly to the database |
| Coupon | Of another customer | Rejected | Missing ownership check |
| Same key, same body | Sent twice | The same order ID both times | Double order |
| Same key, other body | | Error | A changed order is silently ignored |
| Stock | 2 parallel requests for the last item | One succeeds, one gets 409 | Oversell |
| Payment down | Provider returns 503 | No order left as "paid", stock released | Half-finished state |
| After success | Read order, stock and outgoing event | All three agree | "201" with nothing behind it |

Interviewers like the first row. Validation tests are expected; **asking which values the client should never be able to decide** shows security thinking.

**Verify the effect, not only the response:**

```ts
const res = await customer.post('/orders', { data: body, headers: { 'Idempotency-Key': key } });
expect(res.status()).toBe(201);
const { id } = await res.json();
const saved = await customer.get(`/orders/${id}`);
expect(await saved.json()).toMatchObject({ status: 'pending', totalCents: 2700 });
expect(await stockOf('BOOK-1')).toBe(before - 2);
```

## In depth: a contract test from start to end

**Follow one agreement.** Checkout client requests user 42 → the mock checks the request → the consumer publishes the interaction → the real provider verifies it.

A **consumer** calls an API. A **provider** serves it. A **provider state** such as “user 42 exists” gives verification known data. The consumer test proves its real client can send and read the agreed interaction. Provider verification proves the provider can fulfill it. If the provider renames the email field, verification should fail even if both applications' isolated unit tests pass.

The checkout service (consumer) needs a user's email from the user service (provider).

```ts
// 1. Consumer side: state what I need, then use my REAL client against the mock
provider
  .given('user 42 exists')
  .uponReceiving('a request for user 42')
  .withRequest({ method: 'GET', path: '/users/42' })
  .willRespondWith({
    status: 200,
    body: { id: like(42), email: like('ana@example.com') },   // the type matters, not the value
  });

await provider.executeTest(async (mock) => {
  const user = await new UserClient(mock.url).get(42);
  expect(user.email).toBe('ana@example.com');
});
```

```text
2. The contract file is published:      checkout v1.8  needs  users: GET /users/42 → {id, email}
3. The provider build replays it:       state handler creates user 42, real service answers
4. Provider renames email → mail:       replay FAILS in the provider's build, before merge
5. Deploy check:                        "can users v3.0 go to production?" → no, checkout v1.8 needs email
```

Three details that are asked:

- **Match types, not exact values**, or the contract breaks whenever test data changes. Use exact values only where the consumer depends on them, such as `status: "PAID"`.
- **Only include fields you use.** If you list all 30, the provider cannot change any of them.
- **The consumer test must call the real client code.** If it calls the mock with a plain HTTP request, it only tests the mock.

## In depth: how a query really runs

| Index entries in order | Action |
|---|---|
| User 6, newest to oldest | Skip this range |
| User 7, newest to oldest | Find the start of this range and take 20 eligible rows |
| User 8, newest to oldest | Never needed for this result |

A **composite index** orders entries by multiple columns. Think of a phone book arranged by surname, then first name. With `(user_id, created_at)`, the engine can find a user's entries and then traverse dates. Check the actual plan and rows examined with representative data. The optimizer, index visibility, lookups for non-indexed columns, and tied timestamps can affect what happens.

`orders` has 10 million rows. "The last 20 orders of user 7":

```sql
SELECT id, total_cents FROM orders WHERE user_id = 7 ORDER BY created_at DESC LIMIT 20;
```

| Index | What the database does | Rows read |
|---|---|---|
| None | Reads all rows, filters, sorts | 10,000,000 |
| `(user_id)` | Finds the user's 5,000 orders, sorts them | 5,000 |
| `(user_id, created_at)` | Jumps to the user, reads the last 20 in order | 20 |

With a suitable plan, the third index lets the database stop the ordered scan after it finds 20 matching, visible rows. It pays for finding the start of the range and may do extra index or row reads. The saving is avoiding a scan and sort of all the user's matching orders. [PostgreSQL indexes and ORDER BY](https://www.postgresql.org/docs/current/indexes-ordering.html)

**Why is `OFFSET 100000 LIMIT 20` slow?** The database must produce and throw away 100,000 rows. It is also *wrong* while data changes: if a new row arrives between page 1 and page 2, one item appears twice. Keyset paging solves both: `WHERE (created_at, id) < (:last_date, :last_id) ORDER BY created_at DESC, id DESC LIMIT 20`. The `id` is needed because two rows can have the same time.

**A test for this:** read page 1, insert a row, read page 2, and check that there is no duplicate and no gap.

**The LEFT JOIN trap, with data.** Users: Ana, Bob. Orders: Ana has one from 2026.

```sql
SELECT u.name, o.id FROM users u LEFT JOIN orders o ON o.user_id = u.id
WHERE o.created_at >= '2026-01-01';                             -- Ana only

SELECT u.name, o.id FROM users u LEFT JOIN orders o
  ON o.user_id = u.id AND o.created_at >= '2026-01-01';         -- Ana, and Bob with NULL
```

For Bob the join produces NULL. `NULL >= '2026-01-01'` is *unknown*, WHERE keeps only *true*, so Bob disappears.

## In depth: a webhook that arrives twice, late and out of order

| Input | State to record | What the next step can decide |
|---|---|---|
| Refund first | Refund event pending for payment 42 | It needs the matching payment |
| Payment arrives | Record payment and apply pending refund | Final state is refunded |
| Same payment event again | Event ID already recorded | No second money movement |

A **webhook** is an HTTP notification sent by another service. Keep the event ID, which identifies a delivery's logical event, separate from the payment ID, which groups related events. In a test, assert the final record and each durable effect after every step. Treat the state transition and its deduplication record as one consistent operation if they share the same database.

```mermaid
sequenceDiagram
  participant P as Payment provider
  participant W as Webhook endpoint
  participant D as Database
  P->>W: refunded (event 2)
  W->>D: payment unknown: store the event, answer 200
  P->>W: paid (event 1)
  W->>D: apply paid, then the stored refund
  P->>W: paid (event 1, again)
  W->>D: event ID already seen: do nothing
  Note over D: Final state: refunded, exactly one entry each
```

What the endpoint must do: check the signature on the **raw** body (parsing and writing the JSON again changes bytes), reject old timestamps to prevent replay, store the event, answer quickly, and process afterwards. If it works for 30 seconds before answering, the provider times out and sends the event again, which creates more load.

## Under fire: follow-ups with spoken answers

**"POST timed out. Do you retry?"**
"Only if the server supports an idempotency key. A timeout means I don't know what happened: maybe the request never arrived, maybe the order exists and only the answer was lost. With a key I can safely repeat, and the server returns the first result. Without one, I'd first ask for the state, for example search by my own reference number, and then decide."

**"Where do you store that key, and what if two arrive at the same moment?"**
"In the same database as the effect, with a unique constraint, and in the same transaction. Both requests try to insert the key. The database lets one win. The other one gets a conflict, and then either waits for the saved response or returns 409. If I check first and insert afterwards, there's a gap between the two steps, and that is exactly the bug I'm trying to avoid."

**"Your schema validation passes. Why isn't this enough?"**
"The schema says `total` is a number. It doesn't say it's the *right* number. It can't see that the total isn't the sum of the items, that the order belongs to another user, or that nothing was saved. Schema for the shape, assertions for the meaning, and a read-back for the effect."

**"Contract tests, or just end-to-end tests?"**
"They answer different questions. The contract tells me in two minutes, in the pull request, that I'm about to break a consumer, and which one. An end-to-end test tells me an hour later that something, somewhere, is broken. But contracts don't prove that a full purchase works. So contracts at every boundary between teams, and a few end-to-end journeys."

**"When would you not use Pact?"**
"With a public API, because I can't collect contracts from unknown consumers. There I'd use schema comparison and versioning. Also with two services owned by one team in one repository: a shared type and an integration test are cheaper. And when the organization won't run the provider check in the pipeline. An unverified contract is just documentation."

**"How would you find an N+1 query in a test?"**
"I count the queries. I load a page with 5 items and then with 50. If the count grows with the items, it's N+1. Time is a bad signal, because with a local database 50 queries take a few milliseconds. The count is exact, and it doesn't flake."

**"Would you test against a shared staging environment?"**
"As little as possible. Other people's deployments and data change my results, so a red test doesn't tell me much. I prefer the service alone with a real database in a container, contracts for its neighbors, and a small smoke test on staging that answers one question: is the deployment wired correctly?"

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| How do you test an API? | "Status codes and JSON schema" | "Who may call it, what happens on repeat and in parallel, and does the state match the answer?" |
| How do you test a queue? | "Send a message, check the result" | "Duplicate, reorder and delay the messages. The final state must be the same." |
| How do you handle slow data in tests? | "Wait 5 seconds" | "Poll up to the limit that we promised, and record the real delay." |

## Check yourself

1. A client times out on POST /orders. Is it safe to retry? What must the server support?
2. Why can both teams have green tests and still break production?
3. Write the "latest order per user" query from memory.

Next: part 2 of `lab/README.md`.
