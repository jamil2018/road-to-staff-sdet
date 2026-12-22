## HTTP
? DELETE returns 204, then 404 on the second call. Is it idempotent?
+ Yes, because the state on the server is the same
- No, because the two answers are different
= Idempotency is about the effect, not about equal responses.
? What is the difference between 401 and 403?
= 401: I do not know who you are. 403: I know you, and you may not.
? You get a 504. Was the work done?
+ Possibly
- No
- Yes
= The proxy gave up waiting. The upstream may still have finished, so repeating is only safe with idempotency.
? Which caching bug is the most dangerous, and how do you prevent it?
= A shared cache serves one user's personal page to another. Personal responses need `private` or `no-store`.

## What to test on an endpoint
? The response is 201 and matches the schema. What is still unchecked?
= The side effect (read it back), the correctness of the values, authorization, repetition and concurrency.
? Why return 404 and not 403 for another member's invoice?
= 403 would reveal that the invoice exists.

## Authentication
? What does the signature of a JWT protect?
+ Against changes, not against reading
- Against reading, since the content is encrypted
- Against theft, since only the owner can use it
= The payload is only encoded. Never put secrets in it, and always verify on the server.
? What does PKCE protect against?
= A stolen authorization code: without the original verifier it cannot be exchanged for tokens.
? CSRF or XSS: another site makes the browser send a request with the user's cookie.
+ CSRF
- XSS
= XSS means that foreign script runs in your own page.

## REST, GraphQL, gRPC
? A GraphQL response has status 200. Why is this not enough?
= Errors usually arrive in the `errors` field with status 200.

## Contract testing
? Both teams' tests are green and production breaks. How?
= The consumer's mock was wrong about the provider, for example after a renamed field. Each side tested only its own belief.
? Name the order of expand and contract.
= Add the new field, move the consumers, then remove the old field.

## SQL
? A filter on the right table of a LEFT JOIN stands in WHERE. What happens?
+ Rows without a match disappear, as in an INNER JOIN
- The query fails, because the column is ambiguous
- Nothing changes, because the order does not matter
= NULL compared with a value is unknown, and WHERE keeps only true. Put the condition in ON.
? What is the difference between WHERE and HAVING?
= WHERE filters rows before grouping, HAVING filters groups afterwards.
? How do you prevent overselling with one statement?
= `UPDATE products SET stock = stock - 1 WHERE id = ? AND stock >= 1`, then check the number of affected rows.
? An index on (a, b) helps a filter on b alone.
+ Generally not
- Yes, always
= It is sorted by a first, like a phone book by last name.

## Events and queues
? What does "at least once" force the consumer to do?
= Be idempotent: the same message can arrive twice.
? You send a duplicate and check for one entry. Why can this pass wrongly, and how do you fix it?
= The duplicate may not have been processed yet. Send a marker event after it on the same partition and check once the marker was handled.

## Integration tests with real dependencies
? What does a real database in a container find that an in-memory fake misses?
= SQL dialect, constraints, locks and real transaction behavior.

## Questions with model answers
? Why not test 50 microservices mainly with a full shared environment?
= It is slow, unstable and does not scale to every pull request. Use strong service tests, contracts, a few journeys, then canaries.

## In depth: testing one endpoint completely
? A client sends `"isPaid": true` in the body and the server stores it. What is this called?
+ Mass assignment
- SQL injection
- Overselling
= The body is written to the database without choosing the allowed fields. Ask which values a client must never decide.

## In depth: a contract test from start to end
? Why must a consumer list only the fields it uses?
= Every listed field becomes something the provider cannot change. Listing all 30 freezes the provider.

## In depth: how a query really runs
? Why is OFFSET paging not only slow but also wrong?
= If a row is inserted between two pages, an item is shown twice (or skipped after a deletion). Keyset paging continues after the last seen key.

## In depth: a webhook that arrives twice, late and out of order
? Why verify the signature on the raw body?
+ Parsing and writing the JSON again changes bytes
- The check is faster without any parsing
- JSON as an object can never be signed at all
= The signature covers the exact bytes that were sent.

## Under fire: follow-ups with spoken answers
? POST timed out. Do you retry?
= Only with an idempotency key that the server supports. Otherwise query the state first, because the order may exist.
? How do you find an N+1 query in a test?
+ Count queries with 5 and with 50 items
- Measure the time with a local database
- Search the logs of production for errors
= If the count grows with the items, it is N+1. Time is a noisy signal with a local database.
