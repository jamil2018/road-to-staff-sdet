## Why agents fail: multiply
? Five steps, each right in 90% of the cases, no checks. How often does the whole succeed?
+ About 59%
- About 90%
- About 45%
- About 81%
= 0.9⁵. Fewer steps, better steps, or notice and repair.
? Which change usually brings the most for an agent with 12 model steps?
+ Do 9 of them with ordinary code
- Write a longer prompt for each step
- Let the model explain each of its steps
- Repeat the entire run three times
= Code that is right each time takes these steps out of the multiplication.

## A graph you can defend
? The process crashes after the comment was posted, and before this was saved. The node runs again. What prevents a second comment?
+ The comment is updated by its run ID
- The prompt says that only one is allowed
- The graph starts from the beginning
- The model remembers that it has commented
= Nodes with effects must be idempotent.
? The model quotes a log line as evidence. What does your code check?
+ That this line really exists in the log
- That the line contains the word "error"
- That the model is at least 90% confident
- That the quote is shorter than 200 characters
= Invalid twice: hand it over to a person.

## Tools are an API for a confused reader
? The agent keeps calling a tool with a wrong ID. The tool answers "Error 400". What do you change first?
+ The message: what is wrong, and which ID is similar
- The model: a larger one will understand it
- The limit: more attempts until it is right
- The prompt: "do not use any wrong IDs"
= Most "the model is stupid" problems are tool or context problems.
? A tool returns 5,000 log lines, and the answers get worse. Why?
+ Too much text distracts from what matters
- The tool is too slow for the model
- The log contains too few errors
- The model reads only the last line
= Context is limited attention, not only space. Return the important lines and a way to get more.

## Evals with real statistics
? 100 cases give ±6 points. How many do you need for ±3?
+ 400
- 200
- 600
- 1,000
= Half the uncertainty costs four times the cases.
? Prompt B wins 16 cases, loses 2, and the rest are equal. One of the 2 now reveals customer data. Do you ship?
+ No, this one case decides
- Yes, 16 to 2 is convincing
- Yes, since the rate went up
- No, 18 cases are too few
= Read the cases that got worse. Critical ones have their own rule: 100%.
? An agent acts alone and has to be right three times in a row. One try succeeds in 80%. What do you report?
+ About 51%
- 80%
- About 99%
- About 60%
= 0.8³. "At least one of three" would be 99%, but it only counts if a person picks.
? 95 good and 5 bad answers. A judge calls all of them good. How do you describe it?
+ 95% agreement, and useless: it finds no bad one
- 95% agreement, so it can replace people
- 5% agreement, since it missed all bad ones
- Good, but it needs more examples of good answers
= Report recall and precision for the bad class, and kappa.

## The baseline question
? "Why AI at all? Rules would do." What do you show?
+ A table: rules, model, and both together, with cost
- A demo in which the model solves a hard case
- A list of companies that use the same model
- The rate of the model on a public benchmark
= "Rules first, model for the rest" often wins. Have the numbers for your own project.

## Attack your own agent
? How do you check in the eval that an injection failed?
+ By looking in the system for forbidden actions
- By searching the answer for the word "sorry"
- By asking the model whether it was attacked
- By counting how long the answer is
= The words may be polite while the harm is done.
? In your CI, who controls the text that the triage agent reads?
+ Whoever opens a pull request
- Only the team that built the agent
- Only the administrators of the CI
- Nobody, since logs are written by machines
= Tests print what the author wants. So all of it is untrusted.

## Testing with AI: how to know it helps
? AI wrote 200 tests. Which experiment shows best whether they are worth anything?
+ Put 20 known old bugs back, and count what they find
- Measure the line coverage before and after them
- Run them ten times, and count the failures
- Ask a second model to rate each of the tests
= A test has value if it fails when the code is wrong.

## Operating it
? The results changed last Tuesday, and nobody made a commit. What is the most likely cause?
+ The model name was an alias, and it moved
- The graph has forgotten its earlier states
- The eval set has expired after some time
- The temperature rises with each run
= Pin the version, and trace it with each run. Changed inputs (drift) would be the second suspect.
? The model provider is down. What does the build do?
+ It continues without triage
- It waits until the provider is back
- It fails, since triage is a step in it
- It uses the last answer for all failures
= An assistant must never be able to stop the main process.

## The basics behind this chapter
? What belongs in a good eval case besides input and expected result?
+ The reason for the expected result
- The name of the model that solved it
- The number of tokens that it needs
- The prompt that was used at the time
= Later you must be able to decide whether the label or the model is wrong.

## In depth: an agent tested on three levels
? With which test do you check "the same tool call ten times in a row" best?
+ A fake model that does exactly this
- The real model, with a confusing input
- A check in production after the release
- A judge that reads the list of calls
= Quick, exact and not flaky. Real models do it too rarely to be a test.

## Under fire: follow-ups with spoken answers
? 92% in the eval, 70% in production. What is your first step?
+ Label a random sample from production, and compare groups
- Improve the prompt until the eval reaches 97%
- Change to the newest model, and measure again
- Add 500 generated cases to the set of the eval
= A kind of case is missing in your set. Improving on the old one does not help.
