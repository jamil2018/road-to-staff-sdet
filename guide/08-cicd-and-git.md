# 8. CI/CD and Git

**After this chapter you can:** design a pipeline, explain release strategies, secure the build, and debug Git trouble.

```mermaid
mindmap
  root((CI/CD))
    Pipeline
      Fail fast
      Build once
    Release
      Canary
      Flags
      Rollback
    Security
      OIDC
      Least privilege
    Git
      Bisect
      Revert
```

> [!TIP]
> **Remember:** Build once. Promote the same thing. Be ready to go back.

## How to study this chapter

First what a pipeline is, then how to make it fast and safe, then how to release, then Git underneath it all.

```mermaid
flowchart LR
  A["Terms"]:::sys --> B["Pipeline"]:::key --> C["Speed: cache, select"]:::sys --> D["Release safely"]:::key --> E["Secure it"]:::sys --> F["Git"]:::sys
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with one change moving toward customers

| Stage | Input | Result |
|---|---|---|
| Build | Source at a known Git commit | Versioned build artifact |
| Check | That artifact and an isolated test environment | Evidence that the change can proceed |
| Deploy | The checked artifact | The new version runs in an environment |
| Release | The deployed version | Selected users get the behavior |

An **artifact** is output from a build, such as a container image. A **pipeline** automates the steps. **Continuous integration** means frequently integrating small changes and automatically checking them. **Continuous delivery** keeps checked changes ready to deploy. **Continuous deployment** automatically deploys changes that pass the required checks.

Imagine that the browser suite passed on a test environment built from commit A, but production deployed a separately built image. Compare the image digests, which identify their contents. Promoting the same artifact gives you a direct link between what passed and what shipped.

## Terms

**What it is.** **CI** (continuous integration) means every change is merged often and checked automatically. **Continuous delivery** means every checked build *can* be released. **Continuous deployment** means it *is* released without a person clicking.

**How it works.** A change is pushed, a machine builds it, runs checks and produces an **artifact** (the thing you deploy).

### Picture it

A bakery that bakes small batches all day finds a bad bag of flour within an hour. One that bakes once a month finds it after a month of bread.

### A worked example

One change on its way: push → build → tests → artifact `shop:4f2a` → deployed to staging → the *same* `shop:4f2a` deployed to production. With delivery a person presses the last button. With deployment nobody does.

### Step by step

1. A developer pushes a small change.
2. CI builds and checks it.
3. The result is stored as an artifact.
4. Delivery makes it ready to release; deployment releases it.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Integrate often | Small changes conflict and break less |
| 2 | Build once, deploy many | What you tested is what you ship |
| 3 | Fix a red main first | Others build on it |

### In detail

- **Continuous integration:** everyone merges small changes often; each one is built and tested.
- **Continuous delivery:** every good build *could* be released at the push of a button.
- **Continuous deployment:** every good build *is* released automatically.

### The terms, one level deeper

**Continuous integration is a habit, not a server.** A team with Jenkins and branches that live for three weeks does not do CI. The point is to find conflicts while they are small. Two people change the same function: after one day, the merge takes five minutes; after three weeks, both have built on top of their version.

**Delivery and deployment.** In both, every good build is ready. The difference is who presses the button: a person (delivery) or nobody (deployment). Regulated companies often choose delivery, because someone must approve. That is not less mature, if the button could be pressed at any time.

**Deploy and release are different.** *Deploy:* the new code runs on the servers. *Release:* users get the behavior. A feature flag separates them, so you can deploy on Monday, release to 1% on Tuesday, and undo in seconds without a new deploy.

**Words you must use precisely:**

| Term | Meaning | Example |
|---|---|---|
| Artifact | The built result that is stored and deployed | A container image `shop:4f2a9c` |
| Runner or agent | The machine that executes a job | An Ubuntu VM |
| Job, step | Jobs may run in parallel on separate machines; steps run in order on one | Job "unit", step "npm ci" |
| Gate | A check that can stop the flow | "No critical vulnerabilities" |
| Environment | A place where the app runs, with its own configuration | staging |

**Why jobs do not share files:** each starts on a clean machine. To pass a build on, upload it as an artifact. "It works in the build job, but the test job can't find `dist/`" is a typical beginner question.

### Common mistakes

- Using delivery and deployment as the same word.
- Calling a nightly build continuous integration.

### Say it in an interview

"CI is about merging and verifying often; delivery keeps the result releasable; continuous deployment releases it automatically."

## Pipeline shape

**What it is.** A pipeline is an ordered list of automatic steps between a commit and users.

**How it works.** Cheap and fast checks go first, slow and broad ones later, so most mistakes are reported within minutes.

```mermaid
flowchart LR
  L["Lint, types<br/>seconds"]:::good --> U["Unit<br/>minutes"]:::good --> I["Integration"]:::sys --> E["End to end"]:::sys --> D["Deploy"]:::key
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

