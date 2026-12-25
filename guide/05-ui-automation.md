# 5. UI automation: Playwright, Cypress, Selenium, Appium, Cucumber

**After this chapter you can:** explain how each tool works inside, choose between them, and write UI tests that stay reliable.

```mermaid
mindmap
  root((UI automation))
    Playwright
      Locators
      Fixtures
      Contexts
    Cypress
      In the browser
      Queue
    Selenium
      WebDriver
      Explicit waits
    Mobile
      Appium
      Accessibility id
```

> [!TIP]
> **Remember:** Wait for what the user can see, never for time.

You use these daily, so interviewers will push on *why*. Tool versions move; confirm details marked "check" in the current docs.

## How to study this chapter

First how a tool controls a browser at all, then each tool, then how to organize the code.

```mermaid
flowchart LR
  A["Browser basics"]:::sys --> B["How tools talk to it"]:::key --> C["Playwright, Cypress,<br/>Selenium, Appium"]:::sys --> D["Code organization"]:::sys --> E["Choosing"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

## Start with one click and follow the evidence

| Moment | What you can conclude |
|---|---|
| The Save button is visible | The browser can display the control |
| Playwright clicks it | The action reached a target |
| The save receives a successful response | The server confirmed the write according to its API contract |
| The new value appears after reload | A user can retrieve the saved value |

A **locator** tells Playwright how to find an element. An **assertion** states what the test must observe. `getByRole('button', { name: 'Save' })` locates the button by its role and accessible name. A retrying assertion such as `await expect(status).toHaveText('Saved')` waits for a later UI state.

**Actionability** means the conditions the element must meet to receive the action. For a click, Playwright checks conditions such as visibility and whether the element receives events. In a failed trace, find the last successful step and the first unexpected observation. An overlay intercepting a click, a slow server response, and a misleading “Saved” banner each point to a different cause. [Playwright actionability](https://playwright.dev/docs/actionability)

## How browser tools talk to the browser

**What it is.** UI automation is a program that does what a user does: open a page, find things, click, type, and read what appears.

**How a page works first.** The browser downloads HTML and builds a tree of elements called the **DOM**. CSS decides where they appear. JavaScript changes the tree later. So a page is not finished at one moment, it keeps changing. Most flaky UI tests come from acting on a page that is not ready.

**How a tool controls it.** Your test runs in one program, the browser is another. They send messages.

| Way | Used by | In short |
|---|---|---|
| WebDriver: HTTP requests to a driver | Selenium, Appium | a standard; one request per command |
| Protocol over a WebSocket | Playwright, WebDriver BiDi | two-way: the browser can also send events |
| Code running inside the page | Cypress | shares the page's event loop |

### Step by step

1. Your test calls a method such as click.
2. The tool turns it into one or more messages.
3. The browser, or a driver in front of it, performs the action.
4. The result comes back, and your test continues.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Test and page run separately | The page can change between two commands |
| 2 | Every call is asynchronous | Await it |
| 3 | Two-way protocols can push events | Network and console can be observed without polling |

### In detail

```mermaid
flowchart LR
  subgraph PW["Playwright"]
    p1["Test process"]:::sys <-->|"persistent connection"| p2["Browser"]:::good
  end
  subgraph CY["Cypress"]
    c1["Node process"]:::sys <--> c2["Browser: test code + app together"]:::good
  end
  subgraph SE["Selenium"]
    s1["Test process"]:::sys -->|"HTTP command"| s2["Driver"]:::key --> s3["Browser"]:::good
  end
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

| | Playwright | Cypress | Selenium |
|---|---|---|---|
| Position | Outside the browser, persistent connection | Test code runs inside the browser, plus a Node process | Outside, W3C WebDriver commands over HTTP; BiDi adds events |
| Languages | JS/TS, Python, Java, .NET | JS/TS | Many |
| Browsers | Chromium, Firefox, WebKit (own builds), Chrome/Edge channels | Chrome family, Firefox, WebKit experimental (check) | All major browsers, real Safari |
| Waiting | Actions and assertions wait automatically | Commands retry automatically | You add explicit waits |
| Multiple tabs / origins | Built in | Tabs not supported; other origins through `cy.origin` | Supported |
| Parallel | Built-in workers and sharding | By machine; orchestration through a service or plugin | Grid plus your runner |
| Best at | New web projects | Teams who like in-browser debugging and component tests | Existing suites, many languages, real browser coverage |

