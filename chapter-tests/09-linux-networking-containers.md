## Linux essentials
? A CI step runs `npm test | tee log.txt`. Tests fail, the build is green. What repairs it?
+ `set -o pipefail` before the command
- `npm test 2>&1 | tee log.txt`
- `npm test > log.txt | tee`
- `tee log.txt < npm test`
= The pipeline returns the exit code of its last command, `tee`. Redirecting errors changes only the log.
? `df -h` shows 40% free space, but new screenshots fail with "no space left on device". What do you check?
+ `df -i`, for used up inodes
- `free -h`, for used up memory
- `ss -s`, for too many connections
- `ulimit -n`, for too many open files
= Millions of small files can use up the inodes. Too many open files gives another message: EMFILE.
? After each cancelled run, browsers and test data are left behind. The runner is stopped with `kill -9`. Why?
+ SIGKILL gives the program no chance to clean up
- SIGKILL stops only the children, not the parent
- `kill -9` waits 30 seconds before it takes effect
- The runner ignored the signal and kept running
= SIGTERM asks politely. With SIGKILL the kernel removes the process at once.

## Networking: what happens when you open https://shop.test?
? A call fails after 30 seconds of silence. Which cause fits best?
+ A firewall drops the packets
- The service is not started on that machine
- The host name is misspelled
- The certificate has expired
= Nothing listening gives a fast "refused", a wrong name a DNS error, a bad certificate a TLS error.
? The API test with an HTTP client passes, the same call from the web page is blocked. What is the likely cause?
+ CORS, which only browsers apply
- The API rejects all requests without a cookie
- The load balancer works on layer 4
- DNS answers differently for browsers
= API tests never see CORS problems. Check `Access-Control-Allow-Origin` and the preflight.
? About one in 10,000 requests gets a 502, at random. The app closes idle connections after 5 s, the balancer after 60 s. Repair?
+ The app's timeout must be longer than the balancer's
- The balancer's timeout must be much longer than the app's
- Both should close each connection after one request
- The app needs more memory for idle connections
= The balancer sends a request at the moment when the app closes: the keep-alive race.

## Docker
? A change in one source file makes the image build reinstall all dependencies. What is wrong?
+ `COPY . .` comes before `npm ci`
- `npm ci` comes before `COPY . .`
- The image has more than one stage
- `USER node` comes before `CMD`
= A layer is reused only if everything before it is unchanged. Copy `package*.json` first.
? In Compose, the tests start before Postgres accepts connections, despite `depends_on: [db]`. Best repair?
+ A health check and `condition: service_healthy`
- `sleep 20` at the start of the test container
- Put the database in front in the YAML file
- Use `localhost` as the name of the database host
= Plain `depends_on` waits for started, not ready. `localhost` would be the test container itself.
? A secret was used in one layer and deleted in the next. Is it safe to publish the image?
+ No, the earlier layer still contains it
- Yes, deleted files are removed from the image
- Yes, if the image is built with several tags
- No, but only because the image runs as root
= Layers are never rewritten. Use build secrets, and rotate one that was published.

## Kubernetes
? The database is down for a minute. All pods restart, and the outage lasts ten minutes. What is the mistake?
+ The liveness probe checks the database
- The readiness probe checks the database
- The startup probe is missing
- The pods have no CPU limit
= Liveness restarts the container. Readiness only takes it out of the traffic.
? A pod shows `Pending` for ten minutes. Where is the problem most likely?
+ No node has enough free resources, or none matches
- The application exits directly after its start
- The readiness probe fails again and again
- The image name in the deployment is wrong
= The others show as CrashLoopBackOff, Running but not Ready, and ImagePullBackOff.

## In depth: what a container really is
? A test runner in a container with 2 CPUs starts 32 browsers, and everything times out. Why 32?
+ It read the CPU count of the host
- Kubernetes multiplies the limit by the number of pods
- The image was built on a machine with 32 CPUs
- cgroups hide the memory, so it guessed
= A limit restricts use, not what each program sees. Set the number of workers explicitly.

## In depth: CPU limits and the mysterious flake
? Random timeouts only in the cluster, average CPU 60%, no errors. Which number do you look at?
+ Throttled CPU periods
- Free disk space on the node
- Number of restarts of the pod
- Size of the container image
= Several threads use up the budget early in each period, then everything stands still. The average hides it.

## In depth: a deployment without lost requests
? Each deployment causes a few failed requests. The app exits immediately on SIGTERM. What helps?
+ Serve for some seconds more, then finish and exit
- Ignore SIGTERM, so that SIGKILL ends the app later
- Raise the number of pods from three to ten
- Remove the readiness probe during deployments
= The removal from the traffic list happens at the same time and needs a moment. Test it with constant traffic during a rollout.

## Under fire: follow-ups with spoken answers
? A pod ended with exit code 137. The colleague wants to double the memory. What do you say?
+ "Let me read the reason and the events first"
- "Yes, 137 always means that memory ran out"
- "No, 137 means that the app ended with its own error"
- "Yes, and we should remove the CPU limit too"
= 137 is only SIGKILL. It can also be a failed liveness probe or a shutdown that took too long.
