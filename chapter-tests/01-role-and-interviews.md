## What an SDET is
? A team asks its SDET to "check the release by hand every Friday". Which reaction fits the SDET role best?
+ Do it once, note what is checked, then build signals that answer it daily
- Refuse, because manual checks are the job of a tester and not of an SDET
- Accept it as a weekly duty, because a careful person finds more than a script
- Automate every step through the UI, so that Friday's check runs without a person
= The SDET question is "how will we know, every day, cheaply, without me?" Automating each step through the UI copies the check without asking what is worth knowing.

## What changes at staff
? Which result is the clearest sign of staff-level work?
+ Four teams adopted a data standard and keep it going without help
- One engineer wrote 400 stable tests in a quarter for the busiest team
- One engineer reviews every test change in the company within a day
- A team's suite became twice as fast after a difficult rewrite
= Reach, and it continues without you. Reviewing everything makes you a bottleneck. The other two are strong senior work inside one team.
? An engineer builds an excellent visual testing platform. Nobody needed it. Which failure is this?
+ The typical staff failure: building the wrong thing well
- The typical senior failure: delivering too slowly
- A communication failure: the platform was not announced well
- A technical failure: the platform should have been simpler
= At staff you choose the problem, so choosing wrongly is the main risk. Announcing it better would not create a need.
? A company wants someone who is sent to the hardest problem, fixes it and moves on. Which staff shape is this?
+ Solver
- Architect
- Tech lead
- Right hand
= An architect owns direction for a domain, a tech lead guides one critical area, and a right hand extends a senior leader's reach.

## Your profile, read as an interviewer would
? You know six automation tools. How do you present this for a staff role?
+ Lead with one or two and explain how you choose between them
- List all six with years of experience, to show your breadth
- Mention only the newest one, so that you look up to date
- Say that tools do not matter and speak only about people
= Breadth is assumed after the first list. The choice between tools shows judgment, and that is what is being graded.
? "How much AWS have you done?" You have only studied it and built one small project. Best answer?
+ Name the project, say what you have not run, and how you would close the gap
- Say that you are comfortable with AWS, and hope that the next question is general
- Say that you have none, and ask to move on to a stronger topic
- Describe your last company's AWS setup as if you had built it
= Precise honesty survives the second "why?". Bluffing damages everything else you said, and "none" throws away real evidence.

## The typical process
? You are preparing for a big tech company. Which plan fits best?
+ More algorithms and general design, because one weak coding round can end it
- Mostly framework design, because SDET rounds rarely include algorithms
- Mostly tool knowledge, compliance and process questions
- Mostly behavioral stories, because coding only confirms the level
= Product companies lean to practical coding and frameworks; enterprise and fintech lean to tools, process and compliance.
? Which question to the recruiter is normal and useful before the first round?
+ Which rounds are there, what does each measure, and are AI tools allowed?
- Which exact coding problems do the interviewers like to use?
- What did the last rejected candidate do wrong in the interview?
- Can the coding round be skipped, since I have eight years of experience?
= Format, criteria, language and AI rules are fair questions. Asking for the problems is not.

## The rubric behind the rounds
? You think silently for six minutes and then write a correct solution. What is the risk?
+ The interviewer has little evidence to write down about your reasoning
- The interviewer must score you lower because of the time that you used
- There is none, because a correct solution is what counts in the end
- The interviewer will assume that you have used an AI tool
= Interviewers record evidence for framing, judgment and communication. Silent correct thinking produces none.

## Your 60-second pitch
? Your pitch lists all jobs since your studies and takes three minutes. What do you change?
+ What you are now, one measured proof, what you look for
- The same list, but spoken quickly enough for one minute
- The last job only, with all of the tools that you used there
- The reasons for each change of job, starting with the first
= What you are now, one measured proof, and what you are looking for and why there.

## In depth: one problem at three levels
? "Our end-to-end suite is flaky." Which first step sounds like staff?
+ Measure whether other teams have the same problem and what it costs
- Fix the ten worst tests, then report the new failure rate to the team
- Build a fixture that isolates data for the team's own suite
- Propose a new framework, since the present one is clearly at its limit
= Fixing tests is mid level, finding the pattern for one team is senior. Staff asks how far the problem reaches before choosing.

## In depth: what an interviewer writes down
? Which sentence adds the most evidence to "we moved to Playwright"?
+ "I would not have moved if the cause had been test data"
- "It is faster and more modern than what we had before"
- "The team was very happy with the result of the change"
- "We used page objects, fixtures and an HTML report"
= The condition that would change your decision shows judgment. The five to cover: alternative, cost, condition, number, reach.

## Under fire: follow-ups with spoken answers
? "Isn't this simply a senior project?" Nothing happened after the first team. What do you do?
+ Agree, and offer another story with wider reach
- Say that other teams were probably inspired by it
- Explain that the project was technically very hard
- Argue that the line between senior and staff is unclear
= Inflating fails at the next question. Difficulty is not reach.
? "What would you do in your first month here?" Which answer is strongest?
+ Listen, get four numbers, ship something small, and hold back a strategy
- Present a strategy in week two, to show direction from the beginning
- Start to migrate the oldest suite, to show results from the beginning
- Watch only, because a new person should not change anything
= You need to know why things are the way they are. A small change also teaches you how releases really work there.
? "Testing is a support function. Why should it have a staff engineer?" What is the core of a good answer?
+ Release safety limits the speed of every team, and that has a price
- Without testers, developers would not care about quality at all
- Other companies have staff SDETs, so it is an industry standard
- Test code is as complex as product code and deserves the same titles
= Argue with the business effect: people waiting or afraid to deploy. The others are about status.
