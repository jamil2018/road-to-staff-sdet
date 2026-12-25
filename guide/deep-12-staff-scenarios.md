# Deep dive 12. Staff scenarios

> [!TIP]
> **Remember:** the interviewer is asking: "If I give you a vague, political, expensive problem and leave the room, what happens?"

These are *hypothetical* questions ("What would you do if..."). For "Tell me about a time...", use your own true stories.

## How to study this chapter

Each scenario is a situation with people and limits. There is no trick answer. Read the shape first, answer aloud, then compare.

## Start with three teams and a shared reporting problem

| Team | Local preference | Shared need |
|---|---|---|
| Web | Keep its Playwright suite | See what failed by commit |
| Mobile | Keep its device tests | Find the trace or recording |
| API | Keep its integration runner | Tell reruns apart from first attempts |

A **standard** is an agreement other teams can rely on. One standard could require each result to include test ID, attempt number, commit, and an evidence link. This helps the shared dashboard without making the runners identical. A **pilot** is a small trial used to gather evidence before expanding the change.

Ask which team can try the smallest integration and what success looks like. Measure how often an engineer can find the right trace and how much integration work teams need. Name who owns the reporting format after the pilot. If a team refuses to adopt it, investigate the cost they are being asked to absorb.

## The shape of a strong answer

**The basics.** Clarify the goal, find out who is affected and what they want, gather evidence, choose a small first step, say how you will measure it and when you would change course.

### A worked example

"The director wants one framework for three teams." Weak: "I'd pick Playwright and migrate." Strong: "What problem should disappear? If it is that reports cannot be compared, I would standardise result format first, pilot with one team in two weeks, and revisit migration with that evidence."

### Step by step

1. Clarify the goal.
2. Map people.
3. Get evidence.
4. Propose a small step.
5. Measure and revisit.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | No heroics | Change that others own |
| 2 | Name what would change your mind | Judgement |

### In detail

