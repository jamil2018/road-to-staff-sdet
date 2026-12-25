# 9. Linux, networking, Docker and Kubernetes

**After this chapter you can:** debug a machine, explain what happens when you open a URL, write a good Dockerfile and reason about a failing pod.

```mermaid
mindmap
  root((Platform))
    Linux
      Processes
      Exit codes
    Network
      DNS
      TCP
      TLS
    Docker
      Layers
      Volumes
    Kubernetes
      Pods
      Probes
      Limits
```

> [!TIP]
> **Remember:** Readiness controls traffic. Liveness restarts.

## How to study this chapter

First the operating system, then how two machines talk, then containers, then running many of them.

```mermaid
flowchart LR
  A["Linux"]:::sys --> B["Network"]:::key --> C["Containers"]:::key --> D["Kubernetes"]:::sys --> E["Environments as code"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with a runner that cannot reach the app

| Check from the runner | What success tells you | What to inspect on failure |
|---|---|---|
| Resolve the app hostname | You got a network address | DNS configuration |
| Open a connection to the app port | Something accepts the connection | Routing, firewall, listener, container port |
| Complete TLS for HTTPS | You established a secured connection | Hostname, certificate, trust setup |
| Send the HTTP request | The app or proxy replied | Authentication, handler, application logs |

A **process** is a running program. A **container image** packages the program and its files. A **container** runs processes from that image in isolation. A **port** is a numbered connection point. **DNS** maps a hostname to records such as IP addresses.

A 401 response means something replied in HTTP. A connection timeout leaves the path uncertain. When explaining an outage, name the earliest step you can show failed. A connection from your laptop establishes a different path from the runner’s connection.

## Linux essentials

**What it is.** Linux runs most servers and CI runners. It manages **processes** (running programs), **files** and **permissions**.

**How it works.** A shell takes a command and starts a process. Every process has an id, a user, input (stdin), two outputs (stdout for results, stderr for errors) and an **exit code**.

```bash
npm test > results.log 2>&1   # send both outputs to a file
echo $?                       # 0 means success, anything else is failure
```

### A worked example

A runner job dies without an error message:

```bash
echo $?            # 137 = 128 + 9: the process was killed
dmesg | tail       # "Out of memory: Killed process ... chrome"
free -h            # how much memory there is
```

The test did not fail. The machine ran out of memory, so fewer workers or a bigger runner is the fix.

### Step by step

1. Find the process.
2. Read its logs and exit code.
3. Check files, permissions and disk space.
4. Check CPU and memory.
5. Check which ports it listens on.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Exit code 137 means killed, often out of memory | Check memory limits |
| 2 | `chmod` sets who may read, write, execute | "Permission denied" starts here |
| 3 | A full disk causes strange errors | `df -h` early |

### In detail

| Need | Command |
|---|---|
| Processes, CPU, memory | `ps aux`, `top`, `free -h` |
| Disk | `df -h`, `du -sh *` |
| Who uses a port | `ss -ltnp` or `lsof -i :3000` |
| Follow logs | `tail -f app.log`, `journalctl -u app -f` |
| Search | `grep -rn "ERROR" logs/` |
| Permissions | `chmod 750 file`, `chown user:group file` |
| Stop a process | `kill PID` (SIGTERM, polite), `kill -9 PID` (SIGKILL, no cleanup) |

Permission digits: read 4, write 2, execute 1. So 750 is owner all, group read and execute, others none.

Count the top 5 paths with errors, where column 9 is the status and 7 the path:

```bash
awk '$9 >= 500 {print $7}' access.log | sort | uniq -c | sort -rn | head -5
```

Exit code 0 is success. **137** means killed by SIGKILL, often out of memory. **143** is SIGTERM. Start CI scripts with `set -euo pipefail`: stop on errors, unset variables and failures inside pipes.

**Process or thread?** Processes have separate memory; threads share it. Playwright workers are processes, so one crash does not affect the others.

### Linux, one level deeper

**What is a process?** A running program with its own memory, an ID (PID), a parent, open files and environment variables. A child gets a *copy* of the parent's environment. That is why `export X=1` in a script does not change your terminal.

**Signals.** SIGTERM asks: finish your work and leave. SIGKILL is not a message to the program: the kernel removes it at once, so no cleanup, no flushed logs, no teardown. Kubernetes and Docker send SIGTERM, wait (30 s and 10 s by default), then send SIGKILL. A test runner that ignores SIGTERM leaves browsers and test data behind.

**Exit codes above 128** mean 128 + signal number. SIGKILL is 9, so 137. SIGTERM is 15, so 143. SIGINT (Ctrl+C) is 2, so 130. You can derive them rather than memorize them.

**A pipeline returns the exit code of its last command.** This is a famous CI bug:

```bash
npm test | tee log.txt      # tests fail, tee succeeds → the build is GREEN
set -o pipefail             # now the failure counts
```

**Streams.** Standard output is 1, errors are 2. `cmd > out.txt 2>&1` sends both to the file. The order matters: `2>&1 > out.txt` leaves errors on the screen, because 2 was pointed at the *old* target of 1.

**File descriptors.** Each open file or connection uses one, and the limit may be 1,024 (`ulimit -n`). "EMFILE: too many open files" after an hour of tests means that something is not being closed.

**Disk full with free space?** `df -h` shows space and `df -i` shows inodes, the number of files. Millions of small screenshots can use up the inodes. And a deleted log file that a process still holds open keeps its space until the process ends.

**"The machine is slow." The first minute:**

| Look at | Command | It tells you |
|---|---|---|
| Load | `uptime` | Compare with the number of cores: load 16 on 4 cores means a queue |
| CPU or waiting? | `top`: `us`, `sy`, `wa` | High `wa`: waiting for disk, not calculating |
| Memory | `free -h`, column *available* | "free" is always low, because Linux uses spare memory as cache |
| Killed? | `dmesg \| grep -i kill` | The kernel's out-of-memory killer |
| Disk | `df -h`, `df -i` | Full |
| Network | `ss -s` | Thousands of connections |

### Common mistakes

- `kill -9` as the first move.
- Reading only the last line of a log.

### Say it in an interview

"On a broken runner I look at the exit code, logs, disk, memory and listening ports before guessing."

## Networking: what happens when you open https://shop.test?

**What it is.** Four things happen before you see a page, and each can fail in its own way.

**How it works.**

```mermaid
sequenceDiagram
  participant B as Browser
  participant D as DNS
  participant S as Server
  B->>D: what is the address of shop.test?
  D-->>B: 203.0.113.10
  B->>S: open a TCP connection, port 443
  B->>S: TLS: prove who you are, agree on keys
  B->>S: GET /
  S-->>B: 200 and the page