**WebKit is not Safari.** Playwright's WebKit is close, but Safari-specific media or OS behavior needs a real device or Safari.

### Common mistakes

- Explaining tool differences by features instead of by how they connect.
- Assuming a finished command means a finished page effect.

### Say it in an interview

"The tool is a remote control. Selenium speaks WebDriver through a driver, Playwright keeps a two-way connection to the browser, and Cypress runs inside the page. That architecture decides what each can observe and control."

Then they usually push:

- **"Why are UI tests flaky?"** Mostly because the test and the page run independently, so the test can act before the page is ready. I wait for conditions, not for time.

## Playwright in depth

**What it is.** A library that drives Chromium, Firefox and WebKit, with its own test runner.

**How it works.** Four ideas carry it. A **browser** is the program. A **context** is a clean private profile inside it. A **page** is a tab. A **locator** is a *description* of how to find an element, looked up again at every use.

```ts
const save = page.getByRole('button', { name: 'Save' }); // nothing is searched yet
await save.click();                        // finds it, waits until it can be clicked
await expect(page.getByText('Saved')).toBeVisible();     // retries until true or timeout
```

**Rules.** Give each test its own context. Prefer locators a user would recognize (role, label, text). Wait for a condition, never for a fixed time. Await every action and assertion.

### Objects

```mermaid
flowchart TD
  B["Browser: one process"]:::sys --> C1["Context: test A<br/>own cookies"]:::good & C2["Context: test B<br/>own cookies"]:::good
  C1 --> P1["Page"] & P2["Page"]
  C2 --> P3["Page"]
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

**Browser** (one process) → **BrowserContext** (an isolated profile: cookies, storage) → **Page** (a tab). A context is cheap to create, so every test gets a new one. That is why isolation is fast.

### Locators

A locator is a *description* of how to find an element. It is resolved again on each use, so it does not go stale. Locators are strict: an action on several matches throws.

Order of preference:

1. `getByRole('button', { name: 'Save' })`: what users and assistive technology see
2. `getByLabel`, `getByPlaceholder`, `getByText`
3. `getByTestId`: a stable contract when text changes or is translated
4. CSS or XPath tied to structure: last resort

```ts
const row = page.getByRole('row').filter({ hasText: 'Ana' });
await row.getByRole('button', { name: 'Delete' }).click();
```

Avoid `nth()` and `first()` unless order is the behavior you are testing. They hide ambiguity.

### Locator basics that get questioned

**Where do role and name come from?** Not from your test attributes, but from the *accessibility tree* that the browser builds from HTML.

| HTML | Role | Accessible name | From |
|---|---|---|---|
| `<button>Save</button>` | button | Save | Its text |
| `<button aria-label="Close">×</button>` | button | Close | `aria-label` wins over the text |
| `<label>Email <input></label>` | textbox | Email | The label |
| `<div onclick="...">Save</div>` | none | none | Not a button for anyone who uses a keyboard |
| `<a>Help</a>` without `href` | not a link | | `href` makes it a link |

So if `getByRole('button', { name: 'Save' })` does not find the last-but-one row, the test is right and the page is wrong.

**Name matching** is a case-insensitive *substring* by default. `{ name: 'Save' }` also matches "Save as draft". Then strict mode throws "resolved to 2 elements". Fix it with `exact: true` or by narrowing to a region, not with `first()`.

**Which part of a locator is resolved when?**

```ts
const rows = page.getByRole('row');           // nothing happens in the browser yet
await expect(rows).toHaveCount(3);            // resolved now, repeated until it is 3
for (const row of await rows.all()) { ... }   // a list at THIS moment; it does not wait
```

`all()` is a classic flake: called before the list has loaded, it returns an empty array, the loop runs zero times and the test passes without checking anything. Assert the count first.

### Auto-waiting

```mermaid
flowchart LR
  A["click()"]:::sys --> V{"visible?"}:::key --> S{"stable?"}:::key --> R{"receives events?"}:::key --> E{"enabled?"}:::key --> C["Click"]:::good
  C -.-> U["Not checked: data loaded? handlers attached?"]:::bad
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Before a click, Playwright checks that the element is visible, stable (not moving), receives events (not covered) and enabled. `{ force: true }` skips checks, which often hides a real bug.

