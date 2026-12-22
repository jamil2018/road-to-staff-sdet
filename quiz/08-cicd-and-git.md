## Terms
? A team has Jenkins and branches that live for three weeks. Is this continuous integration?
+ No, CI means merging small changes often
- Yes, because a server builds everything
= CI is a habit. Long branches collect conflicts, whatever the tool.
? Explain deploy and release as two different things.
= Deploy: the new code runs on servers. Release: users get the behavior. A feature flag separates them.

## Pipeline shape
? Why build once and promote the same artifact?
= Rebuilding per environment means that production gets something you did not test.

## GitHub Actions example
? What does `fail-fast: false` do in a matrix?
+ The other shards continue after one fails
- The job is green even if tests fail
- Failed tests are repeated in another shard
= So you see all failures of the run instead of only the first ones.
? Why `if: ${{ !cancelled() }}` on the upload step?
= Without it, the step is skipped after a failure, which is exactly when you need the evidence.

## Caching
? What is the difference between a cache and an artifact?
= A cache is a speed-up that may be missing. An artifact is an output that you keep and pass on.

## Test selection
? Two green pull requests break main together. What prevents it?
+ A merge queue
- More reviewers
- A larger runner
= It tests each change on top of those ahead of it.

## Release strategies
? Which strategy gives real load without any effect on users?
+ Shadow traffic
- Canary
- Rolling
= Traffic is copied and the answers are discarded. Side effects must be blocked.
? Why is rolling back code easy and data hard?
= New data may have been written in a form that the old version cannot read. So keep database changes compatible with the previous version.

## DORA measures
? Name the four measures.
= Deployment frequency, lead time for changes, change failure rate, time to restore service.

## Pipeline security
? A secret was pushed. What is the first action?
+ Rotate it
- Delete the commit
- Make the repository private
= Clones and caches may have it. Rotation makes the leaked value useless; cleaning up comes afterwards.

## Git
? Why does a rebase create new commit IDs even if the changes are equal?
= The ID is a hash that includes the parent. Another parent gives another ID.
? You ran `git reset --hard HEAD~3` by mistake. How do you get the commits back?
= Find the old position with `git reflog`, then reset to it, for example `HEAD@{1}`. Work that was never committed or staged is not recoverable this way.
? How do you undo a commit on a shared branch?
+ `git revert`
- `git reset --hard` and force push
= Revert adds a commit and does not rewrite history that others have.

## In depth: a 35-minute pipeline, measured and repaired
? You make a step twice as fast and the pipeline takes just as long. Why?
= The step is not on the critical path, the longest chain of steps that wait for each other.

## In depth: does the canary see enough?
? A canary sees 500 checkouts an hour with 0.5% normal failures. Failures double. Do you notice within an hour?
+ Hardly: 2.5 against 5 can be chance
- Yes, twice as many is always clear
= Run longer, send more traffic, or use a faster signal. Compare with a fresh instance of the old version.

## In depth: a database change without downtime
? Which pipeline test catches most rolling-update database mistakes?
= Run the old version's tests against the new schema.

## Under fire: follow-ups with spoken answers
? Roll back or fix forward?
= Roll back by default: it is a known state and quick. Fix forward only if going back is impossible or worse, for example after incompatible data was written.
? How do you know that test selection is safe?
= Run everything on main and count failures that selection skipped. Without the miss rate it is only hope.

## Questions with model answers
? The main build is red and 50 people are blocked. What do you do?
= Announce it with one owner, find the first bad commit, revert if the cause is not clear within minutes, investigate afterwards, and ask why the pull request checks missed it.
