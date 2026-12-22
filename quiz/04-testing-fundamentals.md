## Vocabulary
? A wrong line of code has existed for a year, but nobody has ever run it. What is it?
+ A defect without a failure
- A failure without a defect
- An error without a defect
= The person made an error, the code has a defect, and a failure appears only when it runs.
? Give an example of low severity and high priority.
= The company name is misspelled on the home page: harmless technically, but it must be fixed at once. Severity is a technical judgment, priority a business decision.
? What is an oracle, and why is "it did not crash" a weak one?
= The way you know the right answer. "No crash" says nothing about whether the result is correct.

## Test design techniques
? Valid ages are 18 to 65. Which value catches `==` written instead of `>=` at the lower edge?
+ 19
- 18
- 17
= 18 passes with both versions. That is why three-value boundary testing adds the next value.
? 4 states and 5 events give 20 combinations, 6 of them valid. What do teams forget?
= The 14 invalid ones: for example shipping an unpaid order must be refused. The serious bugs are often there.
? What kind of bug can pairwise testing miss?
= One that needs three or more specific values together. Add known dangerous combinations by hand.
? The property "the output is sorted and has the same length" passes for a function that returns only zeros. What is missing?
= That the output contains the same items as the input.

## Layers
? State the principle behind the pyramid.
= Put each check at the cheapest layer that can catch the bug with confidence. The shape is a result, not a goal.
? Which double replaces an email server with a list that you can inspect?
+ Fake
- Dummy
- Stub
= A fake is a simple working version. It lets you check the result instead of the calls.
? Why do interaction checks ("was called with") break more often?
= They check how the code works, so a harmless refactoring breaks them. Use them when the call itself is the result, such as charging a card once.

## Risk-based testing
? Risk = likelihood × impact. Name two factors for each.
= Likelihood: new or complex code, past defects, many authors. Impact: money, data loss, users affected, hard to undo.

## Metrics
? Why pair a speed metric with change failure rate?
= A target on one measure gets gamed (Goodhart). The second shows whether the speed was bought with broken releases.

## What to automate
? Which check should probably stay manual?
+ Whether a new flow feels confusing
- Whether a discount is calculated correctly
- Whether the login works after each build
= Automate what is repeated, stable, objective and valuable. Judgment about usability needs people.

## Answering "how would you test X?"
? Spell out CRAFT.
= Clarify, Risks ranked, Architecture, Fit to layers, Trade-offs and tracking.

## Worked example: "Test a money transfer feature"
? Which single property catches lost and created money?
= The total of all balances never changes. Check it under parallel transfers and after a crash between debit and credit.

## Bug reports
? What must the title of a bug report contain?
= The effect and the condition: "Double tap on Send creates two transfers on slow networks."

## Questions with model answers
? 100% coverage, and bugs still escape. Why?
= Coverage shows that lines ran, not that results were checked. It also misses absent requirements, combinations, concurrency and configuration.

## In depth: test design on one real rule
? 10% off from $50, at most $20. Why does testing only $200.00 prove nothing about the cap?
+ With and without the cap the discount is $20
- The order of $200 is below the minimum for a discount
- Rounding to whole cents hides the wrong result
= A good value makes the correct code and the likely wrong code differ. $200.10 or more does.
? Name three questions that the coupon rule leaves open.
= For example: before or after tax, which timezone ends the day, is the coupon returned after a cancellation, what happens after a partial return.

## In depth: why coverage lies, shown in code
? A mutant survives. What does this mean?
+ The code was changed and no test failed
- The test suite crashed before it finished
- The changed code could not be compiled
= A surviving mutant shows a behavior that nobody checks, unless the change made no difference (equivalent mutant).

## In depth: when mocks give false confidence
? What can a mock never test?
= Your belief about the other side. It only repeats it. Name an integration or contract test for each such belief.

## In depth: making a risk ranking defensible
? Besides chance and cost, which two properties should raise a risk?
= Hard to detect, and hard to undo.

## Under fire: follow-ups with spoken answers
? "Why have any end-to-end tests?" Give the core.
= Some bugs exist only in the connections: configuration, proxies, versions. A few tests prove that the critical journeys are wired together; they do not check rules.
? A bug escaped. Where do you add the test?
+ At the cheapest layer that could have caught it
- Always at the UI, where the user saw it
- Nowhere, once it is fixed
= Then look for siblings of the same pattern.