It does **not** know that your app has finished loading data or attached its handlers. A click on server-rendered HTML before hydration can do nothing.

### Assertions

```ts
await expect(page.getByRole('status')).toHaveText('Saved');          // retries until timeout
expect(await page.getByRole('status').textContent()).toBe('Saved');  // reads once: flaky
await expect.poll(async () => (await api.getJob(id)).state).toBe('done');
await expect(async () => { /* several steps */ }).toPass({ timeout: 10_000 });
```

`waitForTimeout` is a guess: too short means flaky, too long means slow. Avoid `networkidle`; polling and analytics make it unreliable. Wait for something the user can see.

### Fixtures

```mermaid
sequenceDiagram
  participant R as Runner
  participant F as Fixture
  participant T as Test
  R->>F: test asks for "user"
  F->>F: set up: create user
  F->>T: use(user)
  T-->>F: passed or failed
  F->>F: tear down: delete user
  F-->>R: done
```

A fixture sets something up, hands it to the test, and cleans up after `use`. Only requested fixtures run, and they compose.

```ts
type Fixtures = { user: User; userPage: Page };

export const test = base.extend<Fixtures, { api: AdminApi }>({
  api: [async ({}, use) => {                       // one per worker process
    const api = await AdminApi.connect();
    await use(api);
    await api.close();
  }, { scope: 'worker' }],

  user: async ({ api }, use) => {                  // one per test
    const user = await api.createUser();
    await use(user);
    await api.deleteUser(user.id);                 // runs even if the test failed
  },

  userPage: async ({ browser, user, api }, use) => {
    const context = await browser.newContext({ storageState: await api.sessionFor(user) });
    await use(await context.newPage());
    await context.close();
  },
});
```

Why not `beforeEach`? Fixtures are typed, reusable across files, run on demand, and keep setup next to teardown.

### Authentication

Log in once in a setup project, save `storageState`, and reuse it. Test the login UI separately. Caution: tests that share one account can disturb each other, so use one account per worker (`testInfo.parallelIndex`) when they change server state. Never commit the state file.

### Network

```ts
await page.route('**/api/rates', (route) => route.fulfill({ status: 503 }));
const response = page.waitForResponse('**/api/save');   // start waiting BEFORE the action
await page.getByRole('button', { name: 'Save' }).click();
await response;
```

Mock third parties and rare failures. Keep some tests against the real backend.

### Parallelism

- Files run in parallel in **worker processes**. Tests inside a file run in order unless `fullyParallel` is on.
- A worker is restarted after a failure, so worker fixtures run again.
- `--shard=2/4` splits across machines. Emit `blob` reports and combine with `merge-reports`.
- `serial` mode couples tests. Usually a smell.

### Debugging

Trace viewer (steps, DOM snapshots, network, console), UI mode, `--debug`, `PWDEBUG`. In CI set `trace: 'on-first-retry'`, or `'retain-on-failure'` if you do not retry.

### Visual tests

`toHaveScreenshot` compares pixels. Fonts and rendering vary by OS, so create baselines in the same container that CI uses, mask dynamic areas, disable animations and assign owners to approve changes.

### Step by step

1. Start a browser once per worker.
2. Create a fresh context for each test.
3. Arrange data through the API.
4. Act through locators, which wait for the element to be actionable.
5. Assert with retrying assertions, and keep a trace on failure.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | A locator is re-evaluated at every use | No stale element handles |
| 2 | Locator actions auto-wait | Manual sleeps are unnecessary |
| 3 | `expect(locator)` retries, `expect(value)` does not | Assert on the locator, not on a read value |
| 4 | Contexts are isolated, the server is not | Test data must still be unique |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| `expect(await el.isVisible()).toBe(true)` | `await expect(el).toBeVisible()` |
| Selecting by CSS classes | Select by role, label or test id |

