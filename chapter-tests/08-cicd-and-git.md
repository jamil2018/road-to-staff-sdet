## Terms
? Every good build could go live at any moment, but a person must approve it. What is this?
+ Continuous delivery
- Continuous deployment
- Continuous integration only
- A release train
= With continuous deployment nobody presses the button. Delivery is not less mature if the button could be pressed at any time.
? The new checkout is on all servers, but only employees see it. Which statement is right?
+ It is deployed, but not released
- It is released, but not deployed
- It is a canary at 0%
- It is a blue-green deployment
= A feature flag separates the two, so it can be undone in seconds without a new deploy.

## Pipeline shape
? Staging was green, production fails with the "same" version. Each environment builds from source. What do you suspect?
+ Production got a different artifact from the one that was tested
- Production runs the tests in another order than staging
- The staging tests were cached from the day before
- The build in production was faster than in staging
= Build once and promote the same artifact, with configuration outside of it.
? A dependency scan blocks merges with warnings that nobody has acted on for months. What is the best change?
+ Stop blocking until it has an owner and rules that someone acts on
- Keep blocking, because a security check must never be weakened
- Let everyone override it with a comment in the pull request
- Run it twice, to be sure that the warnings are real
= Every gate needs an owner and a reason. A gate that is ignored teaches people to go around gates.

## GitHub Actions example
? Traces are missing exactly for the runs that failed. Which line is probably absent?
+ `if: ${{ !cancelled() }}` on the upload step
- `fail-fast: false` in the strategy of the matrix
- `timeout-minutes: 20` in the job
- `contents: read` in the permissions
= Steps after a failed step are skipped by default, and that is when the evidence is needed.

## Caching
? The cache key contains the commit hash. What is the effect?
+ It hardly ever matches, so all is installed again
- It delivers old dependencies after each update
- It is shared between branches by mistake
- It is deleted after each successful build
= Use what defines the content: the operating system and the hash of the lock file.

## Test selection
? Pull requests A and B are each green. After both merges, main does not compile. What prevents this?
+ A merge queue that tests B on top of A
- A second reviewer for each pull request
- A nightly run of the full test suite
- Squashing each pull request into one commit
= Each was tested against the old main. The nightly run notices it later, but does not prevent it.

## Release strategies
? You want to know how a new search engine behaves under real load, without users seeing its answers. What do you use?
+ Shadow traffic
- A canary with 5%
- Blue-green
- A rolling update
= Copy the traffic, discard the answers, and block side effects such as emails or writes.
? A release changed the data format, and the old version cannot read the new rows. What does this mean?
+ Rolling back the code alone is no longer safe
- A blue-green switch would solve the problem at once
- The feature flag can simply be turned off
- The canary was too small to find the problem
= Blue and green share the database. Expand and contract keeps each step compatible with the version before.

## Pipeline security
? An API key was pushed to a public repository 10 minutes ago. First step?
+ Rotate the key
- Rewrite the history and force push
- Make the repository private
- Check the logs for signs of abuse
= Only rotation makes the leaked value useless. The others are later steps, and the key stays valid during them.
? A pull request from a fork runs your workflow through `pull_request_target`. What is the danger?
+ Untrusted code can run with your repository's privileges
- The workflow uses the fork's older version of the tests
- The fork's owner has to pay for the runner minutes
- The result is not shown in the pull request
= It runs with the privileges of the base repository, so never check out and execute the fork's code there.

## Git
? You reset three commits away with `git reset --hard`, and they were never pushed. How do you get them back?
+ `git reflog`, then reset to the earlier position
- `git revert HEAD~3`, then commit the result
- `git pull`, which downloads them again
- They are gone, because `--hard` deletes commits
= The commits still exist for a while, only no branch points to them. Changes that were never committed are a different matter.
? A bad commit is on the shared main branch. How do you undo it?
+ `git revert`, which adds a new commit
- `git reset --hard`, followed by a force push
- `git rebase -i`, removing the commit
- `git commit --amend` with the old content
= The other three rewrite history that others already have.

## In depth: a 35-minute pipeline, measured and repaired
? Unit tests take 4 minutes and run in parallel to a 9-minute build. You make them twice as fast. What does the pipeline gain?
+ Nothing
- 2 minutes
- 4 minutes
- About 1 minute
= They are not on the critical path. Shorten the build instead.

## In depth: does the canary see enough?
? The canary has a slightly higher latency than the old fleet right after its start. What do you do before you roll back?
+ Compare it with a freshly started instance of the old version
- Raise the canary's share to 50%, so that you get more data
- Ignore latency and look only at the errors
- Restart the canary until the values are equal
= A new process has cold caches. Compare like with like, then decide.

## Under fire: follow-ups with spoken answers
? "How do you know your test selection is safe?" Which answer convinces?
+ "The full suite runs on main, and I count what selection missed"
- "The dependency graph is built by a tool that many companies use"
- "No customer has complained since we introduced it"
- "We always select more tests than the tool suggests"
= A measured miss rate is evidence. The graph does not see hidden dependencies such as configuration.