```

| Error you see | The step that failed |
|---|---|
| could not resolve host | DNS |
| connection refused | nothing listens on that port |
| connection timed out | a firewall or routing drops the packets |
| certificate error | TLS |
| 502 or 504 | a proxy could not get an answer from the app |

### Picture it

Phoning a company: look up the number (DNS), the line connects (TCP), you confirm who you are talking to and speak privately (TLS), then you ask your question (HTTP).

### Step by step

1. Resolve the name.
2. Connect to the address and port.
3. Agree encryption and check the certificate.
4. Send the request.
5. Read the response.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Each step has its own error | It tells you where to look |
| 2 | Refused is fast, timeout is slow | No listener against dropped packets |
| 3 | Do not disable certificate checks to "fix" it | Trust the right authority instead |

### In detail

```mermaid
sequenceDiagram
  participant B as Browser
  participant D as DNS
  participant L as CDN / load balancer
  participant A as App
  participant S as Database
  B->>D: where is shop.test?
  D-->>B: IP address
  B->>L: TCP handshake, then TLS
  B->>L: GET /
  L->>A: forward
  A->>S: query
  S-->>A: rows
  A-->>B: HTML
  B->>B: parse, load CSS and JS, render
```

1. **DNS** turns the name into an IP address, using caches first.
2. **TCP** connects with a three-way handshake (SYN, SYN-ACK, ACK).
3. **TLS** checks the certificate and agrees on keys.
4. **HTTP** request goes out, often via CDN, load balancer and reverse proxy.
5. The application reads a cache or database and answers.
6. The browser parses HTML, loads CSS and JS, builds the page and runs scripts.

Every step can fail, and every step is a test idea.

- **TCP** is ordered and reliable; **UDP** is neither, but fast. HTTP/3 runs over QUIC on UDP.
- **Connection refused:** host reached, nothing listening. **Timeout:** no answer, often a firewall or wrong address. **DNS error:** name not found.
- **Layer 4** load balancers see connections; **layer 7** ones see HTTP and can route by path.
- **CORS** is a *browser* rule about which sites may read responses. It does not protect an API from other clients. Tools like curl ignore it.

### Networking, one level deeper

**DNS is a chain of caches.** Browser → operating system → resolver → root → `.test` servers → the domain's own server. Each answer has a TTL, the time it may be kept. Change an address while the TTL is one day, and some users go to the old server until tomorrow. So lower the TTL *before* a migration.

**The cost of a connection.** With 50 ms round trip: DNS about 50, TCP 50, TLS 1.3 another 50, and the request itself 50. That is 200 ms before the first byte, and only 50 when the connection is reused. This is why connection reuse matters in load tests: a tool that opens a new connection per request measures handshakes.

**What does TLS prove?** That you are talking to the owner of that name (certificate, signed by a trusted authority), that nobody can read it, and that nobody can change it. It does not prove that the owner is honest. Common failures in test environments: expired certificate, wrong name, self-signed authority not trusted in the container.

**Reading a connection error:**

| Error | What happened | Look at |
|---|---|---|
| `ENOTFOUND` | The name has no address | Spelling, DNS, VPN |
| `ECONNREFUSED` | The machine answered: nothing listens there | Is the service started? Right port? Bound to `127.0.0.1` only? |
| `ETIMEDOUT` | Silence | Firewall, security group, wrong address |
| `ECONNRESET` | An open connection was cut | Service crashed, idle timeout of a proxy |
| 502 | The proxy is fine, the app behind it is not | App logs |

**Refused is fast, timeout is slow.** That alone tells you whether the machine was reached.

**The keep-alive race.** The app closes idle connections after 5 s, and the load balancer keeps them for 60. The balancer sends a request exactly when the app closes: a random 502, perhaps 1 in 10,000. The app's timeout must be *longer* than the balancer's. This is a beautiful example of a rare failure with an exact cause.

**CORS, step by step.** A page on `shop.example` calls `api.example`. For simple requests the browser *sends* the request and then hides the answer if the header `Access-Control-Allow-Origin` is missing. So the server may have done the work. For others (JSON body, special headers, DELETE), it first asks with an OPTIONS *preflight*. Your API tests never see CORS problems, because only browsers apply it.

### Common mistakes

- Reading "refused" and "timeout" as the same thing.
- Turning off certificate checks to make a test pass.

### Say it in an interview

"I walk the layers: `dig` for the name, `curl -v` for connection, TLS and response."

## Docker

**What it is.** A way to ship a program together with everything it needs, so it runs the same everywhere.

**How it works.** A **Dockerfile** is the recipe, an **image** is the built package, a **container** is a running copy of it.

```dockerfile
FROM node:22            # start from a known base
WORKDIR /app
COPY package*.json ./
RUN npm ci              # cached until the lock file changes
COPY . .
CMD ["node", "server.js"]
```

### Step by step

1. Write the Dockerfile.
2. Build an image; unchanged layers are cached.
3. Run a container with ports, variables and volumes.
4. Read its logs.
5. Remove it.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Order instructions from stable to changing | Better cache |
| 2 | One main process per container | Its exit stops the container |
| 3 | Publish ports to reach it from the host | `-p 8080:3000` |
| 4 | Never bake secrets into images | Layers keep them |

### In detail

```mermaid
flowchart TD
  subgraph VM["Virtual machines"]
    v1["App + full OS"]:::key --> h1["Hypervisor"]:::sys
    v2["App + full OS"]:::key --> h1
  end
  subgraph CT["Containers"]
    c1["App + libraries"]:::good --> h2["One shared host kernel"]:::sys
    c2["App + libraries"]:::good --> h2
  end
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

