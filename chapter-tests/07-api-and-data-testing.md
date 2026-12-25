## HTTP
? A user has only a name and a phone number. A client sends `PUT /users/7` with only the name. What may a strict server do?
+ Clear the phone number
- Keep the phone number unchanged
- Answer 304, since the name is the same
- Create a second user with the name
= PUT replaces the whole object, PATCH changes a part. Test it: leave a field out, then read back.
? Which request is NOT idempotent in effect?
+ `PATCH {"increaseBy": 1}`
- `PATCH {"quantity": 3}`
- `PUT` with the same body
- `DELETE /orders/5`
= Repeating it changes the state again. A second DELETE may answer 404, but the state stays the same.
? An expired token gives 403, and the app never logs in again by itself. What is the right repair?
+ The API should answer 401
- The API should answer 409
- The app should repeat each 403 three times
- The token should never expire
= 401 means "I don't know who you are", which tells the client to refresh. 403 means "I know you, and you may not".

## What to test on an endpoint
? `POST /orders` answers 201 and the schema is valid. Which additional check finds the most?
+ Read the order, the stock and the event, and compare them
- Repeat the schema check with a stricter schema
- Check that the response arrives within one second
- Check that all of the response headers are present
= A schema accepts a wrong total, and a 201 may have nothing behind it. Verify the effect.
? Which question finds the most serious hole in an endpoint that returns invoices?
+ Can a logged-in member read another member's invoice?
- Does a missing ID lead to a clear error message?
- Is the list sorted by date if no order is given?
- Does the endpoint accept an ID with leading zeros?
= Missing ownership checks are the most common serious API hole. Ask who should never be able to see or decide something.

## Authentication
? You change `"role":"member"` to `"admin"` in a JWT and keep the old signature. What must happen, and why?
+ 401, because the signature no longer fits the content
- 401, because the payload can no longer be decrypted
- 200, because the token has not expired yet
- 403, because an admin may not use this endpoint
= The payload is only encoded, so anyone can read and change it. The signature reveals the change.
? A stolen session must end immediately after "log out everywhere". Which design makes this easiest?
+ Sessions stored on the server, with only an ID in the cookie
- JWTs with a lifetime of 24 hours in local storage
- JWTs with a stronger signature algorithm
- Any design, as long as cookies are marked `Secure`
= Delete the session, done. A JWT stays valid until it expires, unless you keep a block list.

## Contract testing
? The consumer's mock says `name`, the provider now sends `fullName`. All tests are green. Which check catches this before the merge?
+ The provider's build replays the consumer's contract
- The consumer's unit tests run with a newer mock library
- The provider's own tests check that all fields exist
- Both teams raise their code coverage to 90%
= Each side tested only its own belief. The replay compares the belief with the real provider.
? You offer a public API to unknown customers. How do you protect them from breaking changes?
+ Compare schema versions and version the API
- Collect a Pact contract from each customer
- Run end-to-end tests with each customer's app
- Announce each change on the day of the release
= Consumer-driven contracts need known consumers.

## SQL
? You want all users, with their orders of 2026 if they have any. Where does the date condition go?
+ In the ON clause of the LEFT JOIN
- In WHERE, after the LEFT JOIN
- In HAVING, after a GROUP BY
- In ORDER BY, so that old orders come last
= In WHERE, users without orders disappear, because NULL compared with a date is unknown.
? Two customers buy the last item at the same moment. Which solution is safe with several servers?
+ `UPDATE ... SET stock = stock - 1 WHERE id = 12 AND stock >= 1`, then check the affected rows
- `SELECT stock`, check it in the code, then `UPDATE` with the new number in a second statement
- A `Mutex` in the application around the check and the update
- A front end that disables the button when the stock is one
= Check and change happen in one statement. A mutex protects only one process.
? `SELECT * FROM a WHERE id NOT IN (SELECT a_id FROM b)` returns nothing, although rows are missing in b. Why?
+ `a_id` contains a NULL
- `NOT IN` needs an index on `a_id`
- The subquery returns duplicates
- `NOT IN` works only with text
= Comparing with NULL is unknown, so no row is ever "not in". Use `NOT EXISTS`.

## Events and queues
? You publish an event twice, poll until the ledger has one entry, and pass. Why is this weak?
+ The duplicate may not have been processed yet
- Queues remove duplicates before the delivery
- The poll should wait for two entries first
- One entry may belong to another test run
= Send a marker event after it on the same partition, and check once the marker was handled.

## In depth: how a query really runs
? Page 2 of a list shows an item that was already on page 1. The API uses OFFSET. What happened, and what repairs it?
+ A new row moved the others; continue after the last seen key
- The index was rebuilt; sort by the primary key instead
- The cache was old; disable caching for this list
- The page size was too large; use at most 20 rows
= Keyset paging is correct while data changes, and it does not read and discard the earlier rows.

## In depth: a webhook that arrives twice, late and out of order
? The provider sends "refunded" before "paid", and the payment is still unknown. What should the endpoint do?
+ Store the event, answer 200, and apply it after "paid"
- Answer 404, since the payment does not exist
- Keep the request open until "paid" has arrived
- Create a payment with the state "refunded" and drop "paid"
= Storing first and processing later handles late, repeated and reordered events. Slow answers make the provider send again.

## Under fire: follow-ups with spoken answers
? `POST /payments` times out. The server supports no idempotency key. What do you do?
+ Ask for the state by your own reference, then decide
- Repeat it once, because a timeout means that nothing happened
- Repeat it with a longer timeout until an answer arrives
- Report a failed payment to the customer immediately
= A timeout means "I don't know". Repeating may charge twice, and reporting a failure may be untrue.
