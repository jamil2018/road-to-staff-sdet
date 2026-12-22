# Exam 2: staff level

**75 minutes, closed book, 60 points.** Covers everything. Write the answers in `exams/attempts/exam-2-YYYY-MM-DD.md`.
Pass: 42. Strong: 50.

## A. Short answers (2 points each, 20 total)

1. Why build an artifact once and promote it?
2. Two green pull requests break main together. How, and what prevents it?
3. A container exits with 137. What does that suggest, and what do you check?
4. Readiness or liveness probe: which one should include the database check, and why?
5. An SQS job takes 10 minutes; the visibility timeout is 2 minutes. What happens?
6. Why are IAM roles through OIDC better than access keys in CI?
7. 300 requests per second at 400 ms average latency. How many are in progress?
8. What is an error budget, and what changes when it is used up?
9. What does consumer-driven contract testing catch that both teams' own tests miss?
10. An eval rises from 90% to 92% on 100 cases. What do you conclude?

## B. Debugging (10 points)

Since Monday, 15% of CI runs fail with timeouts in random browser tests. Locally all pass. On Monday three things changed: the browser version, the shard count went from 4 to 8 on the same machines, and a new analytics script was added. Describe your investigation in order, what evidence would separate the three hypotheses, and what you do for the blocked teams in the meantime.

## C. System design (15 points)

Design a visual regression service for 30 teams: 200,000 screenshots a day, results within 5 minutes of the end of a run, approvals by designers. Cover requirements, estimates, architecture, one deep dive, failures and cost.

## D. Leadership (15 points)

You join as staff SDET. There are 12 teams and no shared test approach. Releases happen every two weeks with a three-day manual regression. The VP wants daily releases in six months. Write the plan you would present: first questions, diagnosis, phases, measures, resistance you expect, what you will not do.
