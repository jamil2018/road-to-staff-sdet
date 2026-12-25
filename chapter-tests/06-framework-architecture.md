## A framework is a product
? Which measure says the most about whether a test framework is good?
+ How fast a new engineer writes a correct test and trusts it
- How many tests have been written with it in the past year
- How many browsers and reporting tools it can support
- How little code its core packages contain
= The users are engineers. Numbers of tests and features do not show whether they are helped.

## Layers
? The button "Pay" is renamed to "Buy now", and 60 test files must change. What is wrong?
+ Tests contain details that belong in the page or flow layer
- The fixtures are created per test instead of per worker
- The clients were not generated from the API description
- The core package knows about a product feature
= One product change should touch one layer. Here selectors leaked into the tests.
? A team wants all tests in a separate repository, "to keep things tidy". What is the main cost?
+ The product merges first, and somebody else repairs the tests later
- Two repositories need twice as many machines in the pipeline
- Tests in another repository cannot use the same language
- Version control becomes slower with more repositories
= Beside the product, one pull request changes both. Separate fits journeys that no single team owns.

## Design decisions to defend
? `BASE_URL` is missing in CI. What should the framework do?
+ Stop at the start and say which variable is missing
- Use the staging address and print a warning
- Skip the tests that need the address
- Let each test fail with its own message
= Failing fast with a helpful message saves everybody the search. A silent default tests the wrong system.

## Test data
? Parallel tests assert "the list shows 5 users" on shared staging and fail at random. Best repair?
+ Assert on users that the test itself created
- Delete all users before each test
- Run these tests one after the other, not in parallel
- Assert "at least 5 users" instead
= Global counts belong to everybody. Deleting all users breaks other tests, and "at least" checks almost nothing.
? Every test deletes its data in teardown, yet staging fills up. What is missing?
+ A scheduled job that deletes old tagged data
- A second teardown in case the first one fails
- A larger database for the staging environment
- A rule that tests may not create any data
= Killed runs never reach teardown. The tag must make it impossible to delete real data.

## Flaky tests
? 1,000 tests, each fails randomly 0.05% of the time. Roughly how many builds are clean?
+ 61%
- 95%
- 99.95%
- 50%
= 0.9995 to the power of 1,000. Small rates become big problems.
? A test fails only when others run at the same time. Where do you look first?
+ Shared state
- The clock and timezone
- The random seed
- The CPU speed
= Isolation is the usual cause. Clock problems show at midnight or month end, CPU problems under load.
? The team must choose ten flaky tests to repair. How should the list be sorted?
+ By failures times people blocked
- By failure rate alone
- By the age of the test
- By the duration of the test
= A test with a small rate that blocks 900 pull requests a day costs more than a bad nightly test.
? A quarantined test has passed its deadline and nobody has fixed it. What does a healthy process do?
+ Delete it, and name the risk that is now open
- Extend the deadline until the owner has time
- Put it back into the blocking set as pressure
- Keep it in quarantine, since it does no harm there
= Quarantine without an end is deletion without a decision.

## Making a suite faster
? A 60-minute job has 5 minutes of setup. With 10 shards, what do you tell your manager?
+ 10.5 minutes, at the price of about 75% more machine time
- 6 minutes, at the same price as before
- 10.5 minutes, at the same price as before
- 6 minutes, at the price of ten times the machine time
= 5 + 55/10 = 10.5, and 10 × 10.5 = 105 machine-minutes instead of 60. Give both numbers.

## In depth: the same test, badly and well built
? `await page.click('tr:nth-child(1) .cancel')` passes locally and cancels the wrong order in staging. Why?
+ The first row depends on what others have created
- `nth-child` counts from zero in some browsers
- The click happens before the table is visible
- The class `.cancel` is not unique in the row
= Create your own order and find it by its ID.

## In depth: the core pieces, in code
? Tests build orders with all 15 fields written out. What is the most important problem?
+ The reader cannot see which field the test is about
- The tests become slower with each additional field
- The API rejects orders with too many fields
- The values must be random and not fixed
= A builder shows only what matters, and a new required field changes one file and not 300.

## In depth: the wrapper question, with real costs
? A colleague proposes `BasePage.smartClick(selector)` with a built-in retry, "for logging". Best answer?
+ A reporter already sees each action, and the retry would hide bugs
- Good idea, but it should also take screenshots on every click
- Good idea, because we can then swap the tool within a week
- Wrap only half of the methods, to keep the layer small
= Wrap the domain, not the tool. You would lose locators, documentation and honest failures.

## In depth: a results store
? Which rule finds flaky tests in a table of results?
+ The same test passed and failed on the same commit
- The test failed more than once within 14 days
- The test takes much longer than its average
- The test failed on a branch, but not on main
= Same code, different result. The others can all have ordinary causes.

## Under fire: follow-ups with spoken answers
? Three of twenty teams refuse your framework. What do you insist on?
+ Results in one format, an owner per test, the same CI interface
- The same tool, because mixed tools can never be maintained
- A fixed date after which their old tests are switched off
- Nothing, because each team is free in all its decisions
= Separate what must be common from what can be free, and find out why they refuse.
