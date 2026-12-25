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

**Rules.** Build once, then move the same artifact through the environments. A red main branch is fixed before new work.

### Going further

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

**Rules.** A **gate** is a check that can stop the change. Only gate on checks people trust.

### Going further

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

## GitHub Actions example

**What it is.** GitHub's built-in runner for pipelines, described in YAML files under `.github/workflows/`.

**How it works.** An **event** (a pull request) starts a **workflow**. It contains **jobs**, each on a fresh machine called a runner. A job contains **steps** that run in order. Jobs run in parallel unless one `needs` another.

**Rules.** Nothing survives between jobs unless you upload it or cache it.

### Going further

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

## Caching

**What it is.** Keeping the result of slow work to reuse it next time.

**How it works.** A **key** is built from whatever decides the result, for example a hash of the lock file. Same key: restore. New key: build again and save.

**Rules.** A key that misses an input gives you old results that look fresh. A cache must be safe to delete.

### Going further

Key the cache by what defines the content: OS plus the lock file hash. Cache downloads and build outputs. A wrong key gives stale results, which is worse than slow. Artifacts are different: they are *outputs you keep*; a cache is only a speed-up.

## Test selection

**What it is.** Running only the tests that a change can affect.

**How it works.** A map from changed files to tests, built from dependencies or coverage history.

**Rules.** Selection is a bet. Run everything on a schedule or before release, and measure what selection missed.

### Going further

| Change | First tests to run | Why |
|---|---|---|
| One checkout helper | Its tests and the journeys that call it | The changed behavior has known consumers |
| A shared login fixture | A broader smoke suite across teams | It changes setup for many suites |
| Ownership or dependency is uncertain | A broad suite plus investigation | The selection rule has incomplete evidence |

**Test selection** runs a subset based on the change. The difficult case is a test the rule skips even though that test would catch a real regression. Compare a sample of selected runs with full runs on the same revisions. For any missed regression, trace which dependency the rule failed to see. Measure time saved alongside misses.

Use the dependency graph (Nx, Turborepo, Bazel) to run what a change can affect. Risk: hidden dependencies such as configuration. Safety net: run everything on main and record what selection missed.

**Merge queue:** two pull requests can each be green and break together. A queue tests each change on top of those ahead of it before merging.

## Release strategies

**What it is.** Ways to put a new version in front of users while limiting damage.

| Strategy | How it works | Cost |
|---|---|---|
| Rolling | replace servers a few at a time | two versions run together |
| Blue-green | switch all traffic to a second full copy | double capacity |
| Canary | send a small share first, compare, then grow | needs good measurements |
| Feature flag | ship code off, turn it on later | flags must be removed |

**Rules.** Know how to go back before you go forward. Old and new code must both work with the database.

### Going further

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

## DORA measures

**What it is.** A widely used set of measures of how well a team delivers.

**How it works.** The four classic ones: how often you deploy, how long a change takes to reach production, how often a change causes a failure, and how long recovery takes.

**Rules.** Use them to find bottlenecks in a team's system, not to rank people.

### Going further

Deployment frequency, lead time for changes, change failure rate, time to restore service. Two for speed, two for stability. Good teams improve both. Use them for a system, never to compare people.

## Pipeline security

**What it is.** A pipeline can read secrets and deploy to production, so it is a target.

**How it works.** Give each job the least rights it needs, use short-lived credentials, pin third-party actions, and do not give secrets to code from untrusted forks.

### Going further

- Prefer short-lived cloud credentials through **OIDC** over stored keys.
- Never expose secrets to pull requests from forks. `pull_request_target` runs with repository privileges, so do not run untrusted code there.
- Least-privilege tokens, protected branches, required reviews.
- Scan for secrets, vulnerable dependencies and image problems. Create an SBOM (list of components) and sign artifacts.
- If a secret leaks: **rotate first**, then clean history, then check for use.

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

**Rules.** Do not rewrite history that others already use. `git revert` undoes safely by adding a commit. `git bisect` finds the commit that broke something by halving.

### Going further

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
