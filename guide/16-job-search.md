# 16. Resume, search and negotiation

**After this chapter you can:** show staff-level evidence on one or two pages, run an organized search, and negotiate calmly.

```mermaid
mindmap
  root((Job search))
    Resume
      Verb
      Scale
      Result
    Search
      Referrals
      Tracking
    Offer
      Level
      Package
      Writing
```

> [!TIP]
> **Remember:** Negotiate the level before the money.

## How to study this chapter

Choose the target first, then shape the resume for it, then search, talk and negotiate.

```mermaid
flowchart LR
  A["Titles"]:::sys --> B["Resume"]:::key --> C["Search"]:::sys --> D["Screen"]:::sys --> E["Negotiate"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start by matching one project to one role

| Posting asks for | Evidence from your work |
|---|---|
| Cross-team quality leadership | Who adopted the approach and which decision you led |
| Faster feedback | Which delay you measured and how much it changed |
| Infrastructure ownership | What you operated and which failures you handled |

A **resume bullet** is a short evidence statement. Start with a change you personally made and name its reach and result. “Reduced [stage] from [before] to [after] for [teams or repos] by [specific change]” gives you facts to check before applying.

A **recruiter screen** is an early conversation about fit and logistics. Ask what the role owns on a normal week and pick stories that match. When comparing offers, write recurring salary, any one-time bonus, and equity separately so you can compare the same parts.

## Titles to search

**What it is.** The same job has many names: SDET, Software Engineer in Test, Quality Engineer, Test Infrastructure or Developer Productivity Engineer.

**How it works.** Read the duties and the level, not only the title.

### A worked example

Two adverts both say "SDET". One lists "execute regression cycles". The other lists "own the test platform used by eight teams". The second is the staff-shaped job, whatever the title.

### Step by step

1. Search several titles.
2. Read responsibilities.
3. Check the level and scope.
4. Shortlist.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Titles differ between companies | Judge by duties |

### In detail

The same job has many names: Staff SDET, Staff Software Engineer in Test, Staff QA Engineer, Staff Quality Engineer, Test Infrastructure Engineer, Developer Productivity Engineer, Engineering Effectiveness, Release Engineer, Quality Architect.

Read the duties, not the title. "Staff" at a 30-person startup may be senior elsewhere, and "Senior" in big tech may pay more.

Given your profile, also search **developer productivity** and **AI quality or evaluation** roles. Test infrastructure plus agents is an unusual combination.

### Common mistakes

- Skipping adverts because the title differs.
- Applying to "staff" roles that describe manual execution.

### Say it in an interview

"What does success look like in this role after a year?"

## Resume

**What it is.** A one or two page argument that you fit this role. Its job is to get a conversation.

**How it works.** Each line: what you did, for whom, and what changed, with a number you can defend.

### A worked example

| Weak | Stronger shape |
|---|---|
| "Responsible for automation testing." | "Built [what] used by [who], reducing [measure] from [a] to [b]." |
| "Worked with CI/CD." | "Cut pipeline time from [a] to [b] minutes by [how]." |

### Step by step

1. Collect real results.
2. Write action, scope, result.
3. Order by relevance.
4. Cut to two pages.
5. Have someone read it for half a minute.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Numbers must be defensible | You will be asked |
| 2 | No skill you cannot discuss | It invites questions |

### In detail

Formula: **verb + what + scale + result**.

| Weak | Strong (use your true numbers) |
|---|---|
| Worked with Playwright and CI | Cut pull request feedback from [45] to [12] min for [6] teams by sharding by duration and moving [300] UI checks to the API layer |
| Set up pipelines | Built the first CI/CD pipeline for [product]; releases went from [monthly] to [daily] with change failure rate at [x]% |
| Knowledge of AI | Built an agent graph that triages test failures; agrees with engineers in [x]% of [n] labeled cases |

Rules:

1. Up to two pages, simple layout, no skill bars or photos (unless local custom).
2. A 2-3 line summary with your angle.
3. The most recent role gets the most space. Lead with cross-team work.
4. A short skills section by group. List AWS only at the level you can defend.
5. Match the wording of the job post where it is *true*.
6. A link to a public repository with a clear README is worth more than a list of tools. Part 3 of the lab can be the base. Say what you built on.

Summary example:

> Test infrastructure engineer with 8 years of experience, 5 in automation platforms and CI/CD. Builds TypeScript and Playwright systems used across teams, and AI agent workflows with measured evaluation. Looking for staff scope in quality or developer productivity.

### Common mistakes

- A list of tools where results should be.
- Numbers you cannot explain.
- "We" lines that hide what you did.

### Say it in an interview

"Reduced [measure] for [who] by [action]."

## Search

**What it is.** Finding openings and getting a real person to look at you.

**How it works.** Referrals and direct contact usually do better than applying cold. Track each application and follow up.

### A worked example

A simple tracker: company, role, contact, date applied, next step, date to follow up. Review it weekly. Many applications with no replies points at the resume; many screens with no next round points at the screen.

### Step by step

1. Choose target companies.
2. Ask contacts for referrals.
3. Apply with a tailored resume.
4. Track and follow up.
5. Review what is not working.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Quality over volume | Tailoring matters |
| 2 | Keep several processes going | Better choices and leverage |

### In detail

```mermaid
flowchart TD
  A["Apply"]:::sys --> R["Recruiter"]:::sys --> T["Technical"]:::key --> F["Final"]:::key --> O["Offer"]:::good
  A -.->|"no replies"| X1["Fix resume, targeting"]:::bad
  R -.->|"rejected"| X2["Fix pitch"]:::bad
  T -.->|"rejected"| X3["Fix fundamentals"]:::bad
  F -.->|"rejected"| X4["Fix depth, scope, stories"]:::bad
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

