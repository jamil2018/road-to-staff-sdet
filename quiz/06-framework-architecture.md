## A framework is a product
? Who are the users of a test framework, and what do they want?
= Engineers. They want to write a correct test quickly, trust the result, and understand a failure without asking you.

## Layers
? The API moves to `/v2`. Which layer should change?
+ Only the client
- The tests and the pages
- All layers
= If one product change touches three layers, the boundaries are in the wrong place.
? Why keep tests beside the product code?
= One pull request changes both, and the test version always fits the product version.

## Design decisions to defend
? A required variable is missing. What should happen?
+ The run stops at the start with a clear message
- The first test that needs the value fails
- A default value for staging is used silently
= Failing fast saves everybody the search. The message should say what to do.

## Test data
? Teardown deletes data. Why do you still need a scheduled cleaner?
= A killed or crashed process never runs teardown.
? Why never assert "there are 5 users" in a shared environment?
= Others create and delete users at the same time. Assert on your own unique data.

## Flaky tests
? 500 tests, each fails randomly 0.1% of the time. Share of clean runs?
+ About 61%
- About 95%
- About 99.9%
= 0.999 to the power of 500.
? Which cause must you rule out before you call a failure "just flaky"?
= A real race in the product that users could hit.
? What makes quarantine different from ignoring a test?
= It still runs, it has an owner and a deadline, and after that it is fixed or deleted with the open risk named.

## Making a suite faster
? 5 minutes of setup, 55 minutes of tests, 10 shards. Duration?
+ 10.5 minutes
- 6 minutes
- 5.5 minutes
= 5 + 55/10. The setup is paid by each shard, so the cost rises to about 105 machine-minutes.

## Failure messages
? Which questions does a good failure answer?
= Which behavior broke, what was expected, what happened, where the evidence is, and who owns it.

## Adoption
? What is the best first step to get teams to adopt a framework?
+ Solve one team's painful problem and use that success as proof
- Announce it as mandatory, with a date for all of the teams
- Write the complete documentation before anybody uses it
= Then make the right way the easy way: templates, defaults, codemods.

## Questions with model answers
? Should you abstract the tool so that you can swap it later?
= Usually no. You pay every day for a rare swap. Keeping business flows separate from tool code already limits a migration.

## In depth: the same test, badly and well built
? `tr:nth-child(1) .cancel` is a problem even when the page is fine. Why?
= The first row depends on what others created, so the test can cancel somebody else's order.

## In depth: the core pieces, in code
? What is the main benefit of a data builder with overrides?
+ The test shows only the value that matters
- The tests run faster than with fixed data
- No API or database is needed any more
= And a new required field is changed in one place instead of 300.

## In depth: the wrapper question, with real costs
? When is a thin layer over the tool justified?
= When it adds a policy, such as a trace ID on each API call or failing on uncaught page errors. Wrap the domain, not the tool.

## In depth: a results store
? Define "flaky" as a database query would.
= The same test passed and failed on the same commit.

## Under fire: follow-ups with spoken answers
? Three teams refuse your framework. What must be common, and what can be free?
= Common: results in one format, an owner per test, the same CI interface. Free: tool and structure. First find out why they refuse.
? What is the worst retry policy?
+ Retry silently
- One retry, recorded as a flake
- No retry in the nightly run
= A silent retry hides rare product bugs as well as noise.
