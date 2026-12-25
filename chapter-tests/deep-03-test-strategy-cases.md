## Case 1: resumable upload of files up to 5 GB
? Parts are 8 MB in production. A tester wants to try "one part ± 1 byte" quickly. What do you propose?
+ Make the part size configurable, and use tiny parts
- Create files of 8 MB, 8 MB + 1 byte and 8 MB − 1 byte
- Test only full parts, and check the rest by reading code
- Run these cases once a year, as part of a large test
= Changing the design so that it can be tested is what a staff answer adds. Keep one real large upload nightly.
? "Uploaded" is shown, and the virus scan still runs. Which check matters most in this state?
+ That no way to download the file exists yet
- That the scan ends within ten seconds
- That the progress bar shows 100%
- That the user can upload a second file
= Test the forbidden transition: malware must not reach others before the scan.
? The strategy lists nothing under "we do not test". What do you conclude?
+ No choice was made yet
- The strategy is complete
- The team has enough time
- The risks are all low
= A strategy is a list of choices. If nothing is left out, nothing was chosen.

## Case 2: search
? Which statement must hold for each search, whatever the ranking?
+ No result that this user may not see
- The most popular item stands at the top
- Two similar queries give the same first page
- There are at least ten results
= Rules can be tested strictly. Relevance is judged with a rated set and online.
? The average ranking improved, but searches for product codes got worse. What do you do?
+ Report by group, and make "exact code first" a rule
- Accept it, since the average is the agreed measure
- Undo the change, since no query may ever get worse
- Remove the product codes from the judged set
= Averages hide groups. Decide whether it is a rule or a preference.

## Case 3: one-time login codes
? Codes have 4 digits, 3 tries per code. An attacker tries 10,000 accounts once. How many are opened, on average?
+ About 3
- None
- About 30
- Exactly 1
= 3 in 10,000 per account × 10,000 accounts. So limits per account are not enough.
? How should automated tests receive the code?
+ From a fake message provider in the test environment
- By a fixed code that works in every environment
- From the server's log, where it is written in clear text
- By switching off the check for all test accounts
= A bypass may reach production. If one must exist, the production build has to fail when it is configured.
? The right code is sent twice at the same moment. What do you expect?
+ One session
- Two sessions
- No session, and a locked account
- Two sessions with the same ID
= A code may be used once. Check and mark it in one atomic step.

## Case 4: "Migrate the billing database with no downtime"
? In which order?
+ Write to both, backfill, compare, switch reads
- Backfill, switch reads, write to both, compare
- Compare, write to both, switch reads, backfill
- Switch reads, backfill, compare, write to both
= Writing to both comes first, or changes made during the backfill are lost.
? You switched the reads and want to go back an hour later. What must have been true during this hour?
+ The old database still received all writes
- The new database accepted no writes
- The backfill was still running
- No customer had logged in
= Otherwise the old one lacks an hour of data. Rehearse the way back with data written after the switch.

## Case 5: you have two days
? What do you write down at the end?
+ What is not tested, who accepted it, and until when
- That the quality is the responsibility of the manager
- A list of all the tests that have passed
- That more time would have been necessary
= You traded coverage for a smaller blast radius, and the open risk has an owner.
? Which measure reduces the risk most, without a single additional test?
+ A flag with 1% of the users, during office hours
- A longer list of known problems in the release notes
- A release on Friday evening, when few people are online
- A second person who repeats the same manual test
= Small exposure, people present, fast way back.

## Choosing pre-release or production checks
? A new cache setting is easy to undo, but its effect shows only under real traffic. Where do you catch problems?
+ Canary and monitoring
- Deep tests before the release
- A review by a second person
- A manual test on staging
= Hard to see before release and easy to undo: let production show it, at a small scale.

## Ladders
? A service only passes data between a queue and a database. Unit tests with mocks: 95% coverage. Bugs still escape. What do you change?
+ More integration tests with a real queue and database
- Raise the unit test coverage to 100%
- More end-to-end tests through the user interface
- Add more precise checks on the mocks
= The risk lies in the queries and connections, which the mocks hide.
? How do you explain that better rollback means less testing?
+ An unknown bug then does less harm, so waiting is worth less
- A rollback removes the bugs, so that nobody has to find them
- A rollback checks the same things as the tests before it
- Users do not notice any bugs as long as there is a rollback
= Stop when waiting costs more than what is still unknown is likely to cost. Fast detection and undo lower that second number.

## Case 6, fully spoken: price estimate for a ride
? The estimate is binding for five minutes, and the price rule changes after three. What must the estimate store?
+ The price, or the version of the rule
- The time of the request only
- The distance and the duration only
- Nothing, it can be calculated again
= Calculating again with the new rule would break the promise.
? Which check goes on in production?
+ Compare estimate and final price of every ride
- Book a test ride by hand once a week in each city
- Repeat all property tests each night
- Count how many people cancel a ride
= It uses all real data and finds what you did not think of. Alert when more than an agreed share differ.
