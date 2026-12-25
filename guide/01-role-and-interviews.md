# 1. The staff role and how you will be interviewed

**After this chapter you can:** explain what staff means, map your experience to it, and know what each round measures.

```mermaid
mindmap
  root((Staff SDET))
    Scope
      Many teams
      Finds problems
    Rounds
      Coding
      Design
      Behavioral
    Evidence
      Numbers
      Reach
    Pitch
      Now
      Proof
      Direction
```

> [!TIP]
> **Remember:** Senior solves the problem. Staff chooses it.

## How to study this chapter

Read it in this order: what the role is, how it differs from senior, how hiring tests for it, then how you present yourself. Each section starts from the plain idea and then goes to interview level.

```mermaid
flowchart LR
  A["The role"]:::sys --> B["Senior vs staff"]:::key --> C["The hiring process"]:::sys --> D["How you are scored"]:::sys --> E["Your pitch"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with a checkout suite nobody trusts

| Scope | What you change | Evidence it helped |
|---|---|---|
| One test | Wait for the order confirmation | The test passes even when the service responds slowly |
| One team | Give every test its own cart | Parallel tests stop clearing one another’s carts |
| Several teams | Pilot a shared data-isolation tool and help teams adopt it | Compare false failures per 100 runs in the teams that adopted it |

An **SDET** is a software development engineer in test. The job is to build ways for teams to tell whether software works. **Scope** means how far your work reaches. A staff-level answer explains why the problem mattered beyond one team, who needed to agree to the change, and how you know people kept using it.

Pick a real incident you remember. Write down who was blocked, what you personally changed, and what happened afterward. If you have no measured result, use an observation you can defend, such as who changed their workflow and how you verified it.

## What an SDET is

**What it is.** SDET means Software Development Engineer in Test. It is a software engineer whose product is *confidence*: knowing quickly whether a change is safe to release.

**How it works.** A developer changes code. Something has to answer "did this break anything that matters?". An SDET builds the things that answer it: test frameworks, test data, pipelines, environments and reports.

```mermaid
flowchart LR
  C["Code change"]:::sys --> F["Fast, trustworthy feedback<br/>built by the SDET"]:::key --> D["Decision: release or fix"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

### Picture it

A restaurant can taste every plate before it leaves, or it can set up the kitchen so that bad plates are unlikely and noticed at once: fresh ingredients checked on delivery, thermometers, clear recipes. A tester who checks by hand is the taster. An SDET builds the kitchen.

### A worked example

A developer changes the discount rule. Compare two teams:

| Moment | Team without an SDET system | Team with one |
|---|---|---|
| Minute 0 | Change is pushed | Change is pushed |
| Minute 5 | Nothing happens | A unit test fails: "10% coupon gave 100% off" |
| Day 3 | A tester notices something odd | Already fixed |
| Day 10 | Customers report free orders | Nothing to report |

The test itself is a few lines. The SDET's work is everything that made it run within five minutes, be believed, and point at the cause.

### Step by step

1. A change is made.
2. Automated checks built by the SDET run on it.
3. Results are reported clearly to the person who made it.
4. Problems found in production feed new checks.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The product is confidence | Judge work by decisions it enables, not test count |
| 2 | Quality belongs to the team | The SDET makes it cheap to do well |
| 3 | You are a software engineer | Design, review and code quality apply to test code |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| Being the person who tests at the end | Build feedback into each step |

### In detail

An SDET (software development engineer in test) builds software that helps a team release safely: test frameworks, pipelines, environments, tooling and quality signals. A tester asks "does this work?" An SDET also asks "how will we know, every day, cheaply, without me?"

### Say it in an interview

"I am a software engineer who builds the systems that tell a team quickly and reliably whether a change is safe."

## What changes at staff

**What it is.** "Staff" is the level above senior. The difference is not writing harder code. It is the **size of the problem** you are trusted with.

**How it works.** Ask three questions about any piece of work: who has the problem, how long does the fix last, and who does it without you.

| Question | Senior answer | Staff answer |
|---|---|---|
| Who has the problem? | my team | several teams |
| How long does the fix last? | until the next release | for years, with an owner |
| Who does it without you? | nobody, I do it | other people, because you made it easy |

### Picture it

A senior engineer repairs the bridge that is shaking. A staff engineer asks why bridges keep shaking, changes how they are built, and makes sure others can build them that way.

### A worked example

The problem: end-to-end tests are flaky in your team.

| Level | What they do | What exists a year later |
|---|---|---|
| Mid | Adds a retry to the failing test | The same flake, hidden |
| Senior | Finds the race and fixes the team's ten worst tests | A better suite in one team |
| Staff | Measures flakiness across teams, finds shared test data is the main cause, builds a data service with one team, then helps others adopt it | A shared service with an owner and a falling flake rate |

### Step by step

1. Find a problem that several teams share.
2. Show its cost with evidence.
3. Agree a direction with those affected.
4. Build the smallest version with one team.
5. Make others able to run it without you.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Scope grows, not only difficulty | Look across teams |
| 2 | Influence replaces authority | Evidence and trust move people |
| 3 | Success outlasts you | Ownership and documentation are part of the work |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| Solving everything yourself | Grow others and hand over |

### In detail

```mermaid
flowchart LR
  A["Mid: solves tasks"]:::sys --> B["Senior: solves problems for one team"]:::sys --> C["Staff: finds the right problems for many teams"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| | Senior | Staff |
|---|---|---|
| Scope | One team or system | Several teams or an organization |
| Problems | Given a problem, designs a solution | Finds which problem is worth solving |
| Output | Own high-quality work | Other teams move faster because of your work |
| Influence | Within the team | Without authority, across teams |
| Time horizon | Quarter | One to two years |
| Failure mode | Slow delivery | Building the wrong thing well |

Common staff shapes:

- **Tech lead**: guides one critical area.
- **Architect**: owns direction for a domain, such as test infrastructure.
- **Solver**: is sent to the hardest problem, fixes it, moves on.
- **Right hand**: extends a senior leader's reach.

Know which shape you are and which one the job wants. Ask the recruiter.

### Say it in an interview

"At senior level I deliver hard things in my team; at staff level I choose which problems matter across teams and make the solution stick."

## Your profile, read as an interviewer would

| You have | How it reads | What to do |
|---|---|---|
| 5 years of infrastructure and test automation | Core strength | Prove impact in numbers, not tool names |
| TypeScript, Playwright, Cypress, Selenium, Cucumber, Appium | Breadth | Lead with one or two. Explain how you *choose* |
| AI agent engineering | A differentiator | Have one real story with evaluation results and cost |
| CI/CD from scratch | Strong | Tell it as a business outcome: lead time, failure rate |
| Beginner AWS | A gap for infrastructure-heavy roles | Learn chapter 10. Say honestly what you have and have not run |
| 8 years in total | At the low end for staff at some companies | Scope and influence stories matter more than years |

The most likely objection is: "Strong senior, but is the scope staff?" Chapter 15 and the story bank exist to answer that.

## The typical process

**What it is.** A series of separate conversations, each testing one skill. A company decides by combining the notes from all of them.

**How it works.** Recruiter screen (is there a match), then a technical screen (can you code and reason), then a set of longer rounds (design, testing depth, behaviour), then a decision.

### A worked example

A common shape, to confirm with the recruiter:

```mermaid
flowchart LR
  A["Recruiter<br/>is there a match?"]:::sys --> B["Technical screen<br/>can you code?"]:::sys --> C["Loop: coding, design,<br/>testing, behaviour"]:::key --> D["Debrief<br/>level and decision"]:::sys --> E["Offer"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

### Step by step

1. Recruiter screen.
2. Technical screen.
3. Several longer rounds.
4. Debrief and decision.
5. Offer and negotiation.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Each round tests something different | Ask which before preparing |
| 2 | Level is often decided during the loop | Show scope in every round |
| 3 | Communication is scored everywhere | Think aloud |

### In detail

```mermaid
flowchart TD
  R["Recruiter"]:::sys --> H["Hiring manager"]:::sys --> C["Coding"]:::key --> P["Practical / take-home"]:::key --> D["Test strategy + system design"]:::key --> B["Behavioral"]:::key --> L{"Level decision"}:::key
  L --> S["Staff offer"]:::good
  L --> N["Senior offer"]:::sys
  L --> X["No offer"]:::bad
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Companies vary. Ask the recruiter for the list of rounds, what each evaluates, the language, and whether AI tools are allowed. That is a normal question.

| Round | Length | What it measures | Prepare with |
|---|---|---|---|
| Recruiter screen | 30 min | Fit, level, pay, communication | Pitch below, chapter 16 |
| Hiring manager | 45-60 min | Scope, judgment, motivation | Story bank |
| Coding | 45-60 min | Problem solving, clean code, testing your own code | Chapters 2-3, `practice/` |
| Practical or take-home | 1-4 h | Framework design, real test code | Chapters 5-7, `lab/` |
| Test strategy | 45-60 min | Risk thinking, layers, trade-offs | Chapter 4 |
| System design | 60 min | Test platforms, or a normal product design | Chapter 11 |
| Debugging | 45 min | Method under uncertainty | Mock D |
| Behavioral or leadership | 45-60 min | Influence, conflict, failure | Chapter 15 |

How the mix shifts by company type:

- **Big tech:** more algorithms and general system design. One weak coding round can sink you.
- **Product companies and startups:** practical coding, framework design, ownership.
- **Enterprise and fintech:** tools, process, compliance, API and data depth, sometimes Java. Ask about language.

### Common mistakes

- Preparing only coding when the loop also scores design and behaviour.
- Not asking the recruiter which rounds there are and what each one checks.

### Say it in an interview

"Could you tell me what each round assesses and at what level the role is scoped?"

## The rubric behind the rounds

**What it is.** A rubric is the interviewer's scoring sheet: a list of signals with a level for each.

**How it works.** The interviewer writes down what you said and did, then matches it to the signals. What you only thought cannot be scored.

### A worked example

Same question, "how would you test a search box?", two sets of interviewer notes:

| Candidate said | What the interviewer can write |
|---|---|
| "I'd test empty, long text, special characters." | Lists cases. No priorities, no users. |
| "Who searches, and what hurts most if it is wrong? I'd say wrong prices first, then..." | Clarifies, ranks risk, explains choices. |

The second candidate may know no more. They made their thinking visible.

### Step by step

1. Listen to the question.
2. Clarify and state assumptions.
3. Give the structure before the detail.
4. Name trade-offs.
5. Say how you would verify and what you would do next.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Unsaid thinking scores nothing | Narrate decisions |
| 2 | Depth on one point beats a shallow list | Follow the interviewer's interest |
| 3 | Admit limits plainly | Then reason from what you know |

### In detail

Interviewers write down evidence, usually for signals like these:

1. **Problem framing.** Did you clarify before solving?
2. **Judgment.** Did you name options, choose one, and say what you gave up?
3. **Technical depth.** Did you survive three "why?" questions?
4. **Communication.** Could they follow you without effort?
5. **Scope.** Did the impact reach beyond your team?

So say your reasoning aloud. Silent correct thinking produces no evidence.

### Common mistakes

- Solving in silence, so there is nothing to score.
- Treating a hint as a failure instead of using it.

### Say it in an interview

"I will outline my approach first, then go deep where you think the risk is."

## Your 60-second pitch

**What it is.** The answer to "tell me about yourself": who you are, one proof, and why this role.

**How it works.** Present (what you do now), proof (one result with a number), future (why this job). Use only facts you can defend under follow-up questions.

### A worked example

The brackets are yours to fill; do not borrow numbers.

> "I'm a test engineer with [years] years, the last [years] on automation and infrastructure. Recently I [built or changed what], which [measured effect] for [whom]. I'm looking for a role where [what this job offers], and your [something specific about them] is why I applied."

Read it aloud. If a follow-up "how did you measure that?" would be uncomfortable, change the sentence.

### Step by step

1. One sentence on who you are now.
2. One result with a number you can defend.
3. One sentence on why this role.
4. Stop.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Never invent numbers | Follow-ups expose them |
| 2 | Tailor the proof to the role | Pick the closest example |
| 3 | Practise aloud with a timer | Written text sounds stiff |

### In detail

Structure: **now, proof, direction**.

> "I'm a test infrastructure engineer with eight years of experience, the last five focused on automation platforms and CI. Most recently I [built X], which took [metric] from [A] to [B] for [N] teams. I also build AI agent systems, and I've applied that to [real use]. I'm looking for a staff role where I can own quality infrastructure across teams, and that's what drew me to [specific fact about them]."

Fill in the brackets with true figures. If you have none, start measuring now: suite duration, flake rate, time from merge to deploy, escaped defects.

### Common mistakes

- Reciting your whole career in order.
- A claim you cannot back with one concrete story.

### Say it in an interview

"I am a test engineer who builds [area]. Recently I [result, with your real number]. I am looking for [what this role offers]."

## In depth: one problem at three levels

**Read the example as three decisions.** Repair a failing assertion → remove the cause from one suite → remove it from several suites and give teams a way to keep it from coming back.

The third step is a change in **leverage**, meaning one improvement helps multiple teams. Write down who owns the shared fixture and how a team adopts it. “I fixed bugs in nine repos” describes reach. “Nine teams could provision unique data themselves, and [owner] maintained the fixture” describes a change that can keep working after you move on.

The same situation, "our end-to-end suite is flaky", shows the difference better than any definition.

| | What they do | What they say afterwards |
|---|---|---|
| **Mid** | Repairs the tests that are assigned | "I fixed 12 flaky tests" |
| **Senior** | Finds the pattern (shared accounts), builds a fixture that isolates data, repairs the team's suite | "Our suite went from 8% to 1% false failures" |
| **Staff** | Asks whether other teams have it too, measures it, finds that 9 teams lose 40 hours a week, gets agreement on one standard, makes the first migrations easy, and sets a budget so it stays fixed | "Nine teams trust their builds again, and it no longer needs me" |

The staff version contains less coding *per team* and more choosing, measuring and convincing. Note the last words, "it no longer needs me". That is the most reliable sign.

**A trap:** "staff" is not "senior who works more hours", and not "manager without reports". You are still expected to be technically strong. The difference is what you aim that strength at.

## In depth: what an interviewer writes down

| Claim | Evidence the interviewer can record |
|---|---|
| “The new runner was faster” | Same tests, comparable workers, measured before and after |
| “We chose the new runner” | Why the old one was still viable and what finally tipped the decision |
| “Teams adopted it” | Who moved, when, and how you removed an adoption barrier |

A **baseline** is the starting measurement you compare against. Answer “faster than what, for whom, and under what conditions?” before quoting an improvement. If you only measured the pilot, describe that scope. Use one real detail an interviewer could repeat accurately after the round.

After each round, the interviewer fills in a form. Compare the notes for two candidates who built the *same* thing:

> **Candidate A.** "Built Playwright framework with page objects and reporting. Knows the tool well. I asked why Playwright, he said it is faster and more modern. I asked about results, he said that the team was happy." **→ Senior, not sure.**

> **Candidate B.** "Chose Playwright over staying on Selenium after a two-week comparison on the 20 worst tests. Named the cost: three months with two suites. Would not have migrated if the cause had been test data. Feedback time from 45 to 14 minutes. Two other teams copied it." **→ Staff signal: judgment, trade-offs, reach.**

B did not do more. B *said* more of what matters: the alternative, the cost, the condition that would change the decision, the number, the reach. Use these five as a checklist for every project you mention.

## Under fire: follow-ups with spoken answers

> **How to use these sections in every chapter.** Cover the answer, say your own aloud, then compare the *reasoning*. Do not learn the sentences by heart. Where an answer says "in my experience" or names a result, use a true one of yours or leave it out: the next question will be about it.

**"You have eight years. Our staff engineers have twelve. Convince me."**
"I'd rather show you scope than years. [One story: several teams, a problem that you found yourself, a measured result.] If the work at this level is mostly about X, I've done that. Where I'm thinner is Y, and this is how I'd close it." Do not argue about the number of years, and do not apologize for it.

**"Isn't this simply a senior project?"**
"The first part was. What made it bigger is what happened afterwards: [the second team, the standard, the decision that changed]." If nothing happened afterwards, choose another story. Do not inflate this one, because the next question will find it.

**"What would you do in your first month here?"**
"Listen and measure. I'd talk to the people who release and to those who are on call, read the last ten incidents, and get four numbers: time from pull request to result, false failure rate, lead time to production, and escaped bugs. I'd also ship something small, to learn how a change really gets to production here. I wouldn't propose a strategy before I know why things are the way they are."

**"Why should an SDET be at staff level at all? Testing is a support function."**
"Because release safety limits the speed of every team. If 100 engineers wait 30 minutes per change or are afraid to deploy, that costs more than almost any single feature brings. Fixing this needs the same skills as other staff work: architecture, influence and judgment. Only the product is different: it's confidence."

**"Do you still want to write code?"**
"Yes, and I think I have to. If I don't use the platform myself, I lose the feeling for where it hurts. But I choose where: prototypes, the hard core pieces, and pairing. Not the tasks that would help someone else grow."

## Questions to ask them

- What would make this hire a clear success after 12 months?
- Who owns quality today, and what happens when a release goes wrong?
- How long from merge to production, and what slows it?
- How does a staff engineer here get other teams to adopt something?
- Why is the role open?

## Check yourself

1. Give the difference between senior and staff in one sentence, with an example from your own work.
2. Say your pitch in under 60 seconds. Record it.
3. What is the strongest argument against hiring you at staff? Answer it with evidence.