- **Apply when your mocks are mostly 3s and 4s.** Processes take weeks, so you keep improving meanwhile. First apply to a few companies that you like less, for practice.
- **Referrals** work best. Message: who you are, the exact role, two lines of evidence, an easy question.
- 5-8 careful applications a week beat 50 generic ones.
- Track them: company, role, link, date, contact, stage, next step, notes.
- After each interview, write down every question within an hour. Add weak ones to your practice.
- Try to schedule final rounds close together, so that offers overlap.

**Remote and international:** ask early about location rules, contract type (employee, employer of record, contractor), currency, working hours and visa. Compare net income after tax, benefits, leave and insurance.

### Common mistakes

- Waiting to feel ready before any application.
- Asking a stranger for a referral with no context.

### Say it in an interview

"I saw your team is working on [thing]; I have done [relevant thing]. Could we talk?"

## Recruiter screen

**What it is.** A short first call about fit, logistics and motivation.

**How it works.** Have your pitch ready, ask about the process and level, and avoid naming a salary before you know the range and the role.

### A worked example

> Recruiter: "What salary are you expecting?"
> You: "I'd like to understand the level and scope first. What range is budgeted for this role?"

### Step by step

1. Give your pitch.
2. Ask about team, level and process.
3. State logistics honestly.
4. Agree next steps.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Ask for the range before naming a number | Avoid anchoring low |

### In detail

**Expected salary?** "I'd like to understand the scope and level first. What range is budgeted?" If pressed, give a researched range whose lower end you would accept.

Ask: level, rounds, language, AI policy, timeline, reason for the opening.

### Common mistakes

- Criticising your current employer.
- Naming a salary before knowing the level.

### Say it in an interview

"Could you share the level and salary range for this role?"

## Negotiation

**What it is.** Agreeing the terms after they decide they want you.

**How it works.** Know your minimum, compare the whole package, ask politely with a reason, and get it in writing.

### A worked example

> "Thank you, I'm glad to have the offer. From our talks the role covers several teams. Given that, could the base be [number]? If the base is fixed, is there flexibility elsewhere?"

Then stop talking and let them answer.

### Step by step

1. Know your minimum and target.
2. Wait for the written offer.
3. Ask with a reason.
4. Consider the whole package.
5. Accept or decline politely.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Never bluff about other offers | It can be checked |
| 2 | Once you accept, stop | Keep your word |

### In detail