### Say it in an interview

"Playwright gives me isolated contexts, locators that resolve late, actionability checks and retrying assertions. So my job is mainly good locators, good data and no fixed waits."

## Cypress essentials

**What it is.** A test tool whose test code runs in the browser next to your application.

**How it works.** `cy.get('.row').click()` does not click at once. It adds a command to a queue that Cypress runs in order, and queries retry until they pass or time out.

### Step by step

1. The test function runs and only queues commands.
2. Cypress runs the queue one command at a time.
3. Queries repeat until the assertion passes or time runs out.
4. Each test starts from a cleared browser state.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Commands are queued, not executed at once | A variable is not filled on the next line |
| 2 | Queries retry, actions do not | Assert before acting on changing content |
| 3 | The test runs in the browser | Node work goes through `cy.task` |

### In detail

- Commands are **queued**, not executed immediately, and are not promises. `const el = cy.get()` does not give an element. Use `.then` or aliases.
- Queries retry with their assertions; actions such as `.click()` do not repeat.
- `cy.intercept` stubs or observes traffic; `cy.wait('@alias')` waits for it.
- `cy.session` caches login. Test isolation clears state between tests.
- Good component testing and time-travel debugging.

### Common mistakes

- Treating commands like promises you can `await`.
- Storing command results in plain variables and reading them too early.

### Say it in an interview

"Cypress runs inside the browser and queues commands with built-in retry. It is very debuggable for a single tab web app, and I check early whether I need several tabs or browsers that it handles less well."

## Selenium essentials

**What it is.** The oldest widely used browser automation project, built on the W3C WebDriver standard, with bindings in many languages.

**How it works.** `findElement` returns a handle to one element. If the page redraws, the handle goes **stale**. Waits are your job: wait explicitly for a condition.

### Step by step

1. Start a driver session with the wanted capabilities.
2. Find the element.
3. Wait explicitly until it is in the state you need.
4. Act, then wait for the effect.
5. Quit the session.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Element references go stale after redraws | Find again after the page changes |
| 2 | Fixed sleeps are slow and unreliable | Use explicit waits |
| 3 | Grid runs sessions on many machines | Sessions must be independent |

### In detail

```ts
const button = await driver.wait(until.elementLocated(By.css('[data-testid=save]')), 5000);
await driver.wait(until.elementIsVisible(button), 5000);
await button.click();
```

- **Implicit wait:** global, only for finding elements. **Explicit wait:** a condition for one element. Do not mix them; total timeouts become unpredictable.
- **StaleElementReferenceException:** the DOM node you held was replaced. Find it again after the change; do not cache elements in page objects.
- **Grid:** a hub/router sends sessions to nodes by capability. Selenium Manager resolves drivers automatically.

### Common mistakes

- Mixing implicit and explicit waits.
- Holding an element across a re-render.

### Say it in an interview

"Selenium is the W3C standard with the widest language and browser support. I add the waiting discipline myself, usually in a small layer so tests do not repeat it."

## Appium and mobile

**What it is.** WebDriver for phones: it drives native and hybrid apps through each platform's own automation engine.

**How it works.** Your test talks to an Appium server, which talks to a driver (UiAutomator2 on Android, XCUITest on iOS), which operates the device.

### Step by step

1. Choose the platform and device in the capabilities.
2. Appium starts the platform driver and installs the app.
3. Find by accessibility id first.
4. Act and wait for the screen.
5. Reset the app state between tests.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | XPath on mobile is slow and fragile | Ask for accessibility ids |
| 2 | Device state leaks between tests | Reset data and permissions |
| 3 | Push most checks below the UI | Device time is expensive |

### In detail

