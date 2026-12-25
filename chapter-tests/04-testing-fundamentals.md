## Vocabulary
? A crash happens in a feature that will be removed next week. How do you classify it?
+ High severity, low priority
- Low severity, low priority
- High severity, high priority
- Low severity, high priority
= Severity is the technical effect, priority is how soon it is worth fixing. A misspelled company name on the home page is the opposite case.
? "Export as CSV" works exactly as specified, but accents are broken when users open it in Excel. What is this?
+ Verified, but not validated
- Validated, but not verified
- Neither verified nor validated
- A regression in the export
= It was built right according to the specification, but it is not the right thing for the users.
? You compare the new report engine with the old one on 10,000 inputs. What is the weakness of this oracle?
+ Old bugs count as correct
- It finds only crashes
- It needs a specification first
- It works only for numbers
= The previous version is a useful oracle, but it repeats its own mistakes.

## Test design techniques
? The rule is `age >= 18`. A developer wrote `age == 18`. Which value finds it?
+ 19
- 18
- 17
- Both 17 and 18 together
= 17 is refused and 18 is accepted by both versions. The three-value approach adds 19.
? An order has 4 states and 5 events; 6 combinations are valid. Your team tests those 6. What is the biggest gap?
+ The 14 invalid combinations
- The 6 valid ones in another browser
- The combinations of three states
- None, since every valid move is covered
= "Ship an unpaid order must be refused" is a test. Serious bugs often live in the invalid moves.
? A bug appears only with Firefox + Windows + English. Your pairwise set is green. What does this show?
+ Pairwise covers all pairs, not all combinations of three
- The pairwise set was generated with a mistake
- Pairwise works only for settings with two values
- The bug must be flaky, or pairwise would have found it
= This is the price of a small set. Add dangerous combinations by hand.
? Property test for a sort: "same length, and each item ≥ the one before". Which wrong function passes?
+ One that returns as many zeros as there were items
- One that returns the items in reverse order
- One that sorts, but drops duplicates from the list
- One that returns the list without any change
= You also need "contains the same items". Reversed and unchanged lists fail the order check, a shorter list fails the length check.
? You test a product search and nobody can say what the right results are. Which check still works?
+ Adding a filter never increases the number of results
- The first result equals the one from last week
- The search returns at least one result for each query
- The results are the same as those of a competitor
= Metamorphic testing checks relations between outputs when there is no oracle.

## Layers
? A service consists mostly of database queries and calls to others, with almost no logic. Where should the weight of the tests be?
+ On integration tests, because the risk is in the connections
- On unit tests, because the pyramid has a wide base
- On end-to-end tests, because everything is connected
- On static checks, because there is so little logic
= The shape is a result. The principle is the cheapest layer that can catch the bug with confidence.
? You want to check that Ana's inbox has exactly one welcome email, and the test should survive refactoring. Which double?
+ A fake mailer that keeps messages in a list
- A mock that expects one call to `send`
- A spy that records the arguments of `send`
- A dummy mailer that does nothing
= A fake lets you check the result. Spies and mocks check how the code works, so a harmless change breaks them.

## Risk-based testing
? Two risks have the same expected cost. One is noticed within minutes, the other after days. What follows?
+ Raise the one that is hard to detect
- Treat both the same, since the cost is equal
- Raise the one that is noticed first, since it makes more noise
- Drop both below the risks that have exact numbers
= Hard to detect and hard to undo are the two adjustments to the simple formula.

## Metrics
? Management sets a target of 85% coverage. Coverage rises, escaped defects do not fall. Likely reason?
+ Tests run the lines without checking results
- Coverage tools count too few lines in general
- The target was too low to have an effect
- Escaped defects always follow a year later
= Goodhart's law. Pair a measure with one that would show the gaming.

## In depth: test design on one real rule
? 10% off from $50, at most $20. Which order value detects that the cap is missing?
+ $200.10
- $200.00
- $199.90
- $50.00
= At $200 both formulas give $20. A good value makes the right code and the likely wrong code differ.

## In depth: why coverage lies, shown in code
? The mutant `>= 50` → `> 50` survives with 100% branch coverage. What do you add?
+ A test with exactly 50 that checks the result
- More tests with values far above 50
- A test that calls the function without a check
- Nothing, because coverage is already complete
= A surviving mutant shows a missing check at that place, here the boundary.

## In depth: when mocks give false confidence
? Registration is unit tested with a mocked repository. Which bug can this test NOT find?
+ Two parallel registrations with the same email both succeed
- The code throws no error when the email is already taken
- The code forgets to call `insert` for a new email
- The code inserts the user before it checks the email
= The lost guarantee lives in the database that the mock replaced. The mock repeats your belief about it.

## Under fire: follow-ups with spoken answers
? A calculation bug was caught only by an end-to-end test. What is the right conclusion?
+ A unit test is missing at the place of the calculation
- End-to-end tests are the most valuable, so add more
- The end-to-end test is badly written and should go
- The unit tests are useless and can be reduced
= Broad tests prove the wiring. Rules belong in the cheapest layer that can catch them.
