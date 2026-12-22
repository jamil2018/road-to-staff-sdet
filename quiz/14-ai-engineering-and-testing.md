## Foundations
? Does temperature 0 guarantee identical output?
+ No
- Yes
= Rounding in parallel calculation and changes at the provider can still alter it. Never test for exact text.
? Why does the cost of an agent grow faster than its number of steps?
= Each step sends the whole history again, so the total input grows roughly with the square of the steps.
? "It should know our current prices." RAG or fine-tuning?
+ RAG
- Fine-tuning
= Prices change. Fine-tuning is for style or a narrow task.
? The right document is found in 60% of the cases. Can a better model fix the answers?
= Not beyond that limit. Repair retrieval first, for example with keyword plus meaning search.

## Agents
? When is a workflow better than an agent?
= When the steps are known. It is cheaper, predictable and testable. An agent fits when the path depends on what is discovered.
? Who runs a tool call?
+ Your code, after checking it
- The model itself, on its server
= The model only outputs a structured request.

## Testing AI systems
? Which layer should have the most tests?
+ Normal tests with a fake model
- Evaluation by a second model
- Review by people, case by case
= They are fast, exact and cheap, and cover parsers, permissions and limits.
? 90% success on 100 cases. Is 92% better?
= Not provably. The 95% range is about ±6 points, so 2 points are noise.
? What do you check first when testing an agent: path or end state?
= The end state: was the ticket really created, once? Then forbidden tools, steps and cost.

## AI security
? Name the dangerous mix of three.
= Private data, untrusted content, and a way to send data out. Remove one.
? Does a better prompt stop prompt injection?
+ No, limit what the system can do
- Yes, if it is strict enough
= Least privilege, approval and output checks hold even if the model is taken over.

## Using AI for testing
? Why are self-healing locators risky?
= They can hide a real defect. Let them propose a change for review, never pass silently.

## Project story: AI failure triage
? Why do rules run before the model?
= Known errors need no model: cheaper, faster and exact. The model gets only the unknown rest.

## In depth: an eval in code, with honest statistics
? The total rises from 75% to 81%, but product bugs fall from 70% to 55%. Ship?
+ No
- Yes
= The important group got worse. Missing a real bug is the most expensive error.
? You run the same 50 cases ten times. Do you have 500 cases?
= No. You learn how much each case varies, not how well you cover the world.

## In depth: an agent that failed, and the repair
? Seven tickets for one failure. Why is "do not create duplicates" in the prompt not a repair?
= It only lowers the probability. An idempotency key in the tool guarantees it.

## In depth: prompt injection, played through
? What is the worst case in the triage design, and why is it acceptable?
= A wrong label. The agent has no secrets, can only comment, and does not decide about the merge.

## Under fire: follow-ups with spoken answers
? How do you find out whether a judge model can be trusted?
= Compare it with human labels, and first measure how often two people agree. The judge cannot be meaningfully better than that.
? Why should AI not repair failing tests on its own?
= The easy way to green is weakening the test. At least block removed assertions and raised timeouts, and let a person decide.

## Questions with model answers
? A new model version is out. How do you decide?
= Run the same evals several times on both, compare by group, latency and cost, read changed answers, canary, keep the old version ready.

## AI in coding interviews
? You are not sure whether AI tools are allowed. What do you do?
+ Ask before the interview and follow the rule
- Use them and say nothing
- Use them and mention it at the end
= Secret use can end the process. If allowed, you are judged on checking the output.
