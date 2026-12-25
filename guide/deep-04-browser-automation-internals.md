# Deep dive 4. Browser automation internals

> [!TIP]
> **Remember:** a UI test is a distributed system with three clocks: your test, the browser and the server.

## How to study this chapter

Read chapter 5 first. This deep dive explains what happens inside the browser and the tool, which is where hard flakes come from.

## Start with a button that arrives before its behavior

| Time | Browser state | What the test can observe |
|---|---|---|
| 0 ms | The server sends HTML for the page | Save text and button appear |
| 80 ms | Client JavaScript is still loading | The button may be visible and enabled |
| 200 ms | Client code attaches handlers | Clicking can now trigger a save |
| 300 ms | Server confirms the action | A correct success indicator can appear |

**Hydration** attaches client-side behavior to server-rendered HTML. In the gap, a button can look ready while its handler is missing. **Actionability** concerns whether Playwright can perform the input. **Readiness** is whether the application can handle it. These are separate conditions.

In a controlled test, delay app startup, attempt the interaction, and observe whether any save request was sent. If users can interact too early, make the app disable the control until it can respond. Check the disabled state and the later successful action. [Playwright actionability](https://playwright.dev/docs/actionability)

## Inside a browser

**What it is.** A browser is several programs working together.

**How it works.** A browser process manages tabs and network. A renderer process per site turns HTML and CSS into pixels: build the tree, apply styles, compute positions (layout), draw (paint). JavaScript shares the renderer's main thread with layout.

### Step by step

1. Fetch HTML.
2. Build DOM and styles.
3. Lay out and paint.
4. Run scripts, which change the tree.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Long scripts block input | Clicks wait |
| 2 | Visible does not mean ready | Handlers may be missing |

### In detail

```mermaid
flowchart TD
  BP["Browser process: tabs, network, storage"]:::sys --> R1["Renderer: site A"]:::good & R2["Renderer: site B"]:::good & G["GPU process"]:::sys
  R1 --> M["Main thread: JS, style, layout"]:::key
  R1 --> C["Compositor thread: scrolling, animation"]:::sys
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

- Your app's JavaScript, layout and most input handling share **one main thread**. If it is busy, clicks wait.
- Different *sites* run in different processes (site isolation). This is why cross-site iframes are special, and why a tool that lives inside the page finds them hard.
- Rendering: DOM + CSS → style → layout → paint → composite. Reading `offsetHeight` after a style change forces a layout at once ("layout thrashing").

### Picture it

A small workshop with one worker at the main bench. While they run a long script, nobody answers the doorbell, which is your click.

### Common mistakes

- Blaming the tool for slowness that is the page's own long task.
- Assuming the element you found is the same object after a re-render.

### In testing work

When clicks time out only on slow machines, record a trace and look for long tasks. That is a product problem that real users on weak phones also feel.

### Say it in an interview

"One main thread does script, layout and input, so heavy script delays everything."

## What really happens on `click()`

**What it is.** One line that hides several steps.

**How it works.** Find the element, check it is visible, still, enabled and not covered, scroll it into view, move the mouse to its centre, press and release. The page then runs its handlers, which may finish later.

### Step by step

1. Resolve the locator.
2. Wait for actionability.
3. Scroll and compute the point.
4. Dispatch real input events.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Forcing a click hides real problems | A user could not click either |
| 2 | Success means events were sent | Not that the effect happened |

### In detail

```mermaid
sequenceDiagram
  participant T as Test
  participant P as Playwright
  participant B as Browser
  T->>P: locator.click()
  loop until ready or timeout
    P->>B: find elements for the locator
    B-->>P: exactly one?
    P->>B: visible, stable for two frames, enabled?
    P->>B: scroll into view
    P->>B: which element is at the click point?
    B-->>P: the target or its child, not an overlay
  end
  P->>B: real mouse move, down, up
  B->>B: trusted events, app handlers
  P-->>T: done (navigation it started may still be loading)
```

Three things to take from this:

1. The input is **real** (`isTrusted: true`), so focus, default actions and user activation behave as for a person. `element.click()` from script skips all visibility checks and can pass on a button that no user can reach.
2. It finishes when the *input* is done, not when *your app* is done.
3. Between "find" and "click", the page can re-render. Playwright notices a detached element and tries again. Selenium gives you `StaleElementReferenceException`.

### Common mistakes

- `force: true` to get past an overlay.
- Adding a sleep before the click instead of asserting the state you need.

### In testing work

"Element intercepts pointer events" names the thing that covers your target. Read it: it is often a toast or a cookie banner that a user would also have to close.

### Say it in an interview

"After the click I assert on the effect."

## The hydration gap

**What it is.** Many sites send ready HTML first and attach the JavaScript behaviour afterwards. Attaching is called **hydration**.

**How it works.** Between the two, a button is visible but does nothing. A fast test clicks it and nothing happens.

### A worked example

| Time | Screen | Behaviour |
|---|---|---|
| 0.3 s | "Buy" button visible | no handler yet |
| 0.4 s | test clicks | nothing happens |
| 1.2 s | scripts attach | a click would work now |

### Step by step

1. HTML appears.
2. Scripts load.
3. Handlers attach.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Wait for a sign of readiness the user could see | Or ask developers for one |
| 2 | It is often a real user bug | Report it |

### In detail

Server-rendered HTML appears before its JavaScript is attached.

| Time | User sees | Click does |
|---|---|---|
| 0.3 s | Button | Nothing |
| 1.2 s | The same button | Works |

A fast test clicks at 0.4 s, and nothing happens. **Slow phones have the same bug.** Good fixes in the app: render the button disabled until ready, or use a real form that works without JavaScript. In the test, retry the action together with its effect:

```ts
await expect(async () => {
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('menu')).toBeVisible({ timeout: 500 });
}).toPass();
```

Only do this for actions that are safe to repeat. For a toggle, the second click closes it again.

### Common mistakes

- Wrapping a non-repeatable action, such as "Pay", in a retry block.
- Waiting for network silence, which many apps never reach.

### Say it in an interview

"The button was painted before it was wired."

Then they usually push:

- **"What would you ask developers for?"** A visible ready state: the control stays disabled until it works.

## Races on the client

**What it is.** Two things finish in an order nobody guaranteed, for example two search requests.

**How it works.** If the older reply arrives last and is shown, the screen is wrong. Tests must control the order to prove it.

### Step by step

1. Identify two async paths.
2. Control their order with request interception.
3. Force the bad order.
4. Assert the final screen.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Do not rely on luck to reproduce | Control it |

### In detail

| Clock time | Request or response | Correct screen state |
|---|---|---|
| 0 ms | Request search for `ca` | Waiting for `ca` |
| 50 ms | Request search for `cat` | Waiting for `cat` |
| 100 ms | Response for `cat` | Show results for `cat` |
| 300 ms | Older response for `ca` | Keep results for `cat` |

A **race** occurs when result correctness depends on unpredictable timing. Here the last response to arrive belongs to the earlier query. Control the two response delays and keep the same assertions across both arrival orders. A request ID or cancellation policy can protect the latest state.

The lab's search bug is a classic: responses arrive in the wrong order.

```ts
let current: AbortController | undefined;
async function search(q: string) {
  current?.abort();
  const mine = (current = new AbortController());
  const res = await fetch(`/api/products?q=${encodeURIComponent(q)}`, { signal: mine.signal });
  const data = await res.json();
  if (current === mine) render(data);
}
```

**A deterministic test** controls the order, rather than hoping for it:

```ts
const releaseSlow = Promise.withResolvers<void>();
await page.route('**/products?*q=mu', async (route) => {
  await releaseSlow.promise;           // hold the first response
  await route.continue().catch(() => {}); // the app may have cancelled it
});
await search.fill('mu');
await search.fill('lamp');
await expect(items).toHaveCount(2);
releaseSlow.resolve();                 // now let the old one arrive
```

After the release, you must give the late response the chance to do damage before checking again. If the app cancels it, nothing more arrives; if it does not, wait for that response, then assert. This is the difference between "passed" and "passed for the right reason". (`Promise.withResolvers` needs Node 22 or newer.)

### Picture it

You ask two shops for a price. The one you asked first answers last, and you write down the old price.

### Common mistakes

- Running the test many times and hoping to hit the bad order.
- Releasing the held reply and asserting before it has had time to arrive.

### In testing work

Anywhere the newest request should win: search boxes, filters, tab switches, autosave.

### Say it in an interview

"I hold the first response and release it after the second."

## Controlling time

**What it is.** Replacing the page's clock so a test can jump forward.

**How it works.** A fake clock changes what `Date` and timers report, so a 15-minute expiry takes no time. It does not change the server's clock.

### A worked example

```ts
await page.clock.install();
await page.goto('/session');
await page.clock.fastForward('15:00');
await expect(page.getByText('Session expired')).toBeVisible();
```

### Step by step

1. Install the fake clock before the page loads.
2. Act.
3. Advance.
4. Assert.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Server time is separate | Test expiry there too |

### In detail

| Waiting for | What to control |
|---|---|
| Debounce in page JavaScript | Advance the page clock or trigger the timer through a controllable dependency |
| Expiration enforced by the API | Control the server's test clock |
| Network delay | Control response timing in a test proxy or stub |

A **debounce** waits until activity pauses before doing work, such as searching after typing ends. There is more than one clock in a distributed test. Freezing the page clock changes browser timers; it does not make the server's expiry clock or network advance. Decide which component owns the timer before writing the test.

```ts
await page.clock.install({ time: new Date('2026-02-28T23:59:00Z') });
await page.goto('/');
await page.clock.fastForward('02:00');
```

It controls time in the *page* only. The server has its own clock. Mixing a fake browser date with a real server date causes confusing failures, for example with token expiry.

### Common mistakes

- Installing the clock after the page has already started its timers.
- Faking time in the page while the server still uses the real one.

### In testing work

Time boundaries are ordinary boundaries: one second before, exactly at, one second after. Month ends and daylight saving changes belong on the list.

### Say it in an interview

"I move the clock instead of waiting 15 minutes."

## Isolation: what a new context does not isolate

**What it is.** A new context has clean cookies and storage.

### Picture it

A fresh browser window in a shared house: your cookies are new, the fridge is not.

### Step by step

1. List shared things.
2. Make each unique or reset it.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | One account used in parallel is shared state | Use one per worker |

### In detail

A context separates cookies, storage, cache and permissions. It does **not** separate:

- the database, queues and other server state
- limits per account or per address
- the machine: CPU, memory, ports
- third parties

So "each test has a new context" does not mean that tests are independent.

### Common mistakes

- Two workers sharing one account and changing its settings.
- Cleanup that deletes data another test created.

### In testing work

A test that passes alone and fails in parallel points at something shared. List the shared things before reading the code.

### Say it in an interview

"A new context is a clean browser, not a clean world."

## How many workers?

**What it is.** A **worker** is a process that runs tests in parallel with others.

**How it works.** More workers help until CPU, memory or the system under test is full; then tests slow down and time out.

### A worked example

| Workers | Run time | Failures |
|---|---|---|
| 2 | 20 min | 0 |
| 4 | 11 min | 0 |
| 8 | 10 min | 6 timeouts |

Choose 4. The numbers illustrate the shape; measure yours.

### Step by step

1. Run with one.
2. Increase and measure time and failures.
3. Stop where gains end.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | CPU starvation looks like random timeouts | Watch it |

### In detail

Start from CPU, not hope. A browser test uses the test process, a browser and at least one renderer.

1. Run the suite with 1, 2, 4 and 8 workers. Repeat each a few times.
2. Plot the total time *and* the failure rate.
3. Choose the point before the failures rise or the time stops falling.

Past this point each test gets slower, timeouts appear at random, and people blame the tool.

### Common mistakes

- Copying the number from a developer laptop to a small CI runner.
- Raising retries to hide the timeouts that too many workers cause.

### Say it in an interview

"I choose the number from a measurement, not from the core count alone."

Then they usually push:

- **"It is still too slow at the best number."** Shard across machines, or move checks to the API layer.

## Tool comparison at depth

**What it is.** A comparison by architecture: where the test code runs and how it reaches the browser.

### Step by step

1. Where does test code run?
2. How does it talk to the browser?
3. What follows for waiting, tabs and debugging?

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Architecture explains limits | Better than feature lists |

### In detail

| Follow-up | Playwright | Cypress | Selenium |
|---|---|---|---|
| Why is it fast to isolate? | New context in one browser | Clears state in the same browser | New session, usually a new browser |
| How does it see the network? | Browser protocol, can change traffic | A proxy between browser and server | BiDi or an external proxy |
| Main limit | Patched Firefox and WebKit builds, not the branded ones | Tabs and origins, because it lives in the page | You must build waiting and reporting |
| Failure evidence | Trace | Time travel, video | What you add |
| Lock-in | Runner, fixtures | High: own command chain | Low: a W3C standard |

**BiDi** (WebDriver BiDirectional) is the emerging W3C standard: two-way messages, so events such as console logs and network traffic work across browsers. Support is growing; check its state before you quote it.

### Common mistakes

- Comparing feature lists that change every month.
- Recommending a move without the cost of moving.

### In testing work

The interview question is rarely "which tool is best". It is "which fits this team", so ask about browsers, language and existing tests first.

### Say it in an interview

"Because Cypress runs in the page, crossing tabs and origins needs extra work."

## Appium: where flakiness really comes from

**What it is.** Mobile automation adds more layers, each with its own delay: server, driver, device, app.

### A worked example

"Element not found" can mean the app is still starting, the keyboard covers it, the server lost the session or a system dialog is on top. The log and a screenshot tell which.

### Step by step

1. Check server and driver logs.
2. Check device state.
3. Check app readiness.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Find the failing layer | Then fix there |

### In detail

- **Animations:** disable them in developer options for test devices.
- **System dialogs:** permissions, updates, rating prompts. Grant permissions at install.
- **The page source is a snapshot.** On a large screen, building it can take seconds, and each XPath query needs it.
- **Keyboard** covers elements.
- **Device state:** language, battery, storage. Reset to a known state, and quarantine *devices* as well as tests.

### Common mistakes

- Long XPath selectors that walk the whole screen.
- Reusing a device that the last run left in an odd state.

### Say it in an interview

"I first ask whether the command reached the device."

Then they usually push:

- **"Real devices or emulators?"** Emulators for most checks, real devices for hardware, performance and the few models your users hold.

## Ladders

### Ladder: waiting

- **L1. How do you avoid sleeps?** Wait for a condition.
- **L2. Which condition?** One the user can see and which means "ready", not only "something appeared".
- **L3. A spinner disappears before it appears.** `toBeHidden()` passes at once if the spinner has not shown yet. Wait for the *result* instead.
- **L4. Across 20 teams?** Make "ready" a contract of the application, such as a visible state or attribute in the design system's components. Lint against sleeps. Then every team gets reliable waits for free.

### Ladder: page objects

- **L1.** A class that hides locators and offers user actions.
- **L2. Why?** One change in the UI, one change in the tests.
- **L3. When do they hurt?** God classes, inheritance chains, hidden waits and assertions, one class per page although the UI is made of components.
- **L4. What instead at scale?** Component objects that live *with* the design system and are versioned with it. Product teams compose them. The team that breaks the component also repairs its test helper.

### Ladder: mocking the network

- **L1.** Replace responses to make tests fast and stable.
- **L2. The danger?** The mock and the real API drift apart.
- **L3. How do you stop that?** Generate mocks from the schema, verify by contract tests, and keep some journeys on the real backend.
- **L4. What is your split?** UI states and errors: mocked. Critical journeys: real. The contract links the two. I'd write this down as a standard, so that each team does not have the discussion again.

## The basics behind this chapter

**What does a browser do between HTML and picture?**

| Step | Result | What a test notices |
|---|---|---|
| Parse HTML | DOM: a tree of objects | The element exists (`attached`) |
| Calculate CSS | A style for each element | `display: none`, so not visible |
| Layout | Position and size | A size of zero is "not visible" |
| Paint and composite | Pixels | Screenshot |
| Run JavaScript | Changes the DOM, attaches handlers | Only now does a click do something |

So "is in the DOM", "is visible", "can be clicked" and "works" are **four different moments**. Most timing flakes confuse two of them.

**What is the browser protocol?** A stream of JSON messages over one permanent connection. Your test sends, for example, `Input.dispatchMouseEvent`, and the browser reports events such as "request started" *by itself*. Classic WebDriver works by question and answer: the test asks, the browser answers. If you want to know whether something happened in between, you have to ask at the right moment. That difference is why network and console events are easy in one and difficult in the other.

## In depth: three flakes, three causes

| Last visible event | First hypothesis | Separating observation |
|---|---|---|
| The target keeps changing size or position | Animation or layout changes | Compare bounding boxes over time |
| A layer is above the control | Another element receives the pointer | Identify the hit target at the click point |
| Interactions work but records disappear | Shared account or state | Compare independent data with reused data |

The same symptom, “click timed out” or “value missing,” can happen for different reasons. Use the test trace to locate the failed layer first. If the evidence points to shared state, rerun in parallel with fresh data rather than slowing the UI. If it points to a covered control, check why a user can see the button while another element blocks it.

**1. "Element is not stable."** A menu slides in for 300 ms. Playwright compares the position in two frames and waits. If the animation *never* ends, such as a pulsing button, it waits until the timeout. Solution: `reducedMotion: 'reduce'` in the test configuration, if the app respects it. Then you also test an accessibility function.

**2. "Element intercepts pointer events."** At the click point lies something else. Who? The message names it: `<div class="cookie-banner">`. Do not use `force`. Either close the banner like a user, or set the consent cookie in the fixture before loading.

**3. The value disappears after `fill()`.** The test types quickly. *Then* the framework takes control of the page (hydration) and sets the field to its own, empty state. Users with slow devices know this effect: "my text was gone". Proof: slow down the JavaScript file with `route`, and it fails every time. Repair in the app: adopt existing values, or enable the field only when it is ready.

## Under fire: follow-ups with spoken answers

**"Headless and headed: same behavior?"**
"Nearly. The newer headless mode of Chrome uses the same browser code. Playwright, however, by default uses a separate small headless build for Chromium. Differences can be in fonts, graphics card, window size, and things like PDF display. If a test fails only headless, I first compare the window size, since that's the most frequent reason."

**"Can you test Safari with Playwright?"**
"I can test WebKit, the engine, in a build of its own. This finds most layout and JavaScript differences. It isn't Safari: media, payment, extensions, and system dialogs are different. For a shop with many iPhone users, I'd add a small set on real devices."

**"Why don't you run 50 workers on one large machine?"**
"Because at some point they compete for CPU. Then each click takes longer, time limits are reached, and it looks like flaky tests. I measure: double the workers as long as the time falls clearly, *and* the failure rate stays constant. After that, more machines instead of more workers."

**"Is a retry of a click with its effect not just a hidden sleep?"**
"It's a workaround, and I'd call it that in the comment. It hides a bug that users have too, a click without effect. So I create a ticket for the app. The difference to a sleep: it continues as soon as it works, and fails clearly if it never works."

**"What would you build if Playwright didn't exist?"**
"The smallest useful part: find, check, act, in one loop with a time limit, and an exact message about *which* condition was missing. Most of the value isn't in clicking but in waiting correctly, and in the explanation when it fails."

## Prove it to yourself

1. Draw the `click()` sequence from memory.
2. Rewrite answer test 8 in the lab with a held response, and make it fail for the right reason.
3. Explain to an agent why `force: true` can hide a real bug. Ask it to push back.