### Step by step

1. Order stages by speed and likelihood of failure.
2. Run independent jobs in parallel.
3. Gate on reliable checks.
4. Deploy to a test environment.
5. Verify after release.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Fast feedback first | Fail in minutes, not hours |
| 2 | A flaky gate teaches people to ignore gates | Repair or remove it |
| 3 | Every stage needs an owner | Or nobody repairs it |

### In detail

```mermaid
flowchart TD
  subgraph PR["Pull request: under 10 min"]
    L["Lint, types, secrets"]:::sys --> B["Build once"]:::key
    U["Unit, component"]:::sys --> B
    B --> I["Integration, contract"]:::sys --> E["Affected E2E"]:::sys
  end
  subgraph MAIN["After merge"]
    F["Full suite"]:::sys --> S["Staging + smoke"]:::sys --> C["Canary 5%"]:::key --> P["100%"]:::good
    C -->|"metrics bad"| R["Roll back"]:::bad
  end
  E --> F
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Principles:

1. **Fail fast:** cheap checks first, parallel where possible.
2. **Build once, promote the same artifact.** Rebuilding per environment means that you tested something else.
3. **Configuration outside the artifact.**
4. **Reproducible:** lock files, pinned versions, containers.
5. **Pipeline as code**, reviewed like code.
6. **Every gate needs an owner and a reason.** A check nobody acts on should not block.

### Common mistakes

- Slow checks first.
- Rebuilding the artifact for each environment.

### Say it in an interview

"I design for the developer's waiting time: cheap checks first, parallel where possible, and only trusted checks block."

## GitHub Actions example

**What it is.** GitHub's built-in runner for pipelines, described in YAML files under `.github/workflows/`.

**How it works.** An **event** (a pull request) starts a **workflow**. It contains **jobs**, each on a fresh machine called a runner. A job contains **steps** that run in order. Jobs run in parallel unless one `needs` another.

### Step by step

1. An event triggers the workflow.
2. Each job gets a runner.
3. Steps check out, install, test.
4. Artifacts and reports are uploaded, also on failure.
5. Required checks decide whether the pull request can merge.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Jobs do not share a disk | Pass artifacts explicitly |
| 2 | Set timeouts | A hung job costs money |
| 3 | Upload evidence with `if: always()` | Failed runs matter most |

### In detail

```yaml
name: e2e
on:
  pull_request:
  push: { branches: [main] }
permissions:
  contents: read
