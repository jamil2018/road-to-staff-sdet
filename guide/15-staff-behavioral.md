# 15. Staff-level behavioral and leadership

**After this chapter you can:** tell eight true stories that prove staff scope, and handle follow-up questions.

```mermaid
mindmap
  root((Behavioral))
    Stories
      Impact
      Conflict
      Failure
    Shape
      STAR
      Reflection
      Reach
    Influence
      Listen
      Proof
      Adoption
```

> [!TIP]
> **Remember:** What I did, what it cost, what changed, who else benefited.

This round often decides the *level*. A strong technical result with senior-size stories usually ends in a senior offer.

## How to study this chapter

First what behavioural rounds look for, then how to shape a story, then which stories you need, then how to influence and deliver.

```mermaid
flowchart LR
  A["What is tested"]:::sys --> B["Story shape"]:::key --> C["Your eight stories"]:::key --> D["Influence"]:::sys --> E["Delivery"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with one story you can defend

| Part | Write one sentence from your own experience |
|---|---|
| Situation | “[Teams] had trouble with [problem] under [conditions].” |
| Task | “I owned [decision or outcome] across [scope].” |
| Action | “I collected [evidence], got agreement on [choice], and changed [specific part].” |
| Result | “After [time window], [observable outcome] changed from [baseline] to [result].” |
| Reflection | “I used what I learned when [later decision].” |

**STAR** stands for Situation, Task, Action, Result. Give the listener the context, your responsibility, and what happened. **Influence** is getting people to commit to a change. Explain who had a competing priority and what evidence changed the conversation.

If nobody collected a metric, describe an observation you can defend. Then ask what happened after you handed the work over. Explain who owned it, which teams used it, or where adoption stopped.

## What is being tested

**What it is.** Questions about your past. The idea is that what you did is the best hint of what you will do.

**How it works.** "Tell me about a time when..." asks for one real event. The interviewer listens for the size of the problem, what **you** decided, and what changed.

### Picture it

A driving instructor does not ask what you know about braking. They watch what you did when the child ran out. Stories are the closest an interviewer can get to watching.

### A worked example

"Tell me about a disagreement" is testing how you handle another view. A weak answer says who was right. A strong one says what the other person was worried about, what you did to find out who was right, and what changed afterwards.

### Step by step

1. Hear which quality the question is about.
2. Choose a real story that shows it.
3. Tell it with your own actions.
4. Give the result and lesson.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Specific beats general | "Last spring", not "I usually" |
| 2 | Say "I" for your part | And credit others for theirs |
| 3 | Conflict stories need the other side's reason | Shows judgement |

### In detail

| Signal | Weak | Strong |
|---|---|---|
| Scope | "My team's suite" | "Six teams changed how they release" |
| Problem finding | "I was asked to..." | "I noticed, measured, and proposed..." |
| Influence | "I told them to" | "They were against it because..., so I..." |
| Judgment | One option | Options, choice, what it cost |
| Results | "It went better" | "42 minutes to 11, over 3 months" |
| Honesty | "I work too hard" | A real mistake, and what changed afterwards |
| Growing others | "I helped people" | "She now leads that area" |

### Common mistakes

- Describing how you usually work instead of one real event.
- Telling a story where nothing was at stake.
- Making the other person look foolish.

### Say it in an interview

"Here is one specific example."

Then they usually push:

- **"What did *you* do?"** Name your own decisions and actions, then the team's.

## Structure: STAR plus two

**What it is.** A shape that keeps a story short and complete.

**How it works.** **S**ituation, **T**ask, **A**ction, **R**esult, plus what you learned and the trade-off you accepted. Spend most of the time on Action.

### A worked example

With invented content, to show the proportions:

| Part | Seconds | Example |
|---|---|---|
| Situation | 15 | "Releases waited two days for manual checks." |
| Task | 10 | "I was asked to shorten that." |
| Action | 60 | "I listed what was checked, automated the riskiest ten first, agreed who owns failures." |
| Result | 15 | "The wait fell to half a day." |
| Trade-off, lesson | 20 | "We left visual checks manual. I'd involve support earlier." |

### Step by step

1. Situation in two sentences.
2. Your task.
3. Actions and decisions.
4. Result with evidence.
5. Trade-off and lesson.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Keep setup short | Action is what is scored |
| 2 | Have numbers or say you lack them | Never invent |

### In detail

```mermaid
pie title Where your speaking time goes
  "Situation" : 15
  "Task" : 10
  "Action" : 50
  "Result" : 15
  "Reflection" : 10
