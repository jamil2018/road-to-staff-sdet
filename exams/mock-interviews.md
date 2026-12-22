# Mock interviews

Ask an agent: **"Run mock C as a strict interviewer."** Speak your answers aloud, by voice if you can, and set a timer.

Scale for every line: **1** missing, **2** weak or needed much help, **3** solid senior, **4** staff.
A hire at staff usually needs mostly 3s, with 4s in judgment and scope.

Notes for the interviewer: ask one question at a time. Do not teach during the mock. Give a small hint only after a real attempt, and note it. Push with "why?", "what if it is 10 times bigger?" and "what does that cost?". At the end give scores with quotes as evidence, the two most valuable improvements and a level: no hire, senior or staff.

## Mock A: coding (45 min)

Pick one the candidate has not solved, or invent an equal variant.

1. Given test results `{name, start, end}`, find the maximum number of tests running at the same time. *(Sort start and end events; process ends before starts at equal times if touching does not count.)*
2. Given log lines with a request id, return the ids that started but never finished. *(Map or Set, one pass.)*
3. Write `deepEqual(a, b)` for JSON-like values. *(Recursion; arrays against objects; null; key counts; NaN as follow-up.)*
4. Given a dependency map of packages and a changed file's package, list all packages that must be tested. *(Reverse the graph, then BFS.)*

Follow-ups: input does not fit into memory; make it streaming; add tests.

| Criterion | 4 looks like |
|---|---|
| Clarify | Finds the ambiguous rule before coding |
| Approach | States brute force, better idea and Big-O before coding |
| Code | Correct, readable, small steps |
| Testing | Finds own bug through chosen cases |
| Communication | Easy to follow all the time |

## Mock B: test strategy (45 min)

Prompts: (1) file upload up to 5 GB with resume; (2) ride price estimate; (3) one-time-code login; (4) search with AI-written answers.

Pushes: "You have two days, not two weeks." "It passed, but customers complain. What now?" "Who does this work?"

| Criterion | 4 looks like |
|---|---|
| Clarify | Questions change the plan |
| Risk | Ranked by impact and likelihood; names one the interviewer did not expect |
| Layers | Each risk at the cheapest useful layer |
| Non-functional | Relevant ones only, with targets |
| Release | Flag, canary, monitoring, rollback |
| Trade-offs | Says what is skipped and why |

## Mock C: system design (60 min)

Prompts: (1) distributed test platform; (2) flaky test management; (3) device farm for 50 teams; (4) preview environment per pull request; (5) rate limiter for a public API.

Pushes: "A worker dies halfway." "One team uses 80% of capacity." "Cut the cost by half." "Why not buy it?"

| Criterion | 4 looks like |
|---|---|
| Requirements | Limits scope, sets measurable goals |
| Estimates | Numbers change a decision |
| Design | Simple first, clear data flow |
| Depth | Survives three levels of "why" on one part |
| Failure and security | Raised without being asked |
| Staff view | Ownership, rollout, cost, build or buy |

## Mock D: debugging (45 min)

The interviewer knows the cause and reveals facts only when asked.

1. **Checkout test fails only between 18:00 and 24:00.** *Cause: CI machines use UTC-6 and the server uses UTC. From 18:00 local time it is already tomorrow for the server, so a coupon that the test creates with expiry "today" counts as expired. Facts if asked: the times are CI local time; other tests pass; the coupon expires "today".*
2. **API p99 rose from 300 ms to 4 s after a release; p50 is unchanged.** *Cause: a new query without an index for customers with many orders. Facts: only 2% of customers; database CPU is up; traces show one slow query.*
3. **5% of runs fail with "email already exists".** *Cause: the unique name uses the current second, and more workers were added last week. Facts: always two tests in the same second.*

| Criterion | 4 looks like |
|---|---|
| Impact first | Who is affected, how to relieve |
| Method | Hypotheses, then the cheapest check that separates them |
| Evidence | Does not guess; changes one thing |
| Fix | Root cause, and a check that prevents the class |

## Mock E: behavioral (60 min)

Choose five, with two or three follow-ups each:

1. The work with the largest impact beyond your team.
2. You changed the mind of someone senior.
3. A failure that was your fault.
4. You shipped with known risk.
5. You found a problem nobody had asked you to solve.
6. A strong disagreement with a developer.
7. Someone who grew because of you.
8. Something you stopped or refused to build.

Follow-ups: "What exactly did *you* do?" "How did you measure it?" "What did the other person think?" "What would you do differently?"

| Criterion | 4 looks like |
|---|---|
| Scope | Several teams, lasting change |
| Ownership | Clear "I", honest about others' part |
| Influence | Understood the objection and changed the plan |
| Result | Measured, with believable numbers |
| Reflection | Specific changed behavior |

## Mock F: big tech coding (45 min, two problems)

**Setup.** Plain text, no autocomplete, no running of code. The interviewer takes one medium from group 1 and one from group 2, *changes the story* so that it cannot be recognized by name, and avoids what the candidate has already solved here. 20 minutes each, 5 for questions.

| Group 1: arrays, strings, stacks, search | Group 2: trees, graphs, DP, heaps |
|---|---|
| Longest part with at most k different values | Fewest moves between two states of a lock |
| Remove the fewest brackets to make a text valid | Largest square of 1s in a grid |
| Smallest capacity that ships all in d days | Course schedule with the minimum number of semesters |
| Number of parts whose sum is divisible by k | k closest points, then for a stream |
| Merge the free times of several calendars | Copy a graph with cycles |
| Compare version numbers such as 1.10 and 1.9 | Ways to decode digits into letters |

Follow-ups, one per problem: "The input does not fit in memory." "It arrives as a stream." "Now with several threads." "How would you test this in production?"

Hints: wait for a real attempt, give the smallest useful one, and note it. If the candidate is silent for a minute, ask what they are thinking.

| Criterion | 4 looks like |
|---|---|
| Understanding | Finds the unclear rule, checks with an example |
| Algorithm | Reaches the best known approach with at most one small hint, and proves or argues why it works |
| Complexity | Right for time *and* memory, including recursion |
| Code | Works when executed without a change, or with one typo |
| Verification | Traces a case that really threatens the code |
| Communication | The interviewer could write the code from the explanation |

After the mock, *run* the code against tests before scoring "Code". Typical bar: both problems solved, no 1s, mostly 3s and 4s.

Record: `node tools/prep.mjs score mock-C 17 24 "weak: estimates"` (the maximum is 4 × the number of criteria).