A **container** is an isolated process that shares the host kernel. A **virtual machine** has its own kernel: stronger isolation, slower and larger. An **image** is a read-only stack of layers; a container is a running image with a thin writable layer.

```dockerfile
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]
```

- Dependencies are copied before source, so a code change does not reinstall them (layer cache).
- Multi-stage keeps build tools out of the final image.
- `USER node`: not root.
- The array form of `CMD` lets the app receive SIGTERM.
- Never put secrets in `ARG`, `ENV` or a layer. Deleting later does not remove them from earlier layers.
- Add `.dockerignore`. Pin versions, or digests for full reproducibility.

`CMD` is the default command; `ENTRYPOINT` is the fixed program, and CMD then supplies its default arguments. Data that must survive goes in a **volume**.

**Compose** runs several services together:

```yaml
services:
  db:
    image: postgres:17
    environment: { POSTGRES_PASSWORD: test }
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 2s
      retries: 15
  app:
    build: .
    environment: { DATABASE_URL: "postgres://postgres:test@db:5432/postgres" }
    depends_on:
      db: { condition: service_healthy }
```

Plain `depends_on` waits for *started*, not *ready*. That is a classic source of flaky pipelines. Services reach each other by service name; inside a container, `localhost` is the container itself.

**Browsers in Docker:** use the official Playwright image with the same version as your package. Chromium may crash with small shared memory; use `--ipc=host` or a larger `--shm-size`.