```mermaid
flowchart LR
  G["What is the real goal?"]:::key --> F["What do I need to know?"]:::sys --> O["2-3 options with costs"]:::sys --> C["I would choose..."]:::good --> S["First small step"]:::good --> W["What would change my mind?"]:::key
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

The last box is rare and memorable. It shows that you hold opinions with evidence, not with pride.

### Common mistakes

- Choosing a tool before asking what problem should go away.
- A plan with no first small step, no measure and no way to stop.
- Speaking as if you could simply order other teams to change.

### In testing work

Each scenario below is this shape applied: clarify, find the real aim, offer options with costs, try small, measure.

### Say it in an interview

"Before proposing anything, I want to know what outcome matters and to whom."

## Scenario 1: three teams, three frameworks

| Meaning of “one framework” | First measure |
|---|---|
| Common reporting | Fraction of failures with owner and trace links |
| Easier team transfers | Time to contribute a test after joining |
| Lower platform cost | Maintenance effort and run cost per team |

**Standardization** means agreeing to follow a common rule. Decide which behavior actually needs to be common. Pilot one change with a team that feels the problem. Compare the impact with migration cost and identify who owns the standard if the pilot succeeds.

"Team A uses Cypress, B Playwright, C Selenium. The director wants one framework."

**Weak:** "I'd choose Playwright because it is the best."

**Strong:**

1. **Goal.** Why one? Cost, hiring, moving people, shared reporting? Each has a different solution.
2. **Facts.** Suite size, flake rate, happiness, planned UI rewrites.
3. **Options.**

| Option | Gain | Cost |
|---|---|---|
| Migrate all now | Uniform | Months without new value; new bugs |
| Unify the *edges*: reporting, CI, data, ownership | Most of the benefit, quickly | Three tools remain |
| Default for new work, old suites die out | Low risk | Takes long |

4. **Choice.** The second and third together. If B's suite is healthy, its tool becomes the default. C migrates only the parts that change anyway.
5. **First step.** All three write results in one format to one dashboard: two weeks.
6. **What would change my mind.** If people change teams every month, or if C's suite is failing anyway, I'd migrate sooner.

**Follow-up: "Team A refuses."** I'd ask what they would lose. If they have component tests in Cypress that work well, they are right to keep them. The standard should say *what must be true* (results visible, under 10 minutes, owner), not only which tool.

## Scenario 2: the metric trap

| Count of 100 manual cases | Automated before | Automated after |
|---|---|---|
| Low-impact checks | 55 | 85 |
| Critical journeys | 5 | 5 |
| Overall percentage | 60% | 90% |

A **proxy metric** measures something easier than the actual goal. This metric improves even while coverage of critical journeys stays flat. Ask what decision leaders want the dashboard to support. Pair the count with outcomes such as time to a trusted result, serious defects found after release, or coverage of named failure modes.

"The VP wants to see the automation percentage grow from 60% to 90%."

- **Goal behind it:** probably faster or safer releases.
- **Problem:** percentage of *what*? Of old manual cases, many of which find nothing. Teams will automate the easiest ones.
- **Do not** say only "bad metric". Bring something better, and give her what she needs: "You'll see three numbers each month: hours from merge to release, share of releases with a problem, and hours of manual regression. I expect 40 → 8 hours for the last. I can show the percentage too, but I wouldn't set a target on it."
- **If she insists:** agree on a trial with both numbers for one quarter, and look at them together.

## Scenario 3: quality after a reorganization

| Window | Defects after release | Releases | Defects per release |
|---|---|---|---|
| Before | 10 | 20 | 0.5 |
| After | 20 | 40 | 0.5 |

An **escaped defect** is a defect found after a release or gate that was meant to catch it. Normalizing by releases changes the first interpretation. Check severity and exposure too, since equal rates can hide worse harm. Then group recent defects by the missed signal and give each improvement an owner in the new team structure.

"The QA team was dissolved. Developers now test. Escaped defects doubled in three months."

1. **Do not judge first.** Compare: did releases also double? Then the rate per change is equal.
2. **Where do they escape?** Sort 30 recent ones by cause. Assume: 12 are missing exploratory testing before release, 10 integration between teams, 8 various.
3. **Three weeks:** a short risk checklist for larger features, one rotating "release captain", contract tests on the two worst boundaries.
4. **Three months:** training through pairing, ownership per journey, SLOs.
5. **Tell leadership honestly:** knowledge was lost. Perhaps one or two specialists should come back as coaches. Show the cost of the escapes next to the cost of the positions.

## Scenario 4: the brilliant blocker

| Position | Concern you can test |
|---|---|
| “End-to-end tests are useless” | They may waste time through unreliable red runs |
| “We need end-to-end tests” | Some user journeys fail only across real integrations |
| Pilot ten selected journeys | Measure false blocks and distinct useful failures |

A **pilot** needs a decision rule agreed in advance. Capture current failure costs, choose a small set of valuable journeys, and compare results on real changes. Agree who can stop or expand the pilot. This turns a debate about preferences into a decision based on shared evidence.

"A respected principal engineer says that E2E tests are useless, and blocks your plan."

- Meet alone. "What did you see that made you think so?" He may have lived through a terrible suite, and he is *partly right*.
- Look for the shared part: both of you want fast, reliable feedback.
- Offer a test of the idea: "10 journeys, blocking, with a rule: if they are red for a false reason more than once in 200 runs, or slower than 5 minutes, we remove them. Would you help choose the 10?"
- Now he has influence and an exit. In the group, give him credit for the limits.
- If he still blocks: write down both views with data and ask the person who decides, *together with him*.

## Scenario 5: you inherit your own mistake

**Follow the evidence.** Team waits longer → measure which framework step contributes → find the design assumption that changed → try a cheaper path on one suite.

A design can fit an earlier scale and cost too much now. Bring one artifact such as a timing trace, a migration map, or a repeated support request. Preserve callers during transition and define the signal that tells you an old path can be retired. Show how feedback changed your own plan.

"The framework you built two years ago is now slowing everyone down."

"I'd say it openly: the design fitted 3 teams, not 25. I'd ask the five most annoyed users, measure the worst delays, and publish a short document: what we keep, what we remove, how to migrate. I'd rather delete my wrapper than defend it."

It is a test of **ego**. The best answer sounds relieved, not defensive.

## Scenario 6: too many priorities

| First sorting question | Example decision |
|---|---|
| Is harm already happening and can we contain it? | Restrict use of risky test data now |
| Is there a measured repeated cost? | Investigate CI wait across busy hours |
| Is the scope or evidence unclear? | Give mobile a short discovery effort with an owner |

**Containment** stops current exposure while you investigate the lasting fix. Rank work by severity, urgency, reversibility, and effort. Say which team will own each immediate action and what new evidence could reorder the list next week.

"In your first month you find: flaky E2E tests, no performance tests, a security hole in test data, slow CI, and an angry mobile team."

```mermaid
quadrantChart
  title What comes first
  x-axis Large effort --> Small effort
  y-axis Small harm --> Large harm
  quadrant-1 Now
  quadrant-2 Plan properly
  quadrant-3 Say no, openly
  quadrant-4 When convenient
  Real customer data in tests: [0.75, 0.93]
  Slow CI: [0.35, 0.75]
  Flaky E2E: [0.62, 0.7]
  No performance tests: [0.25, 0.35]
  Mobile team request: [0.7, 0.4]
