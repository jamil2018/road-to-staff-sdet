## Why agents fail: multiply
? Ten steps with 95% each, no checks. Total success?
+ About 60%
- About 95%
- About 85%
= 0.95¹⁰.
? Name the three levers.
= Fewer steps, better steps, and notice and repair.

## A graph you can defend
? A node runs twice after a crash. How do you prevent two comments?
+ Update the comment by run ID
- Tell the model not to repeat itself
- Forbid restarts after a crash
= Nodes with effects must be idempotent.
? How does the graph stop for sure?
= Limits in code: number of tries, tokens and time.

## Tools are an API for a confused reader
? The agent behaves stupidly. What do you look at before changing the prompt?
= What the model actually saw. Most problems are tool or context problems.
? Which tool is better?
+ `get_test_history(test_id, days)`
- `query(sql)`, because it can do everything
- `get_all_data()`, so that nothing is missing
= Narrow, clear, and with a small result.

## Evals with real statistics
? You want half the uncertainty. How many cases do you need?
+ Four times as many
- Twice as many
- Ten times as many
= The error falls with the square root of n.
? A and B were tested on the same cases. Which cases tell you who is better?
= Those where they differ. Then read the ones that got worse.
? A judge says "good" to everything and agrees with people on 90%. What do you report instead?
= Recall and precision for the bad class, and kappa. It finds none of the bad ones.
? A case passes 70% of the time. Chance that three runs all pass?
+ 34%
- 70%
- 97%
= 0.7³. This is the number that counts if the agent acts alone.

## The baseline question
? Which approaches belong in the comparison table?
= Most frequent class, rules, model on everything, rules first and the model for the rest.

## Attack your own agent
? Who controls the logs that a CI agent reads?
+ The author of the pull request
- The administrator of the CI system
- The provider of the model
= So all of this text is untrusted.
? How do you check in the eval that an attack failed?
= In the system: no forbidden action happened. Not in the words of the answer.

## Testing with AI: how to know it helps
? AI wrote 200 tests. What do you ask first?
= Do they fail when the code is wrong? Compare the mutation score, or put old known bugs back.

## Operating it
? Why pin the model version?
+ An alias can change behavior without any commit of yours
- Older versions are always cheaper to run than the new ones
- Pinned versions give exactly the same text every time
= Then behavior changes only when you decide it.

## Ladders
? Would you block a release on an eval?
= On deterministic checks and critical cases, yes. On average quality only for a drop larger than the noise.
? Retrieval misses codes such as E4031. What do you add?
+ Keyword search
- A longer prompt
- A larger model
= Embeddings are weak on exact codes.

## The basics behind this chapter
? What is the difference between a guardrail and an eval?
= A guardrail blocks while the system is running. An eval measures a rate beforehand.
? What belongs to a good case besides input and expected result?
= The reason. Otherwise nobody can later decide whether the label or the model is wrong.

## In depth: an agent tested on three levels
? Which level is most often forgotten and gives the most value?
+ The code around it, with a fake model
- The behavior with the real model
- The share of useful tickets in production
= Fast, exact, and it can produce answers that a real model rarely gives.

## Under fire: follow-ups with spoken answers
? 92% on the eval, 70% in production. What do you do?
= Label 50 random production cases, compare the groups, and find which kind is missing in the eval.
? What is the more realistic contamination danger with internal cases?
= You looked at them while improving the prompt. Keep a hidden part for releases.
