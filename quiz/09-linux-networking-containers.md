## Linux essentials
? A process ends with exit code 143. Which signal was it?
+ SIGTERM (15)
- SIGKILL (9)
- SIGINT (2)
= 128 + 15. SIGKILL gives 137, Ctrl+C gives 130.
? `npm test | tee log.txt` is green although tests failed. Why?
= A pipeline returns the exit code of its last command, here `tee`. `set -o pipefail` repairs it.
? `free -h` shows hardly any free memory. Is that a problem?
= Not by itself. Linux uses spare memory as cache. Look at the column "available".

## Networking: what happens when you open https://shop.test?
? Name the main steps in order.
= DNS lookup, TCP handshake, TLS, HTTP request through CDN or load balancer to the app, database or cache, response, browser parses and renders.
? "Connection refused" comes back at once. What do you know?
+ The machine was reached, but nothing listens on that port
- A firewall on the way silently drops all of the packets
- The name could not be resolved to an address
= Refused is fast, a dropped packet gives a slow timeout, and an unknown name gives a DNS error.
? Does CORS protect your API from curl?
+ No, only browsers apply it
- Yes, it blocks foreign clients
= It is a browser rule about reading responses. Protection needs authentication and authorization.

## Docker
? Why copy `package*.json` and run `npm ci` before copying the source?
= A layer is reused only if everything before it is unchanged. This way a source change does not reinstall the dependencies.
? The app container cannot reach the database at `localhost`. Why?
= Inside a container, localhost is the container itself. Use the service name.
? Plain `depends_on: [db]` waits until…
+ the container has started
- the database accepts connections
= Use a health check with `condition: service_healthy`.

## Kubernetes
? What does a failing readiness probe do, and what a failing liveness probe?
= Readiness removes the pod from traffic. Liveness restarts the container.
? Why must a liveness probe not check the database?
= A database problem would restart all pods and make the outage worse.
? A container goes over its memory limit. What happens?
+ It is killed
- It is slowed down
= CPU is throttled, memory is not: over the limit the process is killed (137).
? A pod is in CrashLoopBackOff. Which command shows why it died?
= `kubectl logs NAME --previous`, plus `describe` for reason, exit code and events.

## Ephemeral environments
? How do you keep environments per pull request affordable?
= Deploy only the changed services and route the rest to a shared baseline, small seed data, time to live, quotas, visible cost.

## Infrastructure as code
? What is drift?
= A manual change to real resources outside the code, so that code and reality differ.

## In depth: what a container really is
? Namespaces and cgroups: which is which?
= Namespaces limit what a process sees, cgroups limit how much it may use.
? A test runner starts 32 workers in a container with 2 CPUs. Why?
= It read the CPU count of the host. Set the number of workers explicitly.

## In depth: CPU limits and the mysterious flake
? Random timeouts only in the cluster, average CPU 60%. What do you suspect?
+ CPU throttling
- A memory leak
- DNS caching
= Several threads use up the budget early in each 100 ms period, then everything stops. The average hides it. Check the throttling metric.

## In depth: a deployment without lost requests
? Why do some requests fail if the app stops at once on SIGTERM?
= Removal from traffic happens at the same time and takes a moment, so requests still arrive. Keep serving for a few seconds, then finish and exit.

## Under fire: follow-ups with spoken answers
? The same image passes on a Mac and fails in CI. Name three differences to check.
= Architecture (arm or x86), CPU and memory limits, shared memory for Chromium, network, user permissions.

## Questions with model answers
? When do you choose a VM over a container for test runners?
= For untrusted code, another operating system, macOS or iOS, or emulators that need hardware virtualization.