```mermaid
flowchart LR
  T["Test"]:::sys --> A["Appium server"]:::key
  A --> U["UiAutomator2"]:::sys --> AN["Android device"]:::good
  A --> X["XCUITest"]:::sys --> IO["iOS device"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef key fill:#fff3bf,stroke:#e67700,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

Client → Appium server → platform driver (UiAutomator2 on Android, XCUITest on iOS) → device.

- Locators: **accessibility id** first (cross-platform, fast), then platform-specific strategies. XPath is slow because it walks the full UI tree.
- Contexts: `NATIVE_APP` and `WEBVIEW_*` for hybrid apps.
- Emulators and simulators for pull requests; real devices for release, performance, camera, push and biometrics.
- Bypass long flows with deep links and API setup.
- Keep one device session per worker with unique ports.
- Alternatives: Espresso and XCUITest are faster and closer to the app but single-platform. Detox targets React Native.

More mobile test ideas are in chapter 13.

### Common mistakes

- Long XPath selectors.
- Running everything on emulators and nothing on real devices.

### Say it in an interview

"I keep the device suite small: core journeys and device-specific risks. Logic is tested in unit and API tests, and real devices are chosen from our users' data."

## Cucumber and BDD

**What it is.** BDD means agreeing on behaviour with examples before building. Cucumber can run those examples.

**How it works.** A sentence in a `.feature` file is matched to a function, called a step definition.

```gherkin
Given a cart with one item of 100
When I apply coupon "SAVE10"
Then the total is 90
```

### Step by step

1. Discuss the rule with product, developer and tester.
2. Write concrete examples in the language of the business.
3. Implement step definitions that call domain actions.
4. Run them in CI and keep them readable.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | Describe behaviour, not clicks | UI changes do not rewrite the scenarios |
| 2 | One behaviour per scenario | Failures are clear |
| 3 | No shared hidden state between steps | Use the scenario's own context |

### Common mistakes

| Mistake | Do this instead |
|---|---|
| `When I click the blue button` | `When I pay for the cart` |

### In detail

BDD is a *conversation* technique: business, development and test agree on examples before coding. Cucumber is only the tool that runs them.

```gherkin
Scenario: Member gets free shipping under the threshold
  Given a member with a $20 cart
  When they check out
  Then shipping is free