```

1. **The data hole this week.** Legal and trust risk; not negotiable.
2. **Flaky E2E next.** Everyone feels it, and success builds trust for the rest.
3. **Slow CI:** begin measuring now, plan for next quarter.
4. **Mobile:** listen, one quick win, an honest date.
5. **Performance:** openly *not now*, unless a big event is coming. Say so in writing.

What matters: the last two. Everyone can name priorities; few say aloud what they will not do.

## Scenario 7: ethics and pressure

| Record | What to capture |
|---|---|
| Test evidence | The observed failure and affected check |
| Remediation | Owner, proposed change, and verification plan |
| Communication | Who needs an accurate status and who can approve risk treatment |

A failed test is evidence. A risk decision can be made by the accountable owner and documented through the existing process while the evidence stays accurate. In the interview, show how you would help the manager produce a truthful update and still make progress toward a fix.

"A manager asks you to mark a failed security test as passed, for a customer audit."

"No. I'd not sign something untrue. I'd offer help with the real problem: document the finding, the risk and the plan to repair it. Customers often accept a known issue with a date. If I am pressed further, I inform my manager or the compliance office." Short, calm, no speech.

## Written proposal: a model

> **Problem.** In the last 90 days, false failures blocked 31% of the merges, with 26 minutes lost each: about 210 hours a month.
> **Goal.** Under 5% by the end of June. **Not a goal:** a new framework, more coverage.
> **Options.** (A) Do nothing: 210 hours a month. (B) Vendor: [price], does not solve shared data. (C) Isolated data + quarantine: 2 people, 8 weeks.
> **Recommendation.** C. Pilot with Payments and Search, then decide with the data.
> **Risks.** Quarantine hides bugs → 14-day limit, weekly list to the owners.
> **Decision needed.** Two engineers for 8 weeks, by 10 March, from Dana.

The figures are invented. Copy the *form*: number first, a non-goal, "do nothing" with its price, a named person who decides.

## Saying difficult things

| Situation | Sentence |
|---|---|
| You do not know | "I don't know. I'd find out by..., and my guess is..., because..." |
| You were wrong | "I was wrong about X. The data shows Y, so I'm changing the plan." |
| Someone else's idea is weak | "What would have to be true for this to work?" |
| Too much work | "I can do A or B this month. Which matters more to you?" |
| Bad news | "We'll miss the date by two weeks. Cause, options, and what I recommend." |
| Interviewer disagrees | "That's a fair point. With that condition I'd change..., but keep..., because..." |

The last one matters most. Interviewers contradict on purpose. Neither give in at once, nor defend blindly: **say which condition would change your answer.**

## Ladders

### Ladder: influence

- **L1. How do you convince people?** Data and a pilot.
- **L2. The data is clear and they still say no.** Then it is not about data. It is about time, trust, or loss of control. Ask.
- **L3. They agree in the meeting and do nothing.** The cost is with them, and the benefit elsewhere. Do the first step for them, or ask their manager for capacity.
- **L4. How does it work without you?** Defaults in templates, checks in the pipeline, owners in the teams. If it needs your reminders, it is not finished.

### Ladder: trade-offs

- **L1. Speed or quality?** Both, up to a point.
- **L2. No, choose.** Depends on whether the damage can be undone.
- **L3. It cannot be undone.** Then slower: more checks before, smaller steps.
- **L4. The business disagrees.** They may be right; they see costs that I do not. I make the risk clear in money and probability, name who decides, support the decision, and prepare the way back.

### Ladder: growing people

- **L1.** Pairing and reviews.
- **L2. How do you know it works?** They solve the next problem without me.
- **L3. Someone is not improving.** Clear, private, with examples. Agree on one thing for two weeks. Ask what gets in the way; maybe it is me.
- **L4. At scale?** I can pair with five people, not fifty. So: train multipliers in each team, write down decisions with the *reasons*, and give others the visible work.

## The basics behind this chapter: words that must be concrete

These words are used a lot and rarely explained. If you use one, have the second column ready.

| Word | Concretely |
|---|---|
| Strategy | What we do, *what we do not do*, and why. Not a list of tools |
| Alignment | The people who can stop it have said yes, in writing, and know the price |
| Stakeholder | Somebody who wins, loses or has to work because of it. Name them |
| Ownership | One person who is asked when it breaks, and who may decide |
| Impact | A number before and after, that somebody outside your team cares about |
| Technical debt | A shortcut with *interest*: what does it cost us each week? |
| Ambiguity | Not "nobody told me", but "I found out, and wrote it down" |

## In depth: a conversation that goes wrong, and right

| Move | Example in the payment team's situation |
|---|---|
| Acknowledge their constraint | They have a release in three weeks |
| Describe the observed cost | Name the suite and false-block pattern |
| Offer a bounded proposal | Try isolated data in one suite and agree how to judge it |

**Influence** is visible when someone takes an action or makes a commitment. End the conversation with a clear owner, scope, and check-in. If the team cannot take on the pilot now, identify a time or condition for returning to it and document the current cost.

*You want team Payments to isolate its test data. The lead, Sam, says: "We don't have time."*

**Version 1**
> **You:** "But the data shows that you cause 40% of the false failures."
> **Sam:** "We have a release in three weeks. Talk to my manager."

You were right, and lost. The number was an accusation, and Sam's problem (the release) did not appear in your sentence.

**Version 2**
> **You:** "Three weeks to the release, right? What's the biggest risk for you?"
> **Sam:** "That we don't finish testing. The builds are red all the time."
> **You:** "I looked at yours: 11 of the last 20 red builds were the shared account. I can build the change for the five worst tests by Thursday. I'd need one hour of someone who knows the data. If it doesn't help, we throw it away."
> **Sam:** "One hour is OK. Ask Lin."

The same number, but now it is a help for *Sam's* goal. The request is small, has a date and can be undone. After the release you talk about the rest, and Sam will be the one who recommends you to the next team.

**The pattern:** their goal → your finding as an answer to it → small request → your share → way out.

## In depth: Scenario 8, money

| Priority | First milestone | Evidence to continue |
|---|---|---|
| Trustworthy results | Classify common red runs and fix the highest-cost causes | False blocks per week falls |
| Shorter feedback | Cut the slowest required path | p95 time to useful result falls |
| Shared adoption | One team uses the new workflow without special support | Ownership and onboarding are sustainable |

A **milestone** is an observable result that lets you decide what to fund next. Treat the numbers in the scenario as assumptions until measured. Keep time for maintenance and revisit the plan if the largest cost turns out to be duty interruptions, flaky infrastructure, or a release approval delay.

*"You get two people for a year. What do you do with them?"*

**Weak:** a list of twelve ideas.

**Strong:** "First I'd want to know what hurts most, so this is a hypothesis. Let me assume 150 engineers, 25-minute builds and 20% false failures. Quarter one: false failures, because nobody trusts anything otherwise. Goal: under 5%. Quarter two: feedback under 12 minutes by selection and balanced shards. In quarters three and four I'd *not* plan in detail today, but decide by the data. Candidates are contracts between teams, and preview environments. What we don't do: a new framework, and writing tests for other teams. After six months you can stop us: if false failures are still above 10%, my approach was wrong."

Notice: an order with a reason, a refusal, and a *condition for stopping* that you offer yourself. Hardly any candidate does that.

## Under fire: follow-ups with spoken answers

**"You come from outside. Why should our teams listen to you?"**
"At first they shouldn't. I'd earn it with something small that saves them time. And I'd start by asking those who have been here for long why it is as it is, because some of the strange things have a good reason. After three or four solved problems, the question no longer comes up."

**"That sounds like politics."**
"I'd call it understanding what others need. Politics would be to tell each person something different. My test is: could everyone read the messages that I wrote to the others? If yes, it's coordination."

**"Your plan has failed after three months. What now?"**
"First say so, before somebody else does. Then: was the goal wrong, the way, or the execution? If the pilot shows that data isolation brings only two points instead of fifteen, my assumption about the cause was wrong. I'd stop, write down what we've learned, and suggest the second best option. Three lost months are better than nine."

**"You give a lot of 'it depends' answers."**
"Fair. Then I'll commit: I'd choose the second option. The one fact that would change it is [X]. Without that information, I'd start tomorrow with [first step]." *"It depends" is only allowed if the next sentence says on what, and what you choose today.*

**"What do you do if your own manager is the obstacle?"**
"I tell him, alone and concretely: 'I need a decision by Friday, otherwise the pilot slips.' Often he has a reason that I don't know. If it stays like that, I ask who else can decide, and tell him that I'm asking. I don't go around him secretly, because that works exactly once."

## Prove it to yourself

1. Answer scenarios 1, 2 and 4 aloud, with an agent as the *other person*, not as the interviewer. Ask it to be stubborn.
2. Write a real proposal in this form for your present job.
3. For each of your 8 stories, add the sentence: "What would have changed my mind?"