### Common mistakes

- `latest` tags.
- Secrets baked into an image layer.

### Say it in an interview

"An image is an immutable package; a container is an isolated process from it. That gives the same test environment on a laptop and in CI."

## Kubernetes

**What it is.** A system that runs containers on many machines and keeps them in the state you described.

**How it works.** You declare "three copies of this". A controller compares the wish with reality and repairs the difference, again and again.

| Object | Plain meaning |
|---|---|
| Pod | one or more containers that live together |
| Deployment | keeps a number of identical pods running |
| Service | one stable address in front of changing pods |
| Ingress | routes traffic from outside to services |

### Step by step

1. Write the desired state.
2. Apply it.
3. The scheduler places pods on nodes.
4. Controllers keep them matching.
5. Services route to ready pods.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Pods are disposable | Keep state outside |
| 2 | Requests place a pod, limits restrain it | Too low limits cause slow or killed tests |
| 3 | Debug from describe, events, logs | In that order |

### In detail

| Term | Plain-language meaning | Test runner example |
|---|---|---|
| Pod | A unit of execution containing one or more containers | A runner container, possibly with a helper |
| Deployment | Keeps a desired number of Pods running and manages rollouts | Three long-lived API Pods |
| Job | Runs work to completion | One database migration or browser test batch |
| Service | Gives clients a stable network entry point in front of Pods | The test app remains reachable as its Pods change |

A **readiness probe** is a check used to decide whether a Pod should receive service traffic. During rollout, a process can exist while the app is still starting, opening connections, or loading data. Test that a replacement Pod receives no traffic until ready, then watch whether active requests finish when the old Pod goes away.