```

Good: describes behavior. Bad: `When I click "#btn-3"`.

Use it when non-engineers read or write the scenarios. If only engineers read them, Gherkin adds a translation layer with no benefit. Be ready to defend either choice.

### Say it in an interview

"BDD is a way to agree on examples. I use Cucumber only when non-developers read or help write them; otherwise it adds a layer without a benefit."

## Page objects and alternatives

**What it is.** A page object is a class that hides *how* a screen is operated behind methods that say *what* you do.

**How it works.** `loginPage.signIn(user)` contains the locators. When the screen changes, you fix one place, not fifty tests.

### Step by step

1. Find the actions users perform on a screen.
2. Give each a method with a business name.
3. Keep locators private to the object.
4. Extract repeated widgets into components.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | One reason to change per class | A giant page object becomes a second app |
| 2 | No hidden assertions that surprise | Tests stay readable |
| 3 | Prefer composition to deep inheritance | Base classes grow without limit |

### In detail

- **Page object:** hides locators and gives user-level actions: `checkout.payWith(card)`.
- **Component object:** the same for repeated parts such as tables and date pickers. Compose pages from components.
- **Screenplay:** actors perform tasks. Flexible for many roles, but heavy.

Rules: no assertions about business results hidden inside, no deep inheritance, methods named for intent. Do not build a page object for one use.

### Common mistakes

- One giant page class.
- Hiding assertions so deeply that a test reads as doing nothing.

### Say it in an interview

"Page objects hide how the screen is operated. I combine them with fixtures for setup and API helpers for data, and keep them thin."

## Choosing or migrating a tool

**What it is.** A decision that costs a team months, so it needs criteria before favourites.

**How it works.** List what you must support (browsers, mobile, languages, skills), run a small trial on your hardest flows, compare, and plan how old and new live side by side.

### A worked example

A pilot on your three hardest flows. The numbers here are placeholders for the shape of the table, filled with your own measurements:

| Criterion | Weight | Current tool | Candidate |
|---|---|---|---|
| Flake rate over 100 runs | high | [measure] | [measure] |
| Suite time | high | [measure] | [measure] |
| Required browsers supported | must | yes/no | yes/no |
| Team can debug a failure | medium | [ask] | [ask] |

Decide what result would make you *not* migrate, before you run the pilot.

### Step by step

1. Write the problem and the success measure.
2. List hard requirements.
3. Pilot on the hardest and most flaky flows.
4. Compare on the same data.
5. Migrate new tests first, then by risk, with an end date for the old suite.

### Key rules

| # | Rule | What follows from it |
|---|---|---|
| 1 | No migration without a measured pain | Otherwise you only change syntax |
| 2 | A rewrite pauses value | Move in slices |
| 3 | Skills and ownership count | The best tool nobody can maintain fails |

### In detail

Criteria: browsers and platforms needed, team language, CI cost, parallelism, debugging, community, migration cost, lock-in.

**"Would you migrate 2,000 Selenium tests to Playwright?"** Not by default. First measure the pain: flake rate, duration, maintenance hours. Many problems come from data and environments, and a new tool will not fix them. If the case holds: pilot on one painful area with success measures, write all new tests in the new tool, migrate by value and churn, delete tests that never find anything, run both for a while, and set an end date for the old suite.

### Common mistakes

- Deciding by popularity.
- Planning a rewrite with no way to run both in parallel.

### Say it in an interview

"I would not choose by popularity. I would pilot against our hardest flows, measure speed, flake rate and effort, and migrate incrementally if the numbers justify it."

## Common questions

**A test passes locally and fails in CI.** Compare: CPU and speed, viewport, headless, timezone and locale, data, parallelism, versions, network. Open the trace first. Reproduce by running the CI container with limited CPU and `--repeat-each=50`. Fix the cause; do not raise the timeout blindly.

**How do you handle iframes and shadow DOM?** Playwright: `frameLocator` for frames; CSS and role locators pierce open shadow roots. XPath does not, and closed roots are not reachable.

**How do you test a file download, email or one-time code?** Download: wait for the event before clicking, then check content. Email: a test inbox API or captured outgoing mail. Codes: a known seed in the test environment, never a bypass that could reach production.

**When should you not write a UI test?** When the rule can be verified at a lower layer. UI tests should prove that the parts are wired together.

## In depth: one click, three tools

| Symptom | First clue to inspect |
|---|---|
| The page replaces a button after a render | Did the test keep an old element handle or find the element again? |
| A loading overlay covers the button | Which readiness or action check failed? |
| The click succeeds and the cart still has no item | Did the request fire, and did the app apply its result? |

**DOM** means the browser's live tree of page elements. Two buttons can look identical while representing different nodes before and after a render. Trace the sequence “find → check → deliver → observe.” The last step is the business assertion. Each tool can complete a click while the application still fails to save the shopper's change.

The same line of intent does very different work. Knowing this lets you explain almost every UI flake.

| Step | Selenium | Cypress | Playwright |
|---|---|---|---|
| Find | HTTP request; the driver returns an **element ID** that points to one DOM node | Runs a query inside the page, repeats until it matches | Sends the locator, resolves it in the page at the moment of use |
| Check | Driver scrolls into view and checks that the click point is not covered | Checks visible, not covered, not disabled, not animating | Checks visible, stable, receives events, enabled |
| Not ready | Error at once: `ElementNotInteractable`, `ElementClickIntercepted` | Retries, 4 s by default | Retries until the action or test timeout |
| Node replaced after find | `StaleElementReference` | Runs the query again (since version 12) | Resolves the locator again |
| Input | Native-like events through the driver | Events dispatched by JavaScript, so `isTrusted` is false | Real input through the browser protocol |

**Why does stale happen?** React often keeps a node when it re-renders, but a changed `key`, a list refresh or a conditional block replaces it. Selenium holds an ID for the *old* node. It is like keeping a person's seat number rather than their name: after everyone moves, the seat number is wrong.

**What does `isTrusted: false` change?** Browsers refuse some features to scripted events, such as opening a file dialog or a popup, and `:hover` styles do not apply. This is why hover menus are awkward in Cypress.

## In depth: the four timeouts in Playwright

| Clock in this example | Time remaining |
|---|---|
| Overall 30-second test at second 28 | 2 seconds |
| A new 5-second retrying assertion | Up to 5 seconds by its own setting |
| Time assertion can actually use in this test | At most about 2 seconds |

A **timeout** sets a time budget. More than one budget can apply and the first one to expire stops the work. Read the error to find which clock expired, then look at how earlier steps used the overall budget. If an assertion first saw its element at second 28, raising its own timeout leaves the overall deadline in place. [Playwright timeouts](https://playwright.dev/docs/test-timeouts)

Confusing these is a very common reason for "I raised the timeout and it still fails".

| Timeout | Default | What it limits |
|---|---|---|
| Test | 30 s | The whole test, including `beforeEach` and test-scoped fixture setup |
| Expect | 5 s | One retrying assertion |
| Action | none | One click or fill. Without a limit, it runs into the test timeout |
| Navigation | none | One `goto` or similar |

Example: a button never becomes enabled. With defaults, `click()` waits until the **test** timeout ends, and the report says the test took 30 seconds. If you set `actionTimeout: 10_000`, you get a clear error at the exact line after 10. That is a small configuration change that makes failures much easier to read.

Raising the test timeout does not help an assertion that stops after 5 seconds. Read *which* timeout the message names.

## In depth: diagnosing a flake from a trace

**Build a timeline.** Clicks sent → requests overlap → responses return → counter remains at 2. Put the same events from a passing run on a second line.

A **hypothesis** is a candidate cause that predicts new evidence. A lost update predicts that when you deliberately overlap the two supported cart calls with controlled test data, both can succeed but one item is missing from the durable cart. If the API shows three items while the page shows two, investigate the UI state instead.

**Failure:** `expect(locator).toHaveText('3 items')`, received `'2 items'`. It fails in about 4% of CI runs.

1. **Open the trace at the failing assertion.** The counter shows 2 for the full 5 seconds. So it is not *slow*, it is *wrong*. That already removes "raise the timeout" from the options.
2. **Look at the network tab.** Three `POST /cart` calls. All return 200. The second and third overlap.
3. **Compare with a passing run.** There, the calls do not overlap.
4. **Hypothesis:** the server reads the cart, adds an item and writes it back. Two overlapping calls read the same cart, and one item is lost.
5. **Prove it below the UI:** send two parallel `POST /cart` requests through the API. The item is lost in most runs.
6. **Result:** a product bug. A user who taps quickly on a phone loses an item. The fix is on the server, and the regression test is an API test that runs in milliseconds.

The shape to remember: **slow or wrong? → where do pass and fail first differ? → prove it one layer lower.**

## In depth: authentication without shared-state flakes

| Boundary | What a fresh browser context isolates | What may still be shared |
|---|---|---|
| Browser | Cookies and local session state | Saved login reused by several worker contexts |
| Server | Only data scoped to a distinct test identity | The cart for the same account |

**Storage state** can contain credentials that let a new browser context act as an already logged-in user. Distinct browser contexts with the same account can still update the same cart. Give workers separate accounts when their tests mutate account state, then give sequential tests fresh records or cleanup if they reuse an account. Keep saved authentication state out of source control. [Playwright authentication](https://playwright.dev/docs/auth)

```mermaid
flowchart TD
  S["Setup project: log in through the API"]:::sys --> A["One storageState for all workers"]:::bad --> X["Test A empties the cart while test B checks out"]:::bad
  S --> W["One account per worker"]:::good --> OK["No two running tests share a user"]:::good
  classDef good fill:#d8f3dc,stroke:#2d6a4f,color:#111
  classDef bad fill:#ffe0e0,stroke:#c92a2a,color:#111
  classDef sys fill:#dbeafe,stroke:#1d4ed8,color:#111
