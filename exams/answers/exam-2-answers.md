# Exam 2: answers and marking

## A (2 each)

1. What you tested is exactly what you release. A rebuild can pick up different dependencies or settings. It is also faster and traceable.
2. Each was tested against an older main; together they conflict in meaning, for example one renames a function that the other starts to use. A merge queue tests the combined state.
3. 128 + 9: SIGKILL, often out of memory. Check `describe` for OOMKilled, memory limit and usage over time, then node pressure or a manual kill.
4. Readiness, if at all: a failing dependency then only removes the pod from traffic. In liveness, a database outage would restart every pod and make recovery harder. Even in readiness, a shared dependency can remove all pods at once, so consider degrading instead.
5. After 2 minutes the message is visible again and another worker takes it: duplicate work, and finally the dead-letter queue. Extend the timeout or send heartbeats, and make jobs idempotent.
6. Short-lived, nothing to store or leak, limited to a repository and branch, auditable.
7. 300 × 0.4 = 120.
8. The amount of failure the SLO permits. When it is used up, reliability work takes priority over features, by prior agreement.
9. That the provider's real messages no longer match what the consumer expects, because the consumer's mock is out of date.
10. Nothing yet. The uncertainty is about ±6 points at that size. Run more cases and repeats, use paired comparison, and read the changed cases.

## B (10)

- 1: **Relieve first.** Communicate; go back to 4 shards or pin the old browser, since both are quick and reversible; do not only raise timeouts.
- 2: **Look at data.** Failures by shard, machine, test and start time. Compare a failing trace with a passing one.
- 2: **Shards / CPU** (most likely: twice the processes on the same machines, random tests): CPU saturation, all actions slower, passes with 4 shards.
- 2: **Browser:** fails with 4 shards too; the same tests or one kind of action; gone when the version is pinned.
- 1: **Analytics:** the trace shows pending requests or the main thread busy; tests that wait for network idle; gone when the script is blocked.
- 1: **Change one factor at a time**, with enough repeats. At a 15% failure rate, 30 clean runs happen by luck less than 1% of the time.
- 1: **Prevent:** separate infrastructure changes, canary the CI image, alert on CPU and queue time.

## C (15)

- **Requirements (3):** upload, compare with baseline, review, approve, per branch; masks and thresholds; who approves; retention.
- **Estimates (2):** 200,000 a day is about 2.3 per second on average; if most arrive in 8 hours, 7 per second, with a peak perhaps 5 times higher: 35. At 300 KB, 60 GB a day. At 1 s of CPU per comparison, about 35 cores at peak. If 95% are identical by hash, far fewer comparisons and much less storage.
- **Architecture (4):** SDK → API → presigned upload to object storage → queue → comparison workers → database → review UI → pull request status.
- **Deep dive (3), one of:**
  - *Baselines:* keyed by test, browser, viewport and branch; fall back to the merge base; approval creates a new version; merge promotes it.
  - *False differences:* fixed rendering container, disabled animations, masks, perceptual comparison, rerun on small differences.
- **Failures (2):** worker retry with idempotent results; service down must not silently pass or block everyone forever, so show "not verified" and state the policy; lost baseline.
- **Cost and choice (1):** content hashes, expiry; compare with buying a product.

## D (15)

- **Questions (2):** Why daily? What is the cost of failure? What do the three days find? Rules or audits?
- **Diagnosis (3):** defects found by regression over the last releases, escapes, suite state, deployment and rollback ability, team skills.
- **Phases (5):**
  - *Month 1:* baseline, pilot with two teams, fast and safe rollback, flags.
  - *Months 2-3:* move the regression checks that find bugs to API and contract level, small critical UI set, shared CI template. Weekly releases for the pilots.
  - *Months 4-5:* more teams, canaries and monitoring, manual regression becomes risk-based exploration. *Month 6:* daily for ready teams.
- **Measures (2):** lead time, deploy frequency, change failure rate, restore time, flake rate. Stop rule: if failure rate rises above the limit, slow down.
- **Resistance (2):** manual testers fear for their jobs, so give training and a real role; teams lack time, so agree on capacity with the VP; managers fear risk, so show pilot data.
- **Not doing (1):** no big framework rewrite, no coverage target, no promise that all 12 teams are daily at month 6.

A plan that is only about automation gets at most 8. Daily release depends as much on small changes, flags, rollback and monitoring.

## After marking

`node tools/prep.mjs score exam-2 <score> 60 "weak: ..."`
