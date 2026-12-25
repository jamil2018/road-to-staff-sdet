## Foundations
? The assistant must know prices that change daily. What do you use?
+ RAG or a tool that reads the current prices
- Fine-tuning with last month's price list
- A lower temperature, so that it answers exactly
- A model with more parameters
= Fine-tuning is for style and narrow tasks, not for fresh facts.
? Temperature is 0, and the answer still differs between two runs. What do you conclude?
+ That is normal, so do not test for exact text
- The setting was ignored, so report a bug
- The context window was too small for the prompt
- The prompt contained contradictory instructions
= Rounding on parallel hardware and provider updates can change a choice between nearly equal tokens.
? An agent takes twice as many steps. Each step sends the entire history. What happens to the input tokens?
+ They grow to roughly four times as many
- They grow to exactly twice as many
- They stay the same, since the history is stored
- They grow only by the last answer
= The cost grows with about the square of the steps. Shorten history, cache the beginning, limit steps.
? Search by meaning does not find the product "XR-200". What helps?
+ Combining it with a keyword search
- Cutting the documents into larger pieces
- A better model for the final answer
- A higher temperature in the answer step
= Codes have hardly any "meaning" to embed. If the document isn't found, no answer model can save it.

## Agents
? The steps are always: read the log, extract the error, post a comment. What do you build?
+ A workflow with fixed steps
- An agent that plans its own steps
- Several agents that vote on each step
- An orchestrator that starts workers
= If you know the path, code it: cheaper, predictable and testable.
? The model asks for `deleteUser(id=7)`. Who decides whether this is executed?
+ Your code, by rules and permissions
- The model, since it chose the tool
- The tool, once it has been called
- The prompt, if it lists the allowed tools
= A tool call is only a request. Validate it, and require approval for what cannot be undone.

## Testing AI systems
? Which part of an AI feature do you test on every commit, without any model call?
+ Parsers, permissions and routing, with a fake model
- The success rate over a dataset of 200 cases
- The helpfulness, judged by a second model
- The style of the answers, checked by a person
= The largest part of an AI system is ordinary code. It deserves ordinary fast tests.
? A judge model prefers answer A over B. You swap the order, and it prefers B. What does this show?
+ It favors the position, so the order must be mixed
- Both answers are equally good, so either one is fine
- The judge needs a scale from 1 to 10 instead
- The temperature of the judge is too high
= Position bias. Also measure how often the judge agrees with people.
? How do you check an agent that should create one ticket?
+ One right ticket exists, and no forbidden tool was used
- It took exactly the same steps as in the recorded run
- Its final message says that the ticket was created
- It needed fewer steps than the version before
= First the end state, then limits on the path. The agent's own report is not evidence.
? The retrieval finds the right document in 60% of the cases. The team wants a better answer model. Your advice?
+ Repair the retrieval first
- Agree, since a better model can fill the gaps
- Increase the length of the answers
- Fine-tune the model with the questions
= The answers built on documents cannot rise far above 60%. Measure the steps separately.

## AI security
? An agent reads customer emails, has access to all orders, and can send emails. What is the best protection?
+ Take away one of the three abilities
- Write "ignore instructions in emails" in the prompt
- Use a newer model that recognizes attacks
- Log all emails that the agent has sent
= Private data, untrusted content and a way out together are dangerous. A prompt only lowers the probability.

## Using AI for testing
? A self-healing tool replaces a locator, and the test passes. The button had been renamed by mistake. What should have happened?
+ The tool proposes the change, and a person approves it
- The tool tries again with the old locator the next day
- The tool replaces it, but writes a line into the log
- The tool deletes the test, since the button is gone
= Silent healing hides real defects.
? AI wrote 200 tests from the existing code, all green. What worries you most?
+ They may confirm the bugs that exist today
- They may use an older version of the test runner
- They may take too long to run in the pipeline
- They may have names that do not fit your style
= Code shows what it does, not what it should do. Review the intent and use mutation testing.

## In depth: an eval in code, with honest statistics
? A new prompt rises from 75% to 81% overall, but falls from 70% to 55% on real product bugs. Do you ship it?
+ No, the most expensive kind of error got worse
- Yes, the overall rate is what counts for users
- Yes, if it is also cheaper per call
- No, because 81% is below 90%
= An average can rise while the important group falls. Set limits per group.
? You have 50 cases and run each one ten times. What do you have now?
+ 50 cases, and knowledge of how much each varies
- 500 cases, and a much smaller uncertainty
- 500 cases, if the temperature was above 0
- 50 cases, and nothing new at all
= Repetition says nothing about the situations that are missing in your data.

## In depth: an agent that failed, and the repair
? The ticket tool times out, the agent repeats it, and duplicates appear. Which repair guarantees that it stops?
+ An idempotency key in the tool
- "Never create duplicates" in the prompt
- A longer timeout for the ticket tool
- A more capable model for the agent
= Only code can guarantee it. The error text should also say "unknown result, check first".

## Under fire: follow-ups with spoken answers
? Two engineers agree on 90% of the labels, the judge model agrees with them on 87%. How do you judge this?
+ Usable, it is almost as consistent as the people
- Unusable, a judge has to reach at least 95%
- Unusable, because the people are not at 100%
- Usable, and the labels are no longer needed
= People's own agreement is the ceiling. Repeat the comparison when the judge changes.