```

```ts
export const test = base.extend<{}, { workerState: string }>({
  workerState: [async ({ browser }, use, workerInfo) => {
    const file = `.auth/user-${workerInfo.parallelIndex}.json`;
    const page = await browser.newPage({ storageState: undefined });
    await logInAs(page, `worker-${workerInfo.parallelIndex}@test.example`);
    await page.context().storageState({ path: file });
    await page.close();
    await use(file);
  }, { scope: 'worker' }],
  storageState: ({ workerState }, use) => use(workerState),
});
```

`parallelIndex` is between 0 and workers − 1 and is reused after a worker restarts. `workerIndex` is new for each restart. Use `parallelIndex` for a fixed pool of accounts, or you run out of them after a few failures.

With **sharding**, each machine starts at 0 again. Two shards would share account 0, so add the shard number to the account name.

What still goes wrong: tokens that expire during a long run, a server that allows only one session per user, and `sessionStorage`, which `storageState` does not save.

## Under fire: follow-ups with spoken answers

**"Why Playwright over Cypress? And don't just list features."**
"It depends on where the test code lives. Cypress runs inside the browser, which gives very good debugging and direct access to the app, but limits it to what a page can do: no second tab, and special handling for other origins. Playwright controls the browser from outside, so tabs, several users in one test and several browsers are normal cases. For a product with [a login on another domain, or flows with two users], the outside model fits better. For a team that mostly tests components in a single-page app and already knows Cypress, I'd stay with it."

**"Playwright waits automatically. So why do you still have flaky tests?"**
"Because it waits for the *element*, not for the *application*. It knows that a button is visible, stable and enabled. It doesn't know that the click handler isn't attached yet, or that the list is about to refresh. And it can't help with shared data, server races or a slow environment. In my experience the remaining flakes are mostly state, not waiting."

**"Your test uses `force: true`. Defend it."**
"Usually I can't. It says: click even though a real user might not be able to. If a banner covers the button, that is the bug. The one case I accept is a known limit of the tool, such as a custom control whose real input is hidden by design. Then I'd rather click the visible label, and if I must use force, I write a comment with the reason."

**"`getByRole` or `data-testid`?"**
"Role first, because it tests something real: if the button loses its accessible name, a screen reader user is blocked and my test fails too. Test IDs when there's no meaningful role, or when text changes often or is translated. The cost of roles is that a wording change breaks tests. I accept that for important buttons, because wording is part of the behavior."

**"500 UI tests take 50 minutes. Make it 10."**
"First I'd look at where the time goes, because the answer is usually not more machines. Say each test spends 4 of its 6 seconds on login and on creating data through the UI. Moving that to the API saves more than half of the work. Then I'd remove tests that check rules which belong in lower layers. Then I'd shard what is left. If I shard first, I pay every day for work that should not exist."

**"How do you test something that must *not* appear?"**
"Carefully, because `toBeHidden` passes immediately if the thing just hasn't appeared *yet*. I wait first for a positive sign that the page has finished, for example that the results are shown, and then check that the warning is absent. Without that anchor, the test passes for the wrong reason."

**"How do you know that your test can fail?"**
"I break the feature and watch it. I return a 500 through `route`, or comment out the save. A test that I've never seen fail is a guess. It takes a minute, and it regularly finds a missing `await`."

### Weak and strong, side by side

| Question | Sounds junior | Sounds staff |
|---|---|---|
| Fails only in CI? | "I increase the timeout" | "I open the trace and ask: slow or wrong? Those have different causes." |
| Page objects? | "Yes, always, it's best practice" | "For repeated components, yes. For a flow used once, it only adds a file to read." |
| Migrate from Selenium? | "Yes, Playwright is better" | "What does the current suite cost us, and how much of that would a new tool really remove?" |

## Check yourself

1. Why does a locator not go stale while a Selenium element does?
2. Name two situations where auto-waiting is not enough.
3. When does shared `storageState` cause flakiness?
4. Argue for Cypress over Playwright for a real team, honestly.

Next: part 1 of `lab/README.md`.