```mermaid
flowchart LR
  O["Verbal offer"]:::sys --> W["Get it in writing"]:::key --> L["Level first"]:::key --> P["Whole package"]:::sys --> R["ONE clear request"]:::key --> S["Sign, then resign"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

1. Do not accept on the call. Thank them, ask for it in writing and for time to decide.
2. **Level first.** It affects pay, scope and growth more than small salary changes. If you are offered senior: "What evidence was missing for staff? Could one further conversation address it?"
3. Look at the whole: base, bonus, equity, sign-on, leave, remote, equipment, learning.
4. Equity: type, vesting, strike price, last valuation, what happens when you leave. Treat private equity as uncertain.
5. Make one clear request with a reason: "If we can reach X, I'm ready to sign."
6. Never invent another offer.
7. Get every promise in the written contract. Resign only after signing.

### Common mistakes

- Accepting on the call.
- Inventing a competing offer.
- Asking for many small things one after another.

### Say it in an interview

"I am keen to join. Based on the scope we discussed, is there room to move the base to [number]?"

## In depth: turning a task into a resume line

**Build the claim in layers.** “Wrote fixtures” → “built a shared setup for [teams]” → “measured [observable result] in [defined window].”

Each new phrase should be supported by something you can name. An adoption record shows reach. A comparison with similar onboarding tasks shows a timing improvement. Keep the exact scope or use a factual qualitative result if a measurement was never taken.

Ask yourself five questions. Example: "Responsible for the test automation framework."

| Question | Answer (yours will differ) |
|---|---|
| What was bad before? | Every team wrote its own login and data code |
| What did I do, exactly? | Shared fixtures and data clients in TypeScript |
| How big? | [4] teams, [600] tests |
| What changed, measurably? | A first test in [1 hour] instead of [2 days] |
| How do I know? | Asked the last [5] new colleagues |

> Built shared TypeScript fixtures and data clients for [4] teams, cutting a new engineer's time to first working test from [2 days] to [1 hour].

**No numbers?** Look for them today: CI history shows durations and failure rates for months. Git shows when a framework started and who contributed. The ticket system shows bugs per release. If a number is an estimate, write "about", and be able to explain how you got it. **Every line is an invitation to ask.** Remove anything you would not like to talk about for ten minutes.

## In depth: the salary conversation

| When | Information to establish |
|---|---|
| Recruiter screen | Role level, scope, and planned range |
| Offer | Base, bonus terms, equity terms, and timing |
| Negotiation | The specific change you would value most |

A **compensation package** combines pay components with different timing and certainty. Ask for a written breakdown so you can compare the parts. Tie the level conversation to the role's responsibilities and your real examples of matching scope. Keep a counteroffer focused on a concrete change you could accept.

**Early call.** *"What are your expectations?"*
"I'd like to understand the level first, because that changes the answer. What range have you planned for the role?"
*"I need a number for the system."*
"Based on what I've seen for staff roles in [market], I'm looking at [range]. If the level or the package is different, I'm open to talking about it."

**The offer comes, and it is senior instead of staff.**
"Thank you, I'm really interested. I'd interviewed for staff, so I'd like to understand the difference. Which area didn't convince you?"
Listen. If it is a *missing example*, offer a further conversation. If the level is fixed: "What would have to happen for staff, and when is the next review? Can we write this down?" A promise that is not written down is a hope.

**The offer is good but 10% too low.**
"I'd like to accept. With [X] as the base salary, I'll sign this week." Then *stay silent*. Give one number and one reason. People often talk themselves out of their request because they cannot stand the pause.

**"This is our final offer."**
Sometimes it is true. Then ask about other parts: sign-on bonus, start date, extra leave, an earlier salary review. And know your minimum *before* the call. If you decide it during the call, you decide under pressure.

**"Your current salary?"**
In some places the question is not permitted. Anywhere, you can say: "I'd prefer to talk about the value of this role." Do not lie. It may be checked.

## Under fire: follow-ups with spoken answers

**"Why are you leaving?"**
"I've built [X], and it now runs without me. The next step would be [scope], and that doesn't exist there. Here it does, because [concrete fact]." Say nothing bad about the current employer, even if it is true.

**"You only stayed a year there."**
Short, true and without justification: "[Reason]. I achieved [result] in that time. I'm now looking for something for several years, that's why I'm asking you so exactly about [topic]."

**"Do you have other offers?"**
If yes: "Yes, I need to answer by [date]. You're my preference, because [reason]. Is a decision possible before then?" If no: "I'm in conversations, but there's no offer yet." Never invent one. The market is small, and they may ask for details.

**"We'd need someone with much more AWS."**
"That's fair, I'm at the beginning there. I've [built what you built], and I understand how the parts work together. How much of the first six months would really be AWS? If it's half, I'm probably not the right one. If it's a part, I learned [X] in [time], when it was necessary."

## Rejections

**What it is.** A normal part of a search, and a source of information.

**How it works.** Write down the questions while you remember them and find the weakest one.

### A worked example

After three loops, write the hardest question from each. If two were about system design, that is your next two weeks, not another pass over what already went well.

### Step by step

1. Thank them.
2. Ask for feedback.
3. Note the questions.
4. Practise the weak area.
5. Continue.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | One result is noisy | Look for patterns over several |

### In detail

Ask for feedback once, politely. Look for patterns: no replies means resume or targeting; failing screens means pitch or fundamentals; failing finals means depth, scope or stories. Change one thing and continue.

### Common mistakes

- Arguing with the feedback.
- Changing everything after a single result.

### Say it in an interview

"Thank you. Is there one area you would suggest I work on?"

## Interview day

**What it is.** Executing what you practised.

**How it works.** Test your setup, sleep, bring your stories and questions, and after each round let it go.

### A worked example

A card beside your screen: clarify first, say the plan, check in, test the answer. Nerves remove memory, so read the card.

### Step by step

1. Test equipment.
2. Review story notes.
3. Arrive early.
4. Note questions after each round.
5. Rest.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | No new topics on the day | Calm beats cramming |
| 2 | A bad round is not the whole result | Start the next fresh |

### In detail

- The day before: 30 minutes of review, then rest.
- Test camera, microphone, editor and screen sharing. Keep water, paper and your story bullets ready.
- Join 5 minutes early. Have two questions prepared per interviewer.
- A bad round does not decide the day. Start the next one fresh.

### Common mistakes

- Studying something new that morning.
- Carrying a bad round into the next one.

### Say it in an interview

"May I take a moment to think?"

## Check yourself

1. Does every bullet of your latest role show a result?
2. Which three bullets show impact beyond your own team?
3. What is your minimum, target and ideal offer? Write it down before the first call.