```

- **Situation** (15%): context and why it mattered.
- **Task** (10%): your responsibility.
- **Action** (50%): what *you* did, the options, resistance and choice.
- **Result** (15%): numbers and lasting change.
- **Reflection** (10%): what you would do differently.
- **Reach:** who else benefited.

Two to three minutes. Then stop and let them ask. Say "I" for your own actions and "we" for the team's.

### Common mistakes

- A two minute setup and a twenty second action.
- A result with no way to check it.
- A lesson so generic it fits any story, such as "communication matters".

### Say it in an interview

"The headline is this; let me give you the short context and what I did."

Then they usually push:

- **"What else did you consider?"** Keep one rejected option per story, and why you rejected it.

## Example (invented, to show the level)

> **Situation.** Our 14 teams shared one end-to-end suite. It took 70 minutes, and about one build in three failed for no real reason. People had started merging on red.
>
> **Task.** Nobody owned it. I was on the payments team, but I proposed to my manager and two directors that I take it on for a quarter.
>
> **Action.** First I collected four weeks of results. It turned out that 6% of the tests caused 80% of the false failures, mostly through shared accounts. I had three options: rewrite, buy a service, or repair. A rewrite was popular, but it would have copied the data problem, so I argued for repair and showed the numbers. Two teams refused quarantine, because they feared losing coverage. I sat with them, we agreed on which journeys could never be quarantined, and on a two-week limit for the rest. I built the data-isolation fixture and paired with one engineer per team, so that they made the changes themselves.
>
> **Result.** After three months: 18 minutes, and false failures below 2%. Merging on red stopped. The quarantine rule became an engineering standard.
>
> **Reflection.** I waited too long to involve the two sceptical teams. Now I speak to the likely opponents first.

Use the shape with *your* facts. **Never invent experience.** Follow-ups go three levels deep, and references are checked.

## In depth: one story, before and after

| Vague claim | How to make it checkable |
|---|---|
| “We improved CI” | Say what delayed a developer and how you could observe it |
| “We fixed it” | Name your decision and one rejected option from the real project |
| “Everyone was happy” | Say who adopted the change and what they could now do |

A **staff-level story** makes the thread between decision and outcome visible. Tell it once in 90 seconds. Then mark which sentences establish the situation, your contribution, and the result. If a sentence could apply to any project, rewrite it with a concrete observation you can defend.

**First version, as most people tell it:**

> "Our tests were very flaky, so we decided to improve them. We introduced quarantine and better test data. It took some time, but in the end the pipeline was much more stable and everybody was happy."

The interviewer's questions show what is missing:

| Sentence | Question | What the answer adds |
|---|---|---|
| "very flaky" | How flaky? How do you know? | You measure |
| "we decided" | Who? What did *you* do? | Your own part |
| "introduced quarantine" | What else did you consider? | Judgment |
| "it took some time" | What went wrong? | Honesty |
| "everybody was happy" | Who was against it? | Influence |
| "more stable" | From what to what? Is it still? | Result that lasts |

Do this with each of your stories: write it down, let an agent ask after every sentence, and add the answers *in advance*. The example above shows the result.

## In depth: how deep the follow-ups go

**Practice a chain.** What changed? → How did you measure it? → Which competing explanation did you check? → What would you do differently?

An interview **follow-up** tests whether the initial account survives detail. Bring the population you measured, the time window, and one limitation. For a claim about false failures, distinguish “red then green” as a screening signal from the manual check used to identify product defects.

A real chain for the example story. If you did the work yourself, all of these are easy. If you decorated the story, you fail at the third.

1. *How did you measure false failures?* "Same commit, red and then green, over four weeks."
2. *Couldn't a retry also hide a real bug?* "Yes. We looked at the 30 most frequent ones by hand. Four were product bugs."
3. *What did you do with these four?* "Three were fixed within the sprint. The fourth was a rare race in the session handling, and it took a month to get it prioritized."
4. *How did you get it prioritized?* "I counted support tickets with the same symptom. There were eleven."
5. *What did the two sceptical teams say afterwards?* "One is now the strictest about deadlines. The other still thinks that two weeks is too short, and they have a point for tests that depend on the bank."

Notice the last answer: not everything ended perfectly. **Small imperfections make a story believable.**

## In depth: three difficult stories

| Story | Concrete moment to include |
|---|---|
| Failure | The choice you made and what you changed on a later project |
| Conflict | The other person's constraint and the decision that resolved it |
| Influence | The commitment a team made and what helped them follow through |

Keep the outcome and the lesson separate in your preparation. A failed rollout can make a strong learning story if you show when you changed course and how the next rollout went. Use placeholders when a fact is missing and look it up before using the story.

**Failure.** Bad: "I was too ambitious" (a disguised compliment), or "the team did not deliver" (blame). A good shape: *a decision that was mine → why it seemed right → the damage, with a number → what I did immediately → what I do differently since, with an example where that helped.* The last part is what counts: a lesson without a second case is only an intention.

**Conflict.** The interviewer imagines being the other person. So describe their view so fairly that they would agree with it: "He was responsible for the date, and from his side I was the third person that week who wanted more time." Then: what you did to understand, what you changed in *your own* position, how it ended, and what the relationship is like now. If only the other one had to change, it is not a good conflict story.

**Influence without authority.** The core is the moment when somebody says no. Prepare: *what exactly was the reason, and which of your actions addressed it?* "They were afraid of losing coverage, so I let them choose the tests that could never be quarantined." If you addressed a time problem with more arguments, you did not listen.

## Under fire: follow-ups with spoken answers

These are shapes. Fill them with your own facts.

**"That sounds like your manager's idea."**
"The goal was his. How to do it was mine: he had suggested buying a tool, and I showed with four weeks of data that the cause was our test data, which a tool wouldn't solve." If it *was* the manager's idea, say so and explain your part. This earns more than a claim that breaks.

**"What would your worst critic say about you?"**
"That I [a true thing]. She'd say it because of [a concrete situation]. I've changed [behavior]. I notice that it comes back when [situation], and then I [countermeasure]." Perfectionism is not an answer.

**"Tell me about a time when you were wrong about something technical."**
Choose something with weight. "I argued for [X] because [reason]. After [time] we saw [signal]. I'd underestimated [factor]. I said it openly in [place], and we [change]. Since then I ask [question] before such a decision." The interviewer looks at how quickly you noticed it, and whether you said it yourself.

**"You have no example at this scale?"**
"Not at this scale. The nearest is [story], with [n] teams. What I'd expect to be different here is [two real differences], and I'd deal with them by [step]." An honest gap plus thought beats an inflated story.

**"What do you do when two directors want opposite things?"**
"I try to get from the positions to the goals behind them. One wants the date, the other fewer incidents: these are often compatible with a smaller first release. I write down the options with the consequences for both, on one page, and ask them to decide together. I give a recommendation. What I don't do is tell each of them what they want to hear."

## The eight stories you need

**What it is.** A small set of real events that can answer many different questions.

**How it works.** Write the facts once, then practise telling each from different angles: conflict, failure, influence.

### A worked example

One event, several questions: a flaky release pipeline can answer "a hard technical problem" (how you found the cause), "influence" (how you got another team to change) and "a mistake" (the first fix that did not work).

### Step by step

1. List events from recent work.
2. Note facts for each.
3. Map each to several questions.
4. Practise aloud.
5. Fill gaps.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | One story can serve several questions | Change the emphasis |
| 2 | Include a real failure | With your part in it |

### In detail

1. **Biggest impact** across teams.
2. **Influence without authority:** someone disagreed at first.
3. **Conflict** with an engineer or manager.
4. **Failure** that was truly yours.
5. **Ambiguity:** no clear problem or owner.
6. **Trade-off:** quality against a deadline.
7. **Growing someone.**
8. **Technical depth:** the hardest bug or design.

Good extra: something you *stopped* or decided not to build.

One story can answer several questions. Map them in `stories/story-bank.md`.

### Common mistakes

- Using one story for every question.
- A "failure" that is a success in disguise.

### A second example

Note each story on one card: *situation, what was at stake, my two hardest choices, result, what I would change, who can confirm it*. A card keeps the facts straight when a follow-up goes three levels deep.

### Say it in an interview

"I have an example that shows both influence and a mistake I corrected."

## If your scope feels too small

You may have more than you think:

- Did another team copy your pipeline, template or framework?
- Did you change a rule or standard?
- Did a leader use your data for a decision?
- Did you teach a skill that spread, such as agents?

If a story is really missing, create it now: write a one-page proposal for a cross-team problem at your present job, get two teams to agree, measure before and after. Four weeks are enough for a small, true story.

## Influence toolkit

**What it is.** Ways to get agreement from people you cannot instruct.

**How it works.** Understand what they care about, show evidence, offer a small reversible trial, share credit, write it down.

### A worked example

A team refuses your new framework. Asking why, you learn they ship next week and fear a rewrite. You offer to add only the new reporter to their old tests, one hour of work. After a month the reports help them, and they ask about the rest.

### Step by step

1. Learn their goals.
2. Show the problem with their data.
3. Offer options.
4. Pilot.
5. Share the result and the credit.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Listen before proposing | Objections hold information |
| 2 | Reversible steps are easier to approve | Ask for a trial |
| 3 | Disagree openly, then commit | And keep your word |

### In detail

```mermaid
flowchart LR
  N["Someone says no"]:::bad --> U["Understand why"]:::key --> D["Data in their terms"]:::sys --> P["Small proof, one team"]:::sys --> E["Make adoption cheap"]:::sys --> S["It spreads"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

1. **Understand the no.** Time, risk, ownership or trust?
2. **Data**, in their terms: hours lost, incidents, delay.
3. **Small proof** with one willing team.
4. **Talk one-to-one first.** No surprises in the big meeting.
5. **Write it down:** problem, options, recommendation, cost, how to undo it.
6. **Make adoption cheap.** Do the first migration for them.
7. **Disagree and commit**, unless it concerns safety or ethics.
8. **Escalate** the decision together, not against a person.

### Common mistakes

- Arguing harder instead of asking what they are worried about.
- A big-bang plan with no way back.
- Taking the credit after others did the adoption work.

### Say it in an interview

"I got agreement by making the first step small and showing the result in their own numbers."

Then they usually push:

- **"They still said no."** Say what you did next: record the risk, agree what would change the answer, and respect the decision.

## Writing a test strategy or proposal

**What it is.** A short document that gets a decision.

**How it works.** Problem with evidence, goal, options with costs, your recommendation, plan, risks, how you will know it worked.

### A worked example

```text
Problem:        1 in 4 builds is red without a real fault (last 30 days)
Goal:           under 1 in 50 by the end of the quarter
Options:        retries / fix top causes / new tool
Recommendation: fix the top three causes, shared data first
Cost and risk:  two engineers for six weeks; other causes may surface
Owner, review:  [name], review in three weeks
```

The numbers are illustrations. Use yours.

### Step by step

1. Problem and evidence.
2. Goal and non-goals.
3. Options.
4. Recommendation and plan.
5. Risks, measures, owner and review date.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Lead with the decision you need | Busy readers |
| 2 | Short | Detail goes in an appendix |

### In detail

One or two pages: problem with data, goals and non-goals, options with trade-offs, recommendation, rollout, risks, measures, decision needed and by when. Practice by writing one for your current company, without confidential details in anything you share.

### Common mistakes

- Starting with a tool.
- One option only, which reads as a decision already made.
- No statement of what you will not test or do.

### Say it in an interview

"I write one or two pages so people can disagree with something concrete."

Then they usually push:

- **"How will you know it failed?"** Name the measure and the date on which you would stop or change course.

## Your first 90 days

**What it is.** Your plan for a new job, often asked in interviews.

**How it works.** First month: learn and listen. Second: fix one visible pain. Third: propose the longer direction with evidence.

### A worked example

| Days | Do | Output |
|---|---|---|
| 1-30 | Meet the teams, read incidents, run the suite | A one-page map of pains |
| 31-60 | Fix one daily annoyance | Before and after number |
| 61-90 | Propose the next step with others | A short written plan with owners |

### Step by step

1. Listen: people, incidents, pipeline.
2. Map problems and pick one small win.
3. Deliver it.
4. Propose a direction.
5. Set measures and owners.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Understand before changing | There are reasons for what exists |
| 2 | Visible early help builds trust | Then bigger work |

### In detail

```mermaid
flowchart LR
  A["Days 1-30<br/>LEARN + measure"]:::sys --> B["Days 31-60<br/>PROVE: one visible fix"]:::key --> C["Days 61-90<br/>DIRECT: 6-12 month plan"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

- **Days 1-30, learn:** talk with 15 people, read incidents, ship a small fix, measure suite duration, flakiness, lead time and escapes.
- **Days 31-60, prove:** fix one visible pain with one team. Share a short written assessment.
- **Days 61-90, direct:** propose a 6-12 month plan with priorities, owners, measures and a list of things not to do.

Do not arrive with "at my last company we...". Learn why things are as they are.

### Common mistakes

- Promising a rewrite before seeing the code.
- Three months of meetings with nothing delivered.

### Say it in an interview

"In the first month I would mostly learn, and fix one thing that hurts people daily."

Then they usually push:

- **"What if the biggest problem is not yours to fix?"** Show its cost to its owner, offer help, and take a smaller part you can own.

## Common questions, and what is behind them

| Question | Listening for |
|---|---|
| Tell me about a conflict | Respect, facts, a relationship that survived |
| A decision you disagreed with | Courage, then commitment |
| Your biggest failure | Ownership without excuses, changed behavior |
| Quality against speed | Risk thinking, not dogma |
| How do you set priorities? | A method and saying no |
| An underperforming colleague | Direct, private, kind, clear next step |
| How do you raise quality across 20 teams? | System thinking, not heroics |
| Why are you leaving? | Looking forward, no blame |

**"Developers don't write tests. What do you do?"** Find the reason first: too slow, too hard, no time, no skill, or not valued? Pick one team, remove the largest obstacle, pair on real work, agree on a definition of done, show results. Rules come after it is easy.

**"Should there be a separate QA team?"** It depends on risk, regulation and maturity. My default: teams own quality, a small platform group provides tools, and specialists help in high-risk areas. Moving there takes time and training.

**"You find that the release process cannot catch a class of bug, but leaders do not care."** Turn it into cost: past incidents, probability and exposure. Offer a cheap first step. If they accept the risk knowingly, record it and set a trigger to review it.

## Delivery

**What it is.** How you sound while telling a story.

**How it works.** Start with the headline, keep it near two minutes, then stop and let them ask.

### A worked example

Start with "We cut release checking from two days to half a day, and here is how." A listener now knows where the story goes. Starting with the history of the team loses them before the point.

### Step by step

1. Headline.
2. Context.
3. Action.
4. Result.
5. Pause.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Two minutes is enough | Let follow-ups guide depth |
| 2 | Record yourself | You hear the filler |

### In detail

- Record yourself. Cut the introduction: most people take 90 seconds to reach the action.
- Prepare bullets, not a script.
- Numbers you cannot share: use percentages or ranges.
- If you do not remember, say so and estimate openly.

### Common mistakes

- Reciting a script word for word.
- Carrying on while the interviewer is trying to ask something.

### Say it in an interview

"The short answer is this. Would you like the detail on the technical or the people side?"

## Check yourself

1. Which story proves that you find problems rather than receive them?
2. For each story, what would the person who disagreed say about it?
3. Can you answer "what would you do differently?" for all eight?