concurrency:
  group: e2e-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --shard=${{ matrix.shard }}/4 --reporter=blob
      - uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with: { name: blob-${{ matrix.shard }}, path: blob-report }
  report:
    needs: test
    if: ${{ !cancelled() }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - uses: actions/download-artifact@v4
        with: { path: blobs, pattern: blob-*, merge-multiple: true }
      - run: npx playwright merge-reports --reporter=html ./blobs
      - uses: actions/upload-artifact@v4
        with: { name: html-report, path: playwright-report }
```

Explain each choice: `fail-fast: false` shows all failures. `concurrency` cancels outdated runs. `!cancelled()` uploads evidence after a failure. `permissions` limits the token. `timeout-minutes` stops hung jobs. Action versions change, so check the current ones; for third-party actions pin the full commit hash.

Other systems use the same ideas: GitLab has stages, `needs` and `rules`; Jenkins has a `Jenkinsfile`, agents and shared libraries, and more maintenance.

### Common mistakes

- No `if: always()` on the report upload.
- Secrets printed or given to jobs that do not need them.

### Say it in an interview

"I keep workflows small, use a matrix for shards, cache dependencies and always keep traces from failures."

## Caching

**What it is.** Keeping the result of slow work to reuse it next time.

**How it works.** A **key** is built from whatever decides the result, for example a hash of the lock file. Same key: restore. New key: build again and save.

### A worked example

```yaml
- uses: actions/cache@v4
  with:
    path: ~/.npm
    key: npm-${{ runner.os }}-${{ hashFiles('package-lock.json') }}
```

| You change | Key | Result |
|---|---|---|
| a source file | same | restore packages, save minutes |
| `package-lock.json` | new | install again, save a new cache |
| nothing, but the operating system | new | no mixing of Linux and Windows files |

### Step by step

1. Compute the key from inputs.
2. Look for a match.
3. Restore or build.
4. Save on success.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | All inputs belong in the key | Stale output otherwise |
| 2 | A cache is optional | The build must work without it |
| 3 | Untrusted jobs must not write shared caches | Cache poisoning |

### In detail

Key the cache by what defines the content: OS plus the lock file hash. Cache downloads and build outputs. A wrong key gives stale results, which is worse than slow. Artifacts are different: they are *outputs you keep*; a cache is only a speed-up.

### Common mistakes

- A key that never changes, so stale files stay.
- Depending on the cache being there.

### Say it in an interview

"A cache is safe when the key covers every input and losing it only costs time."

## Test selection

**What it is.** Running only the tests that a change can affect.

**How it works.** A map from changed files to tests, built from dependencies or coverage history.

### A worked example

| Changed file | Tests run | Why |
|---|---|---|
| `cart/discount.ts` | cart tests and checkout journey | they import it |
| `README.md` | none | no code |
| `package-lock.json` | everything | anything may change |

The risk is a dependency the map does not know, such as a setting read at run time. That is why the full suite still runs on a schedule.

### Step by step

1. Map tests to the code they depend on.
2. Find changed files.
3. Run the affected tests and a fixed core set.
4. Run everything regularly.
5. Track escapes and improve the map.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Selection trades certainty for speed | Say what you accept |
| 2 | Config and data changes are hard to map | Run all for them |

### In detail

| Change | First tests to run | Why |
|---|---|---|
| One checkout helper | Its tests and the journeys that call it | The changed behavior has known consumers |
| A shared login fixture | A broader smoke suite across teams | It changes setup for many suites |
| Ownership or dependency is uncertain | A broad suite plus investigation | The selection rule has incomplete evidence |

**Test selection** runs a subset based on the change. The difficult case is a test the rule skips even though that test would catch a real regression. Compare a sample of selected runs with full runs on the same revisions. For any missed regression, trace which dependency the rule failed to see. Measure time saved alongside misses.

Use the dependency graph (Nx, Turborepo, Bazel) to run what a change can affect. Risk: hidden dependencies such as configuration. Safety net: run everything on main and record what selection missed.

**Merge queue:** two pull requests can each be green and break together. A queue tests each change on top of those ahead of it before merging.

### Common mistakes

- Selecting tests with no full run anywhere.
- A dependency map nobody verifies.

### Say it in an interview

"I select by dependency on pull requests and run the full suite on main, and I measure misses."

## Release strategies

**What it is.** Ways to put a new version in front of users while limiting damage.

| Strategy | How it works | Cost |
|---|---|---|
| Rolling | replace servers a few at a time | two versions run together |
| Blue-green | switch all traffic to a second full copy | double capacity |
| Canary | send a small share first, compare, then grow | needs good measurements |
| Feature flag | ship code off, turn it on later | flags must be removed |

### Step by step

1. Deploy the new version next to the old.
2. Send it limited traffic or enable a flag.
3. Compare errors, latency and business measures.
4. Increase, or roll back.
5. Clean up the old version and flag.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Decide abort limits before starting | Not during the stress |
| 2 | Separate deploy from release | Flags turn code on without shipping |
| 3 | Data changes are harder to undo | Keep them backward compatible |

### In detail

```mermaid
flowchart TD
  Q{"What do you need?"}:::key
  Q -->|"instant switch back"| B["Blue-green"]:::good
  Q -->|"limit harm, compare metrics"| C["Canary"]:::good
  Q -->|"release by user group"| F["Feature flag"]:::good
  Q -->|"real load, no user effect"| S["Shadow traffic"]:::good
  Q -->|"simple default"| R["Rolling"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| Strategy | How | Good | Cost |
|---|---|---|---|
| Rolling | Replace instances gradually | Simple | Two versions together |
| Blue-green | Two environments, switch traffic | Quick switch back | Double capacity, shared database |
| Canary | Small share first, compare metrics | Limits harm | Needs good metrics and enough traffic |
| Feature flag | Ship dark, turn on per group | Separates deploy from release | Old flags add complexity |
| Shadow | Copy traffic, discard answers | Real load, no user effect | Must block side effects |

Rolling back code is easy; rolling back data is not. Make database changes compatible with the previous version (expand and contract).

Test flags in the states that will exist in production: on, off and the default when the flag service fails. Do not try all combinations. Give each flag an owner and an end date.

### Common mistakes

- A rollback that was never tried.
- A canary with no measure that decides.

### Say it in an interview

"I choose by blast radius and how fast we can detect a problem and go back."

## DORA measures

**What it is.** A widely used set of measures of how well a team delivers.

**How it works.** The four classic ones: how often you deploy, how long a change takes to reach production, how often a change causes a failure, and how long recovery takes.

### A worked example

A team deploys once a month and one release in three breaks. Looking closer, a change waits 9 days for manual regression. The measures point at the wait. Automating the critical checks allows weekly releases, each smaller, so fewer of them break. You then compare the same four numbers three months later.

### Step by step

1. Collect from the delivery system, not by hand.
2. Look at speed and stability together.
3. Find the slowest step.
4. Change one thing and compare.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Never a target for individuals | It will be gamed |
| 2 | Speed without stability is not success | Read them as a set |

### In detail

Deployment frequency, lead time for changes, change failure rate, time to restore service. Two for speed, two for stability. Good teams improve both. Use them for a system, never to compare people.

### Common mistakes

- Ranking people by them.
- Improving speed while ignoring failures.

### Say it in an interview

"They tell me where flow is stuck; they do not tell me who is good."

## Pipeline security

**What it is.** A pipeline can read secrets and deploy to production, so it is a target.

**How it works.** Give each job the least rights it needs, use short-lived credentials, pin third-party actions, and do not give secrets to code from untrusted forks.

### Picture it

The pipeline is a robot holding the keys to production, and it follows whatever instructions are in the repository.

### A worked example

```yaml
permissions:
  contents: read        # nothing else by default
  id-token: write       # ask the cloud for a short-lived role
```

With this, a malicious test script cannot push code, and there is no stored cloud key to steal.

### Step by step

1. List what the pipeline can access.
2. Reduce permissions per job.
3. Use short-lived identity instead of stored keys.
4. Pin and scan dependencies and actions.
5. Require review for workflow changes.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Code from a fork is untrusted | No secrets for it |
| 2 | Logs are readable | Mask and avoid printing secrets |
| 3 | A compromised action runs with your rights | Pin to a commit |

### In detail

- Prefer short-lived cloud credentials through **OIDC** over stored keys.
- Never expose secrets to pull requests from forks. `pull_request_target` runs with repository privileges, so do not run untrusted code there.
- Least-privilege tokens, protected branches, required reviews.
- Scan for secrets, vulnerable dependencies and image problems. Create an SBOM (list of components) and sign artifacts.
- If a secret leaks: **rotate first**, then clean history, then check for use.

### Common mistakes

- Running code from forks with secrets.
- Actions pinned to a moving tag.

### Say it in an interview

"The pipeline is production access, so I treat changes to it like production changes."

## Git

**What it is.** A tool that stores snapshots of your project. A **commit** is a snapshot with a pointer to its parent. A **branch** is only a movable label on a commit.

```mermaid
gitGraph
  commit
  branch feature
  commit
  checkout main
  commit
  merge feature
```

**How it works.** **Merge** joins two lines and keeps history. **Rebase** replays your commits on a new base and makes new commits.

### Step by step

1. Edit files.
2. Stage what belongs together.
3. Commit with a reason.
4. Fetch and integrate others' work.
5. Push and open a pull request.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Commits are snapshots with parents | History is a graph |
| 2 | Branches are cheap pointers | Keep them short-lived |
| 3 | Force push can destroy others' work | Only on your own branch |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| Fixing a shared mistake with reset | Use `git revert` |

### In detail

```mermaid
gitGraph
  commit id: "v1.4 good"
  commit id: "A"
  branch feature
  commit id: "B"
  commit id: "C"
  checkout main
  commit id: "D"
  merge feature id: "merge keeps both"
  commit id: "revert adds a commit"
```

- A **commit** is a snapshot with a parent. A **branch** is a movable pointer. **HEAD** is where you are.
- **Merge** keeps both histories. **Rebase** rewrites commits onto a new base; do not rebase shared branches.
- `reset --soft` keeps changes staged, `--mixed` (default) unstages them, `--hard` discards them.
- `revert` adds a commit that undoes another: safe for shared branches.
- `reflog` finds "lost" commits. `cherry-pick` copies one commit.
- `push --force-with-lease` refuses to overwrite work you have not seen.

```bash
git bisect start
git bisect bad HEAD
git bisect good v1.4.0
git bisect run npm test -- checkout   # exit 0 is good, 1-127 except 125 is bad
git bisect reset
```

**Trunk-based:** short branches, flags, frequent merges. Suits CI. **GitFlow:** long branches, scheduled releases. Suits versioned or installed products.

### Git, one level deeper

**What is really stored?** Each commit points to a full snapshot of the files and to its parent. Unchanged files are shared, so this is cheap. The commit ID is a hash of content, author, time, message *and parent*. That is why rebase creates **new** commits: another parent means another ID, even with the same changes.

**Why is rebasing a shared branch harmful?** Your colleague has commits A-B. You rewrite them to A'-B' and force-push. Their next pull sees two different histories with the same changes, and they get conflicts with their own work, or bring the old commits back.

**Merge, squash, rebase for pull requests:**

| | History on main | Good for | Cost |
|---|---|---|---|
| Merge commit | All commits plus a joining one | Keeping the full story | Noisy |
| Squash | One commit per pull request | Easy revert and bisect | Details are lost, bad for huge pull requests |
| Rebase | Each commit, in a line | Clean individual commits | Every commit should build |

**Reverting a merge has a trap.** After you revert a merged branch and later merge the repaired branch again, Git thinks the old commits are already included, and brings only the new ones. You must first revert the revert.

**A lost commit, recovered:** you ran `git reset --hard HEAD~3` by mistake. `git reflog` lists where HEAD was. Then `git reset --hard HEAD@{1}`. Work that was never committed or staged cannot be recovered this way.

### Say it in an interview

"I use short branches, small commits, revert for shared history and bisect to locate a regression."

## In depth: a 35-minute pipeline, measured and repaired

| Two jobs start together | Duration |
|---|---|
| Build | 5 min |
| Unit checks | 4 min |
| Time until both finish | 5 min |

The **critical path** is the longest chain of dependent work between the start and finish, including queue waits when they delay a required job. Saving a minute from the unit job above does not shorten the combined wait. Measure the run's timestamps, shorten or move work on the longest chain, then recompute it. Another chain can become the slowest after a fix.

| Step | Now | Finding | After |
|---|---|---|---|
| Wait for a runner | 6 min | Too few at 10 a.m. | 1 min, autoscaling |
| `npm ci` × 5 jobs | 3 min each | The cache key contained the commit hash, so it never matched | 40 s |
| Build | 5 min | Built again in 3 jobs | 5 min, once |
| Unit tests | 4 min | Ran after the build without needing it | Parallel to the build |
| E2E | 17 min | One shard took 17, the others 6 | 7 min, balanced by duration |

Only the **critical path** counts: the longest chain of steps that wait for each other. Before: 6 + 3 + 5 + 4 + 17 = 35. After: 1 + 0.7 + 5 + 7 ≈ 14 minutes. Making the unit tests twice as fast would now change *nothing*, because they are no longer on this path. Saying "critical path" and showing the sum is a strong answer.

## In depth: does the canary see enough?

| Checkouts served by the canary | Expected failures at 0.5% | Expected failures at 1% |
|---|---|---|
| 100 | 0.5 | 1 |
| 500 | 2.5 | 5 |
| 5,000 | 25 | 50 |

A **canary** is a new version serving a small group. The counts in the table are averages across repetitions, so 2.5 means some samples have two, some three, and some more or less. Decide what size regression matters before selecting traffic and time. At small sample sizes, quiet metrics give weak evidence. Compare with a concurrent group on the old version under similar traffic.

You send 5% of the traffic to the new version. The site has 10,000 checkouts per hour, with 0.5% normal failures.

- The canary gets 500 checkouts per hour, so about 2.5 failures are normal.
- The new version *doubles* the failure rate: 5 failures. Between 2 and 5 failures, chance alone can explain the difference. After an hour you know almost nothing.

What to do: run it longer, give it more traffic, or use a measure that moves faster, such as latency or exceptions per request. Also compare the canary with **a fresh instance of the old version**, not with the whole old fleet, because a new process has cold caches and looks slower for that reason alone.

This is why "we use canaries" is not an answer. "At our traffic, a 10-minute canary detects crashes but not a small rise in failures" is one.

## In depth: a database change without downtime

| Compatibility check | What must still work |
|---|---|
| Old app after the new column appears | Read and update records through `name` |
| New app before migration finishes | Handle records where only the old field is populated |
| Switching reads to the new field | Data written or edited during migration is present |
| Rolling back app code | An old app can still read required data during the rollback window |

A **backfill** populates a new field for existing records. A **dual write** keeps two representations up to date during the transition. A late copy can overwrite a newer edit if it blindly writes the old value. Exercise a concurrent update during migration and check the latest value after switching readers. Decide when old writes and reads can safely end.

Rename `name` to `full_name` while old and new versions run together:

```mermaid
flowchart TD
  A["1. Add full_name, allow NULL"]:::good --> B["2. Code writes both, reads name"]:::sys --> C["3. Copy old rows in small batches"]:::sys --> D["4. Code reads full_name"]:::key --> E["5. Stop writing name"]:::key --> F["6. Later: drop name"]:::bad
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Each step is its own deploy, and after each one you can go back *one* step safely. A direct rename breaks every running old instance at that moment. **The pipeline test:** run the *old* version's tests against the *new* schema. Few teams do this, and it catches exactly this mistake.

## Under fire: follow-ups with spoken answers

**"You say build once. But our frontend needs the API URL at build time."**
"Then the configuration is baked into the artifact, and you're forced to rebuild for each environment. I'd load it at start instead: a small `config.json` served beside the app, or values put into the HTML by the server. Then the files that I tested are byte for byte the files in production."

**"All checks were green and production broke. Is your pipeline bad?"**
"Not automatically. No pipeline catches everything. I'd ask three things: could a check have caught it at a reasonable cost, how fast did we notice, and how fast did we recover? If it was caught by the canary after four minutes with 1% of users, the system worked. If customers told us after two hours, detection is the bigger gap, and that comes before another test."

**"Why not run all tests on every commit?"**
"If it takes five minutes, do it. When it takes an hour, people stop waiting: they batch their changes or switch tasks, and both make problems harder to find. So I run what the change can affect before merge, and everything after. The price is that main can break sometimes, so I need fast detection and an easy revert."

**"How do you know that your test selection is safe?"**
"I measure it. The full suite runs on main anyway. Each time it finds a failure that selection skipped, I count that as a miss and look for the hidden dependency. If the miss rate is around 1% or less and we revert quickly, the saved time is worth it. Without the measurement, it's just hope."

**"A secret was committed and pushed. You deleted the commit. Done?"**
"No. I have to assume that it's known. Clones, forks and caches still have it. First I rotate it, because that makes the leaked value useless. Then I check the logs for use, clean the history, and add a scan before commit. If I start with the history, the secret stays valid all that time."

**"Roll back or fix forward?"**
"Roll back by default, because it's a known state and takes minutes. A hurried fix is new, barely tested code during an incident. I fix forward when going back is impossible or worse, for example when new data has been written that the old version can't read. This is why I want migrations to be compatible in both directions."

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| Describe your pipeline | "Lint, test, build, deploy" | "Eight minutes to a trusted answer on a pull request, and two minutes to undo a release. Here is how." |
| Which tests block? | "All of them" | "Those that are fast, stable, and that someone acts on. The rest reports." |
| Merge conflicts? | "I resolve them carefully" | "Many conflicts mean that branches live too long. I'd fix that." |

## Questions with model answers

**Design a pipeline from scratch for a new product.** Ask about team size, risk, deploy target and compliance. Start small: lint, unit tests, build, deploy to staging, smoke, production behind approval. Add contract tests, canary and automatic promotion as confidence grows. Set a 10-minute pull request goal and measure it.

**The main build is red and 50 people are blocked.** Announce it and name one owner. Find the first bad commit. If the cause is not clear within minutes, revert, then investigate without pressure. Afterwards ask why the pull request checks missed it.

**Builds went from 10 to 35 minutes over a year. What do you do?** Break the time down per step over time. Attack the biggest: cache misses, new serial steps, unbalanced shards, runner size, tests at the wrong layer. Then add a duration budget with an alert, so it does not return.

**Should E2E tests block a merge?** A small, reliable critical set should. The rest runs after merge and blocks *deployment* or alerts. A blocking test must earn it with low flakiness and speed.

## Check yourself

1. Why build once and promote?
2. Two green pull requests break main. How, and what prevents it?
3. When is a canary not useful?
