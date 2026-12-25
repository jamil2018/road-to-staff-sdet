# Road to Staff SDET

An interview preparation system built for depth. There is no calendar: you move on when you can pass a stage's gate.

```mermaid
flowchart TD
  S1["1. Role, JS and TS"]:::sys --> S2["2. Algorithms, testing"]:::sys --> S3["3. UI, frameworks"]:::sys --> S4["4. API, data, exam 1"]:::key
  S4 --> S5["5. CI/CD, containers"]:::sys --> S6["6. AWS, system design"]:::sys --> S7["7. Reliability, security, AI"]:::sys --> S8["8. Leadership, exam 2, rehearsal"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start

```powershell
npm install                      # once
npm run study                    # builds the viewer, then serves it at http://127.0.0.1:4180
```

The viewer shows next-session recommendations, step-through simulations inside the lessons, assessment cases and an evidence journal. Guide, flip cards and mastery gates are preserved. Attempts are self-rated; completion is not mastery. The button at the top right switches between light and dark; until you use it, the viewer follows your system setting.
The same tracker works in the terminal:

```powershell
node tools/prep.mjs next         # what to do now
```

Diagram colors: **green** goal or good choice, **yellow** decision or key point, **red** risk or failure, **blue** normal step or system.

Start with the worked example near the top of each chapter. Follow one row or arrow at a time, then explain the example aloud in your own words. Read the detailed section that answers your next question. If a term is still fuzzy, try naming a concrete input, the decision it causes, and the outcome you would check.

Then open an agent chat in this folder and ask: **"What's next?"**

## How to learn one topic deeply

```mermaid
flowchart TD
  R["Read the chapter"]:::sys --> D["Redraw its diagrams from memory"]:::key --> P["Read the deep dive"]:::sys --> L["Climb the ladders aloud"]:::key --> B["Build or code it"]:::sys --> T["Get tested by an agent"]:::key --> G["Pass the gate"]:::good
  T -->|"stuck"| R
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

- **Reading feels like knowing, but is not.** Close the page and explain it. What you cannot say, you do not know yet.
- **Answer the "Quick check" at the end of each section** in the viewer before you go on. Some questions are multiple choice. For the others, say your answer aloud, then compare it with the model answer and grade yourself honestly. Questions you miss are collected under "Missed questions". The check tests what the section taught; the ladders and mocks test whether you can defend it.
- **Take the "Chapter test" at the end of each chapter.** 15 to 19 multiple choice questions that mix all sections: cases, code to read, small calculations and decisions. Choose learning mode (feedback after each answer) or closed-book mode (feedback after the complete test). 80% passes. Then you get the list of sections to read again, and each new try has a new order. A pass shows that you *recognize* the right answer; the ladders and mocks test whether you can say it yourself.
- **A ladder** goes from the definition (L1) to why (L2), edge cases (L3) and staff judgment (L4). Aim to reach L4 on your strongest topics and L3 on every other.
- **Do flash cards on most days**, even when you read nothing new.
- After each task, tick it in the viewer, or run `node tools/prep.mjs done <taskId>`.

## Contents

| # | Chapter | Priority |
|---|---|---|
| 1 | [Role and interviews](guide/01-role-and-interviews.md) | Core |
| 2 | [JavaScript and TypeScript](guide/02-javascript-typescript.md) | Core |
| 3 | [Algorithms](guide/03-algorithms.md) | Core |
| 4 | [Testing fundamentals and strategy](guide/04-testing-fundamentals.md) | Core |
| 5 | [UI automation](guide/05-ui-automation.md) | Core |
| 6 | [Framework architecture and flakiness](guide/06-framework-architecture.md) | Core |
| 7 | [API, contract, data and events](guide/07-api-and-data-testing.md) | Core |
| 8 | [CI/CD and Git](guide/08-cicd-and-git.md) | Core |
| 9 | [Linux, networking, containers](guide/09-linux-networking-containers.md) | Important |
| 10 | [AWS](guide/10-aws.md) | Important |
| 11 | [System design](guide/11-system-design.md) | Core |
| 12 | [Performance and reliability](guide/12-performance-reliability.md) | Important |
| 13 | [Security, accessibility, mobile](guide/13-security-a11y-mobile.md) | Important |
| 14 | [AI engineering and testing](guide/14-ai-engineering-and-testing.md) | Your advantage |
| 15 | [Staff behavioral](guide/15-staff-behavioral.md) | Core |
| 16 | [Job search](guide/16-job-search.md) | Core |

Deep dives (read each after its chapter): [1 runtime and types](guide/deep-01-runtime-and-types.md), [2 algorithm reasoning](guide/deep-02-algorithm-reasoning.md), [3 test strategy cases](guide/deep-03-test-strategy-cases.md), [4 browser automation internals](guide/deep-04-browser-automation-internals.md), [5 flakiness and statistics](guide/deep-05-flakiness-and-statistics.md), [6 data and distributed systems](guide/deep-06-data-and-distributed-systems.md), [7 delivery and containers](guide/deep-07-delivery-and-containers.md), [8 AWS in practice](guide/deep-08-aws-in-practice.md), [9 worked system designs](guide/deep-09-system-design-worked.md), [10 performance and incidents](guide/deep-10-performance-and-incidents.md), [11 agents and evals](guide/deep-11-agents-and-evals.md), [12 staff scenarios](guide/deep-12-staff-scenarios.md).

Algorithms track for big tech, alongside stages 2-8: [1 the round and the method](guide/algo-01-big-tech-method.md), [2 arrays and strings](guide/algo-02-arrays-strings.md), [3 lists, stacks, queues](guide/algo-03-lists-stacks-queues.md), [4 search, sorting, heaps](guide/algo-04-search-sort-heaps.md), [5 trees and tries](guide/algo-05-trees-tries.md), [6 graphs](guide/algo-06-graphs.md), [7 dynamic programming](guide/algo-07-dynamic-programming.md), [8 backtracking, greedy, bits](guide/algo-08-backtracking-greedy-bits.md).

Practice: [78 coding exercises](practice/exercises), [buggy shop lab](lab/README.md), [exam 1](exams/exam-1.md), [exam 2](exams/exam-2.md), [mock interviews](exams/mock-interviews.md), [story bank](stories/story-bank.md).

## Things to say to an agent

- "Quiz me on api, 5 questions, strict."
- "Check me on the sections of chapter 7."
- "Go through my missed questions."
- "Give me the chapter test for chapter 7."
- "Explain visibility timeout as if I'm new, then test me."
- "Give me a hint for mapLimit, not the solution."
- "Run mock C as a strict interviewer."
- "Mark my exam."
- "Does this story sound senior or staff?"
- "Ladder me on idempotency until I break."
- "Pattern drill, 10 problems."
- "Run mock F."
- "Am I ready for the next stage?"

## Limits

- The guide covers the concepts and common questions. Tool versions, AWS limits, prices and hiring practices change, so check official sources before quoting details.
- The algorithms track teaches every common pattern, but big tech also needs volume on *unseen* problems. Each `algo-*` chapter ends with a list of names to look up on a judge site.