```mermaid
flowchart LR
  U["User"]:::sys --> I["Ingress"]:::sys --> S["Service"]:::key
  D["Deployment: keep 3 pods"]:::key -.-> P1 & P2 & P3
  S --> P1["Pod: ready"]:::good & P2["Pod: ready"]:::good
  S -. "no traffic" .-> P3["Pod: not ready"]:::bad
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

You declare the desired state; controllers keep making reality match it.

| Object | Role |
|---|---|
| Pod | One or more containers that share network and life cycle |
| Deployment | Keeps N stateless pods, does rolling updates |
| StatefulSet | Stable names and storage, for databases |
| Job / CronJob | Runs to completion / on schedule. Good for test runs |
| Service | Stable address and load balancing for pods |
| Ingress / Gateway | HTTP routes from outside |
| ConfigMap / Secret | Settings / sensitive values (base64 is encoding, not encryption) |
| Namespace | A named area; good for test environments |

**Probes**

- **Readiness:** may it get traffic? Failure removes it from the Service.
- **Liveness:** is it stuck? Failure restarts it. Do not check the database here, or an outage restarts everything.
- **Startup:** gives slow starters time.

**Requests** are reserved for scheduling. **Limits** are the ceiling: over the CPU limit you are slowed, over the memory limit you are killed. CPU throttling is a frequent hidden cause of flaky browser tests.

### Debugging a pod

```mermaid
flowchart TD
  G["kubectl get pods"]:::sys --> Q{"State?"}:::key
  Q -->|Pending| A["describe: resources, node match"]:::good
  Q -->|ImagePullBackOff| B["image name, registry access"]:::good
  Q -->|CrashLoopBackOff| C["logs --previous"]:::good
  Q -->|OOMKilled| D["memory limit or leak"]:::good
  Q -->|"Running, not ready"| E["readiness probe"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

```bash
kubectl get pods -n test
kubectl describe pod NAME -n test        # events at the bottom
kubectl logs NAME -n test --previous     # logs of the crashed container
kubectl exec -it NAME -n test -- sh
kubectl rollout undo deployment/app -n test
```

| State | Likely cause |
|---|---|
| Pending | Not enough resources, or no matching node |
| ImagePullBackOff | Wrong image name or no registry access |
| CrashLoopBackOff | The app exits: configuration, missing secret, probe |
| OOMKilled | Memory limit reached or a leak |
| Running, not Ready | Readiness probe fails |

**Helm** packages templates with values. **GitOps** (Argo CD, Flux) syncs the cluster from Git.

### Common mistakes

- No resource requests.
- Readiness and liveness doing the same check.

### Say it in an interview

"It is a control loop: I declare the state and it keeps reality matching. When something fails I read events and logs."

## Ephemeral environments

**What it is.** A temporary copy of the system, created for one change and destroyed afterwards.

**How it works.** A pull request opens, automation creates the services and test data, tests run, the environment is removed on close or after a time limit.

### Picture it

A rented rehearsal room: set up for you, used, cleared. No one else's chairs are in the way.

### A worked example

```mermaid
flowchart LR
  P["PR opened"]:::sys --> C["Create env pr-42"]:::sys --> S["Seed data"]:::sys --> T["Run tests"]:::key --> D["Delete on close<br/>or after 48 h"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

### Step by step

1. A trigger requests an environment.
2. Infrastructure and services are created.
3. Data is seeded.
4. Tests and reviewers use it.
5. It is destroyed.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Give it a time limit | Cost control |
| 2 | Seed small known data | Fast and repeatable |
| 3 | Shared external services limit isolation | Stub or namespace them |

### In detail

One short-lived environment per pull request, usually a namespace.

- **Good:** isolation, realistic tests, easy demos.
- **Hard:** cost, start time, data, shared dependencies, cleanup.
- **Make it work:** deploy only changed services and route the rest to a shared baseline, seed small data, set a time to live, limit quotas, and show the cost per team.

### Common mistakes

- No automatic deletion.
- Data copied from production.

### Say it in an interview

"Each change gets its own place to be tested, which removes queueing for a shared staging system, at the price of cost and upkeep."

## Infrastructure as code

**What it is.** Describing servers, networks and databases in files instead of clicking in a console.

**How it works.** A tool compares the files with what exists and shows a **plan** of changes before applying them.

### A worked example

```hcl
resource "aws_s3_bucket" "reports" {
  bucket = "shop-test-reports"
}
```

```text
$ terraform plan
  + aws_s3_bucket.reports   will be created
Plan: 1 to add, 0 to change, 0 to destroy.
```

Read the last line every time. A surprising "destroy" is the warning.

### Step by step

1. Describe resources in files.
2. Review them in a pull request.
3. Plan.
4. Apply.
5. Detect drift.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | The state file is sensitive and precious | Store remotely with locking |
| 2 | Read "replace" in a plan carefully | It can delete data |

### In detail

Terraform keeps *state* that maps code to real resources. `plan` shows the change; `apply` makes it. Store state remotely with locking. **Drift** is manual change outside the code. Test with format and validate, policy checks on the plan, and a real deployment in a sandbox account for important modules.

### Common mistakes

- Editing by hand in the console, so code and reality drift.
- Applying a plan nobody read.

### Say it in an interview

"Infrastructure gets the same review and history as code, and an environment can be rebuilt."

## In depth: what a container really is

| Same machine | Runner A sees | Runner B sees |
|---|---|---|
| Process listing | A's processes | B's processes |
| File at `/tmp/trace.zip` | A's temporary file | B's temporary file unless storage is shared |
| CPU and memory | Capacity as constrained for A | Capacity as constrained for B |

A **namespace** controls which view of a resource a process sees. A **control group** tracks and limits resource use. A container can have a private filesystem view while sharing the host kernel. If a bind mount gives both containers the same directory, add distinct output paths or they can overwrite the same trace.

There is no "container" object in the Linux kernel. It is an ordinary process with two restrictions:

| Kernel feature | Question it answers | Example |
|---|---|---|
| Namespaces | What can the process **see**? | Its own process list, network, file system |
| Control groups (cgroups) | How much can it **use**? | 2 CPUs, 1 GB of memory |

Consequences you can derive:

- It starts in milliseconds, because nothing boots.
- A Linux container cannot run directly on Windows or macOS. Docker Desktop runs a small Linux VM.
- A kernel hole affects all containers on the host. That is why untrusted code needs a VM, or a sandbox such as gVisor or Firecracker.
- Some programs read the *host's* CPU count, start 64 workers and then share 2 CPUs. A test runner that uses "half of the cores" does exactly this. Set the workers explicitly.

**The PID 1 problem.** The first process in a container has a special role: it receives SIGTERM and must clean up finished children. With `CMD npm start`, the main process is npm or a shell, which may not pass the signal on. Your app never hears it and is killed after 10 seconds. Use `CMD ["node", "server.js"]`, or `docker run --init`.

**Layers, with numbers.** Changing one line of source:

| Order in the Dockerfile | Layers to rebuild | Time |
|---|---|---|
| `COPY . .` then `npm ci` | Copy, install, build | 95 s |
| `COPY package*.json`, `npm ci`, `COPY . .` | Copy, build | 15 s |

A layer is reused only if its command, its input files *and every layer before it* are unchanged.

## In depth: CPU limits and the mysterious flake

| Time in a simplified 100 ms accounting period | What four busy threads do on four available cores |
|---|---|
| First 25 ms | Spend a combined 100 ms of CPU time |
| Remaining 75 ms | Wait if the group has spent its full quota |
| Next period | Work resumes when the budget renews |

**Throttling** pauses work when the CPU-time quota is spent. Wall-clock delay and CPU time are different. A browser can have long pauses despite moderate average use across an entire run. Compare throttling and test timings on the same workload before and after reducing workers per container. The example assumes four threads actually execute concurrently.

A limit of 1 CPU means: 100 ms of CPU time in each period of 100 ms. A browser has several busy threads. With 4 of them active, the budget is used up after 25 ms, and then **everything stops for 75 ms**. On average, CPU use looks fine at 60%, while clicks and timers have gaps.

- **Sign:** random timeouts, only in the cluster, with "normal" CPU graphs.
- **Proof:** the metric `container_cpu_cfs_throttled_periods_total` rises.
- **Fix:** more CPU per browser or fewer workers per pod. Not longer timeouts.

Memory behaves differently: there is no slowing down. Over the limit, the process is killed (137).

## In depth: a deployment without lost requests

**Follow two requests.** One reaches the old instance before removal and needs time to finish. Another arrives while routing is still updating and may still go to the old instance.

**Draining** means allowing in-flight requests to finish while traffic moves away from an instance. Keep the instance capable of serving while routing converges, then close it gracefully within the shutdown budget. Use a rollout test with slow and normal requests, measuring dropped connections, errors, and the longest in-flight request when a replica terminates.

When a pod is removed, two things happen *at the same time*: it gets SIGTERM, and it is taken out of the Service's list. The second needs a moment to reach every node. If the app stops immediately, requests still arrive at a closed door.

```mermaid
sequenceDiagram
  participant K as Kubernetes
  participant P as Old pod
  participant L as Traffic
  K->>P: SIGTERM
  K->>L: remove pod from the list
  L->>P: requests still arrive for a moment
  Note over P: keep serving for about 5 s
  Note over P: then stop accepting, finish open requests
  P-->>K: exit 0, before the 30 s limit
```

**The test:** send constant traffic during a rolling update and count failures. The target is zero. It is simple, strong, and rarely done.

## Under fire: follow-ups with spoken answers

**"Your pod restarts every few minutes. Go."**
"First I'd look at how it died: `describe` shows the last state, the exit code and the events. 137 with OOMKilled means memory, so I compare the use over time with the limit: a steady climb is a leak, a jump is one large task. Exit code 1 means that the app gave up, so I read the logs of the *previous* container. If the events say 'liveness probe failed', then the app may be healthy but slow, and Kubernetes is killing it. In that case the probe is my first suspect, not the app."

**"Should the readiness probe check the database?"**
"That's a real trade-off. If it does, a short database problem removes *all* pods at once, and users get an error from the load balancer instead of a page from us. If it doesn't, the pod receives requests that it can't fully serve. I prefer to check only what is specific to this pod, and handle the database being down in the app, with a clear error or cached data. For liveness, the answer is simply never."

**"Why Kubernetes for running tests? Isn't it too much?"**
"Often it is. If the hosted CI runners are fast enough, I'd stay there. It's worth it when the company already runs a cluster, when we need many machines for short peaks, or when tests must be close to internal services. I wouldn't introduce Kubernetes only for tests."

**"A test passes in Docker on your Mac and fails in CI with the same image."**
"The same image doesn't mean the same conditions. My Mac may use arm and CI x86, so it may not even be the same image, just the same tag. Then CPU and memory limits, shared memory for Chromium, and the network. I'd run it locally with `--cpus=2 --memory=2g --platform=linux/amd64` and see whether it fails."

**"What is the difference between a request and a limit, and what do you set?"**
"The request is what the scheduler reserves, the limit is the ceiling. For memory I set both equal, because memory can't be taken back without killing something. For CPU I set the request to what the browser really needs. Whether to set a CPU limit is debated: without one, a pod can use idle capacity; with one, runs are more predictable. For tests, I prefer predictable."

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| What is a container? | "A lightweight VM" | "A process with a restricted view and a restricted budget, on a shared kernel." |
| Site is down. What do you do? | "I check the logs" | "I find how far the request gets: DNS, connection, TLS, proxy, app. Each step has a different error." |

## Questions with model answers

**Tests pass on a laptop and fail in the container.** Compare CPU and memory limits, shared memory, fonts, timezone, locale, architecture (arm or x86), user permissions, and `localhost` use. Run that exact image locally with the same limits.

**Container or VM for test runners?** Containers for speed and density. VMs, or dedicated machines, for untrusted code, other operating systems, macOS and iOS, or emulators that need hardware virtualization.

**How would you run 5,000 browser tests on Kubernetes?** Jobs pull shards from a queue, with fixed CPU and memory per browser, node autoscaling, spot nodes with safe retry, artifacts to object storage and results to a database. Watch queue wait time and cost per run.

## Check yourself

1. What does exit code 137 suggest, and where do you look?
2. Why is `depends_on` alone not enough?
3. When would a liveness probe make an outage worse?
